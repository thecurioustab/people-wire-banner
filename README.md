# People Wire Banner

A "Meet the people behind the work" section for landing pages. Each team member is a glass ID badge clipped to a sagging wire. Move the cursor and the cards blow like clothes on a line, and the wire sways with them. Click a card to flip it to a profile back with a colour gradient, rating and project stats, and a LinkedIn "Get in Touch" button.

**Live demo:** `https://<your-username>.github.io/people-wire-banner/` (after you deploy, see below)

- React + TypeScript, no runtime dependencies besides React.
- All styling is CSS Modules, scoped to the banner, so it won't clash with your site's CSS.
- A small hand-written spring-physics engine (no animation library). It pauses when the banner is off-screen.
- Accessible: every card is a keyboard-focusable button, and the motion calms down for visitors who ask for reduced motion.

---

## Use it on your landing page

You need a **React** project (Vite, Next.js, Create React App, Remix, Astro with React…).

### 1. Copy the folder

Copy **`src/people-banner/`** into your project, anywhere under your source folder:

```
your-site/
└── src/
    └── components/
        └── people-banner/      ← the whole folder, as is
```

That folder is the entire component. Nothing else in this repo is needed.

### 2. Add your profile pictures

Put one image per person in your site's **public / static folder**, e.g.

```
your-site/public/portraits/maya.webp
your-site/public/portraits/leo.webp
```

- Square, about **600 × 600 px**, PNG or WebP.
- Head and shoulders, with the shoulders touching the bottom edge.
- A **transparent background** looks best: the character sits in a soft frame on the glass card.
  `tools/cutout.py` in this repo removes plain or gradient backgrounds:
  `python tools/cutout.py photo.png out.png 22 tlr` (needs `pip install pillow numpy`).
- No picture yet? Leave `portrait` out, and the card shows the person's initials.

### 3. Describe your team

```tsx
import { PeopleBanner, type Person } from "./components/people-banner";

const team: Person[] = [
  {
    id: "#01",
    name: "Maya Bennett",
    role: "Creative Director",
    handle: "@maya.bennett",
    portrait: "/portraits/maya.webp",          // ← your picture (path inside /public)
    contact: "maya@yourstudio.com",            // email, used if there's no LinkedIn
    linkedin: "https://www.linkedin.com/in/…", // "Get in Touch" opens this
    profileUrl: "/team/maya",                  // "View profile" link on the front (optional)
    stats: { rating: 4.9, projects: 128 },
    palette: ["#e04848", "#f47c7c", "#ffd6d6", "#fbbf5a"], // card-back gradient: deep, mid, light, accent
  },
  // … 3–6 people; 4 fits best on desktop
];

export default function Landing() {
  return (
    <>
      {/* …your hero… */}
      <PeopleBanner people={team} id="team" />
      {/* …the rest of your page… */}
    </>
  );
}
```

### 4. Load the font (recommended)

The banner is designed for **Inter**, with Geist Mono for the tiny labels. Add this to your page `<head>`; without it the banner falls back to your system font.

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..600&family=Geist+Mono:wght@400;500&display=swap" />
```

With **Next.js** you can use `next/font/google` instead.

### Next.js notes

- Both component files start with `"use client"`, so the banner works in the App Router as is.
- Images in `public/portraits/` are referenced as `/portraits/name.webp`.

---

## Options

| Prop | Default | What it does |
| --- | --- | --- |
| `people` | (required) | Your team, in the order they hang on the wire. |
| `title` | `["Meet the people", "behind the work."]` | Headline. The second line uses the accent colour. |
| `eyebrow` | `"Our studio · The people"` | Small label above the headline. |
| `intro` | `"Different minds, shared curiosity…"` | Paragraph at the top right. |
| `count` | `"{n} people, one team"` | Line under the intro. `{n}` becomes the team size. `""` hides it. |
| `cardLabel` | `"People · Studio"` | Label at the top of every card. |
| `footer` | `["The people make the work.", "Move to blow · Click / tap to flip"]` | Footer texts. `null` hides the footer. |
| `motion` | `"auto"` | `"auto"` calms the motion for visitors who prefer reduced motion. `"full"` always runs it. |
| `id`, `className` | — | Passed to the `<section>`, for anchors (`#team`) and your own styles. |

### `Person`

| Field | Required | Notes |
| --- | --- | --- |
| `id` | ✔ | Short tag shown on the card, e.g. `"#01"`. Must be unique. |
| `name`, `role` | ✔ | |
| `handle` | ✔ | Shown under the name on the back. |
| `contact` | ✔ | Email address. "Get in Touch" emails it when `linkedin` isn't set. |
| `stats` | ✔ | `{ rating, projects }` |
| `palette` | ✔ | Four colours for the back's gradient. Tip: pick them from the person's portrait. |
| `portrait` | | Image URL. Without it, the card shows initials. |
| `linkedin` | | LinkedIn profile URL. Opens in a new tab. |
| `profileUrl` | | "View profile" link on the card front. |

---

## Customise the look

| What | Where |
| --- | --- |
| Colours, fonts, spacing, card size, wire and clip colours | `people-banner/theme.module.css` (all tokens at the top) |
| How strongly the cards and the wire react to the cursor | `people-banner/clothesline.ts`: `DIRECT_HIT`, `G`, `HOOK`, `WIRE` at the top |
| Hover tilt, per-card string length and resting angle | `people-banner/config.ts` |
| Card front / back layout | `people-banner/Badge.tsx` + `Badge.module.css` |

The full design spec is in [`design-system/DESIGN_SYSTEM.md`](design-system/DESIGN_SYSTEM.md).

---

## Run this repo locally

```bash
npm install
npm run dev      # http://localhost:5179
npm run build    # production build into dist/
```

The demo team and their pictures are in `src/team.ts` and `public/portraits/`.

## Deploy the demo to GitHub Pages

The repo includes `.github/workflows/deploy.yml`. Every push to `main` builds the demo and publishes it.

1. On GitHub, open the repo → **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main`. The site appears at `https://<your-username>.github.io/<repo-name>/` in about a minute; the **Actions** tab shows progress.

## Project layout

```
src/
  people-banner/        ← the component (copy this folder)
    index.ts            exports PeopleBanner and the Person type
    PeopleBanner.tsx    section, header, wire
    Badge.tsx           one card (front + back)
    clothesline.ts      spring physics: cursor wind, swing, flip, wire sway
    wire.ts             draws the wire through the hooks
    icons.tsx           small inline icons
    config.ts           motion settings + Person type
    theme.module.css    design tokens (scoped)
  team.ts               demo team: edit this
  App.tsx, main.tsx     demo page
public/portraits/       profile pictures
design-system/          design spec + static specimen pages
tools/cutout.py         background remover for portraits
```

## License

MIT, see [LICENSE](LICENSE). The demo portraits in `public/portraits/` are for demonstration only. Use your own pictures on your site.
