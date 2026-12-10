# People Wire Banner: Design System

A "meet the team" hero. Each team member is an ID badge clipped to a sagging wire. The badges sway on their own, tilt toward the cursor and pick up a foil shimmer on hover, and on click they flip over to a social-profile back: a vivid mesh gradient in that person's colors, with avatar, handle, two stats and a LinkedIn "Get in Touch" button.

Source reference: a screen recording of a Pinterest pin called "Banner" (Dec 10, 2026). The built component keeps its tokens in `src/people-banner/theme.module.css` (visual) and `src/people-banner/config.ts` (motion and data). `tokens.css` here feeds the static specimen, `preview.html`.

---

## 1. Principles

1. **Physical, not flashy.** Everything acts like a real object: badges hang from strings, swing around their clip, and have a thin edge you can see when they're side-on. No glows and no neon.
2. **Quiet canvas, loud foil.** The page is near-white with grey type. Saturated color appears only on hover (a faint foil shimmer) and on the flipped back (each person's mesh gradient).
3. **One accent.** Lavender `--color-accent` appears in exactly one place, the second line of the headline. The green status dot is a signal, not decoration.
4. **Small type, big headline.** There are two sizes that matter: the display headline and 9.5px uppercase micro labels. Everything in between is muted.

---

## 2. Anatomy

```
┌─ stage ──────────────────────────────────────────────────────────────┐
│ • OUR STUDIO · THE PEOPLE                       (eyebrow, micro)     │
│ Meet the people                         Different minds, shared …    │
│ behind the work.   ← accent             • 04 PEOPLE, ONE TEAM        │
│                                                                      │
│   ○────────────────○────────────────○────────────────○   ← wire      │
│   │clip            │                │                │   ← strings   │
│ ┌────┐           ┌────┐          ┌────┐           ┌────┐             │
│ │card│           │card│          │card│           │card│  ← badges   │
│ └────┘           │    │          └────┘           │    │             │
│                  └────┘                           └────┘             │
│ THE PEOPLE MAKE THE WORK.            HOVER TO SHIMMER · CLICK / TAP TO FLIP │
└──────────────────────────────────────────────────────────────────────┘
```

| Part | Notes |
|---|---|
| **Header row** | Two columns. Eyebrow plus a two-line display headline on the left. On the right, a 2-line intro (max-width 220px, `--color-ink-muted`) and a status line with a green dot. |
| **Wire** | One SVG quadratic path from `--wire-inset` to `100% - --wire-inset`, sagging `--wire-sag` at rest. Stroke 1.25px `--color-wire`, with a small ring at each end. |
| **String** | A 1px vertical line from the wire to the clip. Its length comes from `rig[i].drop`: short (24), mid (64) or long (96). Staggered drops are what keep the row from looking like a grid. |
| **Clip** | A 14×10 dome in `--clip-metal` with a 4px ring cut-out. This is the card's `transform-origin`, so every rotation pivots here. |
| **Footer row** | Micro labels pinned to the bottom corners: brand line on the left, interaction hint on the right. |

---

## 3. Badge card

**Size:** width `--card-w` (170–232px, 15vw; below 1024 the rail scrolls rather than shrinking further), height `width / 0.7`, radius 16px, padding 12px.
**Surface:** `--color-surface` → `--color-surface-2` vertical gradient, a 1px `--color-line` border and `--shadow-card`.

### Front (top to bottom)
1. **Meta row:** `PEOPLE · STUDIO` on the left and `#01` on the right (mono). Both micro, `--color-ink-subtle`.
2. **Portrait:** a rounded well (aspect 1 / 0.92, radius 10px, white 55% with a faint inner ring). The photo fills it (`object-fit: cover`). Until a photo is set, the person's initials show in `--color-ink-subtle`. There's no backdrop shape behind the person.
3. **Name:** `--type-name-*`, `--color-ink`, `space-3` above.
4. **Role:** `--type-meta-*`, `--color-ink-muted`.
5. **Divider:** a 1px `--color-line`, `space-3` above and below.
6. **Action row:** `VIEW PROFILE` (micro) on the left, and a 22px round button in `--color-action` with a white ↗ arrow on the right.

### Back (mesh-gradient profile)
- **Background:** a mesh gradient built from the person's `palette` (`[deep, mid, light, accent]`, taken from their portrait's colors). Five soft radial blobs sit over the mid tone, blurred 10px. A blurred conic "swirl" sits on top in `soft-light`, and the whole layer drifts slowly (14s, alternating; off under reduced motion). The bottom 70% darkens to 22% black so the white text stays readable. The edge is a 1px white ring at 18%.
- **Layout** (bottom-aligned; every size scales with `--card-w`):
  - Round avatar (30% of the card width) on white with a soft halo, top-left.
  - Name (600 weight, wraps rather than truncates) with the `@handle` under it at 85% opacity.
  - Two stats with icons — Rating ★ and Projects — with labels at 85% opacity.
  - A full-width white **Get in Touch** pill with a black circle with a white LinkedIn "in" mark at the left. It opens `linkedin` in a new tab, or emails `contact` when no LinkedIn url is set.
- The Get in Touch button takes clicks only while the card is flipped. Clicking anywhere else on the card flips it back.
- All text is `--color-ink` at 85% opacity. The foil supplies the color, so the text stays neutral.

### Edge
While flipping, a `--card-thickness` edge (a `#e4e4e8` strip) is visible, so a side-on badge reads as a thin solid object and not a flat line.

---

## 4. Color

| Token | Hex | Use |
|---|---|---|
| `--color-canvas` | `#FBFBFB` | Page |
| `--color-canvas-floor` | `#EEEEF0` | Bottom 30% gradient, grounds the badges |
| `--color-surface` | `#FFFFFF` | Card front |
| `--color-ink` | `#0B0B0C` | Headline, names |
| `--color-ink-muted` | `#8E8E93` | Roles, intro |
| `--color-ink-subtle` | `#B6B6BB` | Micro labels |
| `--color-accent` | `#8C80CC` | Headline line 2 only |
| `--color-status` | `#3FBF86` | Live dot |
| `--color-action` | `#1C1C1E` | Arrow button |
| `--tile-rose / lilac / ochre / mist` | `#C9659F` `#7F6CC9` `#D39A32` `#3F7D63` | Portrait discs, cycled per person |
| `--portrait-well` | `#EFEFF2` (glass: white 14%) | Rounded well behind the disc |
| Holo stops | `#C9F2E4` `#F4F1C6` `#F6D0E6` `#E2D1F7` `#CFE3FA` | Foil |

**Contrast:** `--color-ink-muted` on white is 3.3:1, so use it only for text ≥11.5px that also has a stronger label next to it. Micro labels are decorative, and anything that carries meaning (names, CTA) uses `--color-ink`.

---

## 5. Typography

| Role | Family | Size / LH | Tracking | Weight | Case |
|---|---|---|---|---|---|
| Display | Inter | clamp(36–60px) / 1.02 | -0.035em | 500 | Sentence |
| Name | Inter | 19 / 1.15 | -0.02em | 500 | Title |
| Body | Inter | 13 / 1.5 | -0.005em | 400 | Sentence |
| Meta (role) | Inter | 11.5 / 1.3 | 0 | 400 | Title |
| Micro | Inter | 9.5 / 1 | +0.14em | 500 | UPPER |
| Mono (IDs) | Geist Mono | 9.5 / 1 | +0.04em | 500 | `#01` |

The display headline is two lines with a hard break. Line 2 is in `--color-accent` and ends with the period.

---

## 6. Spacing and layout

- A 4pt scale, `--space-1` to `--space-9` (4 → 96).
- The stage is centred with max-width 1280, padded by `--stage-pad-x/y`.
- Wire anchors sit 5% in from the rig edges, so the four slots spread wide and each badge has a clear gap.
- Header to wire: `--space-8`. Wire to the tallest card bottom: about one card height plus the longest drop.
- Cards are spaced evenly along the wire, and their hook x-positions are `inset + (i + 0.5) * (span / n)`.

### Responsive
| Breakpoint | Behaviour |
|---|---|
| ≥ 1024 | Four badges in one row, intro text on the right. |
| 640–1023 | Intro moves under the headline. Rig keeps a 960px min-width inside a horizontal scroll rail (scroll-snap per badge). |
| < 640 | The wire becomes a horizontal scroll rail (scroll-snap, wire drawn wider than the viewport), one and a half badges visible, tap to flip. |

---

## 7. Motion

All motion is spring-driven, and the values are in `src/people-banner/config.ts`. Every transform pivots at the clip.

| State | What moves | Spec |
|---|---|---|
| **Mount** | Badges drop in from above, staggered | `y -40 → 0`, `rotateZ -6 → rest`, `stagger.enterDelay` 80ms, `spring.swing` |
| **Idle** | Pendulum sway | `rotateZ = rest ± 1.6deg`. Each card gets a random period between 4.6 and 6.2s so they never fall into sync. |
| **Hover** | Tilt toward the pointer, lift, shimmer | `rotateY ±18`, `rotateX ±8` from the pointer position, `translateZ 24px`, `scale 1.02`, `--shadow-card-lift`. Foil sheen overlay at 0 → 55% opacity in `mix-blend-mode: color-dodge`, with `--holo-angle` following the pointer. |
| **Click / tap / Enter** | Flip | `rotateY 0 → 180` with `spring.flip`, plus a pendulum kick of `rotateZ += 7deg` (`spring.swing`). The wire dips 10px at that hook (`spring.wire`). |
| **Leave** | Settle | Tilt eases back to 0 (`spring.tilt`) and the sway carries on. A flipped card stays flipped until it's clicked again. |
| **Reduced motion** | — | No sway, no tilt, no wire physics. The flip becomes a 150ms crossfade between faces. |

---

## 8. Accessibility

- Each badge is a `<button aria-pressed>` (flipped = pressed), labelled "Maya Bennett, Creative Director. Show profile". The back face is `aria-hidden` until the card is flipped.
- Focus ring: 2px `--color-accent`, offset 4px, following the card's radius. Keyboard focus also triggers the hover tilt (centred) and the shimmer.
- The section is a `<section aria-labelledby>` pointing at the headline. The wire, strings and clips are `aria-hidden` decoration.
- `VIEW PROFILE` on the front is a real link, kept separate from the flip button so the two don't nest.

---

## 9. Recommended stack

| Need | Choice | Why |
|---|---|---|
| Framework | **React 19 + Vite + TypeScript** | A component per badge, fast HMR. |
| Animation | **`motion`** (Framer Motion) | Springs, `useMotionValue` for pointer tilt, and `useSpring` for the wire. Covers everything in §7. |
| 3D | **CSS 3D transforms** (`perspective`, `preserve-3d`, `backface-visibility`) | Flip, tilt and the edge all fit in CSS, so WebGL isn't needed. |
| Wire | **SVG path** with its control-point y driven by a motion value | One element, sags and springs cheaply. |
| Styling | **CSS Modules + `tokens.css`** | Tokens as CSS variables, no runtime cost. |

**Components:** `<PeopleBanner>` → `<Wire>` + `<Badge>` ×n → `<BadgeFront>` / `<BadgeBack>` / `<Clip>`.

---

## 10. Assets needed
- A 3D avatar render for each person, made to the brief in §13.
- Copy: eyebrow, headline, intro, and per person a name, role, handle, contact, a LinkedIn url, two stats (rating, projects) and a four-color palette for the back.

---

## 11. Material: Glass

Files: `glass.css` (the material) and `glass.html` (demo).

### Recipe: four ingredients, nothing else
| Ingredient | Value | Token |
|---|---|---|
| Fill | `rgba(255,255,255,.20)` | `--glass-fill` |
| Backdrop blur | `blur(12px)` (plus the `-webkit-` prefix) | `--glass-blur` |
| Border | `1px solid rgba(255,255,255,.35)` | `--glass-border` |
| Shadow | `0 4px 30px rgba(0,0,0,.10)` | `--glass-shadow` |

Controls that sit on glass (`.glass-btn`) use a stronger fill (`.25`) and border (`.40`), a 10px radius and 600 weight.

### Usage
```html
<div class="glass">…</div>                 <!-- 16px radius -->
<div class="glass glass--pill">…</div>
<button class="glass glass--circle glass--interactive">…</button>
<a class="glass-btn">Explore</a>
```

### Rules
- **Keep the backdrop muted.** The premium look comes from a calm base (warm taupe), not loud gradients or decorative shapes. On a calm base the glass reads through its fill, the hairline border and the shadow, plus whatever passes behind it (wire, strings, neighbouring cards).
- Text on glass is white (`--glass-ink`), with secondary text at 90%.
- Keep the treatment flat and simple: no inner glows, bevels or refraction filters. They added complexity without being reliable.
- In browsers without `backdrop-filter`, the fill goes up to `.35` so text stays readable.

---

## 12. Themes: Paper and Glass

Pick a theme with `data-theme` on the banner root. A theme only overrides tokens, so the components are the same in both.

| | **Paper** (default) | **Glass** `data-theme="glass"` |
|---|---|---|
| Canvas | `#FBFBFB` with a grey floor | Warm taupe studio: `#BBB6B1` → `#A89E99` → `#8D807B`, with a soft white glow at the top |
| Badge front | White surface + `--shadow-card` | `.glass`, tuned clearer for this scene: white **10%** fill, **18px** blur, white **50%** hairline border, warm shadow `0 8px 32px rgb(70 45 30 / .14)` |
| Badge back | Per-person mesh gradient | Per-person mesh gradient (unchanged) |
| Ink | `#0B0B0C` / muted grey | White / white 86% / white 72%, with a faint warm text-shadow |
| Accent | `#8C80CC` | `#FFD2A8` (soft peach) · status dot `#FF8A3D` |
| Action button | Black with a white arrow | Glass button: white 18% fill, white 40% border, white arrow |
| Wire + strings | Grey | White 80% / 65% |
| Hover sheen | 55% | 28% |

### In React
```tsx
<section data-theme={theme}>…
<div className={cx(styles.face, styles.front, theme === "glass" && "glass")}>…
```
The portrait tile stays opaque inside the glass frame, and that contrast is what makes the glass read. Glass also renders correctly inside the card's 3D flip (checked in Chromium).

---

## 13. Portraits

Each card shows one photo or render in the rounded well. Supply square-ish PNG or WebP files (≥ 600px), subject centred, shoulders up, and use the same framing for everyone. Drop them in `public/portraits/` and set `portrait` in `src/team.ts`.

---

## 14. Built: glass on paper and wind motion

The React app (`src/`) uses the **Paper** canvas with **glass badge fronts**. The canvas is full-bleed and fills at least the full viewport height, so the gradient covers the whole screen while the content stays centred at `--stage-max`.

### Glass on paper (`Badge.module.css` → `.front`)
On a near-white canvas, glass reads as a clear frosted pane:
- a diagonal white wash (78% → 30%), 14px backdrop blur and a bright white hairline;
- a 0.5px dark outer ring so the edge holds on white, plus a soft shadow;
- a glare streak that follows the cursor (`--holo-angle`), and on hover a faint holographic tint (`soft-light`).

### Wind motion (`src/people-banner/clothesline.ts`)
Each badge is a set of damped springs, written straight to the DOM every frame:

| Spring | Transform | K / C | Notes |
|---|---|---|---|
| Swing | `rotate` around the clip | 18 / 1.5 | Underdamped pendulum. A direct hit reaches about ±30°, and while hovered the resting point shifts ±10° toward the cursor's side |
| Twist | `rotateY` around the string | 20 / 2.6 | Can turn nearly edge-on (±78°), as in the reference video |
| Lean | `rotateX` around the clip line | 30 / 4.2 | The bottom lifts toward or away from you |
| Flip | `rotateY` 0 ↔ 180 | 140 / 16 | Click/tap, with a pendulum kick and a wire dip |
| Dip | hook `translateY` | 90 / 9 | The wire bends at that hook (Catmull-Rom through all hooks) |
| Lift | `translateZ` | 260 / 30 | Hover |

- **The cursor is the wind.** Every pointer move is a gust, and its strength is the distance moved times a gaussian falloff from each badge (radius ≈ 0.75 card widths). **The card under the cursor gets 5× the swing (`DIRECT_HIT`) and 1.6× the twist, and never gets a weakened gust**, so it tilts hard on the z-axis (a quick swipe reaches about 30°) while its neighbours only sway. The gust swings the badge along its direction, twists it by where it hits (left or right half), pushes the bottom away and dips the wire.
- **The wire swings too.** Each hook is tugged sideways against its card's swing (about 0.4px per degree, up to roughly 20px on a hard hit). The whole wire also sways: its belly drifts sideways with the cards' combined swing, the low point rolls toward that side, and it dips with the swing tension. A swipe moves the whole wire about 4–6px, with a slow idle drift on top. Tune `HOOK` and `WIRE` at the top of `clothesline.ts`.
- **Hover** pulls twist and lean toward the cursor (±26° / ±12°) and lifts the card 36px toward you.
- **Cloth cues:** the bottom trails the swing (`skewX` from swing velocity), and the card flutters slightly (a fast, small `rotateX`) when it has a lot of energy.
- **A breeze at rest:** a slow, layered sine force keeps the cards gently alive, and each card has its own phase.
- **Reduced motion → calm mode:** the cards still answer the cursor (that motion is user-driven) at 40% strength, with no breeze, no flutter and no entrance bounce. **The app runs full motion by default** (`motion="full"`). Pass `motion="auto"` (or add `?motion=auto` to the URL) to follow the OS setting.
- The physics loop runs only while the banner is on screen (IntersectionObserver).
