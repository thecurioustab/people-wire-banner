import type { Person } from "./people-banner";

/*
 * ✏️  YOUR TEAM — edit this file.
 *
 * Profile pictures
 *   1. Put each image in  public/portraits/   (square, ~600×600, PNG or WebP;
 *      a transparent background looks best — see tools/cutout.py)
 *   2. Point `portrait` at it:  portrait: `${BASE}portraits/your-name.webp`
 *   No picture yet? Leave `portrait` out and the card shows the person's initials.
 *
 * `BASE` keeps the paths working when the site is served from a sub-folder (GitHub Pages).
 */
const BASE = import.meta.env.BASE_URL;

export const people: Person[] = [
  {
    id: "#01",
    name: "Maya Bennett",
    role: "Creative Director",
    handle: "@maya.bennett",
    portrait: `${BASE}portraits/maya.webp`,
    contact: "maya@studio.co",
    stats: { rating: 4.9, projects: 128 },
    palette: ["#e04848", "#f47c7c", "#ffd6d6", "#fbbf5a"],
  },
  {
    id: "#02",
    name: "Leo Carter",
    role: "Motion Designer",
    handle: "@leo.moves",
    portrait: `${BASE}portraits/leo.webp`,
    contact: "leo@studio.co",
    stats: { rating: 4.8, projects: 96 },
    palette: ["#2f8fe0", "#6fbdf5", "#dcf0ff", "#9aa8ff"],
  },
  {
    id: "#03",
    name: "Amina Yusuf",
    role: "Brand Designer",
    handle: "@amina.y",
    portrait: `${BASE}portraits/amina.webp`,
    contact: "amina@studio.co",
    stats: { rating: 5.0, projects: 74 },
    palette: ["#e0458e", "#f38bbd", "#ffe0ef", "#c08cff"],
  },
  {
    id: "#04",
    name: "Noah Williams",
    role: "Product Designer",
    handle: "@noah.builds",
    portrait: `${BASE}portraits/noah.webp`,
    contact: "noah@studio.co",
    stats: { rating: 4.9, projects: 112 },
    palette: ["#1fa85a", "#5fd48a", "#dcf7a8", "#3cc6dc"],
  },
];
