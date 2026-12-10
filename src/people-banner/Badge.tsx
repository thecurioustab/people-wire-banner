"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { rig, type Person } from "./config";
import type { Clothesline } from "./clothesline";
import { Icon } from "./icons";
import s from "./Badge.module.css";
import t from "./theme.module.css";

type Props = {
  person: Person;
  index: number;
  hook: { x: number; y: number };
  engine: Clothesline;
  /** small label at the top of each card front */
  label: string;
};

const initials = (name: string) =>
  name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/** 12400 → "12.4K", 128 → "128" */
const compact = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);

export function Badge({ person, index, hook, engine, label }: Props) {
  const slot = rig[index % rig.length];
  const [flipped, setFlipped] = useState(false);
  const hang = useRef<HTMLDivElement>(null);
  const swing = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    engine.attach(index, { hang: hang.current!, swing: swing.current!, card: card.current! });
    return () => engine.attach(index, null);
  }, [engine, index]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    engine.hover(index, px, py);
    e.currentTarget.style.setProperty("--holo-angle", `${115 + px * 90}deg`);
  };

  const contactHref = person.contact.includes("@") ? `mailto:${person.contact}` : person.contact;

  return (
    <div ref={hang} className={s.hang} style={{ left: hook.x, top: hook.y }}>
      <div className={s.string} style={{ height: `var(--string-${slot.drop})` }} />
      <div ref={swing} className={s.swing}>
        <div className={s.clip} aria-hidden="true" />
        <div
          className={s.wrap}
          data-flipped={flipped}
          onPointerMove={onMove}
          onPointerLeave={() => engine.unhover(index)}
        >
          <button
            className={s.hit}
            aria-pressed={flipped}
            aria-label={`${person.name}, ${person.role}. ${flipped ? "Hide" : "Show"} profile`}
            onClick={() => setFlipped(engine.flip(index))}
            onFocus={() => engine.hover(index, 0, 0)}
            onBlur={() => engine.unhover(index)}
          />
          <div ref={card} className={s.card}>
            {/* front: glass */}
            <div className={`${s.face} ${s.front} ${t.glass}`} aria-hidden={flipped}>
              <div className={s.meta}>
                <span className={t.micro}>{label}</span>
                <span className={`${t.micro} ${t.mono}`}>{person.id}</span>
              </div>
              <div className={s.well}>
                {person.portrait ? (
                  <img src={person.portrait} alt="" draggable={false} />
                ) : (
                  <span className={s.initials}>{initials(person.name)}</span>
                )}
              </div>
              <div className={s.name}>{person.name}</div>
              <div className={s.role}>{person.role}</div>
              <div className={s.rule} />
              <div className={s.actions}>
                <a className={`${t.micro} ${s.view}`} href={person.profileUrl ?? "#"} tabIndex={flipped ? -1 : 0}>
                  View profile
                </a>
                <span className={s.go} aria-hidden="true">↗</span>
              </div>
              <span className={s.glare} aria-hidden="true" />
              <span className={s.shimmer} aria-hidden="true" />
            </div>

            {/* back: mesh-gradient profile */}
            <div
              className={`${s.face} ${s.back}`}
              aria-hidden={!flipped}
              style={{ "--m0": person.palette[0], "--m1": person.palette[1], "--m2": person.palette[2], "--m3": person.palette[3] } as CSSProperties}
            >
              <span className={s.mesh} aria-hidden="true" />
              <div className={s.avatar}>
                {person.portrait ? (
                  <img src={person.portrait} alt="" draggable={false} />
                ) : (
                  <span>{initials(person.name)}</span>
                )}
              </div>
              <div className={s.who}>
                <div className={s.ident}>
                  <div className={s.backName}>{person.name}</div>
                  <div className={s.handle}>{person.handle}</div>
                </div>
              </div>
              <dl className={s.stats}>
                <div>
                  <dt>Rating</dt>
                  <dd><Icon.star />{person.stats.rating.toFixed(1)}</dd>
                </div>
                <div>
                  <dt>Projects</dt>
                  <dd><Icon.doc />{compact(person.stats.projects)}</dd>
                </div>
              </dl>
              <a
                className={s.touch}
                href={person.linkedin ?? contactHref}
                target={person.linkedin ? "_blank" : undefined}
                rel={person.linkedin ? "noopener noreferrer" : undefined}
                aria-label={`Get in touch with ${person.name}${person.linkedin ? " on LinkedIn" : ""}`}
                tabIndex={flipped ? 0 : -1}
              >
                <span className={s.touchGo} aria-hidden="true"><Icon.linkedin /></span>
                Get in Touch
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
