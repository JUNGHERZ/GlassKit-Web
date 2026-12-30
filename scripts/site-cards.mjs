/**
 * GlassKit-Web only: erzeugt die Bilder für README und geteilte Links aus der
 * laufenden Demo, je Sprache, das README-Bild hell und dunkel:
 *
 *   npm run build && node scripts/site-cards.mjs
 *
 * Danach ansehen und committen: site/site/{readme,looks,social}-*.jpg und
 * public/og.png. In abgeleiteten Projekten zusammen mit site/ löschen.
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import sharp from 'sharp'; // kommt mit Astro
import { chromium } from '@playwright/test';

const PORT = 4329, home = `http://localhost:${PORT}`;
const server = spawn(process.execPath, ['scripts/assemble-site.mjs', '--serve', String(PORT), '_cards'], { stdio: 'ignore' });
const up = async () => { for (let i = 0; i < 50; i += 1) { try { if ((await fetch(home)).ok) return; } catch { /* noch nicht */ } await new Promise((r) => setTimeout(r, 100)); } throw new Error('Server startet nicht'); };
const cube = /<svg class="cube".*?<\/svg>/s.exec(readFileSync('site/index.html', 'utf8'))[0];
const WORDS = {
  de: ['Ganze Websites <br>aus Glas', '29 Sektionen in drei Fassungen. Astro-Vorlage, zweisprachig, hell und dunkel.', ['Ruhig', 'Mit Foto', 'Als Bühne'], ''],
  en: ['Whole websites <br>made of glass', '29 sections in three looks. An Astro template in two languages, light and dark.', ['Calm', 'With a photo', 'As a stage'], 'en/'],
};
const card = (lang, theme, wide, title) => {
  const [head, text, looks, path] = WORDS[lang];
  return `<!DOCTYPE html><html lang="${lang}" data-theme="${theme}"><head><meta charset="utf-8"><link rel="stylesheet" href="/site/glasskit.min.css"><link rel="stylesheet" href="/site/site.css"><style>
    body { width: ${wide}px; height: ${title}px; overflow: hidden; --k: ${wide / 1440}; }
    .words { position: absolute; left: calc(52px * var(--k)); top: 50%; translate: 0 -52%; width: calc(${wide === 1440 ? 470 : 500}px * var(--k)); display: grid; gap: calc(18px * var(--k)); }
    .brand { display: flex; align-items: center; gap: 12px; font-size: calc(23px * var(--k) + ${wide === 1440 ? 0 : 3}px); font-weight: 700; color: var(--gl-color-text-heading); } .brand svg { width: calc(34px * var(--k)); height: calc(34px * var(--k)); }
    h1 { font-size: calc(${wide === 1440 ? 62 : 69}px * var(--k)); font-weight: 740; letter-spacing: -.045em; line-height: 1.02; text-wrap: initial; }
    p { font-size: calc(${wide === 1440 ? 22.5 : 25.5}px * var(--k)); line-height: 1.45; color: var(--gl-color-text-muted); }
    .looks { display: flex; justify-self: start; padding: 5px; border-radius: 17px; border: 1px solid var(--line); background: var(--code-ground); font-size: calc(${wide === 1440 ? 18 : 20.5}px * var(--k)); font-weight: 600; white-space: nowrap; } .looks span { padding: .55em .95em; border-radius: 12px; } .looks span:last-child { background: var(--gl-surface-5); box-shadow: var(--gl-shadow-btn); }
    [data-theme="dark"] .looks span:last-child { background: rgba(255,255,255,.16); }
    .screen { position: absolute; overflow: clip; -webkit-mask: linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0); } iframe { border: 0; transform-origin: 0 0; display: block; }
    .window { position: absolute; left: ${wide * .395}px; top: ${title * .1}px; border-radius: 18px; overflow: clip; background: ${theme === 'dark' ? '#38322c' : '#fbfaf7'}; box-shadow: 0 0 0 1px var(--line), 0 50px 100px -30px rgba(45,30,15,.55); } .window i { display: block; height: 34px; background: radial-gradient(circle, #ff6a5e 5px, transparent 5.6px) 12px 0 / 20px 34px no-repeat, radial-gradient(circle, #f9bf3b 5px, transparent 5.6px) 31px 0 / 20px 34px no-repeat, radial-gradient(circle, #39c750 5px, transparent 5.6px) 50px 0 / 20px 34px no-repeat; } .window .screen { position: relative; }
    .phone { position: absolute; right: ${wide * .02}px; top: ${title * .175}px; padding: 10px; border-radius: 54px; background: #101214; box-shadow: 0 0 0 1.5px #56595f, 0 40px 80px -24px rgba(20,14,8,.65); } .phone .screen { position: relative; border-radius: 44px; }
  </style></head><body><div class="ground glass-ground"></div>
  <div class="words"><span class="brand">${cube}GlassKit Web</span><h1>${head}</h1><p>${text}</p><span class="looks">${looks.map((l) => `<span>${l}</span>`).join('')}</span></div>
  <div class="window"><i></i><div class="screen" style="width:${wide * .555}px;height:${title * .7}px"><iframe id="desk" src="/demo/${path}scene/" width="1340" height="${Math.round(title * .7 / (wide * .555 / 1340))}" style="transform:scale(${wide * .555 / 1340})"></iframe></div></div>
  <div class="phone"><div class="screen" style="width:${title * .345}px;height:${title * .735}px"><iframe id="phone" src="/demo/${path}scene/" width="390" height="831" style="transform:scale(${title * .345 / 390})"></iframe></div></div>
  </body></html>`;
};
try {
  await up();
  // Mit Grafikkarte: Ohne sie lässt Chromium bei doppelter Auflösung unter dem Glas scharfe Reste stehen.
  const browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
  const shoot = async (file, width, height, html, prepare, type = 'jpeg') => {
    const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 })).newPage();
    await page.route('**/__card', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
    await page.goto(html ? `${home}/__card` : `${home}/demo/scene/`, { waitUntil: 'load' });
    await prepare(page);
    await page.waitForTimeout(1600);
    // Doppelt aufgenommen, einfach gespeichert: So bleibt kleine Schrift sauber.
    const picture = sharp(await page.screenshot()).resize(width, height);
    const { size } = await (type === 'png' ? picture.png({ palette: true, quality: 92, effort: 10 }) : picture.jpeg({ quality: 86, mozjpeg: true })).toFile(file);
    console.log('✓', file, Math.round(size / 1024), 'KB');
    await page.context().close();
  };
  const dress = (day, night) => async (page) => {
    for (const [id, theme] of [['desk', day], ['phone', night]]) await page.locator(`#${id}`).evaluate(async (frame, [id, theme]) => {
      const { contentDocument: doc, contentWindow: win } = frame;
      doc.documentElement.dataset.theme = theme;
      doc.head.append(Object.assign(doc.createElement('style'), { textContent: 'html{scroll-behavior:auto!important;scrollbar-width:none}::-webkit-scrollbar,.glw-looks{display:none!important}.glw-streak::before{content:none!important}*{transition:none!important}' }));
      if (id === 'phone') { doc.querySelector('[data-year]').checked = true; doc.querySelector('#plan-plus').checked = true; win.scrollTo(0, doc.querySelector('.glw-pick__room').getBoundingClientRect().top + win.scrollY + 385); }
    }, [id, theme]);
  };
  const jobs = [];
  for (const lang of ['de', 'en']) {
    for (const theme of ['light', 'dark']) jobs.push([`site/site/readme-${lang}-${theme}.jpg`, 1440, 762, card(lang, theme, 1440, 762), dress(theme, theme === 'light' ? 'dark' : 'light')]);
    jobs.push([`site/site/social-${lang}.jpg`, 1200, 630, card(lang, 'light', 1200, 630), dress('light', 'dark')]);
  }
  for (const job of jobs) await shoot(...job);
  // Die drei Fassungen nebeneinander, fürs README
  const looks = (lang, theme) => `<!DOCTYPE html><html lang="${lang}" data-theme="${theme}"><head><meta charset="utf-8"><link rel="stylesheet" href="/site/glasskit.min.css"><link rel="stylesheet" href="/site/site.css"><style>
    body { width: 1440px; height: 452px; overflow: hidden; } .row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; padding: 28px 28px 0; }
    figure { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; margin: 0; } .screen { height: 340px; border-radius: 18px; overflow: clip; box-shadow: 0 0 0 1px var(--line), 0 30px 60px -26px rgba(45,30,15,.55); -webkit-mask: linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0); } iframe { border: 0; width: 1300px; height: 987px; transform: scale(.3446); transform-origin: 0 0; }
    figcaption { font-size: 23px; font-weight: 680; letter-spacing: -.015em; text-align: center; color: var(--gl-color-text-heading); }
  </style></head><body><div class="ground glass-ground"></div><div class="row">${['', 'photo/', 'scene/'].map((look, i) => `<figure><div class="screen"><iframe src="/demo/${WORDS[lang][3]}${look}"></iframe></div><figcaption>${WORDS[lang][2][i]}</figcaption></figure>`).join('')}</div></body></html>`;
  for (const lang of ['de', 'en']) for (const theme of ['light', 'dark']) await shoot(`site/site/looks-${lang}-${theme}.jpg`, 1440, 452, looks(lang, theme), async (page) => {
    for (const [i, frame] of (await page.locator('iframe').all()).entries()) await frame.evaluate((el, [theme, i]) => {
      const { contentDocument: doc, contentWindow: win } = el;
      doc.documentElement.dataset.theme = theme;
      doc.head.append(Object.assign(doc.createElement('style'), { textContent: 'html{scroll-behavior:auto!important;scrollbar-width:none}::-webkit-scrollbar,.glw-looks{display:none!important}.glw-streak::before{content:none!important}*{transition:none!important}' }));
      if (i === 2) doc.querySelector('.glw-rise__copy').style.visibility = 'hidden'; // hinter dem Gerät
      win.scrollTo(0, [0, 0, 640][i]);
    }, [theme, i]);
  });
  // Das Bild der Demo selbst: ihr Hero am Abend
  await shoot('public/og.png', 1200, 630, '', async (page) => { await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.head.append(Object.assign(document.createElement('style'), { textContent: '.glw-looks,.glw-header__actions,.glw-nav,.glw-seg{display:none!important}.glw-streak::before{content:none!important}.js .glw-rise__device{--from:76svh!important}' })); }); }, 'png');
  await browser.close();
} finally { server.kill(); }
