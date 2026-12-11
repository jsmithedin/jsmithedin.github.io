# Evangelion UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the Eleventy site in Evangelion UI's "Original" theme, with bilingual labels, and add a live waveform and a triad consensus panel to the home page.

**Architecture:** Pure helper functions (kanji numerals, posts-per-month, decorative readouts) live in `lib/eva.js`, are unit-tested with `node --test`, and are registered as Eleventy filters. Templates get new markup and labels. `css/style.css` is rewritten around new tokens. `js/main.js` swaps the typing animation for the waveform and triad boot sequence. CSS and JS are still inlined by the existing shortcodes.

**Tech Stack:** Eleventy 3, Nunjucks, markdown-it, highlight.js, vanilla JS/canvas, Node 23 built-in test runner. No new npm dependencies.

**Spec:** `docs/superpowers/specs/2026-12-11-evangelion-redesign-design.md`. Read it first. The tokens, typography table, Japanese glossary and page anatomy there are authoritative, and this plan doesn't repeat them.

## Global Constraints

- No new npm dependencies. No React.
- Keep the class names the markdown renderer emits: `post-p`, `post-h2`, `post-h3`, `post-list`, `post-quote`, `post-link`, `post-hr`, `code-block`, `code-lang`, `inline-code`, `hljs`.
- Keep the existing `clamp()` sizing on `html` font-size and the `.nav-inner`/`.site-main` max-width.
- Google Fonts only: Barlow Condensed 400/600/700, Barlow 400/600, Shippori Mincho B1 700, Share Tech Mono. Drop JetBrains Mono and Syne.
- Japanese strings are exactly the ones in the spec's glossary. Don't invent others.
- Effects (waveform, triad animation) appear on the home page only. Post pages get no animation.
- All motion respects `prefers-reduced-motion: reduce`.
- No horizontal scroll at 375px width.

## Review Focus

1. **A post count over 99** (or a bad index): `kanjiNumeral` must fall back to Arabic digits, not throw or print garbage. Tested in Task 1.
2. **A year with no posts, or no posts at all:** `postsPerMonth` returns all zeros, `syncPercent` returns `"0.0"`, and the waveform still draws a low trace instead of a flat line or NaN. Tested in Task 1, checked in Task 5.
3. **Posts dated in the future or more than 12 months ago:** they're excluded from the activity array, not counted in the wrong month. Tested in Task 1.
4. **Reduced motion or JS disabled:** the triad must show fully lit, not stay blank. CSS defaults to lit, and JS only adds the hiding class when it will run the sequence. Checked in Task 5.
5. **A narrow phone:** the hero must stack, and the triad, waveform and clipped panels must not overflow at 375px. Checked in Task 6.

---

### Task 1: Pure helpers and Eleventy filters

**Files:**
- Create: `lib/eva.js`
- Create: `test/eva.test.js`
- Modify: `.eleventy.js` (register filters after the existing `displayTags` filter)
- Modify: `package.json` (add `"test": "node --test"`)

**Interfaces:**
- Produces (exported from `lib/eva.js`, CommonJS):
  - `kanjiNumeral(n: number) -> string`: 1–99 as kanji (`1→"一"`, `10→"十"`, `11→"十一"`, `20→"二十"`, `99→"九十九"`). Anything else (0, negatives, ≥100, non-integers) gives `String(n)`.
  - `postsPerMonth(dates: Date[], months: number, now: Date) -> number[]`: length `months`, oldest first. The last element is `now`'s calendar month (UTC). Dates outside the window, including future dates, are ignored.
  - `syncPercent(activity: number[]) -> string`: percentage of months with ≥1 post, one decimal place (`"25.0"`). Empty or all-zero input gives `"0.0"`.
  - `triadCode(posts: {content: string}[]) -> string`: total word count (HTML stripped, split on whitespace, as `readingTime` does) mod 1000, zero-padded to 3 digits.
  - `postNumber(posts: {url: string}[], url: string) -> number`: 1-based index of `url` in `posts` (which is chronological). Returns 0 if not found.
- Eleventy filters registered with the same names. `postsPerMonth` is registered as `activity(posts, months = 12)`, which maps `p.date` and passes `new Date()`, then returns the array. Templates serialise it with Nunjucks' built-in `dump` filter.

- [ ] **Step 1: Write the failing tests** in `test/eva.test.js` using `node:test` and `node:assert/strict`:
  - `kanjiNumeral`: `1→"一"`, `9→"九"`, `10→"十"`, `11→"十一"`, `20→"二十"`, `45→"四十五"`, `99→"九十九"`, `100→"100"`, `0→"0"`.
  - `postsPerMonth` with `now = new Date("2026-12-11T00:00:00Z")`, `months = 12`:
    - dates `2026-12-01`, `2026-12-05`, `2026-06-02` give an array of length 12, with `[11] === 2`, `[5] === 1`, and all others 0.
    - `2025-12-31` (outside the window) and `2027-01-01` (future) are ignored, so the sum is 0.
    - `[]` gives twelve zeros.
  - `syncPercent([0,0,1,0, 0,0,0,0, 0,3,3,3]) === "33.3"`. `syncPercent([]) === "0.0"`. `syncPercent(Array(12).fill(0)) === "0.0"`.
  - `triadCode([{content:"<p>one two</p>"},{content:"three"}]) === "003"`.
  - `postNumber([{url:"/a/"},{url:"/b/"}], "/b/") === 2`. A missing URL gives `0`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, cannot find module `../lib/eva`.
- [ ] **Step 3: Implement `lib/eva.js`** to the signatures above. Month buckets: `(now.getUTCFullYear() - d.getUTCFullYear()) * 12 + (now.getUTCMonth() - d.getUTCMonth())` gives months-ago. Keep it when `0 ≤ ago < months`, at index `months - 1 - ago`.
- [ ] **Step 4: Run** `npm test`. Expected: all pass.
- [ ] **Step 5: Register the filters** in `.eleventy.js` (`require("./lib/eva")`). Run `npm run build`. Expected: build succeeds with no template errors.
- [ ] **Step 6: Commit:** `git add lib test .eleventy.js package.json && git commit -m "feat: add Evangelion helper filters"`

### Task 2: Tokens, fonts, base chrome (nav, footer, body)

**Files:**
- Modify: `_includes/base.njk`: the Google Fonts link, nav brand, footer
- Modify: `css/style.css`: the `:root` tokens, `html`, `body`, `a`, `body::after`, `.site-nav*`, `.nav-*`, `.site-footer`, `.footer-*`; delete `.prompt`
- Modify: `js/main.js`: remove the typing-animation IIFE (leave the file empty except for a comment, ready for Task 5)

**Interfaces:**
- Produces CSS tokens used by every later task, named exactly as in the spec: `--bg --surface --line --accent --alert --mint --blue --ink --text --muted --glow --glow-mint`, plus `--font-ui` (Barlow Condensed), `--font-display` (Shippori Mincho B1), `--font-mono` (Share Tech Mono), `--font-body` (Barlow). Keep the `--lang-*` tokens.
- Produces utility classes for later tasks:
  - `.jp`: a Japanese caption, in `--font-display`, `--alert` colour, small, letter-spaced.
  - `.eva-label`: the uppercase tracked `--font-ui` label.
  - `.panel`: the `--surface` fill, 4px `--accent` left border, top-right corner clipped with `clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)`.

- [ ] **Step 1: Replace the tokens, fonts and base styles** as above. The scanline overlay goes on `body::after`, which already exists: a `repeating-linear-gradient(0deg, rgba(255,255,255,.025) 0 1px, transparent 1px 3px)`, fixed, `pointer-events:none`.
- [ ] **Step 2: Nav markup:** `<a class="nav-brand">jsmithedin <span class="jp">エジンバラ支部</span></a>`. Nav links become uppercase `.eva-label`s (whether to keep the Tabler icons is the builder's call, per the spec). Nav has a 2px `--accent` bottom border, and the brand gets `text-shadow: var(--glow)`.
- [ ] **Step 3: Footer markup:** `<span class="jp">構築</span> BUILT {{ build.time }} — <a …>SOURCE</a>`.
- [ ] **Step 4: Run** `npm run build && grep -c "エジンバラ支部" _site/index.html _site/blog/index.html`. Expected: 1 for each. Also `grep -c 'class="prompt"' _site/index.html` should give 0 once Tasks 3–4 are done. For now, just confirm none are left in `base.njk`.
- [ ] **Step 5: Commit:** `git commit -am "feat: Evangelion tokens, fonts and base chrome"`

### Task 3: Home and blog index pages (static)

**Files:**
- Modify: `index.njk`, `blog.njk`
- Modify: `css/style.css`: the `.site-header`, `.header-*`, `.section-*`, `.blog-row*`, `.blog-preview`, `.blog-list`, `.repo-grid`, `.repo-card*`, `.card-*`, `.badge*`, `.meta-item` rules. Replace `.header-stats`/`.stat*` with the triad classes below.

**Interfaces:**
- Consumes: `activity`, `syncPercent`, `triadCode` (Task 1); `.jp`, `.eva-label`, `.panel`, tokens (Task 2).
- Produces the markup that Task 5's JS hooks into. The names are fixed:
  - `<div class="waveform"><div class="waveform-head">…</div><canvas class="waveform-canvas" data-activity='{{ activity | dump }}' aria-hidden="true"></canvas></div>`
  - `<div class="triad">` containing a `.triad-head`, three `.triad-node` (each with `.triad-name`, `.triad-value`, and `.triad-status` holding `可決`), and a `.triad-result` holding `<b class="triad-result-value">決議可決 3/3</b>`.
  - CSS default: everything lit. Hide rules apply only under `.triad.is-booting`: a `.triad-node:not(.is-lit) .triad-status` and, when the triad lacks `.is-resolved`, `.triad-result-value` get `opacity:0`, with a 0.2s transition.

- [ ] **Step 1: Home hero:** the left column has `<p class="jp">人事記録 · <span class="eva-label">Personnel file</span></p>`, the `h1` and the subtitle, followed by the waveform block. Its head reads `投稿波形 · SIGNAL / LAST 12 MONTHS` on the left and `● SYNC {{ activity | syncPercent }}%` in mint on the right, with `{% set activity = collections.post | activity %}` at the top of the template. The right column is the triad. Its head reads `三者合議 · TRIAD CONSENSUS` / `CODE {{ collections.post | triadCode }}`. The nodes:
  - `ARCHIVE·1 記録庫` / `{{ n }} POSTS`
  - `FORGE·2 工房` / `{{ repos | length }} REPOS`
  - `STATION·3 拠点` / `EDI 55.9°N`
- [ ] **Step 2: Home sections:** the labels become `■ LATEST TRANSMISSIONS <span class="jp">最新通信</span>` and `■ ACTIVE PROJECTS <span class="jp">開発案件</span>`, and `.blog-row` and `.repo-card` get the `.panel` treatment. Remove every `$ …` label and `.prompt` span.
- [ ] **Step 3: Blog index header:** `<p class="jp">全記録 · <span class="eva-label">Archive</span></p>`, the title and the subtitle. Replace the stats with a single static `.triad-node` (no `.triad` wrapper, so no animation) showing `ARCHIVE·1 記録庫` / `N POSTS`.
- [ ] **Step 4: Styles:** the hero is `display:grid; grid-template-columns: 1.3fr 1fr`. Topic badges are outlined in mint, and language badges keep their `--lang-*` colours, outlined. Dates and read times are in `--font-mono`, amber. Row titles are in `--font-ui` 600, uppercase, `--ink`, and descriptions are in `--font-body`, `--muted`.
- [ ] **Step 5: Run** `npm run build && grep -o 'data-activity=.[^ ]*' _site/index.html`. Expected: a JSON array of 12 integers. Also `grep -c '\$ ' _site/index.html _site/blog/index.html` should show no terminal prompts left. Open `_site/index.html` via `npm run serve` and compare it with the mockup at `.superpowers/brainstorm/*/content/effects.html`.
- [ ] **Step 6: Commit:** `git commit -am "feat: Evangelion home and blog index"`

### Task 4: Post page and prose

**Files:**
- Modify: `_includes/post.njk`
- Modify: `css/style.css`: the `.post-header`, `.back-link`, `.post-title`, `.post-meta-bar`, `.post-description`, `.post-content`, all `.post-*` prose classes, `.code-block*`, `.code-lang`, `.inline-code`, and all `.hljs*` rules

**Interfaces:**
- Consumes: `postNumber`, `kanjiNumeral` (Task 1); tokens and `.jp` (Task 2).

- [ ] **Step 1: Header markup:**
  - Back link: `<span class="jp">戻る</span> ALL POSTS`.
  - Label: `{% set n = collections.post | postNumber(page.url) %}<p class="jp">第{{ n | kanjiNumeral }}話 · <span class="eva-label">POST {{ "%02d" | format(n) }}</span></p>`. Nunjucks has no `%02d`, so use a `padStart` filter or `("0" + n) | slice` style. Builder's call.
  - The `$ cat` line is removed.
- [ ] **Step 2: Prose styles:**
  - `.post-p` and `.post-list` use `--font-body`, `--text`, no glow, `max-width: 66ch`, `line-height: 1.7`.
  - `.post-h2` is `--font-ui` uppercase, amber, with a 4px amber left bar. `.post-h3` is `--font-ui` 600, `--ink`.
  - `.post-link` is amber and underlined. `.post-quote` has a mint left border, in `--muted`.
  - `.code-block` uses `--surface` with a 3px mint left border, and `.code-lang` is an amber `--font-mono` label. `.inline-code` is amber `--font-mono`.
  - hljs colours: keyword/built_in amber; string/attr mint; number/literal vermilion; comment `--muted` italic; title/function `--ink`; type/variable/params `--blue`; everything else `--text`.
- [ ] **Step 3: Run** `npm run build && grep -o '第[^話]*話' _site/blog/cataloguing-the-archive/index.html`. Expected: `第九話`. The first post (`building-the-house-of-knowledge-rag-on-a-budget` slug, lowercased per its permalink) gives `第一話`. Check the slug with `ls _site/blog`.
- [ ] **Step 4: Manual check:** read one long post with code blocks at laptop width in `npm run serve`. The body text should be Barlow, with no glow and no motion.
- [ ] **Step 5: Commit:** `git commit -am "feat: Evangelion post page and prose"`

### Task 5: Waveform and triad boot sequence

**Files:**
- Modify: `js/main.js`
- Modify: `css/style.css`: the `.waveform*` and `.triad*` sizing and states

**Interfaces:**
- Consumes the Task 3 markup: `.waveform-canvas[data-activity]`, `.triad`, `.triad-node`, `.triad-result`, and the classes `is-booting`, `is-lit`, `is-resolved`.

- [ ] **Step 1: Waveform.** Write `initWaveform(canvas)` in `main.js` (no globals; wrap the file in an IIFE).
  - Parse `data-activity`, then `amp(x) = 0.15 + 0.85 * interp(activity, x) / Math.max(1, Math.max(...activity))`.
  - Size the canvas to its rect × `devicePixelRatio`, and resize with a `ResizeObserver`.
  - Each frame draws:
    - a centre line plus 12 ticks in `rgba(240,135,36,.12)`;
    - a mint reference sine at `rgba(94,227,155,.35)`, amplitude 0.18h;
    - an amber `#f08724` signal sine with `shadowBlur` glow and amplitude `0.42h * amp(x)`, plus a small high-frequency ripple.
    The mockup's draw loop is the reference.
  - Animate with `requestAnimationFrame`. Pause when an `IntersectionObserver` reports the canvas off-screen or `document.hidden` is true.
  - Under `matchMedia("(prefers-reduced-motion: reduce)")`, draw one frame and stop.
- [ ] **Step 2: Triad.** Write `bootTriad(el)`. If reduced motion is on, return (it stays lit). Otherwise add `is-booting`, add `is-lit` to nodes at 500/1000/1500ms, and `is-resolved` at 2000ms.
- [ ] **Step 3: Wire up** on `DOMContentLoaded` for each `.waveform-canvas` and `.triad`. Both are no-ops on pages without them.
- [ ] **Step 4: Manual checks** in `npm run serve`, with the console open:
  - The home page animates, and the triad lights in sequence. Scrolling the waveform off-screen stops the frames: `performance` shows no rAF activity, or add a temporary counter.
  - With DevTools "Emulate prefers-reduced-motion: reduce", the waveform is still and the triad shows lit at once.
  - With JS disabled, the triad is lit.
  - Temporarily set `data-activity` to all zeros in DevTools and reload the script: the low trace is still visible, with no NaN errors.
  - There are no console errors on the blog index or post pages.
- [ ] **Step 5: Commit:** `git commit -am "feat: waveform and triad consensus effects"`

### Task 6: Responsive pass and final verification

**Files:**
- Modify: `css/style.css`: the existing `@media (max-width: 640px)` block, plus a new `@media (max-width: 800px)` hero rule

- [ ] **Step 1:** Under 800px the hero becomes `grid-template-columns: 1fr`, with the triad below the waveform. Under 640px, title sizes step down and the nav links wrap without overflow.
- [ ] **Step 2: Run** `npm test && npm run build`. Expected: both succeed.
- [ ] **Step 3: Manual check** at 375px, 1280px and 1800px on the home page, the blog index and two posts:
  - No horizontal scroll at 375px (`document.documentElement.scrollWidth === innerWidth` in the console).
  - The large-screen `clamp()` sizing still scales.
- [ ] **Step 4: Contrast:** run a Lighthouse accessibility audit on the home page and one post. Contrast failures on body text or labels must be fixed by lightening `--muted`/`--text`.
- [ ] **Step 5: Commit:** `git commit -am "fix: responsive and contrast pass for Evangelion theme"`
