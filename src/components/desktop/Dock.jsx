import { forwardRef, useRef } from "react";
import AppIcon from "./AppIcons.jsx";
import { t } from "../../i18n/index.js";

const BASE = 52;
const MAX_SCALE = 1.55;
const REACH = 130;

const glyphs = {
  work: <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 10a2 2 0 0 1 2-2h6l2.5 2.5H25a2 2 0 0 1 2 2V23a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" /><path d="M5 14h22" /></svg>,
  contact: <svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="8" width="22" height="16" rx="2.5" /><path d="m6 10 10 7 10-7" /></svg>,
  linkedin: <svg className="is-filled" viewBox="0 0 32 32" aria-hidden="true"><circle cx="9.6" cy="9.4" r="2.4" /><rect x="7.5" y="13" width="4.2" height="12.2" rx=".5" /><path d="M14.6 13h4v1.9c.7-1.2 2.2-2.2 4.2-2.2 3.3 0 4.5 2.1 4.5 5.6v6.9h-4.2v-6.3c0-1.7-.5-2.8-2-2.8-1.6 0-2.3 1.2-2.3 2.9v6.2h-4.2Z" /></svg>,
  search: <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="14" cy="14" r="7" /><path d="m19.5 19.5 6 6" /></svg>,
  trash: <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 10h16l-1.4 14.2a2 2 0 0 1-2 1.8h-9.2a2 2 0 0 1-2-1.8Z" /><path d="M6 10h20M13 10V7.5h6V10M13.5 14v8M18.5 14v8" /></svg>,
};

// items: [{ id, label, app?, image?, glyph?, href?, external?, onSelect?(el), running? } | "divider"]
const Dock = forwardRef(function Dock({ items }, trashRef) {
  const tiles = useRef(new Map());

  const magnify = (event) => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    tiles.current.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const distance = Math.abs(event.clientX - (rect.left + rect.width / 2));
      const scale = 1 + (MAX_SCALE - 1) * Math.max(0, 1 - distance / REACH) ** 2;
      el.style.setProperty("--dock-size", `${Math.round(BASE * scale)}px`);
    });
  };
  const reset = () => tiles.current.forEach((el) => el.style.setProperty("--dock-size", `${BASE}px`));

  return (
    <nav className="dock" aria-label={t("Dock")} onPointerMove={magnify} onPointerLeave={reset}>
      {items.map((item, index) => {
        if (item === "divider") return <span className="dock-divider" key={`divider-${index}`} aria-hidden="true" />;
        const Tag = item.href ? "a" : "button";
        return (
          <Tag
            key={item.id}
            ref={(el) => {
              if (el) tiles.current.set(item.id, el); else tiles.current.delete(item.id);
              if (item.id === "trash" && trashRef) trashRef.current = el;
            }}
            className={`dock-item dock-item--${item.id}${item.kind ? ` dock-item--${item.kind}` : ""}`}
            href={item.href}
            type={item.href ? undefined : "button"}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noreferrer" : undefined}
            aria-label={item.label}
            onClick={(event) => {
              if (!item.onSelect || event.metaKey || event.ctrlKey) return;
              event.preventDefault();
              item.onSelect(event.currentTarget.querySelector(".dock-tile"));
            }}
          >
            <span className="dock-label" aria-hidden="true">{item.label}</span>
            <span className="dock-tile">
              {item.app ? <AppIcon id={item.app} /> : item.image ? <img src={item.image} alt="" draggable="false" /> : glyphs[item.glyph]}
            </span>
            <span className={`dock-dot${item.running ? " is-on" : ""}`} aria-hidden="true" />
          </Tag>
        );
      })}
    </nav>
  );
});

export default Dock;
