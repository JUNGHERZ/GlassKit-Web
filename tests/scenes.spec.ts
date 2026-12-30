import { test, expect, type Locator, type Page } from '@playwright/test';

/**
 * Die Fassungen „Foto“ und „Bühne“ (SKILL.md §0b): Hero, Geschichte, Preise,
 * Formular. Wer nur die ruhige Fassung nutzt, löscht diese Datei mit den Seiten.
 *
 * Anders als in smoke.spec.ts ist Bewegung hier erlaubt, sonst spielt keine
 * Bühne. Deshalb wird nirgends auf einen Link geklickt, der die Seite wechselt
 * (Cross-Document View Transitions frieren Headless-Chrome ein, SKILL.md §3).
 */
test.use({ reducedMotion: 'no-preference' });

/** Scrollt eine Sektion an die Stelle k zwischen Anfang (0) und Ende (1). */
const scrollInto = async (page: Page, selector: string, k: number) => {
  await page.evaluate(([selector, k]) => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector(selector as string)!, { top } = el.getBoundingClientRect();
    scrollTo(0, top + scrollY + ((el as HTMLElement).offsetHeight - innerHeight) * (k as number));
  }, [selector, k] as const);
  await page.waitForTimeout(80);
};
const progress = (page: Page, selector: string) => page.evaluate((s) => Number(getComputedStyle(document.querySelector(s)!).getPropertyValue('--p')), selector);

for (const crank of [false, true]) {
  test(`Bühne: Der Fortschritt läuft von 0 bis 1 und zurück${crank ? ', auch ohne Scroll-Zeitleiste (Firefox)' : ''}`, async ({ page }) => {
    if (crank) await page.addInitScript(() => {
      const real = CSS.supports.bind(CSS);
      CSS.supports = ((...args: [string]) => (String(args[0]).startsWith('animation-timeline') ? false : real(...args))) as typeof CSS.supports;
      addEventListener('DOMContentLoaded', () => { document.head.append(Object.assign(document.createElement('style'), { textContent: '.glw-scene__view{animation:none!important}' })); });
    });
    await page.goto('scene/');
    for (const scene of ['.glw-rise', '.glw-scene.glw-acts']) {
      for (const k of [0, 0.5, 1, 0.5, 0]) {
        await scrollInto(page, scene, k);
        await expect.poll(() => progress(page, `${scene} .glw-scene__view`), { message: `${scene} bei ${k}` }).toBeCloseTo(k, 1);
      }
    }
  });
}

test('Hero: Am Ende ist das Gerät so groß wie das Fenster und hat keinen Rahmen mehr', async ({ page }) => {
  await page.goto('scene/');
  await scrollInto(page, '.glw-rise', 1);
  const device = page.locator('.glw-rise__device');
  await expect(device).toHaveCSS('scale', '1');
  await expect(device).toHaveCSS('border-radius', '0px');
  const box = (await device.boundingBox())!, view = page.viewportSize()!;
  expect(box.width).toBeCloseTo(view.width, 0);
  expect(Math.abs(box.y)).toBeLessThan(2);
});

test('Hero: Text und Knöpfe liegen beim Laden frei, das Gerät beginnt darunter', async ({ page }) => {
  for (const path of ['scene/', 'en/scene/']) {
    await page.goto(path);
    for (const audience of ['b2c', 'b2b'] as const) {
      await page.locator(`[data-audience-btn="${audience}"]`).click();
      const button = (await page.locator(`.glw-rise .glw-cta-row .only-${audience}`).boundingBox())!;
      const device = (await page.locator('.glw-rise__device').boundingBox())!;
      expect(button.y + button.height, `${path} ${audience}`).toBeLessThanOrEqual(device.y);
    }
  }
});

test('Leiste und Umschalter machen Platz, solange eine Geschichte läuft', async ({ page }) => {
  await page.goto('scene/');
  await expect(page.locator('html')).not.toHaveClass(/glw-playing/);
  await scrollInto(page, '.glw-rise', 0.5);
  await expect(page.locator('html')).toHaveClass(/glw-playing/);
  await expect.poll(async () => (await page.locator('.glw-header').boundingBox())!.y).toBeLessThan(-60);
  await scrollInto(page, '#preise', 0);
  await expect(page.locator('html')).not.toHaveClass(/glw-playing/);
});

test('Geschichte zum Scrollen: In jedem Akt spricht genau einer', async ({ page }) => {
  await page.goto('scene/');
  /** Die Punkte, deren Text zu lesen ist. */
  const loud = () => page.locator('#features li').evaluateAll((all) => all.flatMap((li, i) => (Number(getComputedStyle(li.querySelector('div')!).opacity) * Number(getComputedStyle(li).opacity) > 0.5 ? [i] : [])));
  for (const act of [0, 1, 2, 3, 4, 2, 0]) {
    await scrollInto(page, '#features', (act + 0.5) / 5.15);
    await expect.poll(loud, { message: `Akt ${act + 1}` }).toEqual([act]);
  }
});

test('Geschichte zum Antippen: Der gewählte Punkt zeigt seinen Text, das Bild spult dorthin', async ({ page }) => {
  await page.goto('photo/');
  await page.locator('#features').scrollIntoViewIfNeeded();
  const story = page.locator('#features .glw-acts__view');
  for (const [i, at] of [0.94, 1.9, 2.62, 3.6, 4.62].entries()) {
    await page.locator('#features li h3').nth(i).click();
    await expect.poll(() => story.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--p')) * 5.15)).toBeCloseTo(at, 1);
    await expect(page.locator('#features li p').nth(i)).toBeVisible();
  }
  // Mit der Tastatur ist es eine Auswahl: ein Tabstopp, dann Pfeiltasten. Safari setzt den Fokus beim Antippen nicht.
  await page.locator('#features li input').nth(4).focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#features li input').nth(3)).toBeChecked();
});

test('Preise: Die Wahl rollt die Beträge und steht im Formular, ohne Skript', async ({ page }) => {
  for (const [path, year, plan, chosen] of [['scene/', 'Jährlich', 'Plus', 'Plus, jährlich'], ['en/photo/', 'Yearly', 'Family', 'Family, yearly']]) {
    await page.goto(path);
    const digits = () => page.locator('.glw-pick__set.only-b2c .glw-tier').nth(1).locator('.glw-reel').evaluateAll((all) => all.map((reel) => getComputedStyle(reel).getPropertyValue('--d').trim()).join(''));
    expect(await digits()).toBe('499');
    await page.locator('.glw-drop label', { hasText: year }).click();
    expect(await digits()).toBe('399');
    await page.locator('.only-b2c .glw-tier', { hasText: plan }).first().click();
    await expect(page.locator('.glw-last__plan.only-b2c b')).toHaveText(new RegExp(chosen), { useInnerText: true });
    const sent = await page.evaluate(() => Object.fromEntries(new FormData(document.querySelector<HTMLFormElement>('#contact-form')!)));
    expect(sent).toMatchObject({ period: year, 'plan-b2c': plan });
  }
});

test('Formular: Die Antwort kommt an derselben Stelle, der Fokus geht mit', async ({ page }) => {
  await page.goto('scene/');
  const form = page.locator('#contact-form');
  await form.scrollIntoViewIfNeeded();
  const before = (await form.boundingBox())!;
  await page.fill('#last-mail', 'mia@example.com');
  await form.locator('[type="submit"]').click();
  await expect(form.locator('.glw-last__answer')).toBeFocused();
  await expect(form.locator('.glw-last__answer h2')).toBeVisible();
  expect((await form.boundingBox())!.height).toBeCloseTo(before.height, 0);
});

test('Formular: Ein Fehler des Servers lässt alles stehen, ein Bot kommt nicht durch', async ({ page }) => {
  await page.goto('scene/');
  await page.evaluate(() => document.querySelector('#contact-form')!.setAttribute('action', '/nirgends'));
  await page.route('**/nirgends', (route) => route.fulfill({ status: 500, body: '' }));
  await page.fill('#last-mail', 'mia@example.com');
  await page.locator('#contact-form [type="submit"]').click();
  await expect(page.locator('.glw-last__failed')).toBeVisible();
  await expect(page.locator('#last-mail')).toHaveValue('mia@example.com');
  let calls = 0;
  await page.route('**/nirgends', (route) => { calls += 1; return route.fulfill({ status: 200, body: '' }); });
  await page.evaluate(() => { document.querySelector<HTMLInputElement>('#contact-form [name="botcheck"]')!.value = 'x'; });
  await page.locator('#contact-form [type="submit"]').click();
  await page.waitForTimeout(150);
  expect(calls).toBe(0);
});

/** Stellt die Mitte des Fensters auf k zwischen Ober- (0) und Unterkante (1), wie .glw-way zählt. */
const passBy = async (page: Page, selector: string, k: number) => {
  await page.evaluate(([selector, k]) => {
    document.documentElement.style.scrollBehavior = 'auto';
    const { top, height } = document.querySelector(selector as string)!.getBoundingClientRect();
    scrollTo(0, top + scrollY + height * (k as number) - innerHeight / 2);
  }, [selector, k] as const);
  await page.waitForTimeout(80);
};

for (const crank of [false, true]) {
  test(`Weg: Das Blatt bleibt in der Mitte, die Linie reicht genau bis zu ihm${crank ? ', auch ohne Scroll-Zeitleiste (Firefox)' : ''}`, async ({ page }) => {
    if (crank) await page.addInitScript(() => {
      const real = CSS.supports.bind(CSS);
      CSS.supports = ((...args: [string]) => (String(args[0]).startsWith('animation-timeline') ? false : real(...args))) as typeof CSS.supports;
      addEventListener('DOMContentLoaded', () => { document.head.append(Object.assign(document.createElement('style'), { textContent: '.glw-way{animation:none!important}' })); });
    });
    await page.goto('workshop/');
    for (const k of [0.1, 0.5, 0.9, 0.3]) {
      await passBy(page, '.glw-path__body', k);
      await expect.poll(() => progress(page, '.glw-path__body'), { message: `Fortschritt bei ${k}` }).toBeCloseTo(k, 1);
      const [sheet, line] = await page.evaluate(() => ['.glw-path__sheet', '.glw-path__line--drawn'].map((s) => { const { top, bottom } = document.querySelector(s)!.getBoundingClientRect(); return { top, bottom }; }));
      const middle = page.viewportSize()!.height / 2;
      expect(Math.abs((sheet.top + sheet.bottom) / 2 - middle), `Blatt bei ${k}`).toBeLessThan(26);
      expect(Math.abs(line.bottom - middle), `Linie bei ${k}`).toBeLessThan(8);
    }
  });
}

test('Weg: Was das Blatt hergibt, landet im Schritt und bleibt dort', async ({ page }) => {
  await page.goto('en/workshop/');
  const chips = () => page.locator('.glw-path__body li').nth(1).locator('.glw-path__chips span').evaluateAll((all) => all.map((el) => Number(getComputedStyle(el).opacity)));
  await passBy(page, '.glw-path__body', 0.2);
  await expect.poll(chips).toEqual([0, 0, 0]);
  await passBy(page, '.glw-path__body', 0.48);
  await expect.poll(chips).toEqual([1, 1, 1]);
  await passBy(page, '.glw-path__body', 0.2);
  await expect.poll(chips, { message: 'rückwärts auch' }).toEqual([0, 0, 0]);
});

test('Schichten: Sie heben sich beim Vorbeiziehen voneinander ab', async ({ page }) => {
  await page.goto('scene/');
  const gap = () => page.locator('.glw-apart__layer').evaluateAll((all) => { const y = all.map((el) => { const { top, bottom } = el.getBoundingClientRect(); return (top + bottom) / 2; }); return y[1] - y[0]; });
  await passBy(page, '.glw-apart__in', 0);
  await expect.poll(gap).toBeLessThan(12);
  await passBy(page, '.glw-apart__in', 0.55);
  await expect.poll(gap).toBeGreaterThan(60);
});

test('Zahlen: Am Ende steht auf jeder Walze die richtige Ziffer, vorgelesen wird der ganze Wert', async ({ page }) => {
  for (const [path, values] of [['scene/', ['7', '12', '99,98', '4,9']], ['en/photo/', ['7', '12', '99.98', '4.9']]] as const) {
    await page.goto(path);
    await passBy(page, '.glw-figures__pane', 0);
    await expect.poll(() => page.locator('.glw-figures .glw-reel').first().evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--to')) * Number(getComputedStyle(el.closest('.glw-way')!).getPropertyValue('--p')))).toBeLessThan(0.5);
    await passBy(page, '.glw-figures__pane', 0.6);
    const shown = () => page.locator('.glw-figures__value').evaluateAll((all) => all.map((el) => [...el.querySelectorAll('.glw-reels > *')].map((one) => {
      if (!one.classList.contains('glw-reel')) return one.textContent;
      const row = parseFloat(getComputedStyle(one).height), at = getComputedStyle(one, '::before').translate.split(' ')[1] ?? '0';
      return String(Math.round(-parseFloat(at) / row));
    }).join('')));
    await expect.poll(shown, { message: path }).toEqual([...values]);
    await expect(page.locator('.glw-figures__value .glw-hidden').nth(2)).toContainText(values[2]);
    for (const chart of await page.locator('.glw-figures__chart').all()) await expect(chart).toHaveAttribute('aria-label', /\d/);
  }
});

test.describe('Kacheln, ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('aufräumen, suchen, erinnern und teilen antworten', async ({ page }) => {
    for (const [path, id, found, bell] of [['photo/', '#werkzeuge', 'Zählerstand', 'Vorbildlich'], ['en/photo/', '#tools', 'Meter reading', 'Exemplary']]) {
      await page.goto(path);
      const tile = (name: string) => page.locator(`${id} .glw-tile--${name}`);
      // Mit der Tastatur: So muss kein Knopf frei von Leiste und Umschalter liegen, und sie muss ohnehin gehen.
      const press = async (input: Locator) => { await input.focus(); await page.keyboard.press('Space'); };
      await press(tile('find').locator('label', { hasText: found }).locator('input'));
      await expect(tile('find').locator('.glw-find > p b:visible')).toHaveText(found);

      const sheet = tile('tidy').locator('.glw-tidy > span').first();
      await expect(sheet).not.toHaveCSS('rotate', '0deg');
      await press(tile('tidy').locator('label input'));
      await expect(sheet).toHaveCSS('rotate', '0deg');
      await expect(tile('tidy').locator('p.is-on')).toBeVisible();
      await expect(tile('tidy').locator('p.is-off')).toBeHidden();

      await press(tile('remind').locator('.glw-drop input').nth(2));
      await expect(tile('remind').locator('p', { hasText: bell })).toBeVisible();

      const milk = tile('share').locator('.glw-share > i');
      await expect(milk).toHaveCSS('translate', '-102%');
      await press(tile('share').locator('.glass-toggle input'));
      await expect(milk).toHaveCSS('translate', /^(0px|none)$/);
    }
  });
  test('Schichten: Die gewählte tritt vor, ihr Satz steht da', async ({ page }) => {
    await page.goto('photo/');
    const names = page.locator('#showcase li'), layers = page.locator('#showcase .glw-apart__layer');
    for (const i of [2, 3, 0]) {
      await names.nth(i).locator('label').click();
      await expect(names.nth(i).locator('p')).toBeVisible();
      await expect(layers.nth(i)).toHaveCSS('opacity', '1');
      await expect(layers.nth((i + 1) % 4)).not.toHaveCSS('opacity', '1');
    }
  });
});

test('Referenzen und Blog: Karte und Seitenkopf bekommen denselben Namen, und nur unterwegs', async ({ page }) => {
  // Die Übergänge selbst zeichnet kopfloses Chrome nicht zuverlässig. Hier geht es um das Skript: wer wann einen Namen hat.
  const travel = (type: 'pageswap' | 'pagereveal', url: string) => page.evaluate(async ([type, url]) => {
    let done = () => {};
    const finished = new Promise<void>((r) => { done = r; }), named = () => [...document.querySelectorAll<HTMLElement>('*')].filter((el) => el.style.viewTransitionName).map((el) => `${el.id || el.querySelector('a')?.getAttribute('href')} ${el.style.viewTransitionName}`);
    if (type === 'pagereveal') Object.defineProperty(navigation, 'activation', { configurable: true, value: { from: { url } } });
    dispatchEvent(Object.assign(new Event(type), { viewTransition: { finished }, activation: { entry: { url } } }));
    const during = named();
    done(); await finished; await new Promise((r) => setTimeout(r));
    return { during, after: named() };
  }, [type, new URL(url, page.url()).href] as const);

  for (const [list, target] of [['photo/', 'cases/kanzlei/'], ['en/photo/', 'en/cases/kanzlei/'], ['blog/', 'blog/pdfa-erklaert/']]) {
    await page.goto(list);
    const base = new URL('.', page.url()).pathname.replace(/(en\/)?(photo|blog)\/$/, '');
    const card = { during: [`${base}${target} glw-card`], after: [] };
    expect(await travel('pageswap', base + target), `${list}: hinein`).toEqual(card);
    expect(await travel('pagereveal', base + target), `${list}: zurück`).toEqual(card);
    expect((await travel('pageswap', `${base}impressum/`)).during, 'woanders hin wächst nichts').toEqual([]);
    await page.goto(target);
    const head = { during: ['grown glw-card'], after: [] };
    expect(await travel('pagereveal', base + list), `${target}: angekommen`).toEqual(head);
    expect(await travel('pageswap', base + list), `${target}: verlassen`).toEqual(head);
  }
});

test('Referenzen: Jede Karte führt auf ihre Seite, und die auf die nächste', async ({ page }) => {
  for (const list of ['photo/', 'en/photo/']) {
    await page.goto(list);
    const links = await page.locator('.glw-cases a').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    expect(links).toHaveLength(3);
    for (const link of links) {
      const res = await page.goto(link);
      expect(res?.status()).toBe(200);
      await expect(page.locator('#grown h1')).toBeVisible();
      const next = await page.locator('.glw-told__next a').getAttribute('href');
      expect(links.some((one) => one.endsWith(next!)) && !link.endsWith(next!), `${link} → ${next}`).toBe(true);
    }
  }
});

test('Logos: Unter der Linse läuft dieselbe Reihe im selben Takt, und sie lässt sich anhalten', async ({ page }) => {
  await page.goto('scene/');
  await page.locator('.glw-pass').scrollIntoViewIfNeeded();
  const drift = () => page.evaluate(() => {
    const strip = document.querySelector('.glw-pass__strip')!.getBoundingClientRect(), middle = strip.left + strip.width / 2;
    const [far, near] = ['.glw-pass__far', '.glw-pass__near'].map((s) => [...document.querySelectorAll(`${s} span`)].map((el) => { const { left, width } = el.getBoundingClientRect(); return left + width / 2 - middle; }));
    // Die Linse vergrößert um 1,34: Was draußen im Abstand x liegt, liegt darin bei 1,34 x.
    return Math.max(...far.map((x, i) => Math.abs(x * 1.34 - near[i])));
  });
  for (let i = 0; i < 3; i += 1) { expect(await drift()).toBeLessThan(6); await page.waitForTimeout(150); }
  await page.locator('.glw-pass__stop input').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.glw-pass__track').first()).toHaveCSS('animation-play-state', 'paused');
  await expect(page.locator('.glw-pass__track').last()).toHaveCSS('animation-play-state', 'paused');
});

test('Stimmen: Die Pfeiltasten ziehen die nächste Scheibe in die Mitte', async ({ page }) => {
  for (const audience of ['b2c', 'b2b'] as const) {
    await page.goto('scene/');
    await page.locator(`[data-audience-btn="${audience}"]`).click();
    const row = page.locator(`.glw-voices__row.only-${audience}`);
    await row.scrollIntoViewIfNeeded();
    const middle = () => row.locator('figure').evaluateAll((all) => all.findIndex((el) => { const { left, width } = el.getBoundingClientRect(); return Math.abs(left + width / 2 - innerWidth / 2) < 30; }));
    expect(await middle()).toBe(0);
    await row.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(middle).toBe(1);
  }
});

test('Team: Wer gewählt ist, bekommt Platz und sagt seinen Satz', async ({ page }) => {
  await page.goto('photo/');
  const crew = page.locator('.glw-crew__one'), phone = page.viewportSize()!.width < 860;
  await crew.nth(4).locator('input').focus();
  await page.keyboard.press('Space');
  await expect(crew.nth(4).locator('.glw-crew__say')).toHaveCSS('opacity', '1');
  await expect(crew.nth(0).locator('.glw-crew__say')).toHaveCSS('opacity', phone ? '1' : '0');
  const width = (i: number) => crew.nth(i).evaluate((el) => el.getBoundingClientRect().width);
  if (!phone) await expect.poll(async () => (await width(4)) / (await width(0))).toBeGreaterThan(1.7);
});

test('Eigene Angaben kommen auch im englischen Zweig an', async ({ page }) => {
  await page.goto('en/workshop/');
  await expect(page.locator('#contact h2').first()).toHaveText('Come by.');
  await expect(page.locator('#contact')).not.toContainText('plan');
  await expect(page.locator('.glw-header .glw-brand')).toContainText('Eichbaum');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`Fotos, ${colorScheme}`, () => {
    test.use({ colorScheme });
    test('geladen wird nur das Licht, das zu sehen ist', async ({ page }) => {
      const loaded: string[] = [];
      page.on('request', (r) => { if (/-(day|night)[.-]/.test(r.url())) loaded.push(r.url().split('/').pop()!); });
      await page.goto('scene/');
      await page.evaluate(async () => { document.documentElement.style.scrollBehavior = 'auto'; for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } });
      expect(loaded.filter((name) => name.includes(colorScheme === 'light' ? '-night' : '-day'))).toEqual([]);
      expect(loaded.length).toBeGreaterThan(3);
    });
  });
}

test('Tag und Nacht: Der Schalter wechselt als Welle, danach bleibt nichts hängen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('scene/');
  await page.locator('.glass-theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).not.toHaveClass(/glw-wave/);
  await expect(page.locator('.glw-rise .glw-ground__night').first()).toBeVisible();
});

test('Forced Colors: Auch auf Fotos lässt das Glas dem System seinen Grund', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('scene/');
  const filters = await page.locator('.glw-pane').evaluateAll((all) => all.map((el) => getComputedStyle(el).backdropFilter));
  expect(filters.length).toBeGreaterThan(5);
  for (const filter of filters) expect.soft(filter).toMatch(/^blur\([^)]*\) brightness\(1\)$/);
});

test('Kein Querscrollen, von 320 bis 1920 Pixel', async ({ page }) => {
  for (const path of ['scene/', 'photo/', 'workshop/', 'en/scene/']) {
    await page.goto(path);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} bei ${width}`).toBeLessThanOrEqual(0);
    }
  }
});

/** Alles, was gelesen werden soll, hat Platz und Deckkraft. `chosen` nimmt Auswahllisten aus: Dort steht nur, was gewählt ist. */
const unread = (page: Page, chosen = '') => page.evaluate((chosen) => [...document.querySelectorAll<HTMLElement>('main :is(h1, h2, h3, p, dt, dd)')].filter((el) => {
  if (!el.textContent!.trim() || el.closest('.only-b2b, [hidden], [aria-hidden="true"], .glw-hidden, .glw-choice, .glass-accordion__panel, .glw-tile' + chosen)) return false;
  let opacity = 1;
  for (let x: HTMLElement | null = el; x; x = x.parentElement) opacity *= Number(getComputedStyle(x).opacity);
  const { width, height } = el.getBoundingClientRect();
  return opacity < 0.5 || !width || !height || getComputedStyle(el).visibility === 'hidden';
}).map((el) => `${el.tagName} ${el.textContent!.trim().slice(0, 40)}`), chosen);

test.describe('Die Bühne steht still und ist vollständig', () => {
  test('mit reduzierter Bewegung', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of ['photo/', 'workshop/', 'scene/']) {
      await page.goto(path);
      await expect.poll(() => unread(page, ', .glw-acts--pick li:not(:has(:checked)), .glw-apart--pick li:not(:has(:checked)), .glw-crew__one:not(:has(:checked))'), { message: path }).toEqual([]);
    }
    for (const scene of await page.locator('.glw-scene').all()) expect((await scene.boundingBox())!.height).toBeLessThan(page.viewportSize()!.height * 2.4);
  });
  test('auf Papier', async ({ page }) => {
    for (const path of ['scene/', 'photo/', 'workshop/']) {
      await page.goto(path);
      await page.emulateMedia({ media: 'print' });
      await expect.poll(() => unread(page), { message: path }).toEqual([]);
      await page.emulateMedia({ media: 'screen' });
    }
  });
  test.describe('ohne JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('Text da, Preise wählbar', async ({ page }) => {
      await page.goto('scene/');
      await expect(page.locator('#features li p').last()).toBeVisible();
      await expect(page.locator('.glw-rise__device')).toBeVisible();
      await page.locator('.glw-tier', { hasText: 'Plus' }).first().click();
      await expect(page.locator('.glw-last__plan.only-b2c b')).toContainText('Plus', { useInnerText: true });
    });
  });
});
