import { useEffect, useRef, useState } from "react";
import { t } from "../../i18n/index.js";

// Press and hold a case study on iPhone or iPad: the home screen blurs, a preview of the
// project rises, and a short menu offers ways in, as iOS does for apps and links.
// The touch version of hovering a folder (Quick Look) and right-clicking it on the desktop.

const glyph = {
  open: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16h9a1.5 1.5 0 0 0 1.5-1.5V12" /><path d="M11 4h5v5M16 4l-7 7" /></svg>,
  jump: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v12M5 10.5 10 15.5l5-5" /><path d="M4 17.5h12" /></svg>,
  split: <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2" /><path d="M10 4v12" /></svg>,
  link: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1" /><path d="M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1" /></svg>,
  check: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>,
  share: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5v10M6.5 6 10 2.5 13.5 6" /><path d="M6 9H5a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 5 17h10a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 15 9h-1" /></svg>,
};

// The address of a case study on its own, without this visit's query (?lang=, ?embed=).
export const caseUrl = (slug) => `${window.location.origin}${window.location.pathname}#/case/${slug}`;

// Case studies opened from the peek's "Jump to final design" scroll there once they load.
export const JUMP_KEY = "case-jump";

export default function TouchPeek({ item, device, onClose, onOpen, onSplit }) {
  const menu = useRef(null);
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  // The peek opens under a finger that is still down; it takes taps only once that finger
  // lifts, so the end of the press doesn't land on the card or a menu item.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    let timer = 0;
    const arm = () => { clearTimeout(timer); timer = setTimeout(() => setArmed(true), 60); };
    const fallback = setTimeout(() => setArmed(true), 1500);
    window.addEventListener("pointerup", arm, { once: true });
    window.addEventListener("touchend", arm, { once: true });
    return () => {
      clearTimeout(timer);
      clearTimeout(fallback);
      window.removeEventListener("pointerup", arm);
      window.removeEventListener("touchend", arm);
    };
  }, []);

  useEffect(() => {
    menu.current?.querySelector("button")?.focus({ preventScroll: true });
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(caseUrl(item.id));
      setCopied(true);
      setTimeout(onClose, 900);
    } catch { /* clipboard unavailable */ }
  };
  const share = async () => {
    try { await navigator.share({ title: `${item.title} · Michael Li`, text: item.headline, url: caseUrl(item.id) }); } catch { /* dismissed */ }
    onClose();
  };
  const jump = () => {
    try { sessionStorage.setItem(JUMP_KEY, "final-design"); } catch { /* storage unavailable */ }
    onClose();
    window.location.hash = item.href.replace(/^.*#/, "#");
  };

  const actions = [
    { id: "open", label: t("Open"), icon: glyph.open, run: () => { onClose(); onOpen(item); } },
    { id: "jump", label: t("Jump to final design"), icon: glyph.jump, run: jump },
    device === "tablet" && onSplit && { id: "split", label: t("Open in Split View"), icon: glyph.split, run: () => { onClose(); onSplit(item.id); } },
    { id: "copy", label: copied ? t("Link copied") : t("Copy link"), icon: copied ? glyph.check : glyph.link, run: copy },
    canShare && { id: "share", label: t("Share…"), icon: glyph.share, run: share },
  ].filter(Boolean);

  return (
    <div className={`ios-peek ios-peek--${device}${armed ? " is-armed" : ""}`} role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="ios-peek-scrim" onClick={onClose} aria-hidden="true" />
      <div className="ios-peek-stack">
        <a
          className="ios-peek-card"
          href={item.href}
          draggable="false"
          onClick={(event) => { event.preventDefault(); onClose(); onOpen(item); }}
          tabIndex={-1}
        >
          <span className="ios-peek-cover">
            <img src={item.preview} alt="" draggable="false" />
            {item.brand?.logo && <img className={`ios-peek-logo ios-picks-logo--${item.id}`} src={item.brand.logo} alt="" draggable="false" />}
          </span>
          <span className="ios-peek-body">
            <span className="ios-peek-type">{item.title} · {item.meta}</span>
            <strong>{item.headline}</strong>
            {item.metrics?.length > 0 && (
              <span className="ios-peek-chips">{item.metrics.map((metric) => <span key={metric}>{metric}</span>)}</span>
            )}
            {item.role && <span className="ios-peek-role">{t("Role")} · {item.role}</span>}
          </span>
        </a>
        <div className="ios-peek-menu" role="menu" ref={menu}>
          {actions.map((action) => (
            <button key={action.id} type="button" role="menuitem" onClick={action.run}>
              <span>{action.label}</span>
              {action.icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
