import { useEffect, useRef, useState } from "react";
import { about } from "../../data/siteContent.js";
import { aboutPath } from "../../utils/router.js";
import { widgetComponents } from "../desktop/Widgets.jsx";
import { t, tf } from "../../i18n/index.js";

// A Smart Stack, as on iOS: one widget slot holding several widgets. Swipe up or down on it
// (or scroll on a trackpad, or use the dots) to flip through. Here: what I do now, where I
// studied, and my skills, each opening the matching part of About.

// The first four rows of About's skills (Product, AI, Design, Technical); Languages is left out.
const SKILL_ROWS = 4;

function EducationCard() {
  const { school, dates, degree, detail } = about.education;
  return (
    <a className="widget widget--medium widget--edu" href={aboutPath("experience")} draggable="false" aria-label={t("Education")}>
      <span className="widget-heading">{t("Education")}</span>
      <span className="edu-school">
        <img src="assets/michaelmli/images/logos/cmu.png" alt="" draggable="false" />
        <span><b>{t(school)}</b><small>{t(dates)}</small></span>
      </span>
      <span className="edu-degree">{t(degree)}</span>
      <span className="edu-detail">{t(detail)}</span>
    </a>
  );
}

function SkillsCard() {
  const rows = about.skills.slice(0, SKILL_ROWS);
  return (
    <a className="widget widget--medium widget--skills" href={aboutPath("experience")} draggable="false" aria-label={t("Skills")}>
      <span className="widget-heading">{t("Skills")}</span>
      <dl className="skills-list">
        {rows.map(([label, text]) => (
          <div key={label}><dt>{t(label)}</dt><dd>{t(text)}</dd></div>
        ))}
      </dl>
    </a>
  );
}

const cards = [
  { id: "now", name: "Now", render: () => { const Now = widgetComponents.now; return <Now id="now" position={[0, 0]} />; } },
  { id: "edu", name: "Education", render: () => <EducationCard /> },
  { id: "skills", name: "Skills", render: () => <SkillsCard /> },
];

export default function SmartStack() {
  const [index, setIndex] = useState(0);
  const frame = useRef(null);
  const gesture = useRef(null);
  const swallow = useRef(false);
  const wheelLock = useRef(0);
  const count = cards.length;
  const step = (dir) => setIndex((value) => (value + dir + count) % count);

  // Vertical swipes flip the stack; sideways ones are left to the home screen's pages.
  useEffect(() => {
    const el = frame.current;
    const onWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || Math.abs(event.deltaY) < 6) return;
      event.preventDefault();
      event.stopPropagation();
      const now = performance.now();
      if (now < wheelLock.current) return;
      wheelLock.current = now + 500;
      step(Math.sign(event.deltaY));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (event) => {
    gesture.current = { x: event.clientX, y: event.clientY, time: performance.now(), id: event.pointerId };
  };
  const onPointerUp = (event) => {
    const start = gesture.current;
    gesture.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const fast = Math.abs(dy) / Math.max(1, performance.now() - start.time) > 0.35;
    if (Math.abs(dy) > Math.abs(dx) * 1.2 && (Math.abs(dy) > 34 || (fast && Math.abs(dy) > 14))) {
      step(dy < 0 ? 1 : -1);
      swallow.current = true;
    }
  };

  return (
    <div className="ios-stack" data-vgesture="1">
      <div
        ref={frame}
        className="ios-stack-frame"
        role="group"
        aria-roledescription={t("Smart Stack")}
        aria-label={tf("{name}, {number} of {total}", { name: t(cards[index].name), number: index + 1, total: count })}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { gesture.current = null; }}
        onClickCapture={(event) => {
          if (!swallow.current) return;
          swallow.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {cards.map((card, n) => (
          <div key={card.id} className={`ios-stack-card${n === index ? " is-current" : ""}`} style={{ "--shift": n - index }}
            inert={n === index ? undefined : ""} aria-hidden={n === index ? undefined : true}>
            {card.render()}
          </div>
        ))}
      </div>
      <div className="ios-stack-dots">
        {cards.map((card, n) => (
          <button key={card.id} type="button" className={n === index ? "is-on" : ""} aria-current={n === index ? "true" : undefined}
            aria-label={tf("Show {name}", { name: t(card.name) })} onClick={() => setIndex(n)} />
        ))}
      </div>
    </div>
  );
}
