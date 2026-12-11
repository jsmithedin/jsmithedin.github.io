# Evangelion UI Redesign — Design

Date: 2026-12-11
Status: Draft for approval

## Intent

Restyle jamielab.uk in the visual language of [Evangelion UI](https://www.ff.bio/ui/evangelion)
(MIT), **Original** theme. Jamie likes the aesthetic and wants the site to use its style; the
library's React widgets themselves are not wanted. The site's content, page structure and
build pipeline stay as they are.

## Goals

- Every page (home, blog index, post) reads as Evangelion UI "Original": amber live values,
  vermilion alerts, cel-mint nominal states on near-black, condensed type, clipped-corner
  panels, scanlines, halation glow.
- Replace the terminal motif (`$ ls …` prompts, `~/` brand, typing animation) with
  Evangelion-style bilingual labels whose Japanese means something in context.
- Home page gets two live effects: a **waveform** driven by real posting activity and a
  **triad consensus** panel replacing the header stats.
- Long posts stay comfortable to read.

## Non-goals

- No React, no shadcn, no Next.js, no new npm dependencies.
- No content, URL, or information-architecture changes.
- No light theme (site is dark-only today and stays so).
- No theme switcher (Modern/Mono are not offered).

## Anti-goals (failure even if it "works")

- Post prose that is tiring to read (e.g. condensed body text, glow on body copy, low contrast).
- Effects on post pages that distract from reading.
- Motion that ignores `prefers-reduced-motion`.
- Japanese text that is decorative gibberish or doesn't match its English label.
- Regressing the large-screen readability work (`clamp()` sizing from commit 7d9185a/5936545).

## Constraints

- Eleventy 3 + Nunjucks. CSS is inlined from `css/style.css` and JS from `js/main.js` via
  shortcodes in `.eleventy.js`; keep that mechanism (still one CSS file, one JS file).
- Markdown renderer emits fixed class names (`post-p`, `post-h2`, `post-list`, `post-quote`,
  `post-link`, `post-hr`, `code-block`, `code-lang`, `inline-code`, `hljs`). Restyle these;
  don't rename them.
- Fonts from Google Fonts only. Tabler icons webfont may stay or go (builder's call).
- Must work at phone width with no horizontal scroll.

## Approaches considered

1. **CSS port into existing templates (chosen).** Recreate Evangelion UI's tokens, fonts and
   panel shapes in `style.css`; adjust Nunjucks markup where the look needs new elements;
   effects in vanilla JS. Keeps the static site simple and fast.
2. **Add React and install the real components.** Gets the genuine widgets but drags a React
   toolchain into a simple Eleventy site for components Jamie doesn't need. Rejected.
3. **Copy the library's compiled CSS.** Its selectors target its own React markup under
   `.eu-shell`, so it wouldn't apply without rewriting all markup anyway. Rejected.

Theme options shown: Original, Modern, Mono. **Jamie picked Original.**

## Decided by Jamie

- Theme: **Original**.
- Post body font: **Barlow** (regular width), not Barlow Condensed or a serif.
- Terminal motif: **swap** for Evangelion-style labels.
- Effects: **both** waveform and triad consensus on the home page, as in the mockup.
- Japanese labels: keep, but each must mean something in context (glossary below).

## Design

### Tokens (on `:root`, replacing current ones)

```
--bg:        #060405   page
--surface:   #0b0607   panels, rows, code blocks
--line:      #3a2416   hairlines / dim borders
--accent:    #f08724   amber: live values, primary borders, headings
--alert:     #e31c18   vermilion: alerts, Japanese captions
--mint:      #5ee39b   nominal / approved states, topic badges
--blue:      #4c96ff   secondary series (available; use sparingly)
--ink:       #f4ebdd   titles
--text:      #d8cbbb   body
--muted:     #a8988a   secondary text
--glow:      0 0 12px rgba(240,135,36,.42)
--glow-mint: 0 0 10px rgba(94,227,155,.4)
```

Language badge colours (`--lang-*`) are kept as-is.

### Typography

| Role | Font |
|---|---|
| Nav, section labels, row titles, badges, UI | Barlow Condensed 400/600/700, uppercase + tracked for labels |
| Big titles (home name, page titles, post title) and Japanese captions | Shippori Mincho B1 700 |
| Dates, stats, readouts, code | Share Tech Mono |
| Post body, descriptions | Barlow 400/600 |

Existing `clamp()` body/container sizing is preserved; only families and colours change.

### Surface treatment

- Page background: `--bg` plus a subtle scanline overlay (repeating 1px line at ~2.5% white).
- Nav: bottom border 2px `--accent`; brand in amber with `--glow`.
- Panels (post rows, repo cards, triad nodes): `--surface` fill, 4px amber left edge,
  top-right corner clipped (`clip-path` polygon). Hover: brighter edge / slight glow.
- Section headings: amber uppercase tracked label with `■` marker, thin `--line` top rule,
  small red Japanese caption.
- Badges: outlined, uppercase. Topic badges mint; language badges keep their colours.
- Post prose: no glow, `--text` on `--bg`, `max-width` ~66ch. `h2` = amber condensed
  uppercase with amber left bar. Code blocks: `--surface`, mint left border, `code-lang`
  label in amber. Inline code amber Share Tech Mono. Links amber, underlined.
- highlight.js token colours remapped to the palette (keywords amber, strings mint,
  numbers/literals vermilion, comments muted, titles/functions ink, others blue sparingly).

### Japanese glossary

Each label is English + Japanese, Japanese meaning the same thing (or the Eva-flavoured
equivalent). Builder uses exactly these.

| Where | English | Japanese | Meaning |
|---|---|---|---|
| Nav brand caption | jsmithedin | エジンバラ支部 | Edinburgh branch (cf. NERV branches) |
| Home hero label | Personnel file | 人事記録 | personnel record |
| Waveform header | Signal / last 12 months | 投稿波形 | posting waveform |
| Triad header | Triad consensus | 三者合議 | three-party deliberation |
| Triad node 1 | Archive·1 (post count) | 記録庫 | archive / records store |
| Triad node 2 | Forge·2 (repo count) | 工房 | workshop |
| Triad node 3 | Station·3 (Edinburgh) | 拠点 | base / station |
| Node status | — | 可決 | approved |
| Triad result | Resolution | 決議可決 | resolution passed |
| Home: latest posts | Latest transmissions | 最新通信 | latest communications |
| Home: projects | Active projects | 開発案件 | development projects |
| Blog index label | Archive | 全記録 | all records |
| Post page label | Post 09 (etc.) | 第九話 | episode nine (kanji numeral from post's index) |
| Back link | All posts | 戻る | return |
| Footer build stamp | Built | 構築 | construction / build |

Post numbering: 1-based chronological index in `collections.post` (oldest = 1). Kanji
numerals for 1–99 (一…九十九) via a small Eleventy filter.

### Terminal motif removal

- `~/jsmithedin` → `jsmithedin` + `エジンバラ支部` caption.
- All `$ …` header/section labels → the bilingual labels above.
- Post header `$ cat ./posts/slug.md` → `第N話 · POST NN`.
- Footer `$ built …` → `構築 · BUILT <time> — SOURCE`.
- `.prompt` spans removed. The typing animation in `main.js` is removed (the triad
  sequence becomes the page's "boot" moment).

### Waveform (home page only)

- Placed under the name/subtitle in the hero's left column, framed by 1px amber top/bottom
  rules, header row: `投稿波形 · SIGNAL / LAST 12 MONTHS` left, decorative `● SYNC nn.n%`
  readout right in mint.
- `<canvas>`, vanilla JS, ~90px tall, DPR-aware, resizes with container.
- Draws: faint centre line and 12 month ticks; faint mint reference sine; amber signal sine
  with glow whose **amplitude along the x-axis interpolates real posts-per-month for the
  last 12 months** (min amplitude so empty months still show a low trace).
- Data: computed at build time from `collections.post` dates (new Eleventy filter, e.g.
  `postsPerMonth(12)` relative to build date), emitted as a `data-activity="[…]"`
  JSON attribute on the canvas.
- Pauses when off-screen (`IntersectionObserver`) or tab hidden. Under
  `prefers-reduced-motion: reduce`, draws one static frame.
- No-JS fallback: the framed header row still renders; canvas is just empty.

### Triad consensus (home page only)

- Replaces `.header-stats` in the hero's right column.
- Panel with amber border; header `三者合議 · TRIAD CONSENSUS` + decorative `CODE nnn`.
- Three nodes, each a clipped panel: name (`ARCHIVE·1 記録庫` etc.), amber Share Tech Mono
  value (`NN POSTS`, `NN REPOS`, `EDI 55.9°N`), and a mint `可決` chip.
- Result row: `RESOLUTION` + `決議可決 3/3` in mint Shippori with mint glow.
- Boot sequence on load: chips light at ~0.5s / 1.0s / 1.5s, result at 2.0s. Reduced
  motion or no JS: all lit immediately (lit state is the default in CSS; JS opts into the
  sequence by adding a class first).
- Blog index keeps a simple single stat (post count) styled as one triad-style node; no
  animation there.

### Decorative readouts

`SYNC nn.n%` and `CODE nnn` are decoration. Builder's call: derive them deterministically
from build data (e.g. SYNC from fraction of last 12 months with a post, CODE from total word
count mod 1000) so they're stable per build rather than random.

### Pages

- **Home:** nav → hero (name, waveform | triad) → latest transmissions (3 post rows) →
  active projects (repo grid of clipped cards) → footer.
- **Blog index:** nav → header (全記録 · ARCHIVE, title, subtitle, post-count node) → post
  rows → footer.
- **Post:** nav → back link (戻る · ALL POSTS) → 第N話 label → title → meta bar (date,
  read time, tags) → description → prose → footer. No effects.

### Responsive

- Hero two-column → single column under ~800px (triad below waveform).
- Triad nodes stay full-width rows; repo grid collapses as it does today.
- Clip-path corners and scanlines retained at all sizes.

## Left to the builder

- Exact spacing, hover states, and clip sizes within the spirit above.
- Whether to keep Tabler icons or replace with text glyphs (■ ▶ ●).
- Waveform drawing details (frequencies, line widths) — the mockup at
  `.superpowers/brainstorm/*/content/effects.html` is the reference.
- Kanji-numeral filter implementation.
- Add `.superpowers/` to `.gitignore`.

## Verification

- `npm run build` succeeds; spot-check home, blog index, and two posts at phone, laptop and
  ≥1600px widths.
- Reduced-motion check (DevTools emulation): waveform static, triad pre-lit.
- No horizontal scroll at 375px.
- Lighthouse accessibility contrast passes for body text and labels.
