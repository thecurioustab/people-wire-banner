/**
 * Clothesline — a tiny physics engine for badges hanging on a wire.
 *
 * Each badge is a set of damped springs (all angles in degrees, time in seconds):
 *   swing  rotateZ around the clip        → the pendulum
 *   twist  rotateY around the string      → turning on its string, up to near edge-on
 *   lean   rotateX around the clip line   → the bottom lifting toward / away from you
 *   flip   rotateY 0 ↔ 180                → click to show the back
 *   dip    translateY of the hook         → the wire giving under a tug
 *   lift   translateZ                     → hover lift
 *
 * The cursor is the wind: every pointer move is a gust whose strength is the distance
 * moved, falling off with distance from each badge (gaussian). A gust swings the badge
 * along its direction, twists it by where it hits (left half vs right half) and pushes
 * the bottom away. A constant light breeze keeps everything alive at rest.
 *
 * The wire is alive too: each hook is tugged sideways by its badge's swing, and the whole
 * wire sways — its belly drifts sideways with the badges' combined swing and dips with
 * their tension (fastest at the bottom of each arc, like a real pendulum on a line).
 *
 * "Cloth" cues on top of rigid cards: the bottom trails the swing (skewX from swing
 * velocity) and flutters at high energy (fast, small rotateX).
 *
 * Calm mode (OS "reduce motion"): the badges still answer the cursor, since that motion is
 * user-driven, but at ~40% strength, with no idle breeze, no flutter and no entrance bounce.
 *
 * Writes transforms straight to the DOM every frame: no React re-renders.
 */
import { rig, tilt } from "./config";

export type Parts = { hang: HTMLElement; swing: HTMLElement; card: HTMLElement };

type Body = {
  z: number; vz: number;      // swing
  ty: number; vy: number;     // twist
  tx: number; vx: number;     // lean
  f: number; vf: number;      // flip
  ft: 0 | 180;                // flip target
  d: number; vd: number;      // hook dip (px)
  sx: number; vsx: number;    // hook sideways tug (px)
  l: number; vl: number;      // lift (px)
  rest: number;               // resting swing angle
  ph: number;                 // phase, so badges never move in sync
  hx: number | null;          // hover position across the card, -0.5..0.5 (null = not hovered)
  hy: number;
};

// stiffness (K) and damping (C) per spring. Swing is deliberately underdamped.
const K = { z: 18, y: 20, x: 30, f: 140, d: 90, l: 260 };
const C = { z: 1.5, y: 2.6, x: 4.2, f: 16, d: 9, l: 30 };
// gust gains: velocity added per px of cursor travel at full influence
const G = { swing: 0.17, twist: 0.3, gust: 0.06, lean: 0.06, dip: 0.09 };
// the card the cursor is actually over gets this much more swing than its neighbours
const DIRECT_HIT = 5;
// ambient breeze strength (deg/s²)
const BREEZE = { z: 26, y: 16, x: 10 };
const LIMIT = { vz: 520, vy: 320, vx: 200, vd: 220, ty: 78, tx: 34 };

// wire: per-hook sideways tug, and the whole wire's sway (lateral) and bounce (sag)
const HOOK = { k: 42, c: 6.5, perDeg: 0.42 };            // px of hook shift per degree of swing
const WIRE = { k: 7, c: 1.1, swayGain: 0.9, kb: 16, cb: 2.2, bounceGain: 0.008, maxSway: 26, maxBounce: 14, roll: 0.55 };

const clamp = (v: number, a: number) => Math.max(-a, Math.min(a, v));

export class Clothesline {
  private b: Body[];
  private parts: (Parts | null)[];
  private raf = 0;
  private last = 0;
  private t = 0;
  private running = false;
  // whole-wire sway (px sideways at the belly) and bounce (px down at the belly)
  private ws = 0; private vws = 0;
  private wb = 0; private vwb = 0;
  /** Called every frame with each hook's offset, so the wire can bend and sway with the badges. */
  onWire: (hooks: { x: number; y: number }[]) => void = () => {};

  constructor(n: number, private calm: boolean) {
    this.parts = Array(n).fill(null);
    this.b = Array.from({ length: n }, (_, i) => {
      const rest = rig[i % rig.length].restZ;
      return {
        // badges arrive mid-swing and settle
        z: calm ? rest : rest - 9 + Math.random() * 4,
        vz: calm ? 0 : (Math.random() - 0.5) * 50,
        ty: 0, vy: calm ? 0 : (Math.random() - 0.5) * 60,
        tx: 0, vx: 0,
        f: 0, vf: 0, ft: 0,
        d: 0, vd: calm ? 0 : 110 + i * 25, // each badge lands on the wire with a bounce
        sx: 0, vsx: 0,
        l: 0, vl: 0,
        rest,
        ph: Math.random() * Math.PI * 2,
        hx: null, hy: 0,
      };
    });
  }

  attach(i: number, p: Parts | null) {
    this.parts[i] = p;
    if (p) this.paint();
  }

  hover(i: number, px: number, py: number) {
    const b = this.b[i];
    b.hx = px;
    b.hy = py;
  }

  unhover(i: number) {
    this.b[i].hx = null;
  }

  /** Toggles the flip; returns whether the badge is now showing its back. */
  flip(i: number): boolean {
    const b = this.b[i];
    b.ft = b.ft === 0 ? 180 : 0;
    const k = this.calm ? 0.4 : 1;
    b.vz += (b.ft ? 95 : -95) * k; // pendulum kick
    b.vd += 150 * k;               // the wire gives
    return b.ft === 180;
  }

  /** A gust: the cursor moved by (dx, dy) and is now at (x, y), in client px. */
  wind(x: number, y: number, dx: number, dy: number) {
    const mag = Math.hypot(dx, dy) * (this.calm ? 0.4 : 1);
    if (this.calm) { dx *= 0.4; dy *= 0.4; }
    if (!mag) return;
    this.parts.forEach((p, i) => {
      if (!p) return;
      const r = p.card.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const R = r.width * 0.75; // tighter falloff: neighbours feel it, the hit card owns it
      const inf = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * R * R));
      if (inf < 0.02) return;
      const side = clamp((x - cx) / (r.width / 2), 1); // where the gust hits: left −1 … right +1
      const over = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      const hit = over ? Math.max(inf, 0.9) : inf; // the hovered card never gets a weakened gust
      const b = this.b[i];
      b.vz = clamp(b.vz + G.swing * dx * hit * (over ? DIRECT_HIT : 1), LIMIT.vz);
      b.vy = clamp(b.vy + G.twist * mag * hit * side * (over ? 1.6 : 1), LIMIT.vy);
      b.vx = clamp(b.vx + (-G.gust * mag - G.lean * dy) * inf, LIMIT.vx);
      b.vd = clamp(b.vd + G.dip * mag * inf, LIMIT.vd);
    });
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private frame = (now: number) => {
    if (!this.running) return;
    const dt = this.last ? Math.min(0.033, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    this.t += dt;
    const t = this.t;

    for (const b of this.b) {
      const hovered = b.hx !== null;
      // hover pulls the badge toward the cursor (the tilt), as a moving spring target
      const twistTarget = hovered ? (b.hx as number) * tilt.maxRotateY * 2 * (b.ft ? -1 : 1) : 0;
      const leanTarget = hovered ? -b.hy * tilt.maxRotateX * 2 : 0;
      // hovered: the swing's resting point shifts toward the cursor's side (z tilt)
      const swingTarget = b.rest + (hovered ? (b.hx as number) * tilt.maxRotateZ * 2 : 0);
      const air = this.calm ? 0 : 1;
      const breeze = (Math.sin(t * 0.9 + b.ph) * 0.6 + Math.sin(t * 2.1 + b.ph * 1.7) * 0.4) * air;

      b.vz += (-K.z * (b.z - swingTarget) - C.z * b.vz + BREEZE.z * breeze) * dt;
      b.vy += (-K.y * (b.ty - twistTarget) - C.y * b.vy + BREEZE.y * air * Math.sin(t * 0.7 + b.ph * 2)) * dt;
      b.vx += (-K.x * (b.tx - leanTarget) - C.x * b.vx + BREEZE.x * air * Math.sin(t * 1.3 + b.ph)) * dt;
      b.vf += (-K.f * (b.f - b.ft) - C.f * b.vf) * dt;
      b.vd += (-K.d * b.d - C.d * b.vd) * dt;
      b.vl += (-K.l * (b.l - (hovered ? tilt.lift : 0)) - C.l * b.vl) * dt;

      b.z += b.vz * dt;
      b.ty = clamp(b.ty + b.vy * dt, LIMIT.ty);
      b.tx = clamp(b.tx + b.vx * dt, LIMIT.tx);
      b.f += b.vf * dt;
      b.d += b.vd * dt;
      b.l += b.vl * dt;

      // the hook is pulled sideways against its badge's swing
      b.vsx += (-HOOK.k * (b.sx - (b.z - b.rest) * HOOK.perDeg) - HOOK.c * b.vsx) * dt;
      b.sx += b.vsx * dt;
    }

    // whole wire: sways with the badges' combined swing, dips with their tension
    const k = this.calm ? 0.4 : 1;
    let push = 0, tension = 0;
    for (const b of this.b) { push += b.vz; tension += b.vz * b.vz; }
    const air = this.calm ? 0 : 1;
    this.vws += (-WIRE.k * this.ws - WIRE.c * this.vws + WIRE.swayGain * push * k + 3 * air * Math.sin(t * 0.55)) * dt;
    this.vwb += (-WIRE.kb * this.wb - WIRE.cb * this.vwb + WIRE.bounceGain * tension * k) * dt;
    this.ws = clamp(this.ws + this.vws * dt, WIRE.maxSway);
    this.wb = clamp(this.wb + this.vwb * dt, WIRE.maxBounce);

    this.paint();
    this.onWire(this.hooks());
    this.raf = requestAnimationFrame(this.frame);
  };

  /** Each hook's offset from rest: its own dip and tug, plus the wire's sway and bounce
   *  weighted by how close to the middle of the wire it hangs (0 at the anchors, 1 mid-span). */
  private hooks() {
    const n = this.b.length;
    return this.b.map((b, i) => {
      const u = (i + 0.5) / n;
      const belly = 4 * u * (1 - u);
      // as the belly swings sideways, the low point rolls with it: one side drops, the other rises
      const roll = Math.sin(2 * Math.PI * u) * -this.ws * WIRE.roll;
      return { x: b.sx + this.ws * belly, y: b.d + this.wb * belly + roll };
    });
  }

  private paint() {
    const hooks = this.hooks();
    this.b.forEach((b, i) => {
      const p = this.parts[i];
      if (!p) return;
      const energy = Math.min(1, (Math.abs(b.vz) + Math.abs(b.vy) * 0.5) / 120);
      const flutter = this.calm ? 0 : energy * Math.sin(this.t * 13 + b.ph) * 2.4;
      const trail = clamp(-b.vz * (this.calm ? 0.018 : 0.035), 7); // bottom lags the swing, like fabric
      const lift = b.l;
      const twist = b.ty;
      const lean = b.tx;
      const h = hooks[i];
      p.hang.style.transform = `translate3d(calc(-50% + ${h.x.toFixed(2)}px), ${h.y.toFixed(2)}px, 0)`;
      p.swing.style.transform = `rotate(${b.z.toFixed(3)}deg) skewX(${trail.toFixed(3)}deg)`;
      p.card.style.transform =
        `translateZ(${lift.toFixed(2)}px) rotateY(${(b.f + twist).toFixed(3)}deg) rotateX(${(lean + flutter).toFixed(3)}deg)`;
    });
  }
}
