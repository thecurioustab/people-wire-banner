"use client";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { Person } from "./config";
import { Clothesline } from "./clothesline";
import { WIRE_Y, wirePath, type WireGeometry } from "./wire";
import { Badge } from "./Badge";
import s from "./PeopleBanner.module.css";
import t from "./theme.module.css";

export type PeopleBannerProps = {
  /** The team, in the order they hang on the wire (4 fits best on desktop; 3–6 work). */
  people: Person[];
  /** "auto" (default) follows the visitor's reduce-motion setting; "full" always runs the full wind. */
  motion?: "auto" | "full";
  /** Small label above the headline. */
  eyebrow?: string;
  /** Headline: [first line, second line in the accent colour]. */
  title?: [string, string];
  /** Short paragraph at the top right. */
  intro?: string;
  /** Text under the intro; `{n}` becomes the team size ("04"). Pass "" to hide. */
  count?: string;
  /** Small label at the top of every card front. */
  cardLabel?: string;
  /** Footer: [left, right]. Pass null to hide the footer. */
  footer?: [string, string] | null;
  /** Extra class on the <section>, e.g. to change its padding or background. */
  className?: string;
  /** id on the <section>, e.g. for an in-page "#team" link. */
  id?: string;
};

const WIRE_INSET = 0.05; // wire anchors sit 5% in from the rig's edges
const WIRE_SAG = 14;     // px, catenary depth at rest

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function PeopleBanner({
  people,
  motion = "auto",
  eyebrow = "Our studio · The people",
  title = ["Meet the people", "behind the work."],
  intro = "Different minds, shared curiosity. A small team making thoughtful things together.",
  count = "{n} people, one team",
  cardLabel = "People · Studio",
  footer = ["The people make the work.", "Move to blow · Click / tap to flip"],
  className,
  id,
}: PeopleBannerProps) {
  const titleId = useId();
  const reduced = usePrefersReducedMotion();
  const calm = motion === "auto" && reduced;
  const engine = useMemo(() => new Clothesline(people.length, calm), [people.length, calm]);

  const stageRef = useRef<HTMLElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [w, setW] = useState(0);

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(rigRef.current!);
    return () => ro.disconnect();
  }, []);

  // hook positions along the resting wire (a quadratic sag between the two anchors)
  const inset = w * WIRE_INSET;
  const span = w - inset * 2;
  const hooks = people.map((_, i) => {
    const x = inset + ((i + 0.5) * span) / people.length;
    const t = span ? (x - inset) / span : 0;
    return { x, y: WIRE_Y + 4 * t * (1 - t) * WIRE_SAG };
  });
  const geom = useRef<WireGeometry>({ w, inset, hooks });
  geom.current = { w, inset, hooks };

  // the wire redraws every frame with the hooks (dip, tug, sway)
  useEffect(() => {
    const draw = (offs: { x: number; y: number }[]) => pathRef.current?.setAttribute("d", wirePath(geom.current, offs));
    engine.onWire = draw;
    draw(people.map(() => ({ x: 0, y: 0 })));
  }, [engine, w, people]);

  // run the physics only while the banner is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? engine.start() : engine.stop()));
    io.observe(stageRef.current!);
    return () => {
      io.disconnect();
      engine.stop();
    };
  }, [engine]);

  // the cursor is the wind
  const last = useRef<{ x: number; y: number } | null>(null);
  const onPointerMove = (e: PointerEvent) => {
    const p = last.current;
    if (p) engine.wind(e.clientX, e.clientY, e.clientX - p.x, e.clientY - p.y);
    last.current = { x: e.clientX, y: e.clientY };
  };

  return (
    <section
      ref={stageRef}
      id={id}
      className={[t.root, s.stage, className].filter(Boolean).join(" ")}
      aria-labelledby={titleId}
      onPointerMove={onPointerMove}
      onPointerLeave={() => (last.current = null)}
    >
      <header className={s.head}>
        <div>
          {eyebrow && <span className={t.micro}><span className={t.dot} />{eyebrow}</span>}
          <h2 className={s.display} id={titleId}>
            {title[0]}
            <br />
            <em>{title[1]}</em>
          </h2>
        </div>
        <div className={s.intro}>
          <p>{intro}</p>
          {count && (
            <span className={`${t.micro} ${s.count}`}>
              <span className={t.dot} />
              {count.replace("{n}", String(people.length).padStart(2, "0"))}
            </span>
          )}
        </div>
      </header>

      <div className={s.rail}>
        <div ref={rigRef} className={s.rig}>
          <svg className={s.wire} aria-hidden="true">
            <path ref={pathRef} />
            {w > 0 && (
              <>
                <circle cx={inset} cy={WIRE_Y} r={3} />
                <circle cx={w - inset} cy={WIRE_Y} r={3} />
              </>
            )}
          </svg>
          {w > 0 &&
            people.map((p, i) => <Badge key={p.id} person={p} index={i} hook={hooks[i]} engine={engine} label={cardLabel} />)}
        </div>
      </div>

      {footer && (
        <footer className={s.foot}>
          <span className={t.micro}>{footer[0]}</span>
          <span className={t.micro}>{footer[1]}</span>
        </footer>
      )}
    </section>
  );
}
