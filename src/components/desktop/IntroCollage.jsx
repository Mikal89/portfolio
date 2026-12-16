import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFreeDrag } from "../../hooks/useFreeDrag.js";
import { widgets } from "../../data/desktop.js";
import { aboutPath, casePath } from "../../utils/router.js";
import { t } from "../../i18n/index.js";
import { useMovable } from "../touch/gestures.js";

// The intro collage in the middle of the desktop: a notebook page that says hello, with
// stickers of where Michael works and studied, and the how-to sticky note. Every piece can be dragged, and clicking one
// opens the proof behind it. Facts come only from the approved resume claims.
const LOGOS = "assets/michaelmli/images/logos/";
const STORE_KEY = "desk-collage-v1";

// x, y: offset of the piece's centre from the collage centre (px, at full size).
// w, h: the piece's own size, used to turn centres into the desk's left/top fractions. r: tilt.
export const collagePieces = [
  { id: "page", r: -1.5, kind: "page", x: 0, y: -6, w: 330, h: 232, href: aboutPath(), label: t("About Michael") },
  { id: "note-how", r: 3, kind: "note", tone: "green", x: 150, y: 212, w: 168, h: 112, label: t("How this desktop works"), egg: true,
    text: <>{t("Hover a folder to peek. Click to open. Drag anything.")}</> },
  { id: "sticker-noark", r: -7, kind: "sticker", shape: "noark", x: -150, y: -128, w: 128, h: 46, href: aboutPath("experience"), label: "Noark Electric",
    img: `${LOGOS}noark.svg` },
  { id: "sticker-chint", r: 8, kind: "sticker", shape: "chint", x: 166, y: -118, w: 92, h: 70, href: aboutPath("experience"), label: t("CHINT Group"),
    img: `${LOGOS}chint.png` },
  { id: "sticker-cmu", r: -10, kind: "sticker", shape: "cmu", x: -170, y: 104, w: 72, h: 72, href: aboutPath("experience"), label: t("Carnegie Mellon University"),
    img: `${LOGOS}cmu.png` },
];

const readOffsets = () => {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
};
const MEDIUM = 344;
const SMALL = 164;
const ICON_W = 170;

// Where the collage sits: the largest clear spot on the desk, as laid out for this desk size,
// keeping clear of every widget, folder and the dock. It is measured when the desk is sized
// (not while things are dragged), so moving a widget or folder never shoves the collage.
// The full collage is tried first, shrinking down to 70%; then just the page and its stickers;
// if nothing fits, the collage stays hidden (the profile widget still introduces Michael).
const MODES = [
  { mode: "full", half: [240, 272], min: 0.7 },
  { mode: "compact", half: [218, 156], min: 0.6 },
];
function anchorFor(base, width, height, iconIds) {
  const obstacles = [
    ...widgets.filter(({ id }) => base[id]).map(({ id, size }) => [base[id][0] * width, base[id][1] * height, size === "medium" ? MEDIUM : SMALL, SMALL]),
    ...iconIds.filter((id) => base[id]).map((id) => [base[id][0] * width, base[id][1] * height, ICON_W, 176]),
  ].map(([x, y, w, h]) => [x - 10, y - 10, x + w + 10, y + h + 10]);
  const bottom = height - 96; // keep clear of the dock
  const want = [width / 2, bottom / 2];
  const step = 16;
  for (const { mode, half, min } of MODES) {
    for (let scale = 1; scale >= min - 1e-6; scale -= 0.05) {
      const [hw, hh] = [half[0] * scale, half[1] * scale];
      let best = null;
      for (let cy = hh + 6; cy <= bottom - hh; cy += step) {
        for (let cx = hw + 6; cx <= width - hw - 6; cx += step) {
          const clear = obstacles.every(([l, t, r, b]) => cx + hw <= l || cx - hw >= r || cy + hh <= t || cy - hh >= b);
          if (!clear) continue;
          const distance = Math.hypot(cx - want[0], (cy - want[1]) * 1.4);
          if (!best || distance < best.distance) best = { x: cx, y: cy, distance };
        }
      }
      if (best) return { x: best.x, y: best.y, scale, mode, width, height };
    }
  }
  return { mode: "none" };
}


// iPhone and iPad: the notebook page and its stickers as one card on the home screen. The page
// is a link to About; the stickers can be peeled off and dropped anywhere on the screen (a tap
// still opens Experience), and stay where they were left.
export function IntroCard() {
  return (
    <div className="intro-card">
      {collagePieces.filter((piece) => piece.kind !== "note").map((piece) => (
        piece.kind === "sticker" ? <MovableSticker key={piece.id} piece={piece} /> : (
          <a
            key={piece.id}
            className={`intro-card-piece collage-${piece.kind} intro-card-piece--${piece.id}`}
            href={piece.href}
            aria-label={piece.label}
            style={{ width: piece.w, height: piece.h, "--r": `${piece.r || 0}deg` }}
          >
            <span className="collage-body">{pieceContent(piece)}</span>
          </a>
        )
      ))}
    </div>
  );
}

function MovableSticker({ piece }) {
  const { ref, dragging, style, props } = useMovable(piece.id);
  return (
    <a
      ref={ref}
      className={`intro-card-piece intro-card-sticker collage-${piece.kind} collage-sticker--${piece.shape} intro-card-piece--${piece.id}${dragging ? " is-dragging" : ""}`}
      href={piece.href}
      aria-label={piece.label}
      draggable="false"
      data-no-page=""
      style={{ width: piece.w, height: piece.h, "--r": `${piece.r || 0}deg`, ...style }}
      {...props}
    >
      <span className="collage-body">{pieceContent(piece)}</span>
    </a>
  );
}

export default function IntroCollage({ deskRef, layout, iconIds, resetToken = 0 }) {
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const [anchor, setAnchor] = useState(null);
  const [offsets, setOffsets] = useState(readOffsets);
  const [order, setOrder] = useState(() => collagePieces.map((piece) => piece.id));

  useEffect(() => {
    if (!resetToken) return;
    try { localStorage.removeItem(STORE_KEY); } catch { /* storage unavailable */ }
    setOffsets({});
  }, [resetToken]);

  useLayoutEffect(() => {
    const desk = deskRef.current;
    if (!desk) return undefined;
    let frame = 0;
    // Measure a frame later, once the desktop has refitted its own layout to the new size.
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => requestAnimationFrame(() => {
        const rect = desk.getBoundingClientRect();
        if (rect.width && rect.height && layoutRef.current) setAnchor(anchorFor(layoutRef.current, rect.width, rect.height, iconIds));
      }));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(desk);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [deskRef, iconIds, resetToken]);

  const lift = useCallback((id) => setOrder((current) => [...current.filter((other) => other !== id), id]), []);
  const save = useCallback(() => setOffsets((current) => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(current)); } catch { /* storage unavailable */ }
    return current;
  }), []);

  if (!anchor || anchor.mode === "none") return null;
  const shown = anchor.mode === "full" ? collagePieces : collagePieces.filter((piece) => piece.kind !== "note");
  return (
    <div className={`collage collage--${anchor.mode}`} style={{ "--collage-scale": anchor.scale }}>
      {shown.map((piece) => (
        <CollagePiece
          key={piece.id}
          piece={piece}
          anchor={anchor}
          offset={offsets[piece.id]}
          z={4 + order.indexOf(piece.id)}
          deskRef={deskRef}
          onLift={lift}
          onOffset={(id, value) => setOffsets((current) => ({ ...current, [id]: value }))}
          onEnd={save}
        />
      ))}
    </div>
  );
}

function CollagePiece({ piece, anchor, offset, z, deskRef, onLift, onOffset, onEnd }) {
  const { width, height, scale } = anchor;
  // Default spot: the piece's offset, tightened with the desk; a dragged piece keeps its own.
  const [dx, dy] = offset || [piece.x * scale, piece.y * scale];
  const position = [(anchor.x + dx - piece.w / 2) / width, (anchor.y + dy - piece.h / 2) / height];
  const { ref, dragging, wasDragged, dragProps } = useFreeDrag({
    id: piece.id,
    position,
    deskRef,
    onLift,
    onMove: (id, [fx, fy]) => onOffset(id, [Math.round(fx * width + piece.w / 2 - anchor.x), Math.round(fy * height + piece.h / 2 - anchor.y)]),
    onEnd,
  });
  const style = { left: `${position[0] * 100}%`, top: `${position[1] * 100}%`, width: piece.w, height: piece.h, zIndex: z, "--r": `${piece.r || 0}deg` };
  const className = `collage-piece collage-${piece.kind}${piece.tone ? ` collage-note--${piece.tone}` : ""}${piece.shape ? ` collage-sticker--${piece.shape}` : ""}${dragging ? " is-dragging" : ""}`;
  const Tag = piece.href ? "a" : "div";
  const home = [(anchor.x + piece.x * scale - piece.w / 2) / width, (anchor.y + piece.y * scale - piece.h / 2) / height];

  return (
    <>
      {piece.egg && (
        <p className="desk-easter-egg collage-egg" aria-hidden="true" style={{ left: `${home[0] * 100}%`, top: `${home[1] * 100}%`, width: piece.w }}>
          {t("Yes, this is intentionally misaligned.")}
        </p>
      )}
      <Tag
        ref={ref}
        className={className}
        style={style}
        href={piece.href}
        aria-label={piece.href ? piece.label : undefined}
        data-desk-item
        draggable="false"
        onDragStart={(event) => event.preventDefault()}
        {...dragProps}
        onClick={(event) => { if (wasDragged()) event.preventDefault(); }}
      >
        <span className="collage-body">{pieceContent(piece)}</span>
      </Tag>
    </>
  );
}

function pieceContent(piece) {
  if (piece.kind === "page") {
    return (
      <>
        <i className="collage-tape collage-tape--l" aria-hidden="true" />
        <i className="collage-tape collage-tape--r" aria-hidden="true" />
        <span className="collage-hello">{t("hi, I’m Michael.")}</span>
        <span className="collage-intro">{t("I’m a product manager and designer building internal AI tools at CHINT Group. Before that: NIO, Noteful, and HCI research at Carnegie Mellon.")}</span>
        <span className="collage-sign">{t("Dallas, TX · product design & AI PM")}</span>
      </>
    );
  }
  if (piece.kind === "sticker" && piece.img) return <img src={piece.img} alt="" draggable="false" />;
  return <span className="collage-text">{piece.text}</span>;
}
