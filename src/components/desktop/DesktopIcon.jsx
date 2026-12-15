import { useState } from "react";
import { useFreeDrag } from "../../hooks/useFreeDrag.js";
import AppIcon from "./AppIcons.jsx";
import { t, tf } from "../../i18n/index.js";

const FAN_CLASSES = { 3: ["sheet-l", "sheet-r", "sheet-c"], 5: ["sheet-ll", "sheet-l", "sheet-c", "sheet-r", "sheet-rr"] };

export function FolderArt({ item }) {
  const classes = FAN_CLASSES[item.sheets.length] || FAN_CLASSES[3];
  return (
    <span className="desk-folder" data-zoom-source>
      <svg className="desk-folder-back" viewBox="0 0 140 108" preserveAspectRatio="none" aria-hidden="true">
        <path d="M1 12 Q1 6 7 6 L46 6 Q50 6 53 10 L57 15 L133 15 Q139 15 139 21 L139 101 Q139 107 133 107 L7 107 Q1 107 1 101 Z" />
      </svg>
      {item.sheets.map((src, index) => (
        <span className={`desk-sheet ${classes[index]}`} key={src}>
          <img src={src} alt="" loading="lazy" draggable="false" />
        </span>
      ))}
      <span className="desk-folder-front">
        <span>{item.kind === "project" ? t("Case study") : tf("{count} items", { count: item.sheets.length })}</span>
        {item.brand ? (
          // The brand's own logo; brands without one get a tile with their letter instead.
          <span className={`desk-folder-logo desk-folder-logo--${item.brand.tone}${item.brand.logo ? "" : " is-letter"}`} title={item.brand.name}>
            {item.brand.logo ? <img src={item.brand.logo} alt="" draggable="false" /> : item.brand.symbol}
          </span>
        ) : (
          <span>{item.symbol || "▦"}</span>
        )}
      </span>
    </span>
  );
}

// One of the site's own apps (Playground, Architecture): its app icon, as on a Mac desktop.
export function AppArt({ item }) {
  return (
    <span className="desk-app">
      <span className="desk-app-tile" data-zoom-source><AppIcon id={item.id} /></span>
    </span>
  );
}

export function PhotoArt({ item }) {
  return (
    <span className="desk-photo" data-zoom-source>
      <img src={item.image} alt="" draggable="false" />
      <span>{item.caption}</span>
    </span>
  );
}

export default function DesktopIcon({ item, position, z, selected, highlight, deskRef, onMove, onEnd, onLift, onOpen, onPeek, onUnpeek }) {
  const [peeking, setPeeking] = useState(false);
  const { ref, dragging, wasDragged, dragProps } = useFreeDrag({ id: item.id, position, deskRef, onMove, onEnd, onLift });

  const onClick = (event) => {
    if (wasDragged()) {
      event.preventDefault();
      return;
    }
    // Let modified clicks (new tab, etc.) behave like a normal link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onUnpeek();
    onOpen(item, ref.current.querySelector("[data-zoom-source]"));
  };

  const className = [
    "desk-icon",
    `desk-icon--${item.kind}`,
    dragging && "is-dragging",
    peeking && "is-peeking",
    selected && "is-selected",
    highlight === "hit" && "is-hit",
    highlight === "dim" && "is-dim",
  ].filter(Boolean).join(" ");

  return (
    <a
      ref={ref}
      className={className}
      href={item.href}
      data-desk-id={item.id}
      data-desk-item
      style={{ left: `${position[0] * 100}%`, top: `${position[1] * 100}%`, zIndex: z }}
      aria-label={item.headline ? `${item.title}: ${item.headline}` : item.title}
      draggable="false"
      onDragStart={(event) => event.preventDefault()}
      {...dragProps}
      onPointerDown={(event) => { onUnpeek(); dragProps.onPointerDown(event); }}
      onPointerEnter={(event) => event.pointerType === "mouse" && event.buttons === 0 && onPeek(item, ref.current)}
      onPointerLeave={onUnpeek}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && onPeek(item, ref.current)}
      onBlur={() => { setPeeking(false); onUnpeek(); }}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key !== " ") return;
        event.preventDefault();
        setPeeking((value) => !value);
      }}
    >
      {item.kind === "photo" ? <PhotoArt item={item} /> : item.kind === "app" ? <AppArt item={item} /> : <FolderArt item={item} />}
      <span className="desk-icon-label">{item.title}</span>
      <span className="desk-icon-meta">{item.meta}</span>
    </a>
  );
}
