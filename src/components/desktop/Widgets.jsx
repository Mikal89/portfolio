import { useEffect, useState } from "react";
import { useFreeDrag } from "../../hooks/useFreeDrag.js";
import { nowItems } from "../../data/desktop.js";
import { playground } from "../../data/siteContent.js";
import { aboutPath } from "../../utils/router.js";
import { contactHref, linkedinHref } from "../../data/navigation.js";
import { assetSources } from "../../data/assets.js";
import CopyEmail from "../shared/CopyEmail.jsx";
import { locale, t, tf } from "../../i18n/index.js";

const HOME_ZONE = "America/Chicago"; // Central time, which covers Dallas

function useNow(intervalMs) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

function zonedParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(date);
  const get = (type) => Number(parts.find((part) => part.type === type)?.value || 0);
  return { h: get("hour"), m: get("minute"), s: get("second") };
}

// Shared frame: positioned, draggable, and clickable without a drag triggering the click.
function Widget({ id, size, label, href, external, onActivate, position, z, deskRef, onMove, onEnd, onLift, children }) {
  const { ref, dragging, wasDragged, dragProps } = useFreeDrag({ id, position, deskRef, onMove, onEnd, onLift });
  const Tag = href ? "a" : "div";
  return (
    <Tag
      ref={ref}
      className={`widget widget--${size} widget--${id}${dragging ? " is-dragging" : ""}`}
      style={{ left: `${position[0] * 100}%`, top: `${position[1] * 100}%`, zIndex: z }}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-label={label}
      data-desk-item
      draggable="false"
      onDragStart={(event) => event.preventDefault()}
      {...dragProps}
      // A drag that ends over a button inside the widget must not press it.
      onClickCapture={(event) => { if (wasDragged()) { event.preventDefault(); event.stopPropagation(); } }}
      onClick={(event) => {
        if (onActivate && !(event.metaKey || event.ctrlKey)) { event.preventDefault(); onActivate(event); }
      }}
    >
      {children}
    </Tag>
  );
}

// Who Michael is and the three things recruiters come for, one tap each.
function ProfileWidget(props) {
  return (
    <Widget {...props} size="medium">
      <a className="profile-id" href={aboutPath()} draggable="false" aria-label={t("About Michael Li")}>
        <img src={assetSources.personal.portrait} alt="" draggable="false" />
        <span>
          <b>Michael Li</b>
          <small>{t("Product designer · AI product manager")}</small>
          <em>{t("Dallas, TX")}</em>
        </span>
      </a>
      <span className="profile-actions">
        <CopyEmail />
        <a href={linkedinHref} target="_blank" rel="noreferrer" draggable="false">LinkedIn ↗</a>
      </span>
    </Widget>
  );
}

function ClockWidget(props) {
  const now = useNow(1000);
  const { h, m, s } = zonedParts(now, HOME_ZONE);
  const time = new Intl.DateTimeFormat(locale, { timeZone: HOME_ZONE, hour: "numeric", minute: "2-digit" }).format(now);
  return (
    <Widget {...props} size="small" label={tf("Michael's local time in Dallas: {time}", { time })}>
      <svg className="clock-face" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="47" className="clock-dial" />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="50" y1="8" x2="50" y2={i % 3 ? 12 : 15} className="clock-tick" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <line x1="50" y1="50" x2="50" y2="27" className="clock-hour" transform={`rotate(${(h % 12) * 30 + m / 2} 50 50)`} />
        <line x1="50" y1="50" x2="50" y2="16" className="clock-minute" transform={`rotate(${m * 6 + s / 10} 50 50)`} />
        <line x1="50" y1="58" x2="50" y2="14" className="clock-second" transform={`rotate(${s * 6} 50 50)`} />
        <circle cx="50" cy="50" r="2.4" className="clock-pin" />
      </svg>
      <span className="widget-caption">{t("Dallas")} · {time}</span>
    </Widget>
  );
}

function CalendarWidget(props) {
  const now = useNow(60000);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" }).format(now);
  return (
    <Widget {...props} size="small" href={contactHref} external label={t("Book a coffee chat with Michael on LinkedIn")}>
      <span className="cal-weekday">{weekday}</span>
      <span className="cal-day">{now.getDate()}</span>
      <span className="cal-event">
        <i aria-hidden="true" />
        <span><b>{t("Coffee chat")}</b><small>{t("Any time · LinkedIn")}</small></span>
      </span>
    </Widget>
  );
}

const photoSet = playground.groups.flatMap((group) => (group.images || [group.image]).slice(0, 2).map((src) => ({ src: src.replace("-p-2000-", "-p-800-"), group: group.title })));

function PhotosWidget(props) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setInterval(() => setIndex((value) => (value + 1) % photoSet.length), 4500);
    return () => clearInterval(timer);
  }, []);
  return (
    <Widget {...props} size="medium" href="#/playground" label={t("Open the Playground")}>
      {photoSet.map((photo, i) => (
        <img key={photo.src} src={photo.src} alt="" draggable="false" loading={i < 2 ? "eager" : "lazy"} className={i === index ? "is-shown" : ""} />
      ))}
      <span className="photos-caption"><b>{t("Playground")}</b><small>{photoSet[index]?.group}</small></span>
    </Widget>
  );
}

function NowWidget(props) {
  return (
    <Widget {...props} size="medium" href={aboutPath("experience")} label={t("Michael's experience")}>
      <span className="widget-heading">{t("Now")}</span>
      <ul className="now-list">
        {nowItems.map((item) => (
          <li key={item.label} className={item.accent ? "is-accent" : ""}>
            <i aria-hidden="true" />
            <span><b>{item.label}</b><small>{item.detail}</small></span>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

// A page of the résumé, like a document widget. Opens the Experience tab (the web résumé).
function ResumeWidget(props) {
  return (
    <Widget {...props} size="small" href={aboutPath("experience")} label={t("Michael's résumé")}>
      <span className="widget-heading resume-heading"><mark>{t("Résumé")}</mark><span aria-hidden="true">↗</span></span>
      <span className="resume-sheet" aria-hidden="true">
        <b>Michael M. Li</b>
        <i className="resume-rule" />
        {["Noark Electric · APM", "Noteful · PM", "NIO · UI/UX", "CMU · HCI"].map((line) => (
          <span key={line} className="resume-line"><em>{line}</em><i /><i /></span>
        ))}
      </span>
      <span className="widget-caption">{t("5 roles · 2023–now")}</span>
    </Widget>
  );
}

export const widgetComponents = { profile: ProfileWidget, clock: ClockWidget, calendar: CalendarWidget, photos: PhotosWidget, now: NowWidget, resume: ResumeWidget };
