# sv-tcf3 Design Tokens (source of truth)

Faithful to theCourseForum's Django design system. **Inter** font, **blue** primary, **orange** accent,
**stone** neutrals. Dark mode via `data-theme="dark"` on `<html>` (with `prefers-color-scheme` fallback when
no explicit `data-theme="light"`). These exact values live in `src/app.css`. Components consume the **semantic**
vars (`--bg`, `--fg`, `--primary`, …) — NOT the raw scales — so dark mode works automatically.

## Tailwind v4 `@theme` + semantic layer

This is authored into `src/app.css`. Key facts for component authors:

- Neutral scale = Tailwind **stone** (50→950). Primary = **blue**. Accent = **orange**. success=green, warning=yellow, danger=red.
- Fonts: `--font-sans` / `--font-display` = Inter stack; self-hosted via `@fontsource/inter` (400/500/600/700).
- Radius scale is compressed: button/input = `rounded` (4px), cards = `rounded-xl` (6px→our 0.5rem), modals/stats = `rounded-2xl`.
- Use the `dark:` variant — wired to `[data-theme="dark"]` via `@custom-variant`.

### Semantic vars (use these in components)

Write them as normal Tailwind colors: `--fg-muted` is `text-fg-muted`, `--border` is `border-border`.

| var                                | light                        | dark                         | role                 |
| ---------------------------------- | ---------------------------- | ---------------------------- | -------------------- |
| `--bg`                             | #f8f8f8                      | stone-950                    | page bg              |
| `--bg-elevated`                    | #fff                         | stone-900                    | card/surface         |
| `--bg-muted`                       | #f0f0ee                      | stone-800                    | input/toggle bg      |
| `--bg-hover`                       | stone-200                    | stone-700                    | hover bg             |
| `--fg`                             | stone-900                    | stone-50                     | primary text         |
| `--fg-muted`                       | stone-500                    | stone-400                    | secondary text       |
| `--fg-subtle`                      | stone-400                    | stone-500                    | placeholder/tertiary |
| `--primary`                        | blue-500                     | blue-800                     | primary action       |
| `--primary-hover`                  | blue-600                     | blue-700                     | primary action hover |
| `--accent`                         | orange-500                   | orange-500                   | accent action        |
| `--border`                         | stone-200                    | stone-800                    | default border       |
| `--ring`                           | blue-500                     | blue-500                     | focus ring           |
| `--success`/`--warning`/`--danger` | green-600/yellow-500/red-500 | green-500/yellow-500/red-500 | status               |

## Component visual specs (BEM → Tailwind)

**Button** — inline-flex, gap 8px, `font-medium`, `rounded`, transition 150ms. Sizes sm(h-8 px-3 text-sm) /
md(h-10 px-4 text-sm) / lg(h-12 px-6 text-base) / xl(h-14 px-8 text-lg). Variants: primary(bg primary→hover lighter,
white text), accent(bg accent→hover darker), secondary(transparent + border, hover bg-hover), ghost(transparent,
hover bg-hover), danger(bg red-600→hover red-500), link(primary text, hover underline). Disabled opacity-50.
Focus-visible: 2px ring offset-2. Loading: spinner.

**Card** — bg-elevated, 1px border, `rounded-xl`, p-5. Hover: border→fg-subtle, shadow-md (rating-card also
`-translate-y-0.5`). Course card: column→`md:flex-row` gap-6.

**Badge/pill** — `px-2 py-0.5 text-xs font-medium rounded-full`. Variants default/primary/accent/success/warning/danger
(tinted bg + colored text; dark uses rgba tints).

**Rating bar** — h-1.5 track bg-muted `rounded-full`, fill width-transition 300ms. **Quality thresholds**:
excellent ≥4.0 = green-500, good 3.0–3.9 = blue-500, average 2.0–2.9 = yellow-500, poor <2.0 = red-500.
Rating badge = same thresholds, 10% opacity bg + 600-weight color. Stars: empty stone-300, filled yellow-500.

**Header** — sticky top-0 h-16, bg `--bg`, border-b, z-200, inner max-w-[80rem]. Logo icon 2rem, text-lg
font-semibold (hide <640px). Nav links text-sm font-medium fg-muted, hover bg-muted. Theme toggle = ghost icon btn.
Transparent variant for landing.

**Footer** — bg stone-900 (dark stone-950), text stone-200, py-12/`sm:py-16`, inner max-w-[80rem], grid
`md:grid-cols-[2fr_1fr_1fr_1fr]`. Section titles text-sm font-semibold uppercase tracking-wide white. Links stone-400→white.
Social icons 2.25rem square bg stone-800.

**Input** — h-10 px-3 text-sm bg-elevated, 1px border, `rounded`. Focus: border→ring + `ring-3` rgba(blue,.15).
Sizes sm(h-8)/lg(h-12). Error: red border. Textarea min-h-24. Select: custom chevron, appearance-none.
Search input: h-9 bg-muted border-transparent, focus bg `--bg` + border primary.

**Modal** — backdrop fixed inset-0 bg-black/50 backdrop-blur-sm (dark /70). Dialog max-w-lg bg-elevated
`rounded-2xl` shadow-xl. Sizes sm(24rem)/lg(48rem)/xl(64rem)/full. Header p-6 border-b, body p-6 overflow-y-auto,
footer p-4/6 bg-muted border-t. Anim scale-95→100 200ms.

**Alert** — flex gap-3 p-4 `rounded`. Variants info(blue-50/blue-700)/success/warning/danger (tinted). Icon 1.25rem,
title text-sm font-semibold, desc text-sm.

**Dropdown** — min-w-48 p-1 bg-elevated border `rounded` shadow-lg z-100. Items p-2 px-3 text-sm `rounded-md` hover bg-muted.

**Skeleton** — shimmer gradient bg-muted→bg-hover→bg-muted 1.5s, `rounded-md`.
