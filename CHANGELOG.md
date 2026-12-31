# Changelog

All notable changes to **GlassKit Web** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
GlassKit Web uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

For derived projects this file is the update guide: work through the entries
between your last synced release and the current one (SKILL.md, recipe §7).

---

## [1.15.4] – 2026-12-31

### Fixed

- **The product page scrolls without a hitch.** The three looks and the preview of the workbench were loaded while one was still scrolling through the end of the show, and once that took a quarter of a second. Pages in frames now come one at a time, in the moments in which nothing moves, and only what one is about to see does not wait. They cost less as well: each is dressed before it is laid out for the first time, so what a frame never shows is not laid out at all. The look with a photo takes 33 ms instead of 117, the page behind the workbench 17 instead of 150.
- **The window shrinks to a phone smoothly.** Every step laid out three sections that nobody sees by then. The longest step takes 47 ms instead of 260.
- **On opening, the window no longer stands on top of the words** until the script has moved it to its place.
- **The workbench finds its way back.** After a link in its preview, to the blog for example, it had stopped working. The next change in the list now returns to the page and puts it together again.

### For derived projects

- Nothing to do. All of it concerns the product page.

### Template state at 1.15.4

Everything as at 1.15.3 · 230 tests, the new ones watch that nothing loads while one scrolls, how the page opens, and that the workbench finds back.

---

## [1.15.3] – 2026-12-31

### Fixed

- **The show on the product page does not flash any more.** Twice the page in the window jumps back to its start, below the pane of glass and once more at night, and there one picture showed the hero as it stands at the end of its story. Browsers read their scroll timelines before `requestAnimationFrame` runs, so the stage heard of the jump one picture too late. The show now turns the stages itself. Nor does the bar at the top fade away afterwards, or the text after a change of the light: such a change is a cut now, some 10 ms of work instead of 150.
- **In the workbench a section can be dragged past as many others as one likes,** with the mouse and with a finger. It was let go after the first one: the row itself was taken out of the list and put back in, and with that a browser drops the pointer. Now the others move, and the one in the hand is a card that covers what lies below it. At the edge of the window the page comes along, and with the arrow keys the row stays in sight.
- **A new look in the workbench shows its preview from the top,** even after scrolling in it.
- **On the phone the words of the device switch in the workbench no longer lie on top of each other.** It takes a line of its own where the colours leave no room.

### Added

- SKILL.md, under scenes: a script that jumps on a page with a stage does so outside `requestAnimationFrame`.

### For derived projects

- Nothing to do. All of it concerns the product page.

### Template state at 1.15.3

Everything as at 1.15.2 · 227 tests, the new ones drag a section through the whole list, look at the first picture after every jump, and find words that stick out of their button.

---

## [1.15.2] – 2026-12-30

### Changed

- **The product page shows who uses it under a lens,** the way `LogoPass` does: quiet outside, large and clear beneath the glass. Every name is a link, in the lens as well, and with Tab each one glides under it. Without motion or JavaScript they lie side by side on one pane.
- **The joiner's workshop has a link on the product page,** beside the look with a photo. Until now only the docs and the README led there.

### Fixed

- **`LogoPass` in Safari:** the quiet row went on under the lens. Beside `overflow: clip` Safari stretches a mask over everything that hangs out, so the gap for the lens lay elsewhere. `hidden` is right, and SKILL.md says so now.

### For derived projects

- With `LogoPass` in use take `src/styles/scene-pass.css`. Everyone else has nothing to do.

### Template state at 1.15.2

Everything as at 1.15.1 · 223 tests, the new one follows every name under the lens.

---

## [1.15.1] – 2026-12-30

### Fixed

- **The notice for missing pages reaches the live site.** GitHub Pages only knows the `404.html` in the root, and ours lay under `/demo/`, so visitors met GitHub's own. `scripts/assemble-site.mjs` now puts it there, and the server for the tests behaves like GitHub Pages, which is why nobody noticed before.

### For derived projects

- **Nothing to do.** A project of its own has its `404.html` in the root of what it deploys.

### Template state at 1.15.1

Everything as at 1.15.0 · 222 tests, one of them follows every strip of the notice.

---

## [1.15.0] – 2026-12-30

The last six sections for the looks `photo` and `scene`, four of them new to the template. With them every section of the calm look has a counterpart with a photo, and the error page has a sense of humour.

### Added

- **`FaqSearch`:** questions with a field that filters while you type. It searches the answers as well, marks the place, and knows words that are meant but not written ("cancel" finds "How do I get out of this again?"). The page below does not jump.
- **`CtaPhoto`:** the last word at the place of the hero, in the evening. The sun goes down with the scrolling, and "The paper can go." has become "The paper is gone."
- **`ComparePick`:** before and after, with a grip of glass. It follows the scrolling until somebody takes it, with a mouse, a finger or the arrow keys.
- **`LevelPick`:** who does what. Tasks are beads, with every level one more slides over to the product, and two always stay with you. No script.
- **`DevicePick`:** one product on desk, tablet and phone. It is not three pictures but one device that changes its shape, and what runs on it rearranges itself. No script.
- **`ClockPick`:** turn the clock. The day runs once around the dial, the place behind it goes from morning to moonlight, and every hour has something to tell. Drag the sun, or pick a time without a script.
- **A test for the order of stylesheets.** It finds places where two files style the same element with equally strong rules, so that the order decides who wins.

### Changed

- **The 404 is a missing-page notice** with strips to tear off, every strip is a link. One is gone already.
- **`ContactPick` stands in front of the paper photo by default,** so that it does not show the same place as `CtaPhoto` after it.
- **LUMEN's app follows its device, not the window:** its styles ask `@container glw-screen`. The device in `HeroScene` is that container, for a product of your own as well.

### Fixed

- **In 1.14.0 a dozen panes had the wrong corners.** Astro puts the stylesheets of every page in an order of its own, and with the new pages the shared file came last and won: 24 px instead of 38 in the photo hero, and an overview of the blog 780 px wide instead of 1160. What a section may change now stands in `:where()`.
- **The logo was missing on the English 404,** in header and footer. Its gradient had the same id as the hidden German one.
- **On a tablet held upright the sign in `HeroPhoto` lay on the corner of the pane.** It hangs at the top there, as on the phone.

Measured on the drawn pixels, at 1440 and 390 px in both themes, the clock at every hour, the devices, levels and questions in every state: all text reads 4.5:1 or more. The start page weighs 472 KB with a photo, 364 KB as a stage and 63 KB calm.

### For derived projects

- **Nothing to do for a calm site.** `site.css`, `site.js` and the guards are unchanged. Take `SKILL.md`. Your 404 stays as it is; for the new one take `src/pages/404.astro` and `src/styles/lost.css`, and write your own strips.
- **With an English branch:** in `src/components/en/SiteHeader.astro` and `SiteFooter.astro` give `BrandMark` a `gradientId` of its own (`lg-brand-en`, `lg-brand-f-en`).
- **With sections from `photo` or `scene`:** take `scene.css`, `grow.css`, `scene-hero.css` and `scene-photo.css` again, together with `tests/scenes.spec.ts`. The test "Stylesheets" tells whether your own sections have ties of this kind.
- **For the new sections** see SKILL.md §0b, which to take when, and §8, which files each needs.

### Template state at 1.15.0

Astro 5 · GlassKit ^1.52.1 · 39 sections in three looks · a 404 to tear off · 221 tests · everything else as at 1.14.0.

---

## [1.14.0] – 2026-12-30

Four more sections for the looks `photo` and `scene`, about the people around a product: customers, references, voices, the team. And cards that grow into the page behind them, in the references as in the blog.

### Added

- **`CasesPhoto`:** references with a photo. Tap one, and the card grows into its page; go back, and it folds into its place again. The stories lie in `src/content/cases/`, one folder per language, and have pages of their own: [a trolley with flowers](https://glasskit-web.jungherz.com/demo/cases/stadtwerke/), [a staircase](https://glasskit-web.jungherz.com/demo/cases/kanzlei/), [a box and a cat](https://glasskit-web.jungherz.com/demo/cases/fotografin/).
- **`TeamPhoto`:** people with photos, the name plate is glass. Whoever is chosen gets more room and says a sentence, without a script. LUMEN shows its office dogs, nobody should lend their face to an example.
- **`QuotePhoto`:** voices on panes of glass in front of a photo across the window. Swipe, scroll, or use the arrow keys ([#13](https://github.com/JUNGHERZ/GlassKit-Web/issues/13)).
- **`LogoPass`:** customers' names pass under a lens, quiet outside, large and clear beneath the glass. Pure CSS, and so is the button that stops it.
- **`Grow`** and `grow.js`, 32 lines, for cards of your own that grow into their page. Browser transitions do the work, the script gives the two parts one name while they are on their way. Firefox changes the page as ever.
- **The blog knows covers.** With `cover` in its frontmatter a post has a photo, on its card and at the head of the article. Without one everything is as before.
- **`BaseLayout` has a slot `head`** for what only one page needs there.

### Changed

- **LUMEN's customer is Stadtwerke Auental,** in every section. A town called Ahlen exists, and it has municipal utilities.
- **The photos of the living room weigh almost a third less,** 88 KB instead of 126 by day.

Measured on the drawn pixels, at 1440 and 390 px in both themes: every text of the new sections reads 4.5:1 or more. The way of a card into its page and back was watched frame by frame in Chrome 159. The start page weighs 420 KB with a photo, 293 KB as a stage and 63 KB calm.

### For derived projects

- **Nothing to do for a calm site.** `site.css`, `site.js` and the guards are unchanged. Take `SKILL.md`.
- **A blog that wants covers** takes `src/scripts/grow.js`, `src/components/scene/Grow.astro`, `src/styles/grow.css` and `src/styles/scene.css`, the field `cover` in `src/content.config.ts`, the slot `head` in `BaseLayout.astro`, and the two pages in `src/pages/blog/`. SKILL.md §3b has the rest.
- **For references** see SKILL.md §3b, at the end.

### Template state at 1.14.0

Astro 5 · GlassKit ^1.52.1 · 33 sections in three looks · references with pages of their own · the blog with covers · 201 tests · everything else as at 1.13.0.

---

## [1.13.0] – 2026-12-30

Four more sections for the looks `photo` and `scene`: tiles to operate, the way of a thing through its steps, a thing taken apart, and figures that show how they came about. Each has its calm counterpart as before, and none comes to an existing site by itself.

### Added

- **`BentoPick`:** four tiles over one photo, and each does something: tidy up a pile of paper, search for what one remembers, choose when to be reminded, take a link back. The photo stands still while the glass passes over it. Checkboxes and radio buttons, no script.
- **`ProcessScene`:** steps and integrations in one drawing. Three ways lead into a line, the steps hang on it, three ways lead out, and a sheet of paper is on its way through all of them. It stays in the middle of the window with `position: sticky`, so the movement needs neither a script nor a timeline. Another object goes into the slot `sheet`: in the [joiner's workshop](https://glasskit-web.jungherz.com/demo/workshop/) a sketch becomes a table.
- **`ShowcaseScene`:** one sheet, four layers, what one sees, what the search finds, what is kept, and the noise that is left for the server. By scrolling, or to tap.
- **`StatsScene`:** figures that roll up, with GlassKit's small charts of the way there, and with their source.
- **`.glw-way`** in `scene.css`: progress from 0 to 1 for a section that passes as any other, without sticking. Firefox is served by the crank in `scene.js`, as for the stages.
- **`Pair`:** one text for two audiences, `<Pair of={['for you', 'for your firm']} />`.
- **`BaseLayout` has slots for a header and a footer of its own,** for a page that belongs to another brand. Without them everything is as before. The workshop has both now.
- **SKILL.md:** the new sections, `.glw-way`, how much way a finger needs for what one has to read, and the advice to pick among sections that tell the same thing.
- **18 more tests,** among them one that follows every anchor of the header, the footer and the start pages to its target.

### Fixed

- **The English workshop asked for a plan.** Its form showed LUMEN's text and photo, because the wrappers in the English branch did not pass on what a page gives them. All of them do now.

Measured on the drawn pixels, at 1440 and 390 px in both themes: every text of the new sections reads 4.5:1 or more, and at night every pane stands out from its ground by a colour difference (CIEDE2000) of 5 or more. The start page weighs 325 KB with a photo and 295 KB as a stage, the calm one still 63 KB. The largest look has 4 KB of script.

### For derived projects

- **Nothing to do for a calm site.** `site.css`, `site.js` and the guards are unchanged. Take `SKILL.md`.
- **Sites that use sections of `photo` or `scene`** take `src/styles/scene.css` and `src/scripts/scene.js`. With an English branch, add `{...Astro.props}` at the end of the wrappers in `src/components/en/`, as in the template.
- **`BaseLayout.astro`:** two `<slot>`s around header and footer, only needed for a page of another brand.
- The test "Kopf und Fuß: Jeder Anker auf dieser Seite hat ein Ziel" is worth taking for every site.

### Template state at 1.13.0

Astro 5 · GlassKit ^1.52.1 · 29 sections in three looks · 187 tests · everything else as at 1.12.1.

---

## [1.12.1] – 2026-12-30

The product page, after the first look at it on a real screen. In the template itself one small thing changes.

### Fixed

- **The show no longer runs away from the finger.** The story with its five acts was over after 300 px of scrolling, and the page in the window moved up to 17 times as fast as the wheel; one push, and it was gone. It has 1,900 px now, and nothing in the window moves faster than about twice the finger. Where the page used to race back to its top, a pane of glass passes over it instead. The whole show is 11 windows long, it was 7.6.
- **The three looks stand still.** They used to scroll along with the page at a pace of their own, which explained nothing and dropped pictures. Now each has a button, "Show it", and plays what is special about it: reading, tapping, scrolling. One at a time, and one can stop it.
- **"In use" is a label again.** The pane the logos pass under had grown to the size of a button.
- **`HeroScene` in a flat window,** such as a phone held sideways: the new sheet, which falls in at the end, was in the picture from the start.

### For derived projects

- With `HeroScene` in use, merge the one line in `src/styles/scene-hero.css`. Everyone else has nothing to do.

### Template state at 1.12.1

Everything as at 1.12.0 · 169 tests, one of them keeps watch over the pace of the show.

---

## [1.12.0] – 2026-12-30

Three looks for the same content. Until now every site from this template was built like an exhibit: cards on a quiet ground. That is still there, it is still the start of the demo, and it is still right for many sites. Next to it there are two more, one with a photo as the ground of the glass and one in which scrolling tells the story. Which one suits is a question about the site, so SKILL.md now begins with it. The product page is new as well, and shows how a site builds itself.

**An existing site does not change by itself.** The new looks lie in files of their own that only the sections using them load. The template of this version with the brand colours of 1.11.0, as a derived project has its own, is the same to the pixel: 4,252 elements in 8 views.

### Added

- **The look `photo`:** glass over a place, everything to tap. [Demo](https://glasskit-web.jungherz.com/demo/photo/), and a [joiner's workshop](https://glasskit-web.jungherz.com/demo/workshop/) that shows it for a business without an app. **The look `scene`:** scrolling tells the story, forwards and backwards. [Demo](https://glasskit-web.jungherz.com/demo/scene/). A small switch at the lower edge of the demo changes between the three.
- **Five sections,** in German and English:
  - `HeroPhoto`: one photo by day, one by night, a pane of glass on it, and a sign that knows whether it is open.
  - `HeroScene`: the product rises on a device and grows until one stands in it.
  - `FeatureScene`: the features as a story in five acts, played by a single sheet of paper. By scrolling, or to tap, then without a line of script. The frame under it, `Story`, is there for stories of your own.
  - `PricingPick`: choose the period and the plan, the digits roll, the choice stands in the form. All of it in HTML and CSS ([#11](https://github.com/JUNGHERZ/GlassKit-Web/issues/11)).
  - `ContactPick`: the short form at the end of the way. The answer appears where the form was.
- **Parts for sections of your own** (`scene.css`, `scene.js`): a photo ground with day and night, a stage with a progress from 0 to 1, light along an edge, a choice that glides like a drop, rolling digits, and a change of theme that spreads from the switch like a wave.
- **`Wall`:** a quiet photo behind the whole page. On a smooth gradient one does not see glass.
- **SKILL.md begins with how these sites think** (§0) and with choosing the look together with the user (§0b): three questions, what each look needs and weighs, and the rule to build two and show both. New as well: writing a story (§3c), and **giving an existing site another look** (§8), section by section, on a page next to the current one. Both recipes were tried: a calm project derived from the template by §5, whose 95 tests pass, and a site on 1.11.0 that got a photo hero and a story of its own by §8.
- **A new product page,** in both languages, with docs built like those of GlassKit and GlassKit Elements: a site that builds itself line by line, the three looks side by side, a workbench that writes the file for the sections one picks, and a task for an AI assistant.
- **Pictures in both READMEs** and for shared links, light and dark, made from the running demo by `scripts/site-cards.mjs`.
- **70 more tests.** The stages run forwards, backwards and without scroll timelines, the way Firefox takes; prices and form work without a script; only the photo of the light one sees is loaded; nothing scrolls sideways from 320 to 1920 px; with reduced motion, without JavaScript and on paper everything is there. The product page has tests of its own, one of them checks the figures it shows.

### Changed

- **Photos are welcome as the ground of glass.** Until now the rule was to use none at all. Interfaces, processes and diagrams are still built, never photographed.
- **LUMEN has a deeper orange.** White on GlassKit's orange read 2.0 to 3.8:1, on the buttons of the demo it reads 4.7:1 now, and accent as text in the light theme more than 4.5:1. Two lines of `brand.css` carry it, the initials and badges follow.
- **`brand.css` may set two more hooks,** `--glw-avatar-bg` and `--glw-avatar-bg-2`, the grounds of the initials. Unset, they are as before.
- **GlassKit `^1.52.0` → `^1.52.1`.** It mends apps on the home screen and a folding sidebar. No page changes: 4,268 elements in 8 views, all of them the same to the pixel.
- **`npm test` serves demo and product page together** where `site/` exists, as they are deployed. `npm run site` does the same to look at.

### Fixed

- **A site with one language keeps its theme switch on narrow phones.** Up to 345 px it gave way to a language switcher that was not there, reported in [#24](https://github.com/JUNGHERZ/GlassKit-Web/issues/24).
- **The docs named a token that does not exist** in the example for brand colours, `--gl-primary`. It is `--gl-color-primary`.

Measured in Chromium at 1440 and 390 px in both themes, on the drawn pixels: every text in the new looks, on the product page and in the docs reads 4.5:1 or more, headlines 3:1. At night every pane stands out from its ground by a colour difference (CIEDE2000) of 5 or more. The start page weighs 63 KB calm and 290 KB in the other two looks, 214 KB of that are photos; the largest look has 3.8 KB of script. The tests for the looks and the product page also ran in WebKit. Firefox, Safari on an iPhone simulator, and tablets upright and on their side were checked by eye.

### For derived projects

- **Nothing of this comes with the update.** Merge `src/styles/site.css` (the theme switch, two hooks for the initials), take `playwright.config.ts` and `SKILL.md`, and add the test "Der Theme-Schalter weicht nur einem Sprachschalter" from `tests/smoke.spec.ts`. `site.js` and the guards are unchanged. Bump GlassKit to `^1.52.1`.
- **One language and a long name:** where the name is a single word of more than 172 px with its logo, a phone 320 px wide has no room for the theme switch. The test "Schmale Telefone" finds it.
- **Leave out** the new pages (`scene`, `photo`, `workshop`, `parts`), `tests/scenes.spec.ts`, `tests/site.spec.ts`, `scripts/assemble-site.mjs` and `scripts/site-cards.mjs`. `home` and `noindex`, new props of `BaseLayout`, are only for a second start page.
- **Still on GlassKit's orange?** The first block of `brand.css` shows how white text on it becomes readable. It is a visible change, so ask first.
- **If a site would gain from another look,** SKILL.md §8 is the way. Say so in one sentence when you report the update, and leave the choice to the user.

### Template state at 1.12.0

Astro 5 · GlassKit ^1.52.1 · 25 sections in three looks, `calm` is the start page, `photo`, `scene` and the second example `workshop` next to it · photos by day and by night as the ground of glass · LUMEN in a deeper orange · product page and docs like those of the family · 166 tests.

---

## [1.11.0] – 2026-12-30

GlassKit 1.52. No page changes: 9,664 elements in 24 views have the same computed styles as before, and all 24 pictures are equal to the pixel.

### Changed

- **GlassKit `^1.50.0` → `^1.52.0`.** New there are a row that uncovers an action when it is swiped (`.glass-swipe`), a menu that grows from a point (`.glass-menu--context`), a toast at the lower edge (`.glass-toast--bottom`), and views that move (`.glass-view`, together with the `@view-transition` rule the template has had all along). The demo uses none of them yet.
- **The no-JS light mirror** takes three more lines, the full colours of a swiped row, printed by the token guard.
- **The figures of the family** on the landing page and in `llms.txt`: 46 components in GlassKit, 58 in GlassKit Elements.

### For derived projects

- Bump GlassKit to `^1.52.0` and merge the three new lines of the mirror in `src/styles/site.css`. Nothing else to do.
- **`.glass-view` and `.glass-ground` are GlassKit's names now.** A project that uses one of them for something else renames it.

### Template state at 1.11.0

Astro 5 · GlassKit ^1.52.0 · everything else as at 1.10.0.

---

## [1.10.0] – 2026-12-27

GlassKit 1.50, and what came to light when the first project moved to 1.9: glass changed its tone at the end of a fade, and a printout was mostly blank. Updating a derived project takes a prompt of three sentences now, the same for every version.

### Changed

- **GlassKit `^1.49.0` → `^1.50.0`.** One thing looks different in the demo: in the dark theme an empty field on the contact card no longer seems filled in. Its placeholder is white at 70 %, it was 80. That reads 6.5:1 against the field (7.9 before) and is 1.75:1 from a typed value (1.43 before). The ring in the send button waits 150 ms, so its label no longer jumps when the answer comes at once. All else is the same to the pixel, in both themes.
- **The no-JS light mirror** takes eight more lines, its preset rules three, all printed by the token guard.

### Fixed

- **Glass keeps its tone while a section fades in,** in the dark theme. Below full opacity an element cuts the glass inside it off from the page, and since 1.9.0 that glass dims the page. So flow nodes, the showcase window, bento cards, the FAQ and the contact form showed too light and turned darker at the last moment, by a colour difference (CIEDE2000) of up to 4.2. Now the container only moves, and `site.js` fades each pane on its own; at most 0.4 is left. There is no list to keep, it works for every element with `.reveal`.
- **After a switch of the audience the glass in the hero sees the page again.** The animation held its last frame (`both`), which kept the badges and the second button cut off from the page until the next load, by a colour difference of up to 2.2.
- **A printout holds the whole page.** Every block nobody had scrolled to stayed blank, on 9 of 12 sheets when the demo was printed right after loading. All blocks show now, every answer of the FAQ is open, and gradient text prints as a colour, for browsers drop backgrounds and the headline had lost its second line. The flow diagram fits the sheet, no card is cut, and headlines stay with their cards.
- **On narrow phones the menu button stays on the screen.** At 320 px two thirds of it were cut off, next to a longer brand name a part was missing at 360 px already. GlassKit's page wrapper clips what sticks out, so nobody could scroll there either. Up to 380 px the language pill shows only the other language now, and up to 345 px the theme follows the system alone. From 390 px on nothing changes. Buttons with a long label may wrap up to 400 px.
- **A brand set in `:root` holds without JavaScript.** `brand.css` promised that one block is enough, but the light mirror won against it, and a light page without JavaScript took GlassKit's orange. The mirror gives way now (`:where()`).
- **The English 404 page treats its header like every other page.** That file holds both languages, so it has two headers, and the script only knew the first. Under `/en/` the navigation had no glass while the page scrolled below it, and Escape did not close the mobile menu.
- **The docs page no longer scrolls sideways on a phone.** Its column grew with the longest line of code.
- **SKILL.md contradicted itself:** its catalog still called the icons in primary buttons filled and the send button disabled, as before 1.8.0 and 1.9.0.

### Added

- **One prompt for every update of a derived project,** in both READMEs and on the docs page. It only points to SKILL.md §7. The recipe takes over what had to be said in the prompt so far: icons in primary buttons are lines, wording and sections stay, new sections are only listed, a test that checks the old look is adapted instead of the CSS, and before a push the user sees before and after. Tried with a fresh session that got nothing but the prompt: it brought a copy of a project with 28 pages from 1.2.1 to this version, no word changed. What it stumbled over is in the recipe now, or fixed above.
- **`npm run check:tokens` reads `brand.css` for print as well.** It names a no-JS block that only covers the screen while the mirror covers paper too. It found three such files in five projects.
- **Smoke tests** for the fade, the audience switch, the printout, narrow phones, a brand without JavaScript and the header of the English 404 page. Each of them fails on 1.9.1.

Measured in Chromium: the computed styles of 8,973 elements in 26 views, where no size, position or colour changed and only buttons on a phone may wrap; 24 views compared by pixel, only placeholders differ; every pane in a fading block at 99.9 % of the animation against its end; the start page in both languages and for both audiences, a legal page and an article as PDF. The fade and the switch also ran in WebKit.

### For derived projects

- Merge `src/styles/site.css` and `src/scripts/site.js` as in SKILL.md §7 step 4, take `scripts/` and `SKILL.md`, and bump GlassKit to `^1.50.0` in the same pass. Tried on the files of the four projects still on 1.2: one conflict more than with 1.9.1 at most.
- **`brand.css`:** if its no-JS block is written for `(prefers-color-scheme: light)` alone, add `, print`. The token guard names it.
- **Remove what the template does now:** a list of containers whose parts fade in on their own, and print rules that show `.reveal` blocks, open the FAQ or turn gradient text into a colour.
- **Sections of the project's own on paper** need a line in the print section of `site.css` (12h) if they have gradient text, a fixed width or a box that must not be cut.
- From `tests/smoke.spec.ts` take the tests "Einblenden", "Druck: Auch ohne Scrollen" and "Schmale Telefone". The second one names the classes with gradient text, add the project's own.

### Template state at 1.10.0

Astro 5 · GlassKit ^1.50.0 · panes fade in one by one, on screen and after a switch of the audience · everything is on paper without scrolling · one prompt for updates · everything else as at 1.9.1.

---

## [1.9.1] – 2026-12-24

The titles of the footer's columns skipped a heading level on every page, reported in [#23](https://github.com/JUNGHERZ/GlassKit-Web/issues/23). Nothing changes to the eye.

### Fixed

- **No page skips a heading level before the footer.** The column titles were `<h4>`, while the content before them ends on level 2, and on level 1 on the 404 page. Many people who use a screen reader move from heading to heading, and to them a gap sounds like missing content. The titles are `<h2>` now, in both languages, and their look moved from `.glw-footer h4` to the class `.glw-footer__title`.

### Added

- **`npm run check:markup` has a sixth rule.** With file and line it names headings in the footer that skip a level.
- **A smoke test reads the heading order** of every kind of page, for both audiences, and fails on the old footer.

Measured in Chromium's accessibility tree over 26 views, every page with and without JavaScript and the start pages for both audiences: all 26 skipped a level, none does now. The footer is the same to the pixel in 75 views, five pages at 1280, 834 and 390 px in both themes, in print, under forced colors and without JavaScript.

### For derived projects

- **Change the titles in the project's own `SiteFooter.astro`,** in every language, to `<h2 class="glw-footer__title">`, in the same pass as `site.css`. The merge does not reach that file, and since `site.css` styles the class now, an old `<h4>` loses its look. `npm run check:markup` names each one; tried on the sources of five projects, it found all 27.
- From `tests/smoke.spec.ts` take the heading test. It covers the project's own pages as soon as they are in the `pages` list.

### Template state at 1.9.1

Astro 5 · GlassKit ^1.49.0 · no heading level skipped, footer titles are `<h2 class="glw-footer__title">` · markup guard with six rules · everything else as at 1.9.0.

---

## [1.9.0] – 2026-12-24

GlassKit 1.49 builds the glass that rests in the page anew for the dark theme: a card carries readable text and still stands out from what it lies on. GlassKit's parts follow by themselves, the template's own panes did not. This release builds them the same way, and takes back what 1.8.0 had done to help text on glass. It waited for GlassKit 1.48.1, because on 1.48.0 text read well and the cards faded into the page ([GlassKit#57](https://github.com/JUNGHERZ/GlassKit/issues/57)).

### Changed

- **GlassKit `^1.46.0` → `^1.49.0`.** In the dark theme cards, lists, accordions and fields tame the page under them and catch light along their edge. Glass on glass is a tray, a little darker than the pane below, and fields on a card lie in a well. Muted text on the page is white at 80 %, it was 65. In the light theme only placeholders change, they read as muted text now.
- **The template's own panes are built like GlassKit's cards, from three parts:** white, `var(--gl-pane-dim, brightness(1))` after the blur, and `var(--gl-pane-edge, 0 0 transparent)` in the `box-shadow`. That covers the language switch, audience switch, device panel, bento cards, showcase window, flow nodes, stats and banner. The brighter core node takes `--gl-pane-dim-deep` and the light of a glowing card along its upper edge.
- **What lies on such a pane is a tray:** the media tile of a bento card, and in the hero's device panel the card (`.glass-card--nested`) and the list.
- **Accent as text takes `--gl-color-primary-on-glass` on the page as well,** not only on cards: eyebrows, footer links, list markers, the pressed link of the mobile menu. In the dark theme that is the brand with 55 % white. Line icons, the quote mark and all fills keep the brand's colour. The light theme is unchanged.
- **The scrim under the reading cards is gone.** 1.8.0 had laid GlassKit's `--gl-split-scrim` under the blog index and the legal pages. It greyed the page's colours and left the cards hardly lighter than the page. GlassKit emptied the token.
- **The no-JS light mirror** takes thirteen more lines, its `tint` rule one, all printed by the token guard.
- **`brand.css`:** a new optional recipe covers a page that may be bright anywhere in the dark theme, a photo or a strong colour. Tried on a plain white page, every text on cards and panes reads 5.1:1 or more, white on the accent aside. A page darker than GlassKit's needs nothing. The recipe for a dark brand primary is measured anew and holds.

How far a pane stands out from what it lies on, in the dark theme of the demo at 1280 px. It is the colour difference (CIEDE2000) between a strip just inside the edge and one just outside, about 1 is the least an eye sees:

| | 1.8.1 | 1.9.0 |
|---|---|---|
| contact form | 7.7 | 11.2 |
| feature card, pricing plan | 8.2, 7.7 | 8.8, 8.8 |
| question in the FAQ | 5.5 | 8.0 |
| blog card, legal page | 3.1, 2.9 | 7.6, 7.0 |
| bento card | 6.7 | 7.0 |
| flow node | 7.3 | 6.4 |
| stats | 6.6 | 5.4 |
| showcase window | 11.7 | 9.5 |
| media tile on a bento card | 6.2, lighter | 4.4, darker |
| list in the device panel | 9.8, lighter | 3.8, darker |
| field in the contact form | 12.7, lighter | 3.0, darker |

### Fixed

- **Eyebrows in the dark theme,** listed as "Known" since 1.8.0: 3.13 → 4.62:1 where the background is brightest.
- **Text in the decorative mockups.** The core node went from 2.56 to 5.18:1, badges in the bento from 2.89 to 5.00:1, the card in the device panel from 3.04 to 7.21:1. They are hidden from assistive technology, but everyone else sees them.
- **Feature and case cards keep the light at their edge on hover.** Their hover shadow had replaced all of the card's own.
- **The contact form's send button keeps the keyboard focus.** While a message is on its way a ring turns in it (`aria-busy`, GlassKit 1.47). It was `disabled` until now, and the browser takes the focus from such a button for good. The script stops a second submit.
- **Two labels in the bento demo no longer lie under the core node** on narrow screens.

### Added

- **`npm run check:markup` has a fifth rule.** With file and line it names panes of white glass that lack the filter or the light at the edge, and shadows of a project's own that wipe the edge off a GlassKit card, in the stylesheets and in `<style>` blocks. It also notices when the forced colors rule got lost in a merge.
- **A rule for forced colors in `site.css`.** There the filter would turn the system's white grey. GlassKit takes it off its own classes only, this does it for the template's.
- **Smoke tests** for the panes in both themes, for forced colors and for the send button. The test of the accent tokens now tells text from ornaments.

### Known

- **White on filled accents** reads 2.66 to 3.19:1 on primary buttons and avatars, GlassKit's look, and 4.38:1 on the teal avatar. `--gl-btn-primary-bg` and `--gl-color-primary-fill` change the first. In the dark theme this is all that is left below 4.5:1 (large text 3:1): 34 of 645 visible texts, 104 before.
- **The accent as text in the light theme** reads about 2.2:1 with GlassKit's orange; `brand.css` has the opt-in.
- `npm audit` lists 9 findings, one more than before: `domutils`, a build dependency of Astro 5, published on 22 December. All of them are bound to Astro 7, as decided in [#22](https://github.com/JUNGHERZ/GlassKit-Web/issues/22).

Measured in Chromium: 645 texts on six views per theme against their rendered ground, every pane at 1280, 834 and 390 px, the computed-style protocol over 26 views, the header at 123 scroll positions per theme (lowest 10.77:1 in the dark theme, 6.51:1 in the light one), reduced transparency, no JavaScript, forced colors, both presets and PDF prints. No size, position or scroll height changed, and in the light theme every pane stands out exactly as before.

### For derived projects

- Merge `src/styles/site.css` and `src/scripts/site.js` as in SKILL.md §7 step 4, take `scripts/` and `SKILL.md`, and bump GlassKit to `^1.49.0` in the same pass. Projects still on 1.2 go straight to this version, the entries of 1.8 below apply to them too.
- **Run `npm run check:markup` after the merge** and add what it prints. In the trial on copies of five projects it named three panes the template has never seen or had lost in a conflict, and one missing forced colors rule.
- **Accent text of the project's own** takes `--gl-color-primary-on-glass` (§7 step 9). "Read more" links in a brand's pink read 2.45:1 on a card, 5.00:1 with it. Where eyebrows still read poorly in the dark theme, the recipe for a dark brand primary in `brand.css` helps: 3.52 → 5.74:1 in one project, 2.70 → 6.42:1 in another.
- **Remove what helped text on glass before:** `--gl-split-scrim`, dark grounds under cards, a `backdrop-filter` on `.glass-card`, tones of its own for muted text, placeholders and errors.
- **Compare the cards with the live site side by side,** in the dark theme. In the trial all start pages kept their height to the pixel, and the cards stand out by 7 to 13 on average, 6 to 10 before.

### Template state at 1.9.0

Astro 5 · GlassKit ^1.49.0 · cards and own panes carry text and stand out in the dark theme, glass on glass is a tray · accent text in the tone for glass · contact form busy instead of disabled · markup guard with five rules · everything else as at 1.8.1.

---

## [1.8.1] – 2026-12-22

The update recipe for derived projects, tried on copies of the five live ones before they move to 1.8. The site itself is unchanged.

### Fixed

- **The recipe told derived projects to overwrite `site.css`.** SKILL.md §7 step 4 took the file wholesale, and the docs page said the same. All five live projects keep blocks of their own in it, so the copy would have left 9 to 55 classes per project without any styling, while the build and most tests stay green. The step merges the file now, with the template commit of the last sync as the base (`git merge-file`), and says how to settle the conflicts: blocks a project removed stay removed, its own rules stay and take over the new tokens.

### Added

- **`npm run check:markup` notices an overwritten `site.css`.** It reports when more than five `glw-` classes in the markup have no CSS rule at all. In the trial it caught all five projects after a plain copy and none before it or after a merge.
- **The recipe names `LanguageSwitcher.astro` as the one component a project may take as it is,** and the sign of a test that still clicks `.glass-checkbox__box`: the contact form test runs into its timeout. Four of the five projects have that test.

### For derived projects

- Merge `src/styles/site.css` and `src/scripts/site.js` as in SKILL.md §7 step 4. Older entries below say "Take `site.css`"; read that as this merge.
- Everything else as listed under 1.8.0. In the trial all five start pages kept their height to the pixel, and the projects' own tests passed once the checkbox was ticked by role.

### Template state at 1.8.1

As at 1.8.0, with the merge recipe and the fourth rule of the markup guard.

---

## [1.8.0] – 2026-12-22

GlassKit 1.45 and 1.46 reorder the glass: what floats dims the page instead of covering it, and text on glass has tones of its own. GlassKit's parts follow by themselves; the template's own layer did not, so this release moves it onto the same order.

### Changed

- **GlassKit `^1.44.5` → `^1.46.0`.** The bump alone reached the demo in three places: the second line of list rows reads brighter on dark glass, checkboxes hold their input, and icons in primary buttons lost their fill (see below). Everything after this line is the template's own layer.
- **The header is glass that dims.** Under the scrolled header the page used to shine through a milky pane, and the navigation stood on whatever passed: in the dark theme it read below 4.5:1 at 123 of 140 scroll positions, 2.02:1 over an orange button. It takes the glass of GlassKit's bars now (`--gl-float-dim-deep`), and its muted text and icons take GlassKit's tones for it. Lowest value over the whole page: navigation 2.02 → 10.75:1 in the dark theme and 2.95 → 6.51:1 in the light one, the inactive language 1.51 → 8.36:1 and 5.03 → 7.45:1. The colours still show through. Checked in Safari on an iPhone 17 with iOS 26.3 as well, in the simulator.
- **Muted text on glass takes `--gl-color-text-muted-on-glass`.** 21 rules for cards, panes, leads and articles. Of 515 texts on six views of the demo, those below 4.5:1 (large text 3:1) go from 139 to 44 in the dark theme; what is left is white on the accent and the eyebrows, the brand's colour. Feature text goes from 3.67 to 4.96:1, process steps from 3.41 to 4.55:1, section leads from 3.73 to 5.06:1. The light theme is unchanged: the token is unset there.
- **Reading cards on the short subpages lie on a scrim in the dark theme.** On the blog index and the legal pages the brightest part of the background lies right behind the cards. With `--gl-split-scrim`, which GlassKit uses for the panes of its split surface, blog teasers go from 3.15 to 5.54:1, legal text from 3.23 to 5.70:1 and "Read more" from 3.38 to 4.66:1.
- **Icons in primary buttons are lines again.** GlassKit filled them until 1.44, so 1.4.0 had redrawn the hero's three icons as solid shapes. GlassKit 1.45 draws lines as in every other button, and the solid shapes came out hollow. The original line icons are back.
- **`npm run check:markup` turned its third rule around.** It flagged open lines in those icons; now it names icons made only of closed shapes that do not say whether they are solid (`class="glass-icon--fill"`) or an outline (`fill="none"`). It also knows the flag menu's new base class.
- **The no-JS light mirror** takes 21 lines, its preset rules 18, all printed by the token guard.
- **`npm audit fix`** resolves four new high advisories (`parse5`, two packages behind it, `http-cache-semantics`); the build stays byte-identical. 8 findings remain, all bound to Astro 7 as decided in [#22](https://github.com/JUNGHERZ/GlassKit-Web/issues/22).

### Fixed

- **The flag menu for three and more languages had no glass.** Its panel stood on the page without any blur, in both themes, text on text. The header's `view-transition-name` cut everything inside it off from the page, and so did its `backdrop-filter` once scrolled. The name is gone: equal pixels stay equal while pages cross-fade. The glass lies on `.glw-header::before`, and the menu builds on `.glass-menu`. The demo has two languages and never showed the fault.
- **Without JavaScript the header had no ground at all.** Only a script sets `.is-scrolled`, so the navigation lay bare on the content. The bar always shows there now.
- **The badge on the showcase picture in the light theme** read 1.12:1, the light theme's dark ink on a dark picture. Its bar carries `data-theme="dark"` now, 5.03:1.
- **Both points listed as "Known" are closed:** the feature text (since 1.5.0) and "Read more" on the blog cards (since 1.6.0).

### Added

- **"Reduce transparency" is honoured,** through GlassKit 1.45: every surface turns opaque and nothing blurs. The header follows, and so does the page without JavaScript.
- **Four smoke tests,** for the header's glass, reduced transparency, muted text on glass and the icons, and a check of the bar without JavaScript.

### Known

- **The accent as text keeps the brand's colour.** Eyebrows in GlassKit's orange read 3.13:1 or more in the dark theme where the background is brightest, and about 2.2:1 in the light theme; `brand.css` has the opt-in for the light theme. White on the orange of primary buttons and avatars reads 2.66 to 3.15:1, GlassKit's look; `--gl-btn-primary-bg` and `--gl-color-primary-fill` change it.

Measured in Chromium as before: 26 views in the computed-style protocol, every visible text against its rendered ground, the header at 123 to 140 scroll positions per theme, 21 full-page comparisons and PDF prints. No size, position or scroll height changed. In the light theme only the icons and the badge differ, besides the smoothing of the header's text at 390 px; in print the page counts stay.

### For derived projects

- Take `src/styles/site.css`, `scripts/` and `SKILL.md`, and bump GlassKit to `^1.46.0` in the same pass: the new rules need its tokens. Then `npm run check` and `npm audit fix`, never with `--force`.
- **Look at the icons in primary buttons.** `check:markup` names each one made only of closed shapes. All five live projects have some, 13 in all. Solid ones get `class="glass-icon--fill"`, or go back to line icons as the template did.
- Take `src/components/LanguageSwitcher.astro`, it holds no copy. The guard names its panel in every project that has the file, also with two languages, because the flag menu is in the source either way. Four of the five live projects have it.
- Put `data-theme="dark"` on `.glw-media__bar` in the project's `Showcase`.
- Rules of the project's own for `.glw-header`, for floating surfaces and for muted text on cards: §7 step 9.
- From `tests/smoke.spec.ts` take the four new tests and the line for the bar without JavaScript.

### Template state at 1.8.0

Astro 5 · GlassKit ^1.46.0 · header and flag menu on GlassKit's floating glass · muted text in the tone of its ground · line icons in primary buttons · everything else as at 1.7.2.

---

## [1.7.2] – 2026-12-17

### Changed

- **GlassKit `^1.42.1` → `^1.44.5`.** Seven releases and seven new components, 38 → 45. Measured as before: the computed-style protocol over 8,931 entries on eight page types, now with each page's scroll height, 28 full-page pixel comparisons, and PDF prints with and without JavaScript. No size, position or scroll height changed; 597 values in 46 patterns did. What reaches the demo:
  - **Secondary buttons read darker in the dark theme (1.44.3).** Their label and icons are `#0e2530` instead of `#1a3a4a`, and so are the active audience button and the active language, which take the same ink. The hero's "Hochladen" goes from 7.28 to 9.60:1, the active segment from 8.20 to 10.81:1, the language pill from 8.00 to 10.55:1. The light theme is pixel-identical on every page.
  - **`.glass-bg` clips instead of scrolling (1.44.5).** The page's wrapper was a scroll container. With `overflow: clip` a `position: sticky` inside it sticks to the window, and what runs past its end is cut. The demo has neither; its PDFs keep their page counts and sizes, with and without JavaScript.
  - **Badges and buttons as wide as their text keep it on one line (1.44.0).** 427 values changed to `nowrap`; no box changed size at 1280 or 390 px.
  - **`hidden` hides every GlassKit part (1.44.1).** The template's own `.glw-status[hidden]`, which kept the contact form's status hidden against GlassKit's `display: flex`, is gone; the smoke test checks that the status stays hidden until a submit.
- **The no-JS light mirror** takes the eleven lines the token guard printed: `--gl-color-info`, `--gl-color-info-on-surface`, `--gl-palette-1` to `-3`, `--gl-figure-muted`, `--gl-meter-track`, `--gl-figure-label-color`, `--gl-month-dot-shade`, `--gl-split-scrim` and `--gl-pager-current-rim`.
- **`npm audit fix`** resolves a critical advisory in `vite`, a dev server exposed to the network that could run code, and a moderate one in `semver`, both within their ranges. RSS feed, sitemaps, `llms.txt` and the JavaScript bundle stay byte-identical. Three new moderate findings, in `css-what`, `css-select` and `svgo` behind Astro's SVG optimisation, need Astro 7 like the others; they need crafted selectors or SVGs in a build, so the decision in [#22](https://github.com/JUNGHERZ/GlassKit-Web/issues/22) stands. 8 findings remain.
- **The family numbers** on the product page and in `llms.txt`: GlassKit has 45 components now, GlassKit Elements 56.
- **`SKILL.md`** names what GlassKit added for websites in §2c: status tones, the code block, the pager and the picture modal; the month, the split surface, the chip field and the small figures go with the app territory. §7 step 9 notes the clipping `.glass-bg`.

### For derived projects

- Take `src/styles/site.css` (eleven mirror lines, the status rule gone) and `SKILL.md`; bump GlassKit to `^1.44.5` in the same pass, since without GlassKit 1.44.1 the contact form's status shows before a submit; run `npm run check`, then `npm audit fix`, never with `--force`.
- Look at boxes of the project's own with `position: absolute` that run past the end of the page: they are cut now (§7 step 9). None of the five live projects has one, or a `position: sticky`.
- In the dark theme the secondary buttons, the active audience button and the active language read darker; that is intended.

### Template state at 1.7.2

Astro 5 · GlassKit ^1.44.5 · everything else as at 1.7.1.

---

## [1.7.1] – 2026-12-03

### Changed

- **GlassKit `^1.40.0` → `^1.42.1`.** Measured as before: the computed-style protocol over 8,905 elements on eight page types, 28 full-page pixel comparisons, and contrast on the demo's own backgrounds with the text hidden and the median of the ground. No size or position changed; 117 values in 20 patterns did, all colours, scrims and blur. What reaches the demo:
  - **Tertiary buttons read brighter in the dark theme (1.42.0).** Their label is the control text at 85 % instead of the muted text at 65 %. The hero's second action goes from 4.00 to 5.55:1.
  - **Controls on glass lie in a well (1.42.0, 1.42.1).** On a card, a list or an accordion item, tertiary buttons and badges take no blur of their own. In the dark theme the tertiary button lies in a dark well and the tinted badges on a darker scrim: the pricing card's action goes from 3.11 to 7.29:1, its "Beliebt" / "Popular" flag from 5.13 to 6.48:1, the badges in the decorative mockups from 3.78–4.30 to 4.81–5.36:1.
  - **In the light theme** the badges' scrim is lighter, white at 50 % instead of 30 %. Their contrast stays at 4.90–5.12:1, and the pixel comparison finds 1 to 6 changed pixels on the home pages, none elsewhere.
- **The no-JS light mirror** takes the seven lines GlassKit's changelog names and the token guard printed: `--gl-dialog-scrim`, `--gl-nested-well`, `--gl-nested-raised`, `--gl-nested-scrim`, `--gl-nested-control-text`, `--gl-color-control-text` and `--gl-tone-lift`. Without JavaScript the badges show the light theme's scrim.
- **`npm audit fix`** resolves a new moderate advisory in `fast-xml-parser` within its range. RSS feed, sitemaps and `llms.txt` stay byte-identical. The 5 findings bound to Astro remain, as decided in [#22](https://github.com/JUNGHERZ/GlassKit-Web/issues/22).
- **The family numbers** on the product page and in `llms.txt`: GlassKit Elements has 47 components now.
- **`SKILL.md` §2c** names what GlassKit added for websites: tone badges, icon buttons and the theme toggle's auto state. Menu columns, folding lists, text-area actions and the table's fixed first column and row selection go with the app territory.

### For derived projects

- Take `src/styles/site.css` (seven mirror lines) and `SKILL.md`; bump GlassKit to `^1.42.1`; run `npm run check`, then `npm audit fix`, never with `--force`.
- In the dark theme tertiary buttons read brighter, and on cards, lists and accordion items buttons and badges lie in a well. That is intended; a project that set `--gl-ctx-*` values on these surfaces itself keeps them. None of the five live projects does.

### Template state at 1.7.1

Astro 5 · GlassKit ^1.42.1 · everything else as at 1.7.0.

---

## [1.7.0] – 2026-11-04

### Changed

- **GlassKit `^1.39.0` → `^1.40.0`: one solid focus ring ([GlassKit #32](https://github.com/JUNGHERZ/GlassKit/issues/32)).** `--gl-focus-ring` is new and follows the brand, `--gl-border-focus` and `--gl-shadow-focus` take it, and buttons, pills and the theme toggle mark their focus by themselves now. The protocol over 8,905 elements shows no difference, and 28 full-page pixel comparisons (seven pages in both themes at 1280 and 390 px) are identical: all of this shows only with the keyboard.
- **The template's focus rule steps back.** The outline on `:focus-visible` lay over everything, which now worked against GlassKit: fields showed two rings in two colours, and on FAQ questions the faint orange covered GlassKit's solid ring. site.css draws the outline only on elements without a `glass-` class now, in `--gl-focus-ring` and 2 px clear of them, as GlassKit does. The FAQ rule of 1.6.1 and the card rule of 1.6.0 are gone. Every element has exactly one mark. Measured by comparing pixels with and without focus over every tab stop of five page types (141 stops at 1280 px, 106 at 390 px): at least 4.73:1 in the dark theme and 3.64:1 in the light theme, where 1.6.1 read 1.68:1 and 1.27:1. Both "Known" points of 1.6.1, the faint mark of the consent checkbox and the ring in the light theme, are settled with that.
- **The no-JS light mirror** takes one line, `--gl-focus-ring`. GlassKit's changelog names `--gl-border-focus` and `--gl-shadow-focus` as well, but both now read the same in the two themes and follow the mirrored token, so the mirror drops them: it holds only what differs.
- **`npm audit fix` ([#22](https://github.com/JUNGHERZ/GlassKit-Web/issues/22)):** 14 findings down to 5, through 19 transitive packages within their ranges. The build stays byte-identical.

### Added

- **Two smoke tests.** One checks that every element has exactly one focus mark, and fails against the old rule. The other checks that a card keeps its `backdrop-filter` in the built CSS, and fails against Astro 7's default build, see below.

### Known

- **Astro stays at 5 for now ([#22](https://github.com/JUNGHERZ/GlassKit-Web/issues/22)).** The 5 findings left, `astro` (1 critical), `sharp`, `zod`, `zod-to-ts` and `esbuild`, are fixed only by Astro 7. None reaches a visitor: the sites are static, and the advisories need a server mode, the dev server or untrusted input in the build. The critical one needs a crafted AVIF file in a build; the template processes no images. Astro 5 and 6 have had no release since May and June, though, so no further fixes will come.
- **Do not bump Astro alone.** Tested on copies of the template and six derived projects. Astro 7 builds all of them green, and every build is wrong in a way no build error shows:
  - Lightning CSS, its default CSS minifier, drops `backdrop-filter` wherever `-webkit-backdrop-filter` follows, as in GlassKit's rules. In Chromium the demo goes from 101 blurred elements to 0, in WebKit nothing changes. Browser targets do not help. `vite: { build: { cssMinify: 'esbuild' } }` with `esbuild` as a dev dependency gives CSS byte-identical to today's.
  - `compressHTML` defaults to `'jsx'`, which changes the whitespace at 3,228 tag boundaries of the demo; by Astro's guide a space between inline elements can vanish that way. `compressHTML: true` keeps the visible text identical.
  - It needs Node 22.23.4 or later, and `z` moves to `astro/zod`.
  - Run by an AI agent, `astro preview` detaches into the background, and Playwright's `webServer` reports that it exited early; `--ignore-lock` keeps it in the foreground.
  - A build hook that reads `target` in `astro:build:setup` no longer gets it.

  With these changes the template and five of the projects build with identical CSS and the same visible text, and `npm audit` reports 0. The smoke tests were run on the template only.

### For derived projects

- Take `src/styles/site.css` and `SKILL.md` (`scripts/` is unchanged since 1.5.0); bump GlassKit to `^1.40.0`; run `npm run check`, then `npm audit fix`, never with `--force`, which jumps Astro's major.
- In `brand.css` delete `--gl-border-focus` and `--gl-shadow-focus` if they are set: a project that keeps them keeps the old tinted ring. A colour of its own goes into `--gl-focus-ring`, solid (§3, example in the template's brand.css).
- From `tests/smoke.spec.ts` take the two new tests, and drop the FAQ focus test of 1.6.1.
- Look for a focus rule of the project's own that restates the outline on a GlassKit component: it is a second line beside GlassKit's ring now (§4).

### Template state at 1.7.0

Astro 5 · GlassKit ^1.40.0 · one focus mark per element, all in `--gl-focus-ring` · everything else as at 1.6.1.

---

## [1.6.1] – 2026-11-01

### Changed

- **GlassKit `^1.38.0` → `^1.39.0`.** No theme token is new, so the no-JS light mirror stays as it is. The computed-style protocol over 8,905 elements shows no difference, and 28 full-page pixel comparisons (seven pages in both themes at 1280 and 390 px) are identical. The new `--label-start` and `--full` on toggle, checkbox and radio, `.glass-accordion__summary`, `.glass-toast[popover]` and `.glass-tooltip__hint` are not used by the template; `SKILL.md` §2c names them. What reaches it is GlassKit's focus ring on the accordion trigger, see below.

### Fixed

- **FAQ questions show a focus ring.** The template's ring sits 3 px outside an element, and `.glass-accordion__item` clips with `overflow: hidden`, so a keyboard user never saw it: under focus a closed question changed no pixel, and an open one kept only the ring's lower edge. The computed style reported a solid 2 px outline all along. GlassKit 1.39.0 adds a ring of its own inside the trigger, but it is tinted, 2.69:1 in the dark theme and 1.61:1 in the light theme, and on an open question it stood right above the leftover edge of ours, two lines over the answer. The template's ring now lies inside with `outline-offset: -2px`, on top of GlassKit's and on its corners: one line, 4.16–4.87:1 in the dark theme and 2.61–2.64:1 in the light theme. A smoke test covers it and fails without the rule. Every tab stop of five page types was then checked by comparing pixels with and without focus (141 stops at 1280 px, 106 at 390 px), and all of them show a change now.

### Known

- **The consent checkbox has a faint focus mark:** 1.68:1 in the dark theme, 1.27:1 in the light theme. Its input is invisible, so a ring on it cannot show, and what remains is GlassKit's `--gl-shadow-focus` around the box. That is GlassKit's checkbox, and its toggle and radio work the same way, reported here for upstream.
- **The focus ring in the light theme reads 2.25–2.61:1**, below the 3:1 of a focus indicator. It is the same orange as the accent text; the `brand.css` recipe of 1.6.0 raises it as well, to 6.27:1 on an FAQ question.

### For derived projects

- Take `src/styles/site.css` and `SKILL.md` (`scripts/` is unchanged since 1.5.0); bump GlassKit to `^1.39.0`; `npm run check` prints nothing new.
- From `tests/smoke.spec.ts` take the FAQ focus test.
- Tab once through focusable elements inside `overflow: hidden` in the project's own components: the ring is cut off there, as it was in the FAQ (§7 step 9).

### Template state at 1.6.1

Astro 5 · GlassKit ^1.39.0 · focus ring visible on FAQ questions · everything else as at 1.6.0.

---

## [1.6.0] – 2026-10-30

### Changed

- **GlassKit `^1.31.0` → `^1.38.0`.** Seven minor releases and a patch, measured as before (computed-style protocol over 8,905 elements on eight page types in dark, light, mobile and no-JS light, full-page pixel comparison of seven pages in both themes at 1280 and 390 px, measured contrast). Most of it — tab bar, sheet, tree, menu, tooltip, sorting, list tiles — is not used by the template, and the surface presets are unchanged. What reaches it:
  - **The status line of the contact form is 28 px lower (1.36.0).** `.glass-status p` has `margin: 0` now, so the line goes from 82 to 54 px, on a phone from 103 to 75 px; icon and text stay centred.
  - **Accent text on a card has its own token (1.35.0)**, see the next entry.
  - **The no-JS light mirror** takes six new lines: `--gl-dialog-glow-top`, `--gl-dialog-well`, `--gl-dialog-raised`, `--gl-dialog-control` and `--gl-badge-selected-color` at `initial`, and `--gl-color-primary-on-glass`. GlassKit's changelog names them, and the token guard printed exactly these lines.
- **Accent on a card uses `--gl-color-primary-on-glass`.** A card is brighter than the page, and GlassKit asks links of a page's own on a card to take the new token as well. The template's step numbers, "Read more" links, hovered post titles, the privacy link of the contact form and the focus ring on a card do now. Measured in the dark theme on the demo's own backgrounds: contact link 5.22 → 6.92:1, step numbers 3.04 → 4.02:1, hovered post title 3.03 → 4.01:1, "Read more" and focus ring 2.81 → 3.72:1 on the first card. The light theme is pixel-identical on every page, and in the dark theme only these spots differ. Line icons on a card stay on the primary text: the feature icons reach 3.06:1, and the showcase rail is `aria-hidden`. A smoke test covers the rules and fails against the old ones.
- **The family numbers on the product page and in `llms.txt`** are current: GlassKit 38 components, GlassKit Elements 46 (they said 34 and 33).

### Added

- **`brand.css` carries an opt-in for accent text in the light theme.** GlassKit keeps the primary as text there on purpose, because a fixed mix would darken every brand alike, so its orange reads about 2.4:1. The recipe takes the badge ink for accent text and starts the gradient text at primary-dark: on the demo's backgrounds accent text and icons go from 1.97–2.55:1 to 4.72–6.12:1, gradient text from 2.42 → 3.40:1 to 3.40 → 5.81:1 (large text, limit 3:1). Tested uncommented, through the guard and on the built page. The demo keeps the orange: that look is a brand decision.
- **`SKILL.md`** names GlassKit's new building blocks in §2c (`.glass-breadcrumbs`, the extended `.glass-table`, `.glass-badge--md`, `.glass-list--grid`, `--gl-avatar-size`, and tooltip, menu and tree as app territory), the card rule in §3 and §4, and a review point in §7. All "not for" cases still hold: `.glass-segmented` has no link variant, and its items stay on one line.

### Known

- **"Read more" on the blog cards stays below AA in the dark theme, at 3.37–4.97:1 depending on the card.** The blog page is short, and GlassKit's aurora scales with the page, so its brightest part lies right behind the cards. It is the same cause as the feature text (4.09:1, see 1.5.0), which is unchanged.
- **GlassKit's orange as text in the light theme reads about 2.4:1**, as it did before this release; see the recipe above.

### For derived projects

- Take `src/styles/site.css` and `SKILL.md` (`scripts/` is unchanged since 1.5.0); bump GlassKit to `^1.38.0`; run `npm run check`. A mirror the project edited gets the six lines printed.
- `brand.css` needs nothing: with the dark-primary recipe, `--gl-color-primary-on-glass` follows by itself. Whoever sets that token, sets it in all three blocks. The light-theme recipe is a visible design change, so offer it rather than adopt it silently.
- Accent text of the project's own on a card takes the new token (§7 step 9). The five current projects have none outside `site.css`.
- From `tests/smoke.spec.ts` take the card test. The older accent test still passes: the suite runs in the light theme, where the new token is the accent text.

### Template state at 1.6.0

Astro 5 · GlassKit ^1.38.0 · accent on cards through `--gl-color-primary-on-glass` · opt-in for AA accent text in the light theme · everything else as at 1.5.0.

---

## [1.5.0] – 2026-10-27

### Changed

- **GlassKit `^1.27.0` → `^1.31.0`.** Four minor releases and a patch, measured as before (computed-style protocol over 8,905 elements on eight page types in dark, light, mobile and no-JS light, plus measured contrast and PDF prints). Most of it — tab bar, segmented control, steps, sheet dialog, flush lists — is not used by the template. What reaches it:
  - **Text and icon contrast (1.31.0)**, the one visible change: muted text, card text and icons now meet WCAG AA by default. In the light theme muted text goes from 55 % to 68 % ink, card text from 60 % to 68 %, icons from 35 / 50 / 70 % to 55 / 65 / 80 %; in the dark theme muted text from 60 % to 65 %. Measured on the demo's own backgrounds, text hidden and the background sampled: in the light theme the section lead, footer text, feature text and FAQ answers go from 3.37–3.47:1 to 4.87–5.10:1; in the dark theme from 3.74–6.53:1 to 4.09–7.42:1. The protocol shows 5,860 differences in 450 patterns, all of them these colour transitions, the accordion and the button padding below — no rendered width or height changed outside the accordion.
  - **The no-JS light mirror** takes the eight new light values (seven tokens and the select chevron); GlassKit's changelog names the mirror explicitly, and the token guard printed exactly these lines.
  - **The accordion collapses with a grid now (1.30.0)** — `grid-template-rows` from `0fr` to `1fr` instead of a `max-height` capped at 500 px. The template's no-JS fallback, `max-height: none`, no longer reached it: without JavaScript every FAQ answer but the first was 0 px high. site.css now undoes both forms. The smoke test had not noticed, because it checked only the first answer — which is open in the markup anyway; it now checks every answer of the default view (B2B questions stay hidden without JavaScript, B2C is the default), and it fails against the old fallback.
  - **Every button has 24 px inline padding (1.31.0)**, where buttons without `--auto` had the browser's 6 px. In the template these are full-width, so nothing moves; a button that takes its width from its text grows by 36 px.

### Fixed

- **The header prints once, at the top of page 1 ([#20](https://github.com/JUNGHERZ/GlassKit-Web/issues/20)).** Browsers repeat `position: fixed` on every printed page, so from page 2 on the header covered the content — on the privacy page its logo and menu button sat over the footer links. In print it is `position: absolute` now. The rule stands right after the `.glw-header` rule: placed next to the skip link's print rule, as first proposed, it lost to the later `position: fixed` of the same specificity, and the first print still showed the header on page 2. Checked by PDF, page by page: page 2 starts with the footer, page 1 is unchanged; the print smoke test checks the position.
- **The token guard reads brand.css the way projects write it ([#21](https://github.com/JUNGHERZ/GlassKit-Web/issues/21)).** It matched selectors letter for letter, so `[data-theme='light']` in single quotes or a no-JS rule like `:root:not([data-theme='dark']):not([data-theme='light'])` went unrecognised — and it printed ✓ having checked none of a project's 12 light values. Quotes are normalised now, the `:root` and `html` forms of the light rule count, any no-JS root rule that excludes `data-theme` counts, and a light rule with tokens that the guard cannot place on the root fails instead of being skipped. Tested with the issue's forms (both values found), with one twin removed and one changed (both reported) and with a light rule on a subtree (fails); the five derived projects still pass with the same counts as before.

### Known

- **Feature text on the glass cards reads 4.09:1 in the dark theme**, up from 3.74:1 but below 4.5:1: it uses muted text over the bright aurora of that section. GlassKit's own card text, `--gl-card-text-color`, is 70 % in the dark theme — a candidate if the template wants AA there too.
- **The primary button's glow prints as a pale orange box** without background graphics (the footer's "Abonnieren"). That is GlassKit's button in print, reported here for upstream.

### For derived projects

- Take `src/styles/site.css` (mirror values, the no-JS FAQ fallback, the header in print), `scripts/` and `SKILL.md`; bump GlassKit to `^1.31.0`; run `npm run check`. A brand.css in single quotes or with another no-JS selector is checked properly now — if it reports something, that was missing before too.
- From `tests/smoke.spec.ts` take the stronger no-JS FAQ check (and the checkbox line of 1.3.0, if still open).
- Look at buttons without `--auto` that size to their text, e.g. in a row of actions: they are 36 px wider now.

### Template state at 1.5.0

Astro 5 · GlassKit ^1.31.0 · AA contrast for muted text in the light theme · no-JS FAQ on GlassKit's grid accordion · header prints once · brand.css guard tolerant of quotes and selector variants · everything else as at 1.4.1.

---

## [1.4.1] – 2026-10-18

### Changed

- **GlassKit `^1.26.0` → `^1.27.0`.** It adds the droplet — a fluid, iOS-26-style selection for the tab bar and `.glass-segmented` (`--droplet`), driven by the new optional module `glasskit-droplet.js` — and tokens for a capsule behind the active tab. The template uses neither. Computed-style protocol over 8,905 elements on eight page types in dark, light, mobile and no-JS light: 0 differences. The light mirror and its preset rules need nothing new — the droplet's gloss token is the same in both themes and `none` under the surface presets.
- **SKILL.md §2c** names the droplet and how a project loads its module, and records that it does not change why the hero's audience switch stays `.glw-seg`.

### For derived projects

- Bump GlassKit to `^1.27.0` with the next sync and take `SKILL.md`; nothing else changes. The notes of 1.4.0 (and 1.3.0, if still open) apply as written.

### Template state at 1.4.1

Astro 5 · GlassKit ^1.27.0 · everything else as at 1.4.0.

---

## [1.4.0] – 2026-10-18

### Fixed

- **Icons in primary buttons render as icons ([#17](https://github.com/JUNGHERZ/GlassKit-Web/issues/17)).** GlassKit fills icons in `.glass-btn--primary` by design (`fill`, `stroke-width: 0`), and the hero's outline icons lost their strokes: the download arrow became a small triangle, the calendar a solid block, the camera in the device panel a silhouette without its lens. They are filled glyphs now, DE and EN — an arrow over a tray, a calendar with rings and header band, a camera with the lens cut out (`fill-rule="evenodd"`). The editorial hero's speech bubble is a closed shape and was already right. The markup guard gains a third rule: icons in primary buttons must consist of closed shapes, and it names every open line with file and line — against the old hero it reports all four outline icons. Overlapping closed shapes, like the old camera, still need a look.
- **The header CTA hides below 900 px when it is a link ([#18](https://github.com/JUNGHERZ/GlassKit-Web/issues/18)).** `.glw-header__cta { display: none }` (0,1,0) lost to GlassKit's `a.glass-btn { display: inline-flex }` (0,1,1) as soon as a site made its CTA a link: it stayed in the header and pushed the menu button off screen. The rule is `.glass-btn.glw-header__cta` now. The template's own CTA was a `<button>` without any action; it is one link per audience now (B2C → pricing, B2B → contact), in the header and in the menu, so the demo exercises the case. At 390 px the menu button sits at 324–370 px, the issue's figures; the header (DE/EN × dark/light × B2C/B2B) and the open menu render pixel-identical to before. A smoke test checks both widths and fails against the old rule.
- **Accent text follows `--gl-color-primary-text` ([#19](https://github.com/JUNGHERZ/GlassKit-Web/issues/19)).** Eyebrows, links, step numbers, list markers, line icons and the focus ring took `--gl-color-primary` — the button fill, which a brand darkens for white button text. They read `var(--gl-color-primary-text, var(--gl-color-primary))` now (14 rules); fills, tints and glows keep the primary. Gradient text (headline glint, stats, case metrics) runs from `--glw-gradient-text-from` to `--glw-gradient-text-to`, by default primary → primary-dark. With the default palette nothing changes (computed-style protocol: 0 differences). Measured with `#c25028` on the default dark ground, text hidden and the background behind it sampled: eyebrow, step number, quote mark, footer link and consent link at 1.35–3.41:1 and the glint at 2.16 → 1.52:1 without the recipe below, 4.98–12.6:1 and 5.32 → 7.19:1 with it. A smoke test sets the tokens and checks every rule follows them.

### Changed

- **GlassKit `^1.25.0` → `^1.26.0`**, which adds `--gl-color-primary-text` (the primary as text) and `--gl-tab-bar-active-color` (JUNGHERZ/GlassKit#12). Both themes declare the new token as `var(--gl-color-primary)`, so the light mirror needs nothing new and the demo renders identically: 0 differences in 8,982 elements.

### Added

- **A brand.css recipe for a dark primary**: three blocks — lighter accent and gradient text in the dark theme, the primary again in the light theme, and the no-JS block (which also covers printing). The "Ocean Blue" example is down to the two lines GlassKit needs since 1.11, plus the warm background glow, which is not derived. The explanatory notes moved out of the commented CSS: uncommented, a sentence inside a block would have swallowed the declaration after it.
- **The token guard checks brand.css:** every value it sets for `[data-theme="light"]` needs an identical twin in its no-JS block, or the dark value applies without JavaScript. The three Mona projects pass — 4, 14 and 6 light values, all twinned.

### For derived projects

- Take `src/styles/site.css`, `scripts/` and `SKILL.md`, bump GlassKit to `^1.26.0`, run `npm run check`. If the 1.3.0 sync is still open, its notes apply first (one test line per project).
- Header CTAs that are links hide below 900 px with the new site.css — no markup change needed.
- Components are not synced, so check the icons in your own primary buttons: the guard flags open lines (all five pass today). A hero still carrying the template's original icons takes the filled ones from `src/components/Hero.astro`.
- A dark brand primary takes the recipe from the template's brand.css, all three blocks; the guard checks the no-JS twins.

### Template state at 1.4.0

Astro 5 · GlassKit ^1.26.0 · accent text on `--gl-color-primary-text` with gradient-text hooks · filled icons in primary buttons, guarded · header CTAs as links · everything else as at 1.3.0.

---

## [1.3.0] – 2026-10-18

### Changed

- **GlassKit `^1.19.1` → `^1.25.0`.** Six minor releases and four patches, measured as before: a computed-style protocol of 8,982 elements on eight page types in dark, light, mobile and no-JS light, before and after, and full-page screenshots of both builds served side by side. The protocol shows 658 differences, none of them in colour, size, position or spacing: `text-align: left` became `start` (right-to-left support, 1.20.0), inputs end in an ellipsis when their text overflows (1.25.0), list titles may break inside a long word (1.23.0), and the consent checkbox's invisible input now lies on top of its box and takes the click (1.20.0). The screenshots are pixel-identical in all fourteen cases — dark, light, phone, no-JS light and the ticked consent box included. The physical `padding-left` / `border-left` of the article overrides still win over GlassKit's new logical properties (same specificity, site.css loads later).
- **No-JS light mirror** gained `--gl-select-chevron` (1.20.0: the select's arrow is drawn in the muted text colour in the light theme instead of white). The token guard named exactly this one line; of the 17 new theme tokens all others are the same in both themes.
- **The contact-form test ticks the consent box by role.** With the input on top, a click on `.glass-checkbox__box` is intercepted ("intercepts pointer events") and the test timed out after 30 s; `getByRole('checkbox').check()` is what GlassKit intends.
- **The submit button dims while sending.** site.js has always disabled it during the request; since GlassKit 1.21.2 a disabled `.glass-btn` looks disabled (0.45, not-allowed cursor).

### Added

- **Support for GlassKit's surface presets in the no-JS path.** `data-surface="solid"` (1.24.0) and `"tint"` (1.25.0) on `<html>` work with JavaScript out of the box — measured on the demo with the attribute in the served HTML: in dark and light, under both presets, not one element still blurs, and surfaces and shine follow the preset. Without JavaScript there is no `data-theme`, so the light mirror's glass surfaces outranked the preset (specificity 0,2,0 against 0,1,0) and brought translucent white plates and the inner shine back. The mirror now carries GlassKit's light preset blocks as two more rules, `:root[data-surface="solid" | "tint"]:not([data-theme])` — dormant without the attribute. The token guard compares them with GlassKit token by token and prints a missing rule ready to paste. Two smoke tests pin each preset into the served HTML with JavaScript off and check the surface token.
- **Printing in the light theme.** Printed in the dark theme, the privacy page came out as light grey text on white paper, with the skip link at the bottom of the page. site.js now switches to the light theme on `beforeprint` and back on `afterprint` — the recipe from GlassKit 1.21.1 — and the light mirror's media query is `(prefers-color-scheme: light), print`, so a page printed without JavaScript is light too. The skip link is hidden in print (two classes: GlassKit's `a.glass-btn { display: inline-flex }` outranks one). Checked by PDF: the privacy page prints dark on white with the skip link gone; Chromium fires both events for its own PDF export. Two smoke tests cover the theme switch, the hidden skip link and the no-JS print.
- **SKILL.md:** GlassKit presets and printing in §3, ticking GlassKit controls by role in the testing note, `.glass-input-wrap` in §2c, right-to-left in §3b (GlassKit mirrors itself since 1.20, the glw layer still has about two dozen physical left/right values), and the disabled submit button in the `Contact` row.

### For derived projects

All five were synced to 1.2.1 with GlassKit 1.19.1 on 2026-10-01 and carry the guards, so this is a regular sync per SKILL.md §7:

- Take `src/styles/site.css`, `src/scripts/site.js`, `scripts/` and `SKILL.md`; bump GlassKit to `^1.25.0`; `npm run check` should pass right away.
- **Change one line in the smoke suite:** all five click `#kontakt .glass-checkbox__box` in the contact-form test (jungherz-com line 178, monacore-eu 152, monahilft-de 179, monaoffice-de 154, wimmer-service-nrw 130). With GlassKit ≥ 1.20 that click is intercepted and the test times out; tick the box with `page.locator('#kontakt').getByRole('checkbox').check()`.
- Print one legal page with Ctrl+P after the sync. Dark-only projects (jungherz-com and wimmer-service-nrw pin `data-theme="dark"`) print in the light theme as well — intended, paper is white.

### Template state at 1.3.0

Astro 5 · GlassKit ^1.25.0 · surface presets supported with and without JavaScript · light-theme printing · everything else as at 1.2.1.

---

## [1.2.1] – 2026-10-01

### Added

- **Skip link and a `<main>` landmark on every page.** Measured on the live demo before: ten tab stops in the header (logo, five nav links, DE, EN, theme, CTA) before the first piece of content on every page, five on a phone, and no `<main>` at all — screen-reader users had no "main content" landmark to jump to, keyboard users no way past the header (WCAG 2.4.1, level A). BaseLayout now wraps every page in `<main id="main" tabindex="-1">` and puts a skip link in front of the header: the first tab stop, visible only with keyboard focus, and one Enter later the focus is in the content. It is the secondary button on an opaque plate — 5.0:1 (dark) and 11.7:1 (light) at the plate's darkest point; the primary's white on orange would miss AA. On the bilingual 404 it follows the language branch, like header and footer. Three smoke tests cover the keyboard path, both languages including the 404, and exactly one `<main>` on every page with header and footer outside it.
- **Markup guard checks landmarks.** `npm run check:markup` now also fails when the layout lacks `<main>` or the skip link, and names every page or component that brings its own `<main>` — after a sync that would be a second, nested one.

### For derived projects

- In the BaseLayout diff (SKILL.md §7 step 4), take the `skipLabels` lines, the skip-link block and `<main id="main" tabindex="-1">` around `<slot />`; keep the project's own meta. The CSS (`.glw-skip`, `#main:focus`) arrives with site.css.
- `npm run check` names what is left. monahilft wraps seven pages in its own `<main>` (home, podcast, the `[slug]` pages and the 404, each DE and EN) — remove those tags, the content stays. The other four have none.
- A project with a third language adds its label to `skipLabels`.

### Template state at 1.2.1

Astro 5 · GlassKit ^1.19.1 · skip link and one `<main>` landmark on every page, guarded · everything else as at 1.2.0.

---

## [1.2.0] – 2026-10-01

### Changed

- **GlassKit `^1.14.0` → `^1.19.1`.** Five minor releases and two patches, measured like 1.1.0: a computed-style protocol of every element on eight page types (home, legal pages, blog, article, EN, 404) in dark, light and no-JS light, 8,795 elements before and after the bump. No colour, size or spacing changed anywhere. The only computed differences are 1.15.1's stacking change: `.glass-bg` becomes one isolated stacking context, its aurora decorations move to `z-index: -1`, and its children — header, sections, footer — stop being stacking contexts of their own. Pixel comparison against the old stacking rules: identical on every page and at six scroll positions under the fixed header, apart from compositing noise (≤ 6/255 per channel), and one real improvement on the 404 page — the aurora `::after` used to sit *above* the footer there, because the footer's `display: contents` language wrapper never got the old `z-index: 1`; it no longer washes out the footer text (up to 14/255). The CSS of all five derived projects was checked for the same risk: no `z-index` ≥ 50 outside the header and none negative, so the change is safe there as well.
  New in GlassKit and not used by the template yet: segmented control, steps, bottom sheet and empty state (1.15.0), date strip, calendar and image picker (1.16.0), `--scroll`/`--wrap` for the segmented control and an iOS fix for date fields (1.17.0), a warning tone for badges with its tokens (1.18.0), toast action and close button plus `--gl-toast-top` (1.19.0); `.glass-btn[hidden]` now really hides (1.16.0). SKILL.md §2c maps them to website use — and names where the glw layer stays separate on purpose.
- **No-JS light mirror** gained `--gl-color-warning-on-surface` (1.18.0; its light value mixes with black, the dark one with white). The token guard reported exactly this one line.
- **`npm test` runs both guards** (`npm run check`) before the smoke suite, and the CI step runs `npm run check`.
- **SKILL.md §7 rewritten for large jumps.** Template and GlassKit now move in one pass, because the template's site.css is written against a GlassKit version and the guards check that pairing. Added: the GlassKit bump, wiring the guards in older projects, fixing exactly what `npm run check` prints, and a review list for what no guard sees (`z-index` since 1.15.1, `brand.css` overrides GlassKit now derives itself, project patches that may counteract upstream fixes).

### Added

- **`scripts/check-markup.mjs` — markup guard (`npm run check:markup`).** Since 1.1.0, site.css relies on markup: `.glw-prose` only overrides `.glass-prose`. A sync takes site.css wholesale but never the components and legal pages that carry the classes, so a derived project silently lost its running-text styling — measured on the template with the class removed: paragraphs from 24 px to `line-height: normal`, margins and font size to browser defaults. The guard lists every `file:line` where an override class lacks its GlassKit base, and flags a GlassKit too old to have the base at all. Run against the five derived projects (read-only): it names all of their legal pages.
- **SKILL.md §2c — GlassKit building blocks vs. the glw layer**, and two rules in §4: how the glw layer builds on a GlassKit component (both classes in the markup, deviations only in site.css, the pair registered in the markup guard), and the stacking order since GlassKit 1.15.1.

### Fixed

- **The demo's brand tints follow the brand.** Five rules held the default orange as fixed `rgba()` values — `::selection`, the feature icon plate, the active pill in the Showcase window, the warm glow in the media slot and the process step numbers — so they stayed orange in every rebranded project and showed the dark-theme orange in light mode as well. They now mix from `--gl-color-primary` and `--gl-color-primary-dark` at the same strengths. Measured against the old values: dark mode pixel-identical; light mode follows the lighter light primary (≤ 8/255 on the plates, 17/255 in the media glow), as GlassKit 1.7.0 decided for its own primary chip; with the "Ocean Blue" example from `brand.css` exactly these spots turn blue and nothing else on the page changes. Three derived projects had run into this on their own: monahilft and monaoffice had replaced the literals locally with the very same expressions, wimmer-service had put its red in as a new literal, and monacore had fixed only `::selection` — its pink site still shows four orange tints. Text and icons on filled primary surfaces (initials avatar, Flow core) now use `--gl-color-on-primary`, so a project's opt-in to dark AA ink reaches them; the fixed teal avatar keeps its own white. SKILL.md §4 names both patterns.
- **Token guard works on every derived project.** It crashed on a project without a light mirror (wimmer-service pins `data-theme="dark"` on `<html>` by brand decision) and found the mirror only by luck where a project has several `prefers-color-scheme: light` blocks (monahilft, monaoffice). It now looks for the exact `:root:not([data-theme])` rule in any of them, passes a project with a pinned `data-theme`, prints ready-to-paste replacement lines for outdated values, and names an outdated GlassKit when the mirror holds tokens the installed version lacks.

### Not adopted, on purpose

- **`.glass-segmented` for the hero's audience switch.** Same semantics as `.glw-seg` (`role="group"`, `aria-pressed`), but it keeps labels on one line: at 320 and 360 px the second option ("Für Unternehmen") would end at 362 px — past the pill and, at 320 px, past the viewport — where `.glw-seg` wraps the label inside the pill today. The language pill `.glw-lang` consists of links with `aria-current`, which `.glass-segmented` does not style. Both stay in the glw layer until GlassKit covers these cases.

### For derived projects

All five are on GlassKit 1.6.4 with a template state from before 1.0.0, so this is the large jump SKILL.md §7 is now written for — in one pass:

- Take `src/styles/site.css`, `src/scripts/site.js`, `scripts/` and `SKILL.md` from the template, bump GlassKit to `^1.19.1`, wire `npm run check` (§7 step 7).
- Fix what `npm run check` prints: the light mirror lines, and `glass-prose` next to every `glw-prose` (from 1.1.0 — every legal page).
- The brand-tint fix arrives with site.css: no difference for monahilft and monaoffice (their local fix is identical), four orange tints disappear from monacore's pink site, and wimmer-service's red `::selection` literal becomes the same colour through the token.
- Review per §7 step 9. Visible from GlassKit 1.7.0 on: the badge ink (see 1.1.0). monahilft and monaoffice carry local contrast workarounds for badges from before 1.7.0 (`.glw-chip`; in monaoffice also the Bento and Flow badges): white text in dark, the raw state colour in light and no-JS light. 1.7.0 solves the same problem with its own ink tokens, and the light half of the workaround puts back exactly the ink 1.7.0 replaced (2.0–2.5:1) — remove the whole block after the bump.

### Template state at 1.2.0

Astro 5 · GlassKit ^1.19.1 · 20 catalog sections · running text on GlassKit's `.glass-prose` · `npm run check` guards the no-JS light mirror and the markup base classes · everything else as at 1.1.0.

---

## [1.1.0] – 2026-09-20

### Added

- **`scripts/check-light-mirror.mjs` — drift guard for the no-JS light mirror.** The mirror block in site.css is the only place where a GlassKit token has to be repeated by hand, and nothing verified it: no browser test runs the JS-off + OS-light path. The script compares the mirror against GlassKit's `[data-theme="light"]` block, fails with the exact lines to add, and runs via `npm run check:tokens` — as the first step of `npm test` and as its own CI step ahead of the smoke suite.

### Changed

- **GlassKit `^1.6.4` → `^1.14.0`.** Eight minor releases, taken in two steps and measured on the built site, dark and light, before and after each. From **1.7.0**: badges reach WCAG AA in both themes via a scrim behind the tint and lightened (dark) / darkened (light) label ink — a visible change in the demo and in every derived project (`.glass-badge--primary/--success` labels shift, dark `#f5a623` → a pale sand, light `#e8852d` → a warm brown; primary button, checkbox tick and toggle knob unchanged by design), and state colours re-branded in `brand.css` now move fill, border, text and glow together. Projects preferring the 1.6.x chips add the five-token revert block from GlassKit's CHANGELOG to `brand.css`. From **1.7.1 to 1.14.0**: the only measured differences are the 1.11.0 tokens now mixed from `--gl-color-primary` instead of holding fixed amber (`--gl-color-primary-mid`, `--gl-border-warm`, `--gl-border-focus`, `--gl-shadow-btn-primary`, `--gl-shadow-focus`) — within rounding of the old values with the default palette, and finally brand-aware with a custom one. Along the way: `color-scheme` is declared (1.7.1), so browser-drawn controls follow the theme; checkbox, radio and toggle align on the first line of a multi-line label (1.11.0), which is exactly the consent checkbox in the contact form on a phone; badges can be chips (1.12.0); `.glass-skeleton`, `.glass-table` and `.glass-prose` exist (1.14.0).

- **`.glw-prose` builds on GlassKit's `.glass-prose`.** The text pages and the blog article carry `glass-prose glw-prose` now; GlassKit styles headings, paragraphs, lists, links, code, quotes, images and tables, and site.css keeps only what the website wants differently — column width, the compact heading, muted paragraphs, and for articles the larger headings, primary list markers, hover-only link underlines, the serif pull-quote without a surface, and bordered code. The old `display: grid; gap: 14px` rhythm is replaced by GlassKit's margins, with one em-based rule keeping the site's air under headings. Net effect on the rendered pages, measured: heading spacing within a pixel of before (13.8 px under a heading for 14, 25.8 px above for 26), line-height 1.65 → 1.6, and article paragraphs now render at their intended 15.5 px — the old base rule `.glw-prose p { font-size: 15px }` sat later in the file and had been overriding the article rule all along. Running text gains `pre`, `img`, `hr` and table styling it never had.

- **No-JS light mirror completed and kept in step with GlassKit.** The block in `src/styles/site.css` gained the tokens whose light value differs from the dark one and which it had been missing — `--gl-color-primary/success/error-on-surface`, `--gl-state-scrim`, `--gl-color-success-dark`, `--gl-color-error-dark` and the pre-existing gap `--gl-toggle-thumb-bg`; without them badges rendered with dark-theme ink when the OS is light and JS is off. For the five 1.11.0 tokens it now holds the same `color-mix()` expressions as GlassKit, so a brand colour reaches glow and focus ring in that path too. **Derived projects must apply this as well**; the guard above tells them exactly what is missing (SKILL.md §3 and §7).

### Fixed

- **Five mirror values that never matched GlassKit.** The guard's first run found `--gl-bg-aurora-3`, `--gl-bg-light-streak-1/2`, `--gl-bg-warm-glow` and `--gl-placeholder` carrying hand-estimated values (white streaks instead of the teal ones, off-by-one alphas) rather than GlassKit's — present since the block was written, visible only with JS off under a light OS preference. Now mirrored verbatim; `--gl-icon-on-primary` follows GlassKit's indirection (`var(--gl-color-on-primary, #ffffff)`) so a dark-ink opt-in reaches the no-JS path too.

### For derived projects

*Added after the release — the original entry did not name the markup step.*

- **Add `glass-prose` next to every `glw-prose`** (legal pages, blog article layout). `.glw-prose` in site.css now only overrides GlassKit's running text; without the base class, paragraphs fall back to `line-height: normal`, font size and margins to browser defaults, and links lose their styling. These files are never overwritten by a sync, so `npm run check:markup` (since 1.2.0) lists every spot.
- **Wire the token guard** (`scripts/check-light-mirror.mjs`, `check:tokens`) and paste the lines it prints into the light mirror.
- **Expect the badge change from GlassKit 1.7.0** (paler ink in dark, darker in light); keep it, or restore the 1.6.x chips with GlassKit's revert block in `brand.css`.

### Template state at 1.1.0

Astro 5 · GlassKit ^1.14.0 · 20 catalog sections · running text on GlassKit's `.glass-prose` with `.glw-prose` as the site's override layer · no-JS light mirror guarded by `npm run check:tokens` · everything else as at 1.0.0.

---

## [1.0.0] – 2026-07-19

First versioned release — GlassKit Web becomes the official website layer of the
GlassKit family, proven in five production sites (monaoffice.de, monahilft.de,
monacore.eu, wimmer-service.nrw, jungherz.com).

### Added

- **Product landing page + docs** (`site/`, static DE/EN) deployed at
  https://glasskit-web.jungherz.com — the LUMEN demo now builds to `/demo/`
  next to it (one repo, one Pages deployment, two builds). `site/` is not part
  of the template and is deleted when deriving a project.
- **CHANGELOG.md** (this file) as the versioned update guide for derived
  projects; referenced from SKILL.md recipe §7.

### Changed

- Repository renamed **GlassKit-Web-Template → GlassKit-Web**; custom domain
  `glasskit-web.jungherz.com` replaces the github.io project page. In
  `astro.config.mjs` the demo now uses `site: 'https://glasskit-web.jungherz.com'`
  and `base: '/demo/'`; all derived URLs (canonical, hreflang, sitemap,
  robots.txt, llms.txt, test baseURL) follow automatically.
- `deploy.yml` builds twice (static `site/` at the root, Astro demo at
  `/demo/`) and uploads one merged Pages artifact. Derived projects remove the
  assemble step (marked `GlassKit-Web only`).

### Template state at 1.0.0

Astro 5 · GlassKit ^1.6.4 · 20 catalog sections (incl. `Hero`/`HeroEditorial`,
`Bento`, `Flow`, `Showcase`) · B2C/B2B audience switch · dark/light theming ·
opt-in blog with RSS · opt-in i18n via language branches (DE root, EN under
`/en/`) · provider-agnostic contact form · SEO (canonical, hreflang, sitemap,
robots.txt, llms.txt, JSON-LD) · no-JS fallbacks throughout · Playwright smoke
suite as deploy gate.
