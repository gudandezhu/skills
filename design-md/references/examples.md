# DESIGN.md 样例

## 目录

1. [Dark Terminal — Deep Terminal 人格](#样例-1-dark-terminal)
2. [Warm App — Warm Salon 人格](#样例-2-warm-salon)
3. [Editorial — Editorial 人格](#样例-3-editorial)

---

## 样例 1: Dark Terminal

> 风格: Deep Terminal 人格，暗色高对比，monospace 重

```markdown
---
version: "alpha"
name: "Nexus"
description: "Developer infrastructure monitoring dashboard"
colors:
  void: "#0A0A0B"
  surface: "#111113"
  surface-raised: "#1A1A1E"
  surface-overlay: "#222228"
  primary: "#00E599"
  primary-dim: "#00B377"
  on-primary: "#0A0A0B"
  secondary: "#5EEAD4"
  tertiary: "#818CF8"
  on-surface: "#E4E4E7"
  on-surface-dim: "#A1A1AA"
  error: "#F87171"
  outline: "#27272A"
  glow: "#00E599"
typography:
  headline-display:
    fontFamily: "JetBrains Mono"
    fontSize: "40px"
    fontWeight: "700"
    lineHeight: "1.1"
    letterSpacing: "-0.03em"
  headline-lg:
    fontFamily: "JetBrains Mono"
    fontSize: "28px"
    fontWeight: "600"
    lineHeight: "1.2"
    letterSpacing: "-0.02em"
  body-md:
    fontFamily: "Inter"
    fontSize: "14px"
    fontWeight: "400"
    lineHeight: "1.7"
  body-sm:
    fontFamily: "Inter"
    fontSize: "13px"
    fontWeight: "400"
    lineHeight: "1.6"
  label-md:
    fontFamily: "JetBrains Mono"
    fontSize: "12px"
    fontWeight: "500"
    lineHeight: "1.4"
    letterSpacing: "0.05em"
  mono:
    fontFamily: "JetBrains Mono"
    fontSize: "13px"
    fontWeight: "400"
    lineHeight: "1.6"
rounded:
  none: "0px"
  sm: "2px"
  md: "4px"
  lg: "6px"
  full: "9999px"
spacing:
  base: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  gutter: "16px"
  margin: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "8px 20px"
  button-primary-hover:
    backgroundColor: "#00CC88"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.on-surface-dim}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
  button-ghost-hover:
    textColor: "{colors.primary}"
  card:
    backgroundColor: "{colors.surface-raised}"
    rounded: "{rounded.md}"
    padding: "20px"
  card-hover:
    backgroundColor: "{colors.surface-overlay}"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.none}"
    padding: "10px 14px"
  input-field-focus:
    outlineColor: "{colors.primary}"
  badge:
    backgroundColor: "#0D3320"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
---

# Nexus Design System

## Brand & Style

Nexus is a control center for people who run infrastructure at 3am. It should feel like the command deck of a well-run submarine: dark, instrument-dense, every pixel earning its place. No decoration that doesn't signal something. The emotional register is *competent alertness* — you're always aware of what's happening, but never overwhelmed.

The target user is a senior engineer who has her own terminal theme and resents anything that slows her down. She doesn't need hand-holding. She needs density and signal.

## Colors

The palette is built around **Void Black** (`#0A0A0B`) — a near-black that's warmer than pure `#000000`. It's the foundation everything sits on. **Emerald** (`#00E599`) is the single accent, chosen because it's the color of "healthy" in monitoring contexts and it pops hard against the void. It appears sparingly: active states, live indicators, key metrics.

**Surface layers** create depth without shadows: `surface` → `surface-raised` → `surface-overlay` form a 3-step tonal staircase. Each step is subtle (delta of ~10 lightness units) but collectively creates clear visual hierarchy.

**On-surface dim** (`#A1A1AA`) handles secondary text — readable but clearly subordinate to the bright `#E4E4E7` primary text.

Error red (`#F87171`) appears only when something is actually broken. Never use it decoratively.

## Typography

Two-font strategy: **JetBrains Mono** for anything structural (headlines, labels, code) and **Inter** for anything meant to be read in paragraphs. The monospace headlines give the UI its engineering authority — the slight irregularity of a monospace font at large sizes actually looks intentional here, like reading a well-formatted log file.

Headlines use aggressive negative letter-spacing (`-0.03em`) to feel tight and decisive. Body text stays at comfortable `1.7` line-height because monitoring dashboards are scanned, not read — generous leading helps the eye jump between sections.

Labels are all uppercase with `0.05em` letter-spacing — they're meant to be noticed but not read, more like lane markings than prose.

## Layout & Spacing

12-column grid inside a max-width of `1440px`. The left 3 columns are reserved for persistent navigation; the remaining 9 are content. Spacing runs on a 4px base grid. Most gaps between sections are `24px` (lg), which is large enough to create breathing room without wasting vertical real estate on a dashboard.

Cards stack vertically in a single column when narrow, but the ideal view is a 3-column card grid that fills the viewport. No horizontal scrolling, ever.

## Elevation & Depth

No box shadows. Depth comes from tonal layering: darker = further back. The three surface levels create a clear recession: void → surface → raised → overlay. Interactive elements that need to feel "floating" get a 1px border in `outline` color instead of a shadow.

The only exception: the glow effect on primary buttons uses a subtle `box-shadow: 0 0 20px rgba(0, 229, 153, 0.15)` — this is the one decorative shadow in the entire system, reserved for the most important call-to-action.

## Shapes

Almost no rounding. `2px` for small elements (badges, tags), `4px` for cards and inputs. The `full` radius exists only for avatar images. This sharpness reinforces the engineering aesthetic — rounded corners would soften the authority.

## Components

**Button Primary**: A solid emerald block with monospace uppercase label. No rounded corners. On hover, the background shifts slightly lighter and the glow shadow appears. Active state inverts to void text on emerald. These buttons feel like pressing a physical switch.

**Button Ghost**: Transparent background, dim text. On hover, the text turns emerald with no background change. Used for secondary actions and navigation items.

**Card**: A `surface-raised` rectangle with `4px` radius. Padding is generous (`20px`) to let the content breathe. On hover, the surface steps up one level. Cards never have borders — the tonal difference is enough.

**Input Field**: Darker than the card surface, with no border and no radius. The focus state adds a 1px emerald outline. The placeholder text uses `on-surface-dim` at a slightly smaller size.

**Badge**: A dark green chip (`#0D3320` background) with emerald text in uppercase monospace. Used for status indicators and tags. The color pairing guarantees readability without needing the badge to "pop" aggressively.

## Do's and Don'ts

**Do**: Use color as signal. If something is green, it means healthy. If something is red, it means broken. Never use these colors for decoration.

**Do**: Keep density high. Dashboard users are scanning, not browsing. White space should come from consistent spacing rules, not from leaving things out.

**Do**: Use monospace for anything data-related: metrics, timestamps, IDs, status labels.

**Don't**: Add illustrations, gradients, or decorative elements. The UI's authority comes from restraint, not embellishment.

**Don't**: Use rounded corners beyond `6px`. This isn't a consumer app.

**Don't**: Show more than 3 levels of visual hierarchy simultaneously. If you need more, restructure the information.
```

---

## 样例 2: Warm Salon

> 风格: Warm Salon 人格，暖色圆润友好

```markdown
---
version: "alpha"
name: "Mosaic"
description: "Community learning platform"
colors:
  cream: "#FFF8F0"
  sand: "#F5E6D3"
  primary: "#E07A3A"
  primary-light: "#F4A574"
  on-primary: "#FFFFFF"
  secondary: "#6B8F71"
  tertiary: "#D4A574"
  on-surface: "#2D2420"
  on-surface-dim: "#7A6E64"
  surface: "#FFFBF7"
  error: "#D94F4F"
  outline: "#E8DDD4"
typography:
  headline-display:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "44px"
    fontWeight: "800"
    lineHeight: "1.1"
    letterSpacing: "-0.02em"
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "30px"
    fontWeight: "700"
    lineHeight: "1.25"
  body-md:
    fontFamily: "DM Sans"
    fontSize: "16px"
    fontWeight: "400"
    lineHeight: "1.7"
  body-sm:
    fontFamily: "DM Sans"
    fontSize: "14px"
    fontWeight: "400"
    lineHeight: "1.6"
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "14px"
    fontWeight: "600"
    lineHeight: "1.4"
rounded:
  sm: "6px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  full: "9999px"
spacing:
  base: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  gutter: "20px"
  margin: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: "12px 28px"
  button-primary-hover:
    backgroundColor: "#C96A30"
  card:
    backgroundColor: "{colors.cream}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Mosaic Design System

## Brand & Style

Mosaic should feel like walking into a well-lit, plant-filled coworking space on a Tuesday afternoon. Warm but not cozy — productive warmth. The kind of place where interesting people are doing interesting things, and you feel invited to join.

The target learner is a career-changer or a curious professional. She's smart but may feel imposter syndrome. The UI should never condescend (no childish illustrations) but should feel approachable (rounded shapes, warm tones, clear hierarchy).

## Colors

**Terracotta** (`#E07A3A`) is the heart of the palette — it's the color of fired clay, of autumn leaves, of things made by hand. It carries warmth without being cute. Used for primary actions and key interactive elements.

**Sage Green** (`#6B8F71`) is the secondary voice — calm, encouraging. Used for success states and secondary actions. **Cream** (`#FFF8F0`) is the default surface, warmer than pure white, creating a subtle parchment-like quality that makes reading feel less clinical.

The **Sand** (`#F5E6D3`) tone creates card elevations and section backgrounds — a gentle step up from cream that avoids the harshness of gray-based surface layers.
```

---

## 样例 3: Editorial

> 风格: Editorial 人格，衬线标题，内容优先，经典

```markdown
---
version: "alpha"
name: "Dispatch"
description: "Long-form journalism platform"
colors:
  ink: "#1A1A1A"
  paper: "#FAFAF8"
  paper-dark: "#F0EDE8"
  accent: "#B8432F"
  on-accent: "#FFFFFF"
  on-surface: "#2C2C2C"
  on-surface-dim: "#6B6B6B"
  rule: "#D4D0CC"
  error: "#C7392E"
typography:
  headline-display:
    fontFamily: "Newsreader"
    fontSize: "52px"
    fontWeight: "400"
    lineHeight: "1.05"
    letterSpacing: "-0.01em"
  headline-lg:
    fontFamily: "Newsreader"
    fontSize: "36px"
    fontWeight: "400"
    lineHeight: "1.15"
  body-md:
    fontFamily: "Noto Serif"
    fontSize: "17px"
    fontWeight: "400"
    lineHeight: "1.8"
  body-sm:
    fontFamily: "Noto Serif"
    fontSize: "15px"
    fontWeight: "400"
    lineHeight: "1.7"
  label-md:
    fontFamily: "Space Grotesk"
    fontSize: "11px"
    fontWeight: "500"
    lineHeight: "1.4"
    letterSpacing: "0.08em"
  mono:
    fontFamily: "Space Grotesk"
    fontSize: "13px"
    fontWeight: "400"
    lineHeight: "1.5"
rounded:
  none: "0px"
  sm: "2px"
  md: "3px"
  full: "9999px"
spacing:
  base: "4px"
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "64px"
  gutter: "24px"
  margin: "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "10px 24px"
  card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0"
---

# Dispatch Design System

## Brand & Style

Dispatch is a broadsheet in digital form. It should feel like opening a well-designed weekend newspaper — authoritative, unhurried, respectful of the reader's attention. The design gets out of the way and lets the words do the work.

The reader is someone who subscribes to three magazines and has opinions about typefaces. She values substance over flash and will close the tab if the reading experience is poor.

## Colors

**Ink on Paper** is the fundamental relationship. The palette has two poles: `ink` (`#1A1A1A`) and `paper` (`#FAFAF8`), with everything else as supporting cast. The paper tone is deliberately warm — `#FAFAF8` has a faint yellow cast that reads as "aged quality" rather than "stark digital."

**Rust** (`#B8432F`) is the single accent — the color of a red pen mark, an underlined passage, a newspaper nameplate. It's used with extreme restraint: one link, one highlighted term, one call-to-action per view.

## Typography

Three-font strategy, each with a clear role: **Newsreader** (serif, display) for headlines — its italic variant is particularly expressive, giving headlines a literary quality. **Noto Serif** for body text — chosen for its massive glyph coverage and excellent readability at small sizes. **Space Grotesk** (sans-serif) for functional elements — labels, bylines, metadata, navigation — providing a structural contrast to the serif dominance.

Body text runs at `17px` with `1.8` line-height — deliberately generous. On a journalism platform, every extra pixel of leading is an investment in reader endurance. Headlines are tight (`1.05` line-height) to create density at the top of each article.
```
