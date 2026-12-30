import { test, expect, type Page } from '@playwright/test';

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

/** Alles, was gelesen werden soll, hat Platz und Deckkraft. */
const unread = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('main :is(h1, h2, h3, p, dt, dd)')].filter((el) => {
  if (!el.textContent!.trim() || el.closest('.only-b2b, [hidden], [aria-hidden="true"], .glw-hidden, .glw-choice, .glass-accordion__panel')) return false;
  let opacity = 1;
  for (let x: HTMLElement | null = el; x; x = x.parentElement) opacity *= Number(getComputedStyle(x).opacity);
  const { width, height } = el.getBoundingClientRect();
  return opacity < 0.5 || !width || !height || getComputedStyle(el).visibility === 'hidden';
}).map((el) => `${el.tagName} ${el.textContent!.trim().slice(0, 40)}`));

test.describe('Die Bühne steht still und ist vollständig', () => {
  test('mit reduzierter Bewegung', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('scene/');
    await expect.poll(() => unread(page)).toEqual([]);
    for (const scene of await page.locator('.glw-scene').all()) expect((await scene.boundingBox())!.height).toBeLessThan(page.viewportSize()!.height * 2.4);
  });
  test('auf Papier', async ({ page }) => {
    await page.goto('scene/');
    await page.emulateMedia({ media: 'print' });
    await expect.poll(() => unread(page)).toEqual([]);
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
