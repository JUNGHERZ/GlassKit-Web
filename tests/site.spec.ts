import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { test, expect, type Page } from '@playwright/test';

/**
 * GlassKit-Web only: die Produktseite (site/) mit der Demo daneben, so
 * zusammengelegt wie live (scripts/assemble-site.mjs). In abgeleiteten Projekten
 * zusammen mit site/ löschen.
 */
test.use({ reducedMotion: 'no-preference', colorScheme: 'light' });

const LANGS = [
  { lang: 'de', root: 'de/', yearly: 'Plus, jährlich', other: 'The paper', business: 'Ihre Post', copied: 'Kopiert', find: 'fassung' },
  { lang: 'en', root: '', yearly: 'Plus, yearly', other: 'Das Papier', business: 'Your post', copied: 'Copied', find: 'look' },
] as const;

/** Sammelt, was auf einer Seite nicht vorkommen darf: Fehler und Anfragen nach draußen. */
const watch = (page: Page) => {
  const bad: string[] = [];
  page.on('pageerror', (error) => bad.push(`JS: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') bad.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) bad.push(`${response.status()} ${response.url()}`); });
  page.on('request', (request) => { const { protocol, hostname } = new URL(request.url()); if (protocol.startsWith('http') && hostname !== 'localhost') bad.push(`fremd: ${request.url()}`); });
  return bad;
};
/** Stellt die Vorführung auf Schlag t. Wie viel Weg jeder Schlag hat, weiß landing.js (PACE). */
const beat = async (page: Page, t: number) => {
  await page.evaluate((t) => { const show = document.getElementById('show') as HTMLElement & { placeOf(t: number): number }; scrollTo({ top: show.offsetTop + (show.offsetHeight - innerHeight) * show.placeOf(t), behavior: 'instant' }); }, t);
  await page.waitForTimeout(120);
};
const demo = (page: Page) => page.frameLocator('#page-a');

for (const { lang, root, yearly, other, business } of LANGS) {
  test(`${lang}: Startseite und Doku laden ohne Fehler und ohne fremde Server`, async ({ page }) => {
    const bad = watch(page);
    for (const path of [root, `${root}docs.html`]) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await page.waitForTimeout(400);
    }
    expect(bad).toEqual([]);
  });

  test(`${lang}: Die Website baut sich Zeile für Zeile auf und wieder ab`, async ({ page }) => {
    await page.goto(root);
    await expect(demo(page).locator('main > .glw-last')).toHaveCount(1);
    const placed = () => page.locator('#page-a').evaluate((frame) => [...(frame as HTMLIFrameElement).contentDocument!.querySelectorAll('main > :is(.glw-rise, .glw-acts, .glw-pick, .glw-last)')].filter((el) => !el.matches('.is-waiting, .is-falling')).length);
    for (const [t, count] of [[0.5, 0], [1.8, 1], [2.8, 2], [3.8, 3], [4.8, 4], [2.8, 2], [0.5, 0]]) {
      await beat(page, t);
      await expect.poll(placed, { message: `Schlag ${t}` }).toBe(count);
    }
    await beat(page, 4.8);
    await expect(demo(page).locator('.glw-last__plan.only-b2c b')).toHaveText(new RegExp(yearly), { useInnerText: true });
  });

  test(`${lang}: Unter dem Glas ist die Seite eine andere, danach dunkel und am Telefon`, async ({ page }) => {
    await page.goto(root);
    await expect(page.locator('#window .pane')).toHaveCount(2, { timeout: 15_000 });
    const under = (i: number) => page.frameLocator(`#window .pane:nth-of-type(${i}) iframe`).locator('.glw-rise h1:visible');
    await beat(page, 6.55);
    await expect(page.locator('#window .pane').nth(0)).toHaveCSS('visibility', 'visible');
    await expect(page.locator('#window .pane').nth(0).locator('iframe').contentFrame().locator('.glw-rise h1.only-b2b')).toContainText(business);
    await beat(page, 7.55);
    await expect(page.locator('#window .pane').nth(1)).toHaveCSS('visibility', 'visible');
    await expect(page.locator('#window .pane').nth(1).locator('iframe').contentFrame().locator('.glw-rise h1.only-b2c')).toContainText(other);
    void under;
    await beat(page, 9.95);
    await expect(demo(page).locator('html')).toHaveAttribute('data-theme', 'dark');
    await beat(page, 11.2);
    await expect.poll(() => page.locator('#page-a').evaluate((frame) => frame.clientWidth)).toBe(390);
    await beat(page, 6);
    await expect(demo(page).locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test(`${lang}: Links und Anker führen irgendwohin`, async ({ page, request }) => {
    const seen = new Map<string, string>();
    for (const path of [root, `${root}docs.html`]) {
      await page.goto(path);
      for (const url of await page.locator('a[href]').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))) if (new URL(url).hostname === 'localhost') seen.set(url, path);
    }
    const pages = new Map<string, string>(), lost: string[] = [];
    for (const [url, from] of seen) {
      const { pathname, hash } = new URL(url);
      if (!pages.has(pathname)) { const answer = await request.get(pathname); pages.set(pathname, answer.ok() ? await answer.text() : ''); }
      const html = pages.get(pathname)!;
      if (!html || (hash && !html.includes(`id="${hash.slice(1)}"`))) lost.push(`${from}: ${pathname}${hash}`);
    }
    expect(lost).toEqual([]);
    expect(seen.size).toBeGreaterThan(15);
  });
}

test('Kein Querscrollen, von 320 bis 1920 Pixel', async ({ page }) => {
  for (const path of ['de/', '', 'de/docs.html']) {
    await page.goto(path);
    for (const width of [320, 390, 820, 1180, 1440, 1920]) {
      await page.setViewportSize({ width, height: 850 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path || 'en'} bei ${width}`).toBeLessThanOrEqual(0);
    }
  }
});

test('Keine Schrift ragt aus ihrem Knopf, vom kleinsten Telefon bis zum Schreibtisch', async ({ page }) => {
  test.slow();
  await page.route('**/demo/**', (route) => route.abort());
  for (const path of ['de/', '', 'de/docs.html', 'docs.html']) {
    await page.goto(path);
    for (const width of [320, 344, 375, 402, 430, 600, 834, 1180]) {
      await page.setViewportSize({ width, height: 850 });
      const wide = await page.locator('button:visible, a.glass-btn:visible, .chip:visible, .parts label:visible').evaluateAll((all) => all.filter((el) => {
        const box = el.getBoundingClientRect(), text = document.createRange();
        text.selectNodeContents(el);
        const { left, right, width: long } = text.getBoundingClientRect();
        return long && (right > box.right + 1.5 || left < box.left - 1.5);
      }).map((el) => el.textContent!.trim()));
      expect(wide, `${path || 'en'} bei ${width}`).toEqual([]);
    }
  }
});

test('Werkbank: Fassung, Auswahl und Reihenfolge stehen in der Vorschau und in der Datei', async ({ page }) => {
  test.slow();
  await page.goto('de/');
  await page.locator('#bauen').scrollIntoViewIfNeeded();
  const preview = page.frameLocator('.preview iframe'), file = page.locator('.file .install');
  const shown = () => preview.locator('[data-part]:not([hidden])').evaluateAll((all) => all.map((el) => (el as HTMLElement).dataset.part)).catch(() => []); // lädt gerade noch
  await expect.poll(shown).toEqual(['HeroScene', 'FeatureScene', 'ClockPick', 'PricingPick', 'ContactPick']);
  await expect(preview.locator('.glw-wall')).toHaveCount(1);

  await page.locator('[data-drop="look"] [data-value="photo"]').click();
  await expect.poll(shown).toContain('ComparePick');
  await page.locator('.parts li[data-id="features"] input').check();
  await expect.poll(shown).toContain('FeaturePick');
  await expect(file).toHaveAttribute('data-copy', /<HeroPhoto \/>[\s\S]*<FeatureScene play="click" \/>/);

  await page.locator('[data-drop="look"] [data-value="calm"]').click();
  await expect.poll(shown).toEqual(['Hero', 'LogoStrip', 'Features', 'Process', 'Pricing', 'Faq', 'Contact']);
  await expect(preview.locator('.glw-wall')).toHaveCount(0);
  await expect(page.locator('.parts li[data-id="clock"]'), 'Die Uhr gibt es nur mit Foto').toHaveCount(0);

  await page.locator('.parts li[data-id="logos"] input').uncheck();
  await page.locator('.parts li[data-id="contact"] .parts__grip').focus();
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowUp');
  await expect.poll(shown).toEqual(['Hero', 'Features', 'Process', 'Contact', 'Pricing', 'Faq']);
  await expect(page.locator('.parts__say b')).toHaveText('Erst unterschreiben, dann der Preis');
  const code = (await file.getAttribute('data-copy'))!;
  expect(code).toContain("import Contact from '../components/Contact.astro';");
  expect(code.indexOf('<Contact />')).toBeLessThan(code.indexOf('<Pricing />'));
  expect(code).not.toContain('Wall');

  // Eine eigene Farbe trägt weiße Schrift, auch wenn man Gelb nimmt
  await page.locator('.dots input').fill('#ffe600');
  await page.locator('[data-file="brand"]').click();
  const dark = /primary-dark: (#[0-9a-f]{6})/.exec((await file.getAttribute('data-copy'))!)![1];
  const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(dark.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  expect(1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)).toBeGreaterThanOrEqual(4.5);
});

test('Werkbank: Am Griff wandert eine Sektion über viele Plätze, am Fensterrand kommt die Seite mit', async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 1280, height: 640 }); // niedriger als die Liste
  await page.goto('de/');
  const row = page.locator('.parts li[data-id="hero"]'), grip = row.locator('.parts__grip'), file = page.locator('.file .install');
  const place = () => page.locator('.parts li').evaluateAll((all) => all.findIndex((li) => (li as HTMLElement).dataset.id === 'hero'));
  const show = async () => { await grip.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.4, behavior: 'instant' })); await page.waitForTimeout(300); };
  const take = async () => { const box = (await grip.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2; await page.mouse.move(x, y); await page.mouse.down(); return { x, y }; };
  await expect(row).toBeVisible();
  await show();

  let { x, y } = await take();
  for (let i = 1; i <= 5; i += 1) { await page.mouse.move(x, y + 43 * i, { steps: 8 }); await expect(row, `gehalten bei Platz ${i}`).toHaveClass(/is-held/); await expect.poll(place).toBe(i); }
  await page.mouse.up();
  await expect(row).not.toHaveClass(/is-held/);
  expect(await place()).toBe(5);
  await expect(page.locator('.parts__say b')).toHaveText('Der Hero kommt später');
  const code = (await file.getAttribute('data-copy'))!;
  expect(code.indexOf('<FeatureScene />')).toBeLessThan(code.indexOf('<HeroScene />'));

  // Unten am Rand festgehalten, läuft die Seite mit, bis die Liste zu Ende ist
  await show();
  ({ x, y } = await take());
  await page.mouse.move(x, 630, { steps: 10 });
  await expect.poll(place, { timeout: 15_000 }).toBe(await page.locator('.parts li').count() - 1);
  await page.mouse.up();

  // Mit der Tastatur zurück, und die Zeile bleibt im Bild
  await grip.focus();
  for (let i = 0; i < 25; i += 1) await page.keyboard.press('ArrowUp');
  expect(await place()).toBe(0);
  await expect(grip).toBeFocused();
  await expect(grip).toBeInViewport({ ratio: 1 });
});

test('Werkbank: Eine neue Fassung zeigt die Vorschau von oben, auch wenn man darin gescrollt hat', async ({ page }) => {
  await page.goto('de/');
  await page.locator('#bauen').scrollIntoViewIfNeeded();
  const preview = page.locator('.preview iframe'), y = () => preview.evaluate((frame) => (frame as HTMLIFrameElement).contentWindow!.scrollY);
  await expect.poll(() => preview.contentFrame().locator('[data-part]:not([hidden])').count().catch(() => 0)).toBe(5);
  for (const look of ['photo', 'calm', 'scene']) {
    await preview.evaluate((frame) => (frame as HTMLIFrameElement).contentWindow!.scrollTo({ top: 900, behavior: 'instant' }));
    expect(await y()).toBeGreaterThan(500);
    await page.locator(`[data-drop="look"] [data-value="${look}"]`).click();
    await expect.poll(y, { message: look }).toBe(0);
  }
});

test('Werkbank: Wer in der Vorschau einem Link folgt, kommt mit der nächsten Änderung zurück', async ({ page }) => {
  const bad = watch(page);
  await page.goto('de/');
  await page.locator('#bauen').scrollIntoViewIfNeeded();
  const frame = page.locator('.preview iframe'), preview = frame.contentFrame();
  const shown = () => preview.locator('[data-part]').evaluateAll((all) => all.filter((el) => el.getClientRects().length).map((el) => (el as HTMLElement).dataset.part)).catch(() => []);
  const place = () => frame.evaluate((el) => (el as HTMLIFrameElement).contentWindow!.location.pathname);
  await expect.poll(shown, { timeout: 15_000 }).toEqual(['HeroScene', 'FeatureScene', 'ClockPick', 'PricingPick', 'ContactPick']);
  await preview.locator('.glw-nav a', { hasText: 'Blog' }).click();
  await expect.poll(place).toContain('/blog/');
  await expect(preview.locator('h1')).toBeVisible();
  await page.locator('.parts li[data-id="faq"] input').check();
  await expect.poll(shown, { timeout: 15_000 }).toEqual(['HeroScene', 'FeatureScene', 'ClockPick', 'PricingPick', 'FaqSearch', 'ContactPick']);
  await expect(preview.locator('.glw-wall')).toHaveCount(1);
  expect(bad).toEqual([]);
});

test('Werkbank: Jede Datei, die sie nennt, gibt es', async ({ page }) => {
  test.slow();
  const { existsSync } = await import('node:fs');
  await page.goto('de/');
  await page.locator('#bauen').scrollIntoViewIfNeeded();
  for (const look of ['calm', 'photo', 'scene']) {
    await page.locator(`[data-drop="look"] [data-value="${look}"]`).click();
    for (const box of await page.locator('.parts input').all()) await box.check();
    const code = (await page.locator('.file .install').getAttribute('data-copy'))!;
    const files = [...code.matchAll(/from '\.\.\/(components\/\w+\.astro)'/g)].map(([, file]) => file);
    expect(files.length).toBeGreaterThan(14);
    expect(files.filter((name) => !existsSync(`src/${name}`)), look).toEqual([]);
  }
});

test('Im Einsatz: Unter der Lupe läuft dieselbe Reihe, und was dort steht, lässt sich anklicken', async ({ page }) => {
  await page.goto('de/');
  const use = page.locator('#einsatz'), strip = use.locator('.use__strip'), links = strip.locator('.use__far .use__row:first-child a');
  await use.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  // Was draußen x von der Mitte entfernt ist, ist es unter dem Glas 1,34-mal so weit.
  const drift = () => strip.evaluate((el) => {
    const middle = el.getBoundingClientRect().left + el.clientWidth / 2;
    const [far, near] = ['.use__far a', '.use__near a'].map((s) => [...el.querySelectorAll(s)].map((a) => { const { left, width } = a.getBoundingClientRect(); return left + width / 2 - middle; }));
    return far.length === 14 && near.length === 14 ? Math.max(...far.map((x, i) => Math.abs(x * 1.34 - near[i]))) : NaN;
  });
  for (let i = 0; i < 3; i += 1) { expect(await drift()).toBeLessThan(4); await page.waitForTimeout(120); }

  // Mit der Tastatur gleitet jeder Name unter die Lupe. Sie trägt den Rahmen, und die Reihen bleiben im Takt.
  await expect(links).toHaveCount(7);
  await page.keyboard.press('Tab');
  for (const link of await links.all()) {
    await link.focus();
    const middle = () => strip.evaluate((el) => { const { left, top, width, height } = el.getBoundingClientRect(); return document.elementFromPoint(left + width / 2, top + height / 2)?.closest('a')?.href; });
    await expect.poll(middle).toBe(await link.evaluate((a: HTMLAnchorElement) => a.href));
    await expect(strip.locator('.use__lens')).toHaveCSS('outline-style', 'solid');
    expect(await drift()).toBeLessThan(4);
  }

  // Der Knopf hält an und lässt weiterlaufen, auch solange er den Fokus hat.
  const tracks = strip.locator('.use__track');
  await use.locator('.use__stop input').focus();
  for (const state of ['paused', 'running']) {
    await page.keyboard.press('Space');
    for (const track of await tracks.all()) await expect(track).toHaveCSS('animation-play-state', state);
  }
});

test('KI-Auftrag: Die Angaben stehen im Text, der Knopf nimmt ihn mit und antwortet', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'nur Chromium lässt die Zwischenablage lesen');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('de/');
  await page.locator('#ask [name="who"]').fill('Bäckerei Morgen');
  await page.locator('#ask [name="look"]').selectOption({ label: 'Mit Foto' });
  const button = page.locator('#prompt-copy');
  await button.click();
  await expect(button).toContainText('Kopiert');
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain('Bäckerei Morgen');
  expect(text).toContain('mit Foto');
  expect(text).toContain('https://github.com/JUNGHERZ/GlassKit-Web');
});

test('Vorführung: Die Seite im Fenster rennt dem Finger nicht davon', async ({ page }) => {
  test.slow(); // ein Gang durch die ganze Vorführung, ohne Grafikkarte zeichnet das langsam
  await page.goto('de/');
  await expect(page.locator('#window .pane')).toHaveCount(2, { timeout: 15_000 });
  await page.waitForTimeout(500);
  const steps = await page.evaluate(async () => {
    const show = document.getElementById('show')!, win = document.getElementById('window')!, frame = (document.getElementById('page-a') as HTMLIFrameElement).contentWindow!;
    const next = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const acts = frame.document.querySelector('.glw-acts__view')!;
    const out: { y: number; speed: number; covered: boolean; act: number }[] = [];
    let last = 0;
    for (let y = 0; y <= show.offsetHeight - innerHeight; y += 45) {
      scrollTo({ top: show.offsetTop + y, behavior: 'instant' });
      await next();
      const style = getComputedStyle(win), scale = Number(style.getPropertyValue('--s')) * Number(style.getPropertyValue('--size'));
      // Unter einer Scheibe darf die Seite springen: Dort liegt schon das nächste Bild.
      const covered = [...win.querySelectorAll<HTMLElement>('.pane')].some((pane) => pane.style.visibility === 'visible');
      out.push({ y, speed: Math.abs(frame.scrollY - last) * scale / 45, covered, act: Number(getComputedStyle(acts).getPropertyValue('--p')) });
      last = frame.scrollY;
    }
    return out;
  });
  const wild = steps.filter(({ speed }, i) => speed > 2.6 && !steps[i - 1]?.covered);
  expect(wild, 'schneller als das 2,6-Fache des Fingers, und man sieht es').toEqual([]);
  // Fünf Akte, jeder mit genug Weg, um ihn zu lesen
  const story = steps.filter(({ act }) => act > 0.01 && act < 0.99).length * 45;
  expect(story / 5).toBeGreaterThan(300);
});

test('Vorführung: Springt die Seite im Fenster, stimmt schon das erste Bild', async ({ page }) => {
  test.slow();
  await page.goto('de/');
  await expect(page.locator('#window .pane')).toHaveCount(2, { timeout: 15_000 });
  await page.waitForTimeout(500);
  const late = await page.evaluate(async () => {
    const show = document.getElementById('show') as HTMLElement & { placeOf(t: number): number }, out: string[] = [];
    const go = (t: number) => scrollTo({ top: show.offsetTop + (show.offsetHeight - innerHeight) * show.placeOf(t), behavior: 'instant' });
    /** Wartet, bis genau ein Bild gezeichnet ist. */
    const picture = () => new Promise<void>((done) => { requestAnimationFrame(() => { const { port1, port2 } = new MessageChannel(); port1.onmessage = () => done(); port2.postMessage(0); }); });
    /** Was man in den Rahmen gerade sieht: wo die Bühnen stehen, die Leiste, die Farbe der Schrift. */
    const look = () => [...document.querySelectorAll<HTMLIFrameElement>('#window iframe')].filter((frame) => getComputedStyle(frame).visibility === 'visible').map((frame) => {
      const doc = frame.contentDocument!, view = frame.contentWindow!, bar = doc.querySelector('.glw-header')!;
      const stages = [...doc.querySelectorAll('main > .glw-scene')].filter((el) => { const { top, bottom, height } = el.getBoundingClientRect(); return height && bottom > 0 && top < view.innerHeight; });
      return [frame.id || 'Scheibe', `Ort ${Math.round(view.scrollY)}`, ...stages.map((el) => `Bühne ${Number(view.getComputedStyle(el.querySelector('.glw-scene__view')!).getPropertyValue('--p')).toFixed(2)}`), `Leiste ${view.getComputedStyle(bar, '::before').opacity}`, `Schrift ${view.getComputedStyle(doc.body).color}`, `Link ${view.getComputedStyle(bar.querySelector('nav a')!).color}`].join(', ');
    }).join(' | ');
    // Erst die beiden Stellen, an denen die Seite unter der Scheibe zurückspringt, dann Tag und Nacht, dann quer hindurch, wie über die Punkte
    for (const [from, to] of [[5.4, 5.46], [5.46, 5.4], [9.96, 10], [10, 9.96], [9.7, 9.78], [9.78, 9.7], [5.9, 6.5], [8.95, 9.4], [8.6, 5.9], [3.8, 1.7], [10.6, 9.9], [10.6, 2.7]]) {
      go(from); await new Promise((done) => { setTimeout(done, 700); });
      go(to); await picture();
      const first = look(); await new Promise((done) => { setTimeout(done, 700); });
      if (first !== look()) out.push(`${from} → ${to}: erst „${first}“, dann „${look()}“`);
    }
    return out;
  });
  expect(late).toEqual([]);
});

test('Fenster laden in den Pausen: Beim Scrollen kommt keines dazu, und jedes ordnet nur an, was es zeigt', async ({ page }) => {
  test.slow();
  await page.goto('de/');
  await expect(page.locator('#window .pane')).toHaveCount(2, { timeout: 15_000 });
  const frames = page.locator('#looks iframe');
  // Durch die zweite Hälfte der Vorführung, ohne anzuhalten. Die drei Fassungen sind da schon in Reichweite.
  const during = await page.evaluate(async () => {
    const show = document.getElementById('show') as HTMLElement & { placeOf(t: number): number }, y = (t: number) => show.offsetTop + (show.offsetHeight - innerHeight) * show.placeOf(t);
    let most = 0;
    for (let i = 0; i <= 80; i += 1) {
      scrollTo({ top: y(6) + (y(9) - y(6)) * i / 80, behavior: 'instant' });
      await new Promise((done) => { requestAnimationFrame(done); });
      most = Math.max(most, document.querySelectorAll('#looks iframe').length);
    }
    return most;
  });
  expect(during, 'solange gescrollt wird').toBe(0);
  await expect(frames, 'sobald man anhält').toHaveCount(3, { timeout: 15_000 });
  await expect(page.locator('#looks')).not.toBeInViewport();

  for (const [i, beyond] of ['#features ~ * ~ *', '.glw-acts ~ * ~ *', '.glw-acts ~ *'].entries()) {
    const rest = frames.nth(i).contentFrame().locator(`main > :is(${beyond})`);
    await expect(rest.first()).toBeAttached();
    expect(await rest.evaluateAll((all) => all.filter((el) => el.getClientRects().length).length), `Fassung ${i + 1}: weiter unten`).toBe(0);
  }

  // Wer sofort zur Werkbank springt, wartet nicht: Was man sieht, kommt zuerst
  await page.locator('#bauen').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect.poll(() => page.locator('.preview iframe').contentFrame().locator('[data-part]:not([hidden])').count().catch(() => 0), { timeout: 15_000 }).toBe(5);
});

test('Beim Öffnen steht das Fenster nicht auf dem Text: Es wartet, bis es seinen Platz hat', async ({ page }) => {
  let go = () => {};
  const held = new Promise<void>((done) => { go = done; });
  await page.route('**/landing.js', async (route) => { await held; await route.continue(); });
  await page.goto('de/', { waitUntil: 'commit' });
  await expect(page.locator('.beats h2').first()).toBeVisible();
  await expect(page.locator('#window')).toBeHidden();
  go();
  await expect(page.locator('#window')).toBeVisible();
  const [text, frame] = [await page.locator('.tell').boundingBox(), await page.locator('#window').boundingBox()];
  expect(frame!.x).toBeGreaterThan(text!.x + text!.width);
});

test('Drei Fassungen: Sie stehen still, bis man eine vorführen lässt, und nie laufen zwei', async ({ page }) => {
  await page.goto('de/');
  await page.locator('#looks').scrollIntoViewIfNeeded();
  const buttons = page.locator('.look__play'), frames = page.locator('#looks iframe');
  await expect(frames).toHaveCount(3, { timeout: 15_000 });
  await expect(buttons.nth(2)).toBeVisible({ timeout: 15_000 });
  const places = () => frames.evaluateAll((all) => all.map((frame) => (frame as HTMLIFrameElement).contentWindow!.scrollY));
  const still = await places();
  for (const dy of [120, 200, -160]) { await page.mouse.wheel(0, dy); await page.waitForTimeout(150); }
  expect(await places(), 'das Rad bewegt sie nicht').toEqual(still);

  await buttons.nth(0).click();
  await expect(buttons.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await places())[0]).toBeGreaterThan(300);
  await buttons.nth(1).click();
  await expect(buttons.nth(0)).toHaveAttribute('aria-pressed', 'false');
  await expect(buttons.nth(0)).toContainText('Noch mal');
  await expect(buttons.nth(1)).toContainText('Anhalten');
  const [stopped] = await places();
  await expect.poll(async () => (await places())[1]).toBeGreaterThan(300);
  expect((await places())[0], 'die erste ist stehen geblieben').toBe(stopped);
  await buttons.nth(1).click();
  await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'false');
});

test('Drei Fassungen: Mit Foto tippt sich vor, die Bühne spielt bis in die Geschichte', async ({ page }) => {
  test.slow();
  await page.goto('de/');
  await page.locator('#looks').scrollIntoViewIfNeeded();
  const buttons = page.locator('.look__play'), frame = (i: number) => page.locator('#looks iframe').nth(i).contentFrame();
  await expect(buttons.nth(2)).toBeVisible({ timeout: 15_000 });
  await buttons.nth(1).click();
  await expect(frame(1).locator('.glw-acts label input').nth(4)).toBeChecked({ timeout: 12_000 });
  await expect(buttons.nth(1)).toContainText('Noch mal', { timeout: 5000 });
  await expect(frame(1).locator('.touch')).toHaveCount(0);
  await buttons.nth(2).click();
  await expect.poll(() => frame(2).locator('.glw-acts__view').evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--p'))), { timeout: 14_000 }).toBeGreaterThan(0.5);
});

test('In den Fenstern der Landingpage steht der Umschalter der Demo nicht', async ({ page }) => {
  await page.goto('de/');
  await expect(page.locator('#window .pane iframe')).toHaveCount(2, { timeout: 15_000 });
  await page.locator('#looks').scrollIntoViewIfNeeded();
  await expect(page.locator('#looks iframe')).toHaveCount(3, { timeout: 15_000 });
  for (const frame of await page.locator('#window iframe, #looks iframe').all()) {
    await expect(frame.contentFrame().locator('main')).toHaveCount(1);
    await expect(frame.contentFrame().locator('.glw-looks').first()).toBeHidden();
  }
});

test('Beim Laden liegen Überschrift und Knöpfe auf jedem Gerät frei', async ({ page }) => {
  await page.route('**/demo/**', (route) => route.abort()); // die Demo im Fenster braucht es dafür nicht
  for (const path of ['', 'de/']) {
    for (const [width, height] of [[390, 844], [820, 1180], [1180, 820], [1440, 900], [2000, 1100]]) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const covered = await page.locator('.hero :is(h1, .lead, a)').evaluateAll(async (all) => {
        await Promise.all(document.querySelector('.hero')!.getAnimations({ subtree: true }).map((a) => a.finished));
        return all.filter((el) => { const { left, top, width: w, height: h } = el.getBoundingClientRect(); return [0.1, 0.5, 0.9].some((k) => { const hit = document.elementFromPoint(left + w / 2, top + h * k); return !hit || !(el.contains(hit) || hit.contains(el)); }); }).map((el) => el.textContent!.trim());
      });
      expect(covered, `${path || 'en'} bei ${width} × ${height}`).toEqual([]);
    }
  }
});

for (const { lang, root, find } of LANGS) {
  test(`${lang}: Die Suche liest die Doku und findet darin`, async ({ page }) => {
    await page.goto(root);
    await page.keyboard.press('ControlOrMeta+k');
    await page.locator('.search input').fill(find);
    await expect(page.locator('.search__list li a').first()).toHaveAttribute('href', /docs\.html#looks/);
  });
}

test('Thema: folgt beim ersten Besuch dem System und merkt sich die Wahl', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('de/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('.bar .daynight').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(demo(page).locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

/** Texte, die im HTML stehen und die niemand sieht. */
const hidden = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>(':is(.hero, .beats, .captions, .looks, .big > header, main) :is(h1, h2, h3, p, b, dd)')].filter((el) => {
  if (!el.textContent!.trim() || el.closest('.beats li:first-child, .on-phone, .by-night, .search, [hidden]')) return false;
  let opacity = 1;
  for (let x: HTMLElement | null = el; x; x = x.parentElement) opacity *= Number(getComputedStyle(x).opacity);
  const { width, height } = el.getBoundingClientRect();
  return opacity < 0.5 || !width || !height;
}).map((el) => `${el.tagName} ${el.textContent!.trim().slice(0, 40)}`));

test('Mit reduzierter Bewegung steht alles untereinander', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto('de/');
  expect(await hidden(page)).toEqual([]);
  expect((await page.locator('#show').boundingBox())!.height).toBeLessThan(2400);
  await expect(page.locator('#window')).toBeVisible();
  await expect(page.locator('.use a:visible')).toHaveCount(7);
  await expect(page.locator('.use__lens')).toBeHidden();
});

test.describe('Ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('steht alles untereinander, und die drei Fassungen sind verlinkt', async ({ page }) => {
    for (const { root } of LANGS) {
      await page.goto(root);
      expect((await page.locator('#show').boundingBox())!.height).toBeLessThan(2400);
      await expect(page.locator('#window')).toBeVisible();
      for (const text of await page.locator('.beats li:not(:first-child) h2, .captions b:not(.on-phone)').all()) await expect(text).toBeVisible();
      await expect(page.locator('.look a')).toHaveCount(4); // dazu die Tischlerei
      await expect(page.locator('.use a:visible')).toHaveCount(7);
    }
  });
});

test('Unbekannte Adressen: Überall hängt die Suchmeldung, und jeder Zettel führt irgendwohin', async ({ page }) => {
  // GitHub Pages kennt nur die 404.html im Hauptverzeichnis. Bis 1.15.0 lag sie nur unter /demo/, und live kam die von GitHub.
  for (const [path, title, home] of [['demo/weg', 'Diese Seite', '/demo/'], ['demo/en/tief/weg.html', 'This page', '/demo/en/'], ['weg', 'This page', '/'], ['de/weg', 'Diese Seite', '/de/']]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
    await expect(page.locator('.glw-lost h1:visible'), path).toHaveText(title);
    await expect(page.locator('.glw-lost__path:visible')).toHaveText(`/${path}`);
    const strips = await page.locator('.glw-lost__strips a:visible').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).getAttribute('href')!));
    expect(strips[0], path).toBe(home);
    for (const strip of strips) {
      const [target, id] = strip.split('#'), there = await page.request.get(target);
      expect(there.status(), strip).toBe(200);
      if (id) expect(await there.text(), strip).toContain(`id="${id}"`);
    }
  }
});

test('Zahlen mit Beleg: Sektionen, Skriptgröße, Prüfungen und Version stimmen', async ({ page }) => {
  // Sektionen: eine je Datei, dazu Blog und Fehlerseite. Keine Sektionen sind Zeichen, Umschalter, Wand, Gerüst und die Seite hinter einer Referenz.
  const parts = readdirSync('src/components').filter((name) => name.endsWith('.astro') && !/^(BrandMark|LanguageSwitcher|Wall|Story|CasePage)\./.test(name)).length + 2;
  // Skripte der größten Fassung, gepackt
  const scripts: Promise<Buffer>[] = [];
  page.on('response', (r) => { if (r.url().endsWith('.js')) scripts.push(r.body()); });
  await page.goto('demo/scene/', { waitUntil: 'networkidle' });
  const kb = (await Promise.all(scripts)).reduce((sum, body) => sum + gzipSync(body).length, 0) / 1024;
  // Prüfungen: so viele, wie laufen. Einzelne überspringen sich am Telefon oder am Schreibtisch.
  const total = Number(/Total: (\d+)/.exec(execSync('npx playwright test --list', { encoding: 'utf8' }))![1]);
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));

  for (const path of ['', 'de/']) {
    await page.goto(path);
    const [sections, , size, checks] = await page.locator('#facts b').allTextContents();
    expect(Number(sections), `${path} Sektionen`).toBe(parts);
    expect(Math.abs(parseFloat(size.replace(',', '.')) - kb), `${path} ${size} gegen ${kb.toFixed(2)} KB`).toBeLessThan(0.15);
    expect(Number(checks), `${path} Prüfungen`).toBeLessThanOrEqual(total);
    expect(Number(checks), `${path} Prüfungen`).toBeGreaterThan(total - 8);
    await expect(page.locator('.bar')).toContainText(`v${version}`);
    await page.goto(`${path}docs.html`);
    await expect(page.locator('.docs-sidebar__version')).toHaveText(`v${version}`);
  }
  for (const file of ['README.md', 'README.de.md']) {
    const text = readFileSync(file, 'utf8');
    expect(text).toContain(`sections-${parts}-`);
    expect(text).toContain(`version-${version}-`);
    expect(text).toContain(`changelog-v${version}-`);
  }
});
