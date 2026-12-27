---
name: glasskit-web
description: AI reference for GlassKit Web — an Astro starter for glassmorphism marketing sites that address B2C and B2B audiences from one codebase. Use this whenever building a new website from this template or converting an existing site to it. For GlassKit component markup (glass-* classes), always consult the GlassKit SKILL.md as well.
---

# GlassKit Web – AI Reference

Astro 5 starter for marketing/landing websites in the GlassKit design language
(glassmorphism, dark/light, orange primary). One codebase serves **two audiences**
(B2C and B2B) via a runtime switch. Demo brand "LUMEN" — every piece of copy is a
placeholder meant to be replaced per project.

**Layering — know which reference to use:**

| Layer | Prefix | Source | Reference |
|---|---|---|---|
| Design tokens + UI components | `glass-*`, `--gl-*` | npm `@jungherz-de/glasskit` (never edit) | [GlassKit SKILL.md](https://github.com/JUNGHERZ/GlassKit/blob/main/SKILL.md) |
| Site/section layer (this repo) | `glw-*` | `src/styles/site.css` | this file |

## 1. File Responsibilities

```
site/                   Product landing page + docs of GlassKit Web itself
                        (static HTML, deployed at the domain root; the demo
                        builds to /demo/). NOT part of the template — DELETE
                        this directory when deriving a project (§5 step 1).
astro.config.mjs        site + base. This repo: base '/demo/' (demo lives next
                        to the landing page). Fork → change base to
                        '/<repo-name>'. Custom domain → remove base, set site,
                        add public/CNAME.
src/data/site.ts        siteName, titles, repoUrl + base/href() link helper +
                        languages[] (i18n opt-in) with pathLang()/localeHref().
src/styles/site.css     ALL custom CSS (global). glw-* classes, --gl-* tokens only.
src/styles/brand.css    Per-project brand overrides (--gl-* tokens ONLY, loads last).
                        This is THE place for client colors — never edit glasskit.css
                        or recolor glw rules. Ships with commented example themes.
src/scripts/site.js     Behavior: theme toggle, audience switch, reveal, tilt.
                        Progressive enhancement — pages must work without it.
src/layouts/BaseLayout.astro  <head>, CSS imports (GlassKit BEFORE site.css),
                        bootstrap <script is:inline>, glass-bg wrapper, skip link,
                        header/footer and the page's only <main id="main"> around
                        the slot (§3 Landmarks).
src/components/*.astro  One file per section. Copy lives HERE, next to its markup.
                        Repeated structures (features, stats, plans) are frontmatter
                        const arrays rendered with .map().
src/components/en/      English language branch of the same sections (i18n opt-in;
                        same structure, translated copy). See §3b.
src/pages/en/           English pages under /en/ (same slugs as the default language).
src/assets/flags/       circle-flags language SVGs (MIT) for the 3+-language switcher.
src/pages/*.astro       File routing. index.astro composes the one-pager.
                        404.astro → dist/404.html (served by GitHub Pages).
src/content.config.ts   Blog collection schema (title, description, pubDate, author).
src/content/blog/*.md   Blog posts (Markdown). OPT-IN feature — see removal note below.
src/pages/blog/         index.astro (overview) + [slug].astro (article via glw-prose).
src/pages/rss.xml.ts    RSS feed from the blog collection (base-safe links).
src/pages/robots.txt.ts Generates robots.txt from site+base (fork-safe).
                        Note: ignored by crawlers on github.io/<repo>/ project
                        pages (not at domain root); effective with custom domain.
src/pages/llms.txt.ts   llms.txt (llmstxt.org): curated Markdown index for AI
                        assistants, generated from site.ts + blog collection +
                        languages[]. The page notes in mainPages[] are copy —
                        adjust per project. Honest scope: AI search crawlers
                        ignore the file today, AI coding assistants do fetch
                        it; same domain-root caveat as robots.txt.
public/og.png           Social preview image (1200×630) — replace per project.
playwright.config.ts    Smoke-test config. baseURL/webServer derive from astro.config.mjs
                        (fork-safe); webServer rebuilds before preview (stale-dist guard).
tests/smoke.spec.ts     CI smoke tests — run as the "test" job in deploy.yml before
                        deploy; a red suite blocks the release.
scripts/check-*.mjs     Guards that tie site.css to the installed GlassKit. `npm run check`
                        runs both — first step of `npm test` and its own CI step:
                        check-light-mirror.mjs (`check:tokens`) diffs the no-JS light
                        mirror (§3), including its surface-preset rules, against
                        GlassKit and prints the lines to add or replace — and checks
                        that every value brand.css sets for the light theme has its
                        no-JS twin (either quote style, :root/html forms; a light
                        rule it cannot place on the root fails); check-markup.mjs (`check:markup`) finds glw override
                        classes whose GlassKit base class is missing in the markup (§4),
                        any `<main>` outside the layout (§3 Landmarks), icons of
                        primary buttons that do not say whether they are solid or an
                        outline (§4), glw classes left without a CSS rule, the sign
                        of an overwritten site.css (§7 step 4), panes of glass not
                        built like GlassKit's cards, and headings in the footer that
                        skip a level (both §4).
                        Project-neutral tooling — derived projects take them as-is (§7).
```

## 2. Section Catalog (compose in `src/pages/index.astro`)

| Component | Purpose | Notes |
|---|---|---|
| `SiteHeader` | Fixed glass nav: brand, anchors, theme toggle, CTA, mobile menu | Rendered by BaseLayout. Nav links exist TWICE: desktop `.glw-nav` and the `<details id="mobileNav">` overlay panel — always update both. Mobile menu opens/closes natively without JS (details/summary); site.js adds focus trap, ESC, scroll lock. The CTA is one link per audience (`.only-b2c` → pricing, `.only-b2b` → contact), in the header and again in the menu; below 900 px the header one hides via `.glass-btn.glw-header__cta` (§4: two classes). Up to 380 px the language pill shows only the other language, up to 345 px the theme toggle gives way and the theme follows the system, so that the menu button stays on the screen |
| `Hero` | Audience switch + headline pair + CTAs + decorative device panel | The device panel is a mini component showcase (aria-hidden); swap its content to match the product. 3D tilt is OPT-IN: `glw-hero__visual--tilt` + `data-tilt` on the visual (default ON in the demo; remove both for a flat panel). Icons in the primary buttons are lines, as in every other button (§4) |
| `HeroEditorial` | ALTERNATIVE hero: typographic, single-column, no device panel | For service providers/agencies without a product UI (fastest LCP). Swap for `Hero` in index.astro; ships without the audience switch (add `.only-*` pairs if needed). Services badges + stat line are placeholders |
| `LogoStrip` | Social proof wordmarks | Text-only, styled via `glw-wordmark--*` variants |
| `Features` | 3-column glass card grid | Edit the `features[]` array (icon = inline outline SVG string, 24 viewBox) |
| `Bento` | Multi-column feature cards, each with an embedded mini visualization in a media slot | Built from GlassKit/glw components (badges, progress, search, `glw-node`, avatars) instead of images — see §2b. Media slots are decorative (aria-hidden); column widths via `--wide`/`--narrow` (7/5 of 12) |
| `Process` | Numbered how-it-works steps | `steps[]` array; numbering is honest here (real sequence) — don't add numbers to non-sequential sections |
| `Flow` | Embedded process visualization: sources → core → targets | Glass nodes (DOM) over an SVG with connector paths + traveling data points (`animateMotion`, no JS). Diagram is decorative (aria-hidden) — the message lives in the lead. See §2b |
| `Showcase` | 3D-tilted "spatial" glass window (visionOS look) | Decorative; parallax via `data-tilt` (generic mechanism in site.js) |
| `Stats` | 4 KPI figures, typographic | `stats[]` array; keep `tabular-nums` styling |
| `Cases` | Success stories / references | `cases[]` array: metric (gradient number) + label + text + client name |
| `Team` | People grid with initials avatars | `team[]` array; no photos in the template — replace avatars per project or drop the section |
| `Pricing` | Two plan grids, one per audience | `plansB2C[]` / `plansB2B[]`; `hot: true` highlights one plan |
| `Quote` | Serif testimonial, one per audience | Paired `.only-b2c` / `.only-b2b` blocks |
| `Faq` | GlassKit accordion + FAQPage JSON-LD | Edit the `faqs[]` array; `audience: 'b2c'\|'b2b'` marks audience-specific questions. JSON-LD mirrors the default (no-JS) view: general + B2C only. Toggle handled by site.js; without JS all answers render expanded — site.css undoes GlassKit's collapse in both forms (grid rows since 1.30, `max-height` before), and the smoke test checks every answer of the default view, not only the first, which is open in the markup |
| `LanguageSwitcher` | Language switcher in the header actions | Renders nothing with 1 language, a "DE \| EN" segmented pill with exactly 2, a details-based flag dropdown with 3+. Entries are LINKS to the equivalent page in the target language — never a JS toggle |
| `Contact` | Contact form (`id="kontakt"` — nav/footer link here) | Endpoint configured in `site.ts` (`contactForm`); empty endpoint = demo mode. Honeypot field `botcheck`, required consent checkbox linking to `/datenschutz/`, B2B-only company field. With JS: fetch + inline `glass-status`; without JS: native POST to the endpoint. A click handler on the submit button shows `data-msg-invalid` when `checkValidity()` fails — a persistent, translatable message alongside the transient native bubble (with GlassKit ≤ 1.6.3 this was mandatory: the 0×0 hidden checkbox input gave the bubble no anchor, silently blocking the submit; fixed upstream in 1.6.4). While a message is on its way a ring turns in the submit button (`aria-busy`, GlassKit 1.47; it waits 150 ms since 1.50) and site.js stops a second submit — never `disabled`, the browser takes the keyboard focus from such a button for good |
| `CtaBanner` | Closing call-to-action panel | Warm border (`--gl-border-warm`) |
| `SiteFooter` | Link columns, newsletter dummy, legal links | Rendered by BaseLayout. Column titles are `<h2 class="glw-footer__title">` (§4) |
| `glw-page` + `glw-prose` | Plain text subpage (Impressum/Datenschutz pattern) | See `src/pages/impressum.astro`. The container carries `glass-prose glw-prose`: GlassKit's `.glass-prose` (≥ 1.14.0) styles the running text, `.glw-prose` only overrides column width, heading size and muted paragraphs |

Section skeleton (every section follows this):

```html
<section class="glw-section" id="anchor-id">
  <div class="glw-container">
    <div class="glw-center reveal">
      <span class="glw-eyebrow">Eyebrow label</span>
      <h2 class="glw-h2">Headline.</h2>
      <p class="glw-lead">Subline.</p>
    </div>
    <!-- section body -->
  </div>
</section>
```

### 2b. Embedded visualizations (build, don't screenshot)

Whenever a task calls for "more visuals" — product depictions, process flows,
architecture derivations, integration overviews — build them from DOM/SVG
instead of images. Rationale: glassmorphism cannot be screenshotted
(`backdrop-filter` needs the live page background), DOM visuals inherit
tokens/theme/rebranding for free, and they cost no LCP.

Building blocks, in escalating order:

1. **Component collage** — GlassKit components arranged decoratively
   (`Hero` device panel pattern). For product/app depictions.
2. **Feature cards with media slots** — `Bento` pattern: `.glw-bento__media`
   (fixed height, sunken glass surface) holding a small built visualization
   per card — a `glw-node` with orbiting badges, avatars + `glass-progress`,
   a `glass-search` mock (use a `<span class="glass-input">`, never a real
   input — decorative), a badge chain with arrows. For feature highlights.
3. **Tilt/parallax** — `data-tilt` on any element + base angles in CSS via
   `calc(<base> + var(--tilt-dx/dy, 0deg))`; site.js sets the deltas on
   pointermove (fine pointers only, disabled with reduced motion).
   Used by `Showcase` (`.glw-window`) and the hero tilt opt-in.
4. **Flow diagram** — `.glw-flow` box (fixed `aspect-ratio`, `min-width`,
   horizontal scroll inside `.glw-flow-scroll`), `.glw-node` glass nodes
   positioned absolutely in % (SVG coordinate ÷ 10 and ÷ 4.6 for a
   1000×460 viewBox), connector `<path>`s + `.glw-flow__pulse` circles with
   SMIL `animateMotion`. No JS; reduced motion hides the pulses via CSS
   (SMIL can't be paused from CSS). Adapt the `Flow` section rather than
   building from scratch; give path/mpath ids a `glwFp` prefix per page to
   avoid collisions.

Rules: diagrams are decorative (`aria-hidden`) with the message in the
section lead; never introduce raster/stock imagery for these purposes.

### 2c. GlassKit building blocks vs. the glw layer

GlassKit keeps growing (45 components since 1.44, plus the droplet module in 1.27). Before adding a `glw-` block,
check whether GlassKit already has it — and know where the website layer stays
separate on purpose:

| GlassKit | Use in a website for | Not for — the template keeps its own |
|---|---|---|
| `.glass-prose` (1.14) | All running text — the template builds on it (`glass-prose glw-prose`) | — |
| `.glass-table` (1.14) | Comparison tables (plan matrix, spec sheet) inside a section. Since 1.32 also sorting (`__sort`), a sticky header (`.glass-table-wrap--sticky`) and cards on narrow screens (`--list` with `data-label`) | — |
| `.glass-breadcrumbs` (1.32) | The path on deep pages, e.g. blog → category → article: a `<nav>` around an `<ol>`, the current level as text with `aria-current="page"` | — |
| `.glass-badge--warning` (1.18) | A third tone for "beta", "limited", "pending" chips | — |
| `.glass-badge--md` (1.33) | A chip to choose with, e.g. a blog tag filter: 36 px high | — |
| `.glass-badge--tone` with `--gl-badge-tone` (1.42) | Chips in a colour of the project's own for kinds that are no states: blog categories, service lines, teams. Any tone reads 4.5:1 in both themes without a text colour per tone | — |
| `.glass-btn--icon` (1.42) | A square button for an icon alone, e.g. share or close; give it an `aria-label` | — |
| `.glass-status--info`, `--success`, `--warning`, `--error` and `--sm` (1.43) | A hint in a state's colour in a section or under a field: tinted box, coloured icon, text at 5:1 | `Contact`'s result keeps `.glw-status--success` / `--error`, a border and an icon in the state colour on the plain status. GlassKit's tones would tint the whole box, a visible change; site.js sets the class names |
| `.glass-code` (1.44) | A command, an embed snippet or a webhook body to copy, in a blog post or on a docs page: a `<figure>` with a caption and a copy button | — |
| `.glass-pager` (1.44) | The foot of a long blog index or list: the range, the pages, previous and next | — |
| `.glass-modal--media` (1.43) | A picture shown whole over the page, e.g. a gallery's lightbox | — |
| `.glass-theme-toggle` with `.icon-auto` and `data-theme-mode="auto"` (1.41) | A third state that shows the page follows the system | The template's toggle has two states and starts from the system preference; a third needs the script from GlassKit's SKILL.md and a change to the bootstrap in BaseLayout |
| `.glass-list--grid` (1.34) | Tiles side by side: link tiles, opening hours | The card grids of `Features` and `Cases`: full cards with their own copy, not list rows |
| `.glass-avatar` (early) | Real team photos (`<img>` inside, `object-fit: cover`), neutral initials on glass; any size through `--gl-avatar-size` (1.37) | LUMEN's `.glw-avatar`: initials on a filled brand gradient, a different look rather than a variant — swap to `.glass-avatar` when a project brings photos |
| `.glass-segmented` (1.15) | A small exclusive choice in content, e.g. monthly / yearly pricing. `--droplet` (1.27) adds the iOS-26 fluid selection; its motion comes from the optional module: `import { attachDroplets } from '@jungherz-de/glasskit/glasskit-droplet.js'` in site.js, then `attachDroplets()` — without it the row keeps its plain look | The hero's audience switch `.glw-seg`: its two long labels wrap inside the pill on narrow phones, while `.glass-segmented` keeps items on one line — at 320 px the second option would run past the edge, droplet or not. The language pill `.glw-lang` is made of **links** (`aria-current`), and `.glass-segmented` styles only `aria-pressed` buttons |
| `.glass-steps` (1.15) | Progress through a multi-step form | The `Process` section (`.glw-steps`): a marketing sequence of cards, not a progress state |
| `.glass-empty` (1.15) | Empty states, e.g. a blog filter with no hits | The 404 page: an editorial text page with two actions |
| `.glass-toast` + `__action` / `__close` (1.19) | JS-driven transient notices; `popover="manual"` (1.39) lifts one above an open modal or sheet | Form results: `Contact` keeps the inline `glass-status` next to the form — it persists and needs no JS to be read |
| `.glass-menu` (1.32) | The panel of a small dropdown: the template's flag menu for 3+ languages builds on it (`glass-menu glw-langmenu__panel`, its links `glass-menu__item`) | — |
| `.glass-sheet` (1.15) | App-like bottom sheets | The mobile menu: `<details>`-based, must work without JS |
| `.glass-input-wrap` + `__prefix` / `__suffix` (1.22) | A unit, icon or button inside a field: price calculator, newsletter field with a send icon | — |
| `.glass-skeleton` (1.14), `.glass-calendar`, `.glass-date-strip`, `.glass-image-picker` (1.16), `.glass-tooltip`, `.glass-tree` (1.32), `.glass-input-group--label-end` and `__counter` (1.33, 1.37), `.glass-accordion__summary` and settings rows through `--label-start` + `--full` on toggle, checkbox and radio (1.39), `.glass-menu--columns`, `.glass-list__fold`, `.glass-textarea-wrap`, `.glass-table--sticky-first` and row selection (1.42), list cards and stacked rows, `.glass-dropzone` (1.43), `.glass-month`, `.glass-split`, `.glass-chip-field`, the small figures `.glass-distribution`, `.glass-meter`, `.glass-columns` and `.glass-figure-line` (1.44), `.glass-btn--danger` and `.glass-list--pill` (1.50) | Rarely on a static marketing site — app territory (GlassKit Elements) | — |

If a "not for" case changes upstream (e.g. `.glass-segmented` learns links or
wrapping labels), migrate per the rule in §4 and register the pair in
`scripts/check-markup.mjs`.

## 3. Core Mechanics

**Audience (B2C/B2B):** `data-audience="b2c|b2b"` on `<html>`, set by the bootstrap
script and the `[data-audience-btn]` segmented control. Content variants are sibling
elements with `.only-b2c` / `.only-b2b`. Without JS, B2C is shown (CSS
`:root:not([data-audience="b2b"]) .only-b2b { display: none }`). Keep copy pairs
adjacent in markup. B2C speaks "du", B2B speaks "Sie".

**Theme:** `data-theme="dark|light"` on `<html>`. Bootstrap sets it from the OS
preference before first paint; `#themeToggle` flips it. A no-JS CSS fallback block in
site.css mirrors the light tokens — never delete it. It mirrors only the tokens whose
light value differs from the dark one, and it drifts silently: tokens added to
GlassKit's `[data-theme="light"]` block are missing here and fall back to their dark
value in the no-JS/OS-light path (that is how 1.7.0's `--gl-state-scrim` and
`--gl-color-*-on-surface` would have put dark badge ink into a light page). No browser
test covers that path, so `npm run check:tokens`
(`scripts/check-light-mirror.mjs`) compares the mirror against GlassKit on every
`npm test` and in CI, and prints the exact lines to add or replace. The block's
media query is `(prefers-color-scheme: light), print`, so a page printed without
JS is light too. A project that pins `data-theme` on `<html>` (one theme by brand
decision) needs no mirror — delete the block there; the guard sees the pinned
attribute and passes.

**Brand colours:** brand.css overrides tokens only. Since GlassKit 1.11 two lines
carry a brand (`--gl-color-primary`, `--gl-color-primary-dark`); mid tone, warm
border, focus glow and button glow are mixed from them. One `:root` block reaches
both themes, without JS too: the light mirror gives way to it since 1.10.0. A primary dark enough for
white button text is too dark as text on the dark theme — brand.css carries the
recipe: accent text at 18 % primary on white, gradient text 45 % → 25 % (measured
with `#c25028` on the default dark ground: 4.98–12.6:1 instead of 1.35–3.41:1).
Accent as text uses `--gl-color-primary-on-glass`, on a card since GlassKit 1.35 and
on the page since 1.48 (§4): the accent text with 55 % white in the dark theme, the
accent text in the light theme. The recipe needs no line for it; a project that sets
the token itself sets it in all three blocks, because `:root` also matches a light
page. The reverse case is GlassKit's own orange in the light theme, about 2.4:1 as
text: GlassKit leaves that to the brand, and brand.css carries the opt-in (badge ink
as accent text, gradient text from primary-dark, measured 4.72–6.12:1). White on
the accent fills reaches AA through GlassKit's `--gl-btn-primary-bg` and
`--gl-color-primary-fill` (1.32) without touching the accent itself.
The focus ring has a token of its own since GlassKit 1.40, `--gl-focus-ring`: solid,
derived from the brand, with `--gl-border-focus` and `--gl-shadow-focus` following it.
A brand needs no line for it. A colour of its own goes into `--gl-focus-ring`, solid
and at 3:1 or more, in all three blocks; brand.css has the example. A project that
still sets the other two tokens keeps the old tinted ring.
Every value brand.css sets for `[data-theme="light"]` needs its twin in brand.css's
no-JS block, or the dark value applies without JS — `npm run check:tokens` names
any that is missing or differs. It reads either quote style and the `:root`/`html`
forms, accepts any no-JS root rule that excludes `data-theme`, and fails on a
light rule it cannot place on the root (brand values belong on the root anyway).

**Glass and legibility (GlassKit 1.45 to 1.50):** three grounds, and a tone of
GlassKit's for the muted text on each. (1) The page: `--gl-color-text-muted`.
(2) Glass that rests in the page (cards, panes), and text as long as a lead or an
article: `--gl-color-text-muted-on-glass`, unset in the light theme, where muted
text reads 5:1 anyway. In the dark theme such a pane has to carry readable text
and still stand out from what it lies on. That takes three parts together
(GlassKit 1.48.1): white, `--gl-surface-1` or `-2`; a filter after the blur that
tames the page under it, `--gl-pane-dim`; and light along the edge,
`--gl-pane-edge` in the `box-shadow`, which shows the pane where the page is
brightest. GlassKit's cards, lists and fields bring all three. The site layer's
own panes (`.glw-lang`, `.glw-seg`, `.glw-device`, `.glw-bento__card`,
`.glw-window`, `.glw-node`, `.glw-stats`, `.glw-banner`) are built the same way,
the one with more white, `.glw-node--core`, with `--gl-pane-dim-deep` and the
light of a glowing card. What lies on a pane is a tray in it: darker than the
glass below, with hardly any white of its own and no edge (`--gl-nested-*`), as
`.glw-bento__media` and the card and the list in the hero's device panel. A form
goes on a `.glass-card`: its fields lie in wells there, and since 1.50 an empty one
has a paler placeholder, so that it does not look filled in. All
these tokens are unset in the light theme, and under forced colors the filter goes.
(3) What floats while content passes under it, here the header: it takes the glass
of GlassKit's bars (`--gl-float-dim-deep` after the blur), and gives its children
`--gl-color-text-muted-on-float` under the usual token names. That glass lies on
`.glw-header::before`, shown with `.is-scrolled` and always without JS. Keep
`backdrop-filter`, `filter`, an opacity below 1 and `view-transition-name` off the
header itself: each cuts the glass of its children (the flag menu) off from the
page, and a filter traps the mobile panel's `position: fixed` as well.
Measured on every visible text of the demo in the dark theme, the decorative
mockups included: all read 4.5:1 or more except white on the accent fills (primary
buttons, avatars), GlassKit's look. Measure the second half too, text can read well
on a card nobody sees: a strip just inside the edge of a pane against one just
outside, a colour difference (CIEDE2000) of 5 or more on the page and about 3 for
a tray, which is what GlassKit's own fields on a card reach. At about 1 the pane is gone. All that holds for GlassKit's background and
for grounds about as bright. A page that may be bright anywhere in the dark theme, a
photo or a strong brand colour, gives its cards the glass of what floats: one rule,
brand.css has the example. A page darker than GlassKit's needs nothing, its cards
come out lighter and stand out more. Whoever asks the system for less transparency
gets opaque surfaces by itself, without JS too, as long as a rule takes its colours
from the tokens; `data-surface="glass"` on `<html>` opts out.

**GlassKit presets:** `data-surface="solid"` (opaque surfaces, no blur, GlassKit
1.24) and `data-surface="tint"` (see-through tints of the text colour for a page
with a background of its own — brand colour, photo, pattern; 1.25) go on `<html>`
in BaseLayout, next to the `data-theme` the bootstrap sets. The glw layer follows
both without changes (measured: no element blurs, surfaces and shine follow the
tokens); `.glw-media` stays a fixed picture. Without JS there is no `data-theme`,
so the light mirror above would bring the glass back — the mirror therefore holds
GlassKit's light preset blocks as two more rules (`:root[data-surface=…]:not([data-theme])`),
dormant without the attribute and checked by the guard. A brand with a
background of its own sets `--gl-color-bg-dark` and `--gl-color-bg-mid` in
brand.css to it: opaque surfaces are mixed over the second, and what floats lies on
the first where there is no glass — with `solid` and `tint`, and for readers who
ask for less transparency. `data-density="compact"` (1.21) shrinks controls for app screens —
rarely right for a marketing page.

**Print:** paper is light, so site.js switches to the light theme on
`beforeprint` and back on `afterprint` (GlassKit 1.21.1's recipe; without JS the
mirror covers `print`). The skip link is hidden in print, and the fixed header
prints once, at the top of page 1 — browsers repeat `position: fixed` on every
page, so print sets `position: absolute`; that rule must stay after the
`.glw-header` rule (same specificity). Nobody scrolls or clicks on paper: every
`.reveal` block shows, and the print section of site.css (12h) opens every answer of
the FAQ, prints gradient text as a colour (browsers drop backgrounds, and with them
such text), scales the flow diagram to the sheet, and keeps cards whole and headlines
with their cards. A section of your own needs a line there if it has gradient text,
a fixed width, or a box that must not be cut. Check with Ctrl+P after design
changes, right after loading, without scrolling first — dark-only projects print
light as well, which is intended.

**Landmarks & skip link:** BaseLayout wraps every page in the one
`<main id="main" tabindex="-1">` and puts a skip link (`.glw-skip`, "Zum Inhalt
springen" / "Skip to content") in front of the header — the first tab stop,
visible only with keyboard focus, one Enter lands in the content instead of
ten header stops later (WCAG 2.4.1). Header and footer stay outside `<main>`;
they are landmarks of their own. Pages and components never add a `<main>` —
`npm run check:markup` names any it finds. The skip link is the secondary
button on an opaque plate (≥ 5:1 in both themes); the primary's white on orange
would miss AA. Its labels are the only copy in BaseLayout (`skipLabels`, §3b).

**Reveal/motion:** `.reveal` elements slide and fade in via IntersectionObserver
(only when `html.js` present). Stagger with inline `style="--d:.07s"`. The block
itself only moves; site.js fades what is in it, each pane on its own (`fadeIn`).
Below full opacity an element cuts the glass inside it off from the page, and in the
dark theme, where glass dims the page, the cards of a fading container jumped in tone
at the last moment (1.9.0, a colour difference of up to 4). The audience switch
fades the same way. So put `.reveal` on any container, with or without glass, and
never animate the opacity of one that holds glass yourself. `prefers-reduced-motion`
disables float/tilt/reveal — keep that media block intact.

**Page transitions:** cross-document view transitions are enabled CSS-only via
`@view-transition { navigation: auto }` (site.css). The header has no
`view-transition-name` on purpose: equal pixels stay equal while the page
cross-fades, and the name would cut the glass inside it off from the page (Glass
and legibility, above). Progressive enhancement — unsupported browsers navigate normally. Keep the
`navigation: none` override inside the reduced-motion block.
**Testing note:** in headless Chrome, click-initiated navigations stall on the
render-blocking transition (no compositor frames are produced) and the page
freezes — always run Playwright/automation with
`page.emulateMedia({ reducedMotion: 'reduce' })`, which routes through the
`navigation: none` override. Real, visible browsers are unaffected.
The repo's own smoke suite (`npm test`) enforces this in a `beforeEach`;
the `use.reducedMotion` config option alone is NOT enough — the test-runner
fixture context does not reliably apply it (observed with Playwright 1.61).
Tick GlassKit checkboxes, toggles and radios by role
(`getByRole('checkbox').check()`): since GlassKit 1.20 the invisible input lies
on top of the box and takes the click, so clicking `.glass-checkbox__box` fails
with "intercepts pointer events".

### 3b. i18n (opt-in) — language branches

Default language lives at the root, every additional language under `/<code>/`
as its OWN BRANCH: pages in `src/pages/<code>/`, section components in
`src/components/<code>/` (same structure, translated copy — the "copy next to
its markup" convention stays intact). Configured in TWO places that must match:
`languages[]` in `src/data/site.ts` and the `i18n` block in `astro.config.mjs`.
BaseLayout derives `<html lang>`, `og:locale` and hreflang alternates from the
URL; the sitemap gets xhtml:link alternates via its `i18n` option.

Rules for language branches:
- Same slugs in every language (`/en/impressum/`, not `/en/imprint/`) — keeps
  `localeHref()` mapping-free. Anchor IDs MAY be translated (they are copy);
  links inside a branch always carry the prefix: `href('/en/#pricing')`.
- Keep structure changes (new/removed/reordered sections) in sync across all
  branches — the smoke tests catch missing pages, not missing sections.
- Pages without a translation (blog, 404) pass `translated={false}` to
  BaseLayout: no hreflang is emitted, the switcher links to the target
  language's home page instead, and BaseLayout renders BOTH header/footer
  pairs, each wrapped in `.glw-i18n .glw-i18n--<code>`. The blog appears only
  in the default language (no blog link in EN header/footer).
- The 404 is ONE file for every path (GitHub Pages serves dist/404.html under
  /en/… too), so 404.astro also renders its content once per language as
  `.glw-i18n--<code>` branches. The bootstrap script sets `data-path-lang` on
  `<html>` from the URL before first paint; CSS in site.css shows only the
  matching branch (no JS → default language). The build URL is always /404/,
  so the switcher can't derive the branch language from the URL — the
  SiteHeaders pass it via the `current` prop of LanguageSwitcher.
- Contact form status messages travel as `data-msg-*` attributes on the form
  (site.js reads them; German fallbacks live in site.js) — including
  `data-msg-invalid`, shown when native validation blocks the submit.
- Header/Footer are part of each branch (nav labels are copy); BaseLayout picks
  the pair by locale — a new language adds one more branch there, plus its
  skip-link label in `skipLabels` and a `.glw-i18n--<code>` skip link next to
  the header's on untranslated pages (missing labels fall back to English).
- Right-to-left languages: GlassKit mirrors itself under `dir="rtl"` since 1.20;
  the glw layer does not yet — about two dozen physical `left`/`right` values
  (positions, the article list indent and quote rule, tilt angles) need
  logical properties before an RTL branch ships.

**Add a language:** extend `languages[]` + astro.config locales; copy
`src/components/en/` + `src/pages/en/` to the new code and translate; add the
branch to BaseLayout's header/footer pick AND its dual-render block for
untranslated pages, a content branch to 404.astro, and a `.glw-i18n--<code>`
rule to site.css; with 3+ languages drop the matching
circle-flags SVG (repo: HatScripts/circle-flags, `flags/language/`) into
`src/assets/flags/` — the switcher becomes a flag dropdown automatically.
**Remove i18n** (single-language project): delete `src/pages/en/`,
`src/components/en/`, `src/assets/flags/`, `LanguageSwitcher.astro` and its
usage in both SiteHeaders, the EN imports/branches in BaseLayout, the `i18n`
blocks in astro.config.mjs, `languages`/`pathLang`/`localeHref` in site.ts,
the i18n tests in `tests/smoke.spec.ts`, the `.glw-lang`/`.glw-langmenu`/
`.glw-i18n` styles in site.css, the EN branch (`.glw-i18n--en`) in 404.astro,
and the `data-path-lang` line in BaseLayout's bootstrap script.
**3+ languages at scale:** duplicated branches grow linearly — for projects
with many languages, consider refactoring to central per-language dictionaries
(`src/i18n/<code>.ts`) as a PROJECT decision; the template deliberately stays
with branches to keep copy next to markup.

**Blog (opt-in):** posts are Markdown files in `src/content/blog/` rendered through
`glass-prose glw-prose glw-prose--article` — GlassKit's prose rules underneath, the
article modifier on top (larger headings, primary list markers, hover-only link
underlines, serif pull-quote, bordered code). Only ship it for clients who will actually publish. To REMOVE
the blog: delete `src/content/`, `src/content.config.ts`, `src/pages/blog/`,
`src/pages/rss.xml.ts`, the RSS `<link>` in BaseLayout, the three "Blog" links
(desktop nav + mobile panel in SiteHeader, product column in SiteFooter), the blog
block in `src/pages/llms.txt.ts` (getCollection import + posts section + the
`/blog/` entry in `mainPages[]`), and the blog entries in `tests/smoke.spec.ts`
(blog paths in the `pages` list, the navigation test's blog steps, the RSS and
`## Blog-Artikel` assertions).

## 4. Rules

✅ Always
- Import order in BaseLayout: `@jungherz-de/glasskit/glasskit.css` **before** `../styles/site.css`.
- Keep the bootstrap script as `<script is:inline>` in `<head>` (it must run before first paint).
- Build every page/anchor link with `href()` from `src/data/site.ts`: `href('/#preise')`, `href('/impressum/')` — subpage links with trailing slash. Inside a language branch include the prefix: `href('/en/#pricing')`.
- Use `--gl-*` tokens for every color/radius/shadow; brand re-colors go into `src/styles/brand.css` (token overrides, loads last), never as hex values in glw rules. A tint of the brand is `color-mix(in srgb, var(--gl-color-primary) 22%, transparent)` (the dark stop: `--gl-color-primary-dark`), never a fixed `rgba(245, 166, 35, …)` — that stays orange in every rebranded project and ignores the lighter light-theme primary. Text or icons on a filled primary surface use `var(--gl-color-on-primary, #fff)`, so a project's opt-in to dark AA ink (GlassKit 1.7.0) reaches them. Only imagery that stands in for a photo may keep fixed colours (the `.glw-media` base), and then with its own fixed ink; GlassKit parts on such a picture (the badge in `.glw-media__bar`) sit in a wrapper with `data-theme="dark"`, or they take the light theme's ink on the dark picture. Accent that is read — eyebrows, links, step numbers, list markers, chips, on the page as on a card — uses `var(--gl-color-primary-on-glass, var(--gl-color-primary-text, var(--gl-color-primary)))` (GlassKit 1.35, on the page since 1.48: the orange itself reads 3.1:1 where the background is brightest). Line icons and ornaments use `var(--gl-color-primary-text, var(--gl-color-primary))` (1.26); fills, tints and glows keep `--gl-color-primary`. Gradient text (headline glint, stats, case metrics) runs from `--glw-gradient-text-from` to `--glw-gradient-text-to` (default primary → primary-dark) — the only site-layer hooks brand.css may set.
- Muted text takes the tone of its ground (§3 Glass and legibility): `var(--gl-color-text-muted)` on the page, `var(--gl-color-text-muted-on-glass, var(--gl-color-text-muted))` on a card, a pane or any glass, and for text as long as a lead. Never a fixed white with an alpha of your own.
- A surface of your own that rests in the page has `.glass-card` as its base class, or is built like one, three parts together (GlassKit 1.48.1): `background: var(--gl-surface-1)` or `-2`; `backdrop-filter: blur(var(--gl-blur)) var(--gl-pane-dim, brightness(1))`, the same in `-webkit-backdrop-filter`; `box-shadow: var(--gl-shadow-card), var(--gl-pane-edge, 0 0 transparent), var(--gl-inset-subtle)`. From `--gl-surface-3` on it takes `--gl-pane-dim-deep`. Keep the fallbacks: the tokens are unset in the light theme, and one unset value drops the whole declaration. A `box-shadow` of your own on a `.glass-card`, for a hover or a highlighted card, replaces the card's edge, so the same layer goes in there. `npm run check:markup` names both. Never put a dark ground under a card or a pane so that its text reads: it turns the page's colours grey, and the glass is gone. Never set a `backdrop-filter` on a `.glass-card`, it replaces the filter; the strength of the blur is `--gl-blur`.
- Every layer of glass stands out from the one below it. On a pane of your own that means a tray, not a second lighter pane: a `.glass-card` takes `.glass-card--nested`, a list or a plain tile the recipe of `.glw-device .glass-list` in site.css (`--gl-nested-shade` under a share of its white, `--gl-nested-white`, with `--gl-nested-dim` and `--gl-nested-shadow`). GlassKit's `--gl-in-glass-*` are not for pages to set; its controls take values of your own through the `--gl-ctx-*` hooks on the pane.
- A surface of your own that floats while content passes under it (a sticky bar, a dropdown) builds on GlassKit's floating glass: `.glass-menu` or `.glass-popover` as base class, or the header's recipe in site.css. It dims, it does not cover: no nearly opaque background to make text read. No ancestor may carry a filter, an opacity below 1, a mask or a `view-transition-name`, or the glass has nothing to dim.
- Icons in `.glass-btn--primary` are lines as in every other button since GlassKit 1.45 (it filled them before). A solid icon says so with `class="glass-icon--fill"` on the `<svg>`; an outline made only of closed shapes (a camera, a speech bubble) with `fill="none"`. `npm run check:markup` names those that say neither.
- A glw rule that sets `display` on an element carrying `.glass-btn` needs both classes (`.glass-btn.glw-…`): once the element is a link, GlassKit's `a.glass-btn { display: inline-flex }` (0,1,1) beats a single class.
- Focus marks: GlassKit's components draw their own since 1.40, in `--gl-focus-ring`. The outline on `:focus-visible` in site.css covers only elements without a `glass-` class, so never restate it on a GlassKit component: it would lie beside GlassKit's ring as a second line. A glw element needs no focus rule of its own. Inside a parent with `overflow: hidden` the outline is cut off while the computed style still reports it: pull it in with `outline-offset: -2px`, and check with the keyboard, by eye.
- Running text (rendered Markdown, legal pages) sits in a `glass-prose glw-prose` container. Do not restate what `.glass-prose` already styles; add to `.glw-prose` only what the site wants differently.
- When GlassKit ships a component the glw layer already has, build on it the same way: markup carries both classes (`glass-x glw-x`), site.css keeps only the deviations, and the pair goes into `PAIRS` in `scripts/check-markup.mjs` — derived projects merge site.css but keep their own markup (§7), and the guard tells them where the base class is missing. Adopt only without regression; measure narrow viewports first (§2c names the cases that stay separate and why).
- Stacking: since GlassKit 1.15.1 `.glass-bg` is one isolated stacking context and its children (header, sections, footer) no longer form their own — every `z-index` on the page competes with every other. The header sits at 50 (mobile panel and language menu live inside it). Keep section content below 50, avoid negative `z-index` (it now resolves against `.glass-bg` and its aurora decoration), and give anything that must cover the header (cookie banner, overlay) a deliberate ≥ 100.
- New sections: `glw-` prefix, global CSS in site.css, follow the section skeleton.
- Every page goes through BaseLayout, which brings the skip link and the one `<main>`. Pages start their markup at `<section>`; never wrap content in a second `<main>`, never move header or footer into it.
- Headings are the page's outline, for screen readers the way through it: one visible `<h1>`, `<h2>` for the headline of a section, `<h3>` for the cards in it, and no level skipped on the way down. Choose the level by the outline, never by the size it brings. The footer follows every page, whatever that ends on, so its column titles are `<h2 class="glw-footer__title">`. The smoke suite reads the order of every page, `npm run check:markup` that of the footer.
- Pass per-page `title`, `description` (and optional `ogImage`) via BaseLayout props — canonical, OG/Twitter meta and sitemap come for free.
- Keep decorative UI (`Hero` device panel, `Showcase` window) `aria-hidden` and non-interactive (spans styled as buttons, not real `<button>`).

❌ Never
- No opacity below 1, filter or mask on an element with glass inside, not for a moment either: the glass loses the page behind it. `.reveal` and the audience switch take care of it (§3 Reveal/motion). An animation of your own on such an element must not hold its last frame (`both`, `forwards`), that keeps the glass cut off for good.
- No `overscroll-behavior: contain` on a box that scrolls in the flow of the page (a wide table, a code block): since Chrome 144 it swallows the wheel even with nothing to scroll (GlassKit 1.50). It belongs on what floats above the page.
- No `<style>` blocks inside .astro components (Astro scoping breaks `.only-*`, `.js .reveal`, and JS-toggled classes).
- Never edit GlassKit CSS or copy it into the repo; bump the npm version instead.
- No bare `#anchor` hrefs in header/footer (they break on subpages).
- No external requests (fonts, CDNs, analytics) — the built site is fully self-contained. **Single documented exception:** the contact form's configured endpoint (user-initiated submit only, nothing loads before that; the recipient must be named in the privacy policy).
- Don't remove the no-JS fallbacks (light-theme token block, `:root:not([data-audience])` rule).
- No `id` anchor targets on the fixed header — same-page anchors to `position: fixed` elements don't scroll. `id="top"` lives on the `.glass-bg` wrapper in BaseLayout (once per page, so it also can't duplicate across language branches).

## 4b. Contact Form Providers

Configure in `src/data/site.ts` (`contactForm`). All providers accept the same form POST; the component and site.js need no changes.

| Target | endpoint | hiddenFields | Notes |
|---|---|---|---|
| Demo (default) | `''` | — | UI works, nothing is sent |
| n8n webhook | `https://<n8n-host>/webhook/kontakt` | — | Workflow: Webhook (POST) → IF `botcheck` empty → any target → Respond 200. **This is also the route to Notion**: add a Notion node ("Create Database Page") in the workflow. Never call the Notion API directly from the browser — the secret token would be public and Notion blocks browser CORS |
| Web3Forms | `https://api.web3forms.com/submit` | `{ access_key: '<key>' }` | access_key is designed to be public |
| Formspree | `https://formspree.io/f/<form-id>` | — | Their `_gotcha` honeypot can be added via hiddenFields if desired |

Server-side: always re-check the `botcheck` field (client check alone is bypassable). GDPR: name the recipient/processor in `/datenschutz/`.

## 5. Recipe: New Website From This Template

1. Use repo as template/fork; `npm install`. Delete `site/` (the GlassKit Web
   product page — not part of your site) and remove the landing-assemble step
   in `.github/workflows/deploy.yml` (marked with a `GlassKit-Web only`
   comment). KEEP `SKILL.md` — it stays in the project as the AI maintenance
   reference (catalog, rules, and §7 for future template updates).
2. `astro.config.mjs`: set `base` to `'/<new-repo-name>'` (or remove for custom domain + add `public/CNAME`).
3. `src/data/site.ts`: siteName, defaultTitle, defaultDescription, repoUrl.
4. **Choose the hero — ask the user:** product with a UI → `Hero` (showcase
   panel; then ask: tilted or flat? Tilt is the demo default — remove
   `glw-hero__visual--tilt` + `data-tilt` for flat) · service provider/agency
   without product UI → `HeroEditorial` (swap the import in index.astro).
   Also offer the `Flow` section when the product/service connects systems or
   automates a process (§2b); drop it otherwise.
5. Replace copy per section in `src/components/` (grep for `LUMEN`); adjust the Hero device panel (or the `HeroEditorial` services/stat line) to the product. Nav links live twice in SiteHeader (desktop + mobile panel).
6. Replace `public/og.png` (1200×630 social preview) and `public/favicon.svg`.
7. Choose sections: reorder/remove imports in `src/pages/index.astro`; single-audience sites may drop the switch and all `.only-b2b` blocks. Mirror the choice in `src/pages/en/index.astro` — or remove i18n entirely for single-language projects (steps in §3b).
8. Fill `impressum.astro` / `datenschutz.astro` with real legal content.
9. Verify: `npm test` (guards, then the smoke suite; covers themes × audiences × viewports, no-JS, subpage links, skip link and landmarks) plus a manual look via `npm run build && npm run preview`. If sections/pages were removed, update `tests/smoke.spec.ts` accordingly.
10. Push to `main`; one-time repo setting: Settings → Pages → Source "GitHub Actions".

## 6. Recipe: Convert an Existing Website to This Template

1. Inventory the existing site's content and map each block to a catalog section
   (hero → `Hero` or `HeroEditorial`, feature/benefit lists → `Features`, prices → `Pricing`, testimonials
   → `Quote`, contact → `CtaBanner`, text pages → `glw-page`/`glw-prose`).
2. Migrate copy into the matching components; do NOT port the old site's CSS —
   nor its page frame: `<main>`, skip link and header/footer come from
   BaseLayout, the old site's own wrappers stay behind.
3. For content with no matching section type, build a new `glw-` section following the
   skeleton and rules above — compose from GlassKit components (`glass-card`,
   `glass-list`, `glass-badge`, …) instead of importing foreign styles.
4. Keep the old site's brand colors via `src/styles/brand.css` (token overrides,
   example themes included), not by editing glasskit.css or glw rules.
5. Run the verification from recipe 5, step 9.

## 7. Recipe: Pull Template Updates into a Derived Project

Derived projects (monaoffice.de, monahilft.de, …) are standalone repos —
template and GlassKit changes do NOT flow automatically. **Move both layers in
one pass**, however many releases lie between: the template's site.css is
written against the GlassKit version in the template's `package.json` (it uses
classes and tokens older versions lack), and the guards in `scripts/` check
exactly that pairing. Taking one layer without the other breaks the site
quietly — that is what the guards are for.

The prompt that starts an update only points here (README, "Pulling updates
later"). Whatever an update needs to know belongs in this recipe or under **For
derived projects** in the changelog, never in the prompt.

1. One-time setup in the project repo:
   `git remote add template https://github.com/JUNGHERZ/GlassKit-Web.git`
2. `git fetch template`, then read the CURRENT template reference before doing
   anything: `git show template/main:SKILL.md` (the project's own SKILL.md copy
   may be outdated — this recipe itself might have changed).
3. **Find the starting point and read what changed.** The last
   `template-sync: <sha>` in `git log` marks the previous sync
   (`git log --grep='template-sync:' -1 --format=%B`; none → the
   project predates the recipe; compare with the template history around its
   creation date). Work through `git show template/main:CHANGELOG.md` from that
   point on — release entries name the manual work under **For derived
   projects**. GlassKit's own CHANGELOG comes with its package, so skim that one
   after step 6: `node_modules/@jungherz-de/glasskit/CHANGELOG.md` from the
   project's old version (`git show HEAD:package.json`) up, for visible changes
   only. `git log --oneline <sha>..template/main` and
   `git diff <sha> template/main -- src/styles/site.css src/scripts/site.js`
   remain the detail view.
4. **Merge the mechanics files, never overwrite them.** A derived project has
   blocks of its own in `site.css` and has dropped template blocks it does not
   use. Overwriting the file strips the project's sections of their styling,
   and build and tests stay green. The commit from step 3 is the common base:

   ```bash
   B=<sha from step 3>; D=$(mktemp -d)
   for f in src/styles/site.css src/scripts/site.js; do
     git show "$B:$f" > "$D/base"; git show "template/main:$f" > "$D/new"
     git merge-file --diff3 -L project -L base -L template "$f" "$D/base" "$D/new" \
       || echo "$f: conflicts to resolve"
   done
   git checkout template/main -- scripts/check-light-mirror.mjs scripts/check-markup.mjs
   ```

   Resolve each conflict by what the project meant:
   - The project's side is empty: the project removed that block (audience
     switch, logos, plans; the no-JS light mirror on a site that pins
     `data-theme` on `<html>`, §3). It stays removed. If the template's side
     brings something new next to it, such as the print handler in site.js, the
     print section or the forced colors rule in site.css, take only that.
   - Both changed the same rule: the project's rule stays and takes over the
     template's tokens, such as `--gl-color-text-muted-on-glass`,
     `var(--gl-pane-dim, brightness(1))` in its `backdrop-filter` and
     `var(--gl-pane-edge, 0 0 transparent)` in its `box-shadow`.
   - Both solve the same problem in different ways: the template's version. A
     lighter brand tone of the project's own that only made eyebrows and links
     readable is such a case, `--gl-color-primary-on-glass` does that now. So is
     a list of containers whose parts fade in on their own, site.js does that
     for every `.reveal` since template 1.10.0.
   - Each side added something of its own at the same place: keep both.

   `grep -rnE '^(<<<<<<<|>>>>>>>)' src` must come back empty. `SKILL.md` can be
   checked out if `git diff "$B" HEAD -- SKILL.md` is empty, otherwise merge it
   the same way. Diff `src/layouts/BaseLayout.astro`, `tests/smoke.spec.ts` and
   `playwright.config.ts` by hand, they drift most (per-project meta, tests for
   the project's own sections); from the BaseLayout diff take at least the skip
   link and `<main>` of 1.2.1.
5. **NEVER overwrite:** `src/data/site.ts`, `src/styles/brand.css`,
   `src/components/**` (copy lives there), `public/**`, legal pages. An update
   brings mechanics and glass, not content: wording, images, links and the order
   of the sections stay as they are, `site.ts` is not touched at all, brand.css
   and the components change only where steps 8 and 9 name something. The one
   component without copy is `LanguageSwitcher.astro`: take the template's if
   the project has the file and never changed it. Never pull `site/` (GlassKit
   Web's product page) into a derived project.
6. **Bump GlassKit to the template's version** in the same pass:
   `git show template/main:package.json | grep glasskit`, then
   `npm install @jungherz-de/glasskit@<that version>`. Then `npm audit fix`,
   never with `--force`: that jumps Astro's major. **Keep Astro at the
   template's major.** A jump on its own builds green and still breaks the
   site: Astro 7's default CSS minifier, Lightning CSS, drops `backdrop-filter`
   wherever `-webkit-backdrop-filter` follows, as it does in GlassKit's rules,
   so nothing blurs in Chrome and Edge while Safari looks right.
7. **Wire the guards** if the project predates them — `package.json` scripts:
   `"check": "npm run check:tokens && npm run check:markup"`,
   `"check:tokens": "node scripts/check-light-mirror.mjs"`,
   `"check:markup": "node scripts/check-markup.mjs"`,
   `"test": "npm run check && playwright test"`; in the project's deploy
   workflow a step `run: npm run check` before the smoke tests.
8. **`npm run check` and fix exactly what it prints:**
   - `check:tokens` — paste the printed lines into the light mirror. After
     step 4 it usually passes; it fails where the project had edited its mirror.
     It also names a no-JS block in brand.css without `, print`: the mirror
     covers print since 1.3.0, and without JS such a page prints in GlassKit's
     orange.
   - `check:markup` — add the named GlassKit base class at each printed
     `file:line`. These are the components and pages step 5 protects, so step
     4 cannot fix them (first case: `glw-prose` needs `glass-prose`
     since template 1.1.0 — without it every legal page and blog post loses
     line height, spacing and link styling). For `glw-langmenu__panel`
     take the template's `src/components/LanguageSwitcher.astro`, the one
     component without copy. It also names pages that bring
     their own `<main>` (remove the tag, keep the content), a layout still
     missing `<main>` or the skip link, and icons in primary buttons made only
     of closed shapes. Look at each: an outline gets `fill="none"`. A shape drawn
     to be filled, as GlassKit did it before 1.45 and the template from 1.4.0 to
     1.7.2 (a tick with a thickness of its own), shows as a hollow outline now:
     it gets the line path of the same symbol, so that all buttons share one
     style. `glass-icon--fill` is for what has to be solid, a logo or a play
     triangle (§4).
     And it reports `glw-` classes in the markup without a single CSS rule:
     then site.css was overwritten, go back to step 4. It names panes of
     white glass that do not dim the page or have no light at their edge,
     shadows of the project's own that wipe the edge off a GlassKit card, both
     mostly in the project's own blocks, and a forced colors rule lost in the
     merge: add what it prints (§4). In the light theme nothing changes. Last,
     it names the column titles in the project's `SiteFooter.astro`, in every
     language: until template 1.9.0 they were `<h4>` and skipped a level. Make
     them `<h2 class="glw-footer__title">` in the same pass, site.css styles the
     class now and no longer the `<h4>`. The look stays the same.
9. **Review what no guard sees.** The project's own rules are what its site.css
   has on top of the template's, plus brand.css and `<style>` blocks:
   `git diff template/main -- src/styles/site.css | grep '^+'` lists them. Look
   for the following there and in the project's components, not in the
   template's part:
   - `z-index` in the project's own CSS (`grep -n "z-index" src/styles/*.css`):
     since GlassKit 1.15.1 all values on a page compete with each other and with
     the header (50) — anything ≥ 50 outside the header, or negative, needs a
     look (§4).
   - `brand.css`: since GlassKit 1.11 `--gl-color-primary-mid`,
     `--gl-border-warm`, `--gl-border-focus`, `--gl-shadow-btn-primary` and
     `--gl-shadow-focus` follow `--gl-color-primary` by themselves — manual
     overrides of these can usually go. Since 1.7.0 badge ink has its own
     tokens (`--gl-color-*-on-surface`). Since GlassKit 1.40 overrides of
     `--gl-border-focus` and `--gl-shadow-focus` must go: they keep the old
     tinted ring. A colour of its own goes into `--gl-focus-ring`, solid (§3).
   - The same two tokens used for something else, such as the border of a hovered
     card (`grep -rn "border-focus\|shadow-focus" src`): they are the solid ring
     since 1.40, almost white in the dark theme. Take `--gl-border-warm`.
   - Muted text of the project's own on cards and panes (`text-muted`,
     `card-text-color`), and any fixed white with an alpha: it takes the on-glass
     tone since GlassKit 1.45 (§4). Muted text on the page itself stays.
   - Help the project gave its text on glass, no longer needed since GlassKit
     1.48 and in the way of its filter: a scrim or dark ground under a card
     (`grep -rn "split-scrim" src`, then the project's own rules for
     `.glass-card`), a `backdrop-filter` on `.glass-card`, tones of its own for
     muted, placeholder or error text. Remove them. `--gl-surface-1` to `-3`
     have to be colours, no gradients: GlassKit mixes them.
   - Surfaces of the project's own that float over content, and rules for
     `.glw-header` outside site.css: the header's glass moved to `::before` in
     template 1.8.0, so a `background` or `backdrop-filter` set on
     `.glw-header.is-scrolled` lies under or over it now (§3 Glass and
     legibility).
   - `--gl-color-bg-dark` and `--gl-color-bg-mid` in brand.css if the project has
     a background of its own (§3 GlassKit presets). Look at its cards where that
     background is brightest, in the dark theme: if text reads poorly there, one
     rule in brand.css gives them the glass of what floats (§3 Glass and
     legibility).
   - Buttons that take their width from their text: since GlassKit 1.31 every
     `.glass-btn` has 24 px inline padding (`--gl-btn-padding-x`), so one without
     `--auto` grows by 36 px — look at rows of actions. Since 1.44 one with
     `--auto` keeps its label on one line. Up to 400 px the template lets it wrap
     in `.glw-cta-row` and `.glw-page__back`; a row of the project's own needs
     the same rule.
   - Narrow phones, 320 and 360 px: `.glass-bg` clips what sticks out, so nothing
     scrolls and no overflow test notices, a menu button or a phone number is just
     gone. The template's test "Schmale Telefone" finds it. A long brand name may
     need a smaller font there.
   - A dark brand primary: if accent text (eyebrows, links) reads below 4.5:1 in
     the dark theme where the page is brightest, take the recipe from the
     template's brand.css (§3 Brand colours). A primary dark enough for white
     button text at 4.5:1 usually needs it.
   - Accent text of the project's own — an eyebrow, a link, a chip, a number,
     on a card or on the page (`grep -rn "color: var(--gl-color-primary" src`,
     the project's own rules): it takes `--gl-color-primary-on-glass` (§4). Line
     icons and ornaments take `--gl-color-primary-text`, fills and tints stay.
     Links in `.glass-prose` follow by themselves.
     Where the project's own page is brighter than GlassKit's, eyebrows may
     still read poorly: the recipe for a dark brand primary lightens them.
   - What lies on a pane of the project's own, such as the hero's device panel:
     a `.glass-card` takes `.glass-card--nested` as well, a list becomes a tray
     (§4). Next to each other a dark tray and a light plate look like a mistake.
   - A button the project sets `disabled` while a request runs: the keyboard
     loses its place there. `aria-busy="true"` with `aria-disabled="true"` turns
     a ring instead (GlassKit 1.47); the contact form in site.js shows how, a
     second submit has to be stopped by the script. No timer of your own: the
     ring waits 150 ms by itself since 1.50.
   - Fades of the project's own: an element with glass inside must not change its
     opacity (§4, Never). `.reveal` on it is fine, site.js takes care of that.
   - Sections of the project's own on paper: gradient text, a fixed width or a box
     that must not be cut needs a line in the print section of site.css (§3
     Print).
   - `grep -rn "overscroll-behavior" src`: `contain` on a box in the flow of the
     page goes (§4, Never).
   - Headings on the project's own pages: the template's heading test names those
     that skip a level (§4). Change the level, `<h3>` → `<h2>`, and keep the look:
     where a rule styles the tag, it gets the new one as well.
   - The project's README, where it explains updates: it points to this recipe,
     older instructions there overwrite files.
   - Focusable elements inside `overflow: hidden` in the project's own
     components: the focus ring is cut off there (§4). Tab through them once.
   - Tests that click the visual part of a GlassKit control
     (`.glass-checkbox__box`, a toggle track, a radio circle): since GlassKit
     1.20 the invisible input lies on top — tick by role instead (§3 testing
     note). A contact form test that runs into its timeout is this case.
   - Project rules that patched GlassKit behaviour — they may now counteract
     an upstream fix. Example: badge text colours forced for contrast before
     GlassKit 1.7.0; their light-mode half restores the very ink 1.7.0
     replaced. Remove such workarounds once the upstream fix is in.
   - Boxes of the project's own with `position: absolute` that run past the
     end of the page: since GlassKit 1.44.5 `.glass-bg` clips
     (`overflow: clip`), so they are cut there. Keep them inside, or open them
     in the top layer (`[popover]`). A `position: sticky` inside `.glass-bg`
     sticks to the window now.
10. **New opt-in sections/features** (new files under `src/components/` since
    the last sync, there may be none): do NOT add them. **List them for the
    user** in step 12, each
    with its purpose in one line (from §2's catalog) — e.g. "The template now
    ships `Bento` (feature cards with embedded mini visualizations), `Flow`
    (process diagram), `HeroEditorial` (typographic hero)". If the user picks
    one: copy the component (+ every language branch the project has), replace
    the LUMEN demo copy with project copy, wire it into each branch's
    index.astro.
11. **Verify:**
    - `npm test`. A test that still checks what the update changed on purpose,
      the old accent tone of an eyebrow or a `disabled` button, is adapted,
      never the CSS. Take over the template's tests for what the project has.
    - Before and after, side by side: build the state before the sync next to the
      new one (`git worktree add <dir> <commit>`, `npm ci` and `npm run build`
      there, at the end `git worktree remove <dir>`) and look at every kind of
      page in both themes, on desktop and phone, and while scrolling: cards and
      panes, form fields, badges and chips, legal pages and blog posts, content
      under the header. In the dark theme each card has to stand out from the page
      as clearly as before. The tests see how a card is built, not how it looks on
      the project's own background.
    - Every kind of page once with JavaScript disabled under a light OS preference,
      and once printed right after loading, without scrolling first.
12. Commit with the synced template commit and the GlassKit step in the
    message (`template-sync: <short-sha> · GlassKit 1.6.4 → 1.19.1`) — the next
    sync's step 3 uses it as the starting point. **Do not push yet, a push
    deploys:** show the user what changes to the eye, before and after, with a
    sentence each, and the list from step 10. Push after their OK.
