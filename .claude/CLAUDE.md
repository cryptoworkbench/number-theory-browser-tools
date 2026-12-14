# CLAUDE.md

Interactive browser tools that visualize number theory and abstract algebra. One page per tool, vanilla HTML/CSS/JS, no build system, no package manager, no tests. The diagram teaches, the text supports it.

## Verifying changes

Open the modified `.html` in place via `file://` and exercise the controls. Tool pages load `../assets/…`, so never copy a page elsewhere. Only Google Fonts may be loaded from outside the repo.

## Layout

- One top-level directory per tool, containing exactly one `.html` page (`ls` for the list). `index.html` is the hub.
- `assets/`: `palette.css`, `site.css`, `theme.js` (site chrome), the `nt-*.js` modules on `window.NT`, and `i18n/` (translation data only).
- Each tool dir has a stray `CLAUDE_RESUME_COMMAND` / `RESUME_CLAUDES_CHAT` file. Not part of the app; leave it.
- `Finite Groups/zz-old.html` is tracked. Don't use it as a scratch file.

## Shared modules (`assets/nt-*.js`)

`NT.core` (plain-Number math, elliptic-curve helpers), `NT.bigint`, `NT.svg`, `NT.store`, `NT.layout` (needs core first), `NT.i18n`, `NT.picker` (needs bigint, store, i18n first). Each assigns one frozen object to its own `NT` namespace.

- A helper that more than one tool needs belongs in the matching module. A tool's own rendering, state and playback stay in its page.
- Include them as plain `<script src>`: no `defer`, no `async`, no `type="module"`. Put them immediately before the page's inline `<script>`, in the order core, bigint, svg, store, layout, i18n, picker. Then come `assets/i18n/site.js` and the page's own `assets/i18n/<page-slug>.js`.
- The inline script is an IIFE that opens with one `const { ... } = NT.NAME;` line per namespace used, names sorted by code point, namespaces in the order above.
- Never assign to, redefine or shadow an `NT` member. Fix shared behaviour in the owning module.
- `NT.store`'s keys (`group-params`, `ab-params`, `number-palette`) and payload shapes are a contract between pages. Don't rename or reshape them without a migration for values already stored.

## Style and palette

- `<link>` `assets/palette.css` immediately before `assets/site.css`, both before the tool's `<style>`.
- A tool's `<style>` declares no literal color (no hex, `rgb()`, `hsl()`, named color). Every color is `var()` against `palette.css` tokens (use the semantic `--role-*` layer; its header comment says what each means). A local custom property is fine if it is a non-color or is built only from `var()`/`color-mix()`.
- Theme follows `prefers-color-scheme` until the visitor flips the toggle. Only an explicit choice is persisted (`site-theme-choice`).
- Render geometry with `NT.svg.svgEl`. Invalidate stale animation callbacks with a `generation` counter.

## i18n

- The engine is `assets/nt-i18n.js`; the language list and rules live there. Script, digit and plural rules are enforced by `.planning/phases/06-multi-language-support/i18n-check.js`, which is the source of truth, so don't restate them here.
- **New tools and new features are English-only.** Do not add other-language entries unless asked. Existing pages keep their translations; don't break them.
- Every user-visible string comes from a dictionary entry bound with `data-i18n*` (static markup) or `translate()`/`translateInto()`/`bindText()` (script-rendered). Use one whole-sentence template per message, never concatenated fragments. Text reaches the DOM as a text node, `textContent` or `setAttribute`, never `innerHTML`. Numerals are never locale-formatted (`NT.bigint.fmt` is the one formatter).
- A page's `onLangChange` callback re-renders its dynamic text without resetting tool state.
- Adding a tool: a `site.nav.<id>` key in `assets/i18n/site.js` plus its nav link on every page, `hub.card.<id>.title`/`.desc` in `assets/i18n/hub.js`, the page's own `assets/i18n/<page-slug>.js`, the canonical header copied from the Sieve of Eratosthenes, and a row in `i18n-check.js`'s `PAGES` table.

## Git

- Commit finished changes directly on `main`; push only when asked.
- Separate worktrees: when the user says "I like it now, integrate this worktree into main", fast-forward the worktree's branch into `main` (in the main checkout), return to the main checkout (`ExitWorktree` with `keep` if inside the worktree), then `git worktree remove <path>` and `git branch -d <branch>`. Pushing stays a separate request.
