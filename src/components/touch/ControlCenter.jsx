import { useEffect, useRef, useState } from "react";
import { contactEmail, contactHref, linkedinHref, resumePdf } from "../../data/navigation.js";
import { wallpapers } from "../../data/desktop.js";
import { lang, locale, setLanguage, t, tf } from "../../i18n/index.js";

// Control Center for the iPhone and iPad home screen: swipe down from the top right corner
// (or tap the little bar there). Contact in one tap, the time where Michael is next to yours,
// language, wallpaper, shortcuts to the apps, and putting moved stickers and notes back.

const HOME_ZONE = "America/Chicago";
const minutesIn = (date, timeZone) => {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(date);
  const get = (type) => Number(parts.find((part) => part.type === type)?.value || 0);
  return get("hour") * 60 + get("minute");
};

const glyph = {
  mail: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12" rx="2" /><path d="m4.5 7.5 7.5 5.5 7.5-5.5" /></svg>,
  check: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4 4 9-9.5" /></svg>,
  linkedin: <img src="assets/michaelmli/images/logos/linkedin.svg" alt="" draggable="false" />,
  resume: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5A.5.5 0 0 1 6.5 20V4a.5.5 0 0 1 .5-.5Z" /><path d="M14 3.5V8h4M9.5 12.5h5M9.5 15.5h5" /></svg>,
  coffee: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z" /><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M9 4.5v2M12 4v2.5" /></svg>,
  work: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.2l1.8 2H19a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17Z" /></svg>,
  photos: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m4 17 5-4.5 3.5 3 2.5-2 5 4" /></svg>,
  house: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4.5l8 6.5" /><path d="M6.5 9.5V19h11V9.5M10.5 19v-4.5h3V19" /></svg>,
  person: <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5" /><path d="M5 19.5a7 7 0 0 1 14 0" /></svg>,
  tidy: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.1-5" /><path d="M5 4.5V8h3.5" /></svg>,
};

export default function ControlCenter({ device, wallpaper, onWallpaper, onApp, onTidy, canTidy, onClose }) {
  const panel = useRef(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    // Focus the panel itself (keyboard users tab on from there) rather than its first button,
    // which would show a focus ring after a touch.
    panel.current?.focus({ preventScroll: true });
    const onKey = (event) => { if (event.key === "Escape") dismiss(); };
    window.addEventListener("keydown", onKey);
    return () => { clearInterval(timer); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dismiss = () => {
    if (reduced) { onClose(); return; }
    setClosing(true);
    setTimeout(onClose, 200);
  };

  // Swipe the panel back up to close it.
  const swipe = useRef(null);
  const onPointerDown = (event) => { swipe.current = { y: event.clientY, x: event.clientX }; };
  const onPointerUp = (event) => {
    const start = swipe.current;
    swipe.current = null;
    if (start && start.y - event.clientY > 50 && Math.abs(event.clientX - start.x) < start.y - event.clientY) dismiss();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { window.location.href = `mailto:${contactEmail}`; }
  };

  const time = (zone) => new Intl.DateTimeFormat(locale, { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(now);
  const visitorZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let diff = minutesIn(now, visitorZone) - minutesIn(now, HOME_ZONE);
  if (diff > 720) diff -= 1440;
  if (diff < -720) diff += 1440;
  const hours = Math.round(diff / 30) / 2;
  const offset = hours === 0
    ? t("Same time as you")
    : tf(hours > 0 ? "{hours} hr behind you" : "{hours} hr ahead of you", { hours: Math.abs(hours) });

  const go = (id) => { onClose(); onApp(id); };

  return (
    <div className={`ios-cc ios-cc--${device}${closing ? " is-closing" : ""}`} role="dialog" aria-modal="true" aria-label={t("Control Center")}>
      <div className="ios-cc-scrim" onClick={dismiss} aria-hidden="true" />
      <div className="ios-cc-panel" ref={panel} tabIndex={-1} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <div className="ios-cc-grid">
          <section className="ios-cc-module ios-cc-contact" aria-label={t("Contact")}>
            <button type="button" className={`ios-cc-round ios-cc-round--mail${copied ? " is-on" : ""}`} onClick={copy} aria-label={copied ? t("Email copied") : tf("Copy email: {email}", { email: contactEmail })}>
              {copied ? glyph.check : glyph.mail}
              <small aria-live="polite">{copied ? t("Copied") : t("Email")}</small>
            </button>
            <a className="ios-cc-round ios-cc-round--linkedin" href={linkedinHref} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              {glyph.linkedin}
              <small>LinkedIn</small>
            </a>
            <a className="ios-cc-round ios-cc-round--resume" href={resumePdf} download aria-label={t("Résumé PDF")}>
              {glyph.resume}
              <small>{t("Résumé")}</small>
            </a>
            <a className="ios-cc-round ios-cc-round--coffee" href={contactHref} target="_blank" rel="noreferrer" aria-label={t("Book a coffee chat with me on LinkedIn")}>
              {glyph.coffee}
              <small>{t("Coffee chat")}</small>
            </a>
          </section>

          <section className="ios-cc-module ios-cc-time" aria-label={t("Time")}>
            <span className="ios-cc-label">{t("Dallas")}</span>
            <strong>{time(HOME_ZONE)}</strong>
            <span className="ios-cc-you">{t("You")} · {time(visitorZone)}</span>
            <small>{offset}</small>
          </section>

          <section className="ios-cc-module ios-cc-wide ios-cc-lang" aria-label={t("Language")}>
            <span className="ios-cc-label">{t("Language")}</span>
            <div className="ios-cc-segment">
              <button type="button" aria-pressed={lang === "en"} onClick={() => setLanguage("en")} lang="en">English</button>
              <button type="button" aria-pressed={lang === "zh"} onClick={() => setLanguage("zh")} lang="zh-CN">中文</button>
            </div>
          </section>

          <section className="ios-cc-module ios-cc-wide ios-cc-wall" aria-label={t("Wallpaper")}>
            <span className="ios-cc-label">{t("Wallpaper")}</span>
            <div className="ios-cc-swatches">
              {wallpapers.map((item) => (
                <button key={item.id} type="button" className={`ios-cc-swatch mac--${item.id}`} aria-pressed={wallpaper === item.id}
                  aria-label={item.name} title={item.name} onClick={() => onWallpaper(item.id)} />
              ))}
            </div>
          </section>

          {[
            { id: "work", label: t("Work"), icon: glyph.work },
            { id: "playground", label: t("Playground"), icon: glyph.photos },
            { id: "architecture", label: t("Architecture"), icon: glyph.house },
            { id: "about", label: t("About"), icon: glyph.person },
          ].map((app) => (
            <button key={app.id} type="button" className="ios-cc-module ios-cc-tile" onClick={() => go(app.id)}>
              {app.icon}
              <small>{app.label}</small>
            </button>
          ))}

          <button type="button" className="ios-cc-module ios-cc-full ios-cc-tidy" onClick={onTidy} disabled={!canTidy}>
            {glyph.tidy}
            <span>{canTidy ? t("Put stickers and notes back") : t("Stickers and notes are in place")}</span>
          </button>
        </div>
        <button type="button" className="ios-cc-close" onClick={dismiss}>{t("Close")}</button>
      </div>
    </div>
  );
}
