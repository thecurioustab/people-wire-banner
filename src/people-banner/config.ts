/* People Wire Banner — motion settings, per-slot rig and the Person type. */
/**
 * People Wire Banner — motion + data tokens for React (`motion` / Framer Motion).
 * Visual tokens live in tokens.css; this file holds what CSS can't express:
 * spring physics, per-card rig values and interaction thresholds.
 */

export const spring = {
  /** Card flip (rotateY 0 -> 180). Slight overshoot so the badge "lands". */
  flip: { type: "spring", stiffness: 140, damping: 16, mass: 1 },
  /** Hover tilt following the pointer. Snappy, no wobble. */
  tilt: { type: "spring", stiffness: 260, damping: 26, mass: 0.6 },
  /** Pendulum kick after click / pointer exit: underdamped on purpose. */
  swing: { type: "spring", stiffness: 60, damping: 6, mass: 1.2 },
  /** Wire sag responding to a card being tugged. */
  wire: { type: "spring", stiffness: 90, damping: 9, mass: 0.8 },
  /** Lift on hover (translateZ / scale). */
  lift: { type: "spring", stiffness: 300, damping: 30 },
} as const;

export const tilt = {
  maxRotateY: 26, // deg, pointer at card edge
  maxRotateX: 12, // deg
  maxRotateZ: 10, // deg, hovered card swings toward the cursor side
  lift: 36, // px translateZ on hover
  scale: 1.02,
} as const;

export const sway = {
  amplitude: 1.6, // deg, idle pendulum rotateZ
  periodRange: [4.6, 6.2] as const, // s, randomised per card so they never sync
  swingOnFlip: 7, // deg, pendulum kick when a card is flipped
  wireDip: 10, // px, extra wire sag at a tugged card's hook point
} as const;

export const stagger = {
  enterDelay: 0.08, // s between cards on mount
  enterFrom: { y: -40, rotateZ: -6, opacity: 0 },
} as const;

/** Resting rig per slot: string drop + resting tilt. Cycles if > 4 people. */
export const rig = [
  { drop: "short", restZ: -2.5, tile: "rose" },
  { drop: "long", restZ: 1.5, tile: "lilac" },
  { drop: "mid", restZ: -1, tile: "ochre" },
  { drop: "long", restZ: 2, tile: "mist" },
] as const;

export type Person = {
  id: string; // "#01"
  name: string;
  role: string;
  handle: string; // "@maya" — shown under the name on the back
  portrait?: string; // transparent cut-out; initials show until it is set
  profileUrl?: string; // "View profile" link on the front
  contact: string; // email — "Get in Touch" falls back to it when linkedin is not set
  linkedin?: string; // LinkedIn profile url — the back's "Get in Touch" button
  stats: { rating: number; projects: number };
  /** Back-face mesh gradient: [deep, mid, light, accent]. Pull it from the portrait's colours. */
  palette: [string, string, string, string];
};
