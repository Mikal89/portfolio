import { useEffect, useMemo, useRef, useState } from "react";
import { playground } from "../../data/siteContent.js";
import { useFreeDrag } from "../../hooks/useFreeDrag.js";
import AppWindow from "./AppWindow.jsx";
import { t, tf } from "../../i18n/index.js";

const sized = (src, width) => src.replace("-p-2000-", `-p-${width}-`);
const slug = (text) => text.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

// Album ids come from the English titles; translated titles have no Latin letters, so fall back to the position.
export const photoAlbums = playground.groups.map((group, albumIndex) => ({
  id: slug(group.title) || `album-${albumIndex + 1}`,
  title: group.title,
  note: group.text,
  photos: group.images.map((src, index) => ({
    key: `${slug(group.title) || `album-${albumIndex + 1}`}-${index}`,
    album: group.title,
    index,
    total: group.images.length,
    thumb: sized(src, 500),
    large: sized(src, 1600),
    pick: index === 0,
  })),
}));
const allPhotos = photoAlbums.flatMap((album) => album.photos);

export const photoViews = [
  { id: "grid", label: t("Grid") },
  { id: "table", label: t("Light table") },
  { id: "sheet", label: t("Contact sheet") },
];

const icons = {
  all: <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1.2" /><rect x="11" y="3" width="6" height="6" rx="1.2" /><rect x="3" y="11" width="6" height="6" rx="1.2" /><rect x="11" y="11" width="6" height="6" rx="1.2" /></svg>,
  album: <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="1.6" /><path d="M5 3h10" /><path d="m4 14 4-4 3 3 2-2 3 3" /></svg>,
  play: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10l8-5Z" /></svg>,
  pause: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10" /></svg>,
  prev: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12 4-6 6 6 6" /></svg>,
  next: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 4 6 6-6 6" /></svg>,
  close: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>,
};

// Playground, presented as a Photos-style app window on the desktop.
export default function PhotosApp({ view, onView, slideshowToken, ...windowProps }) {
  const [albumId, setAlbumId] = useState("all");
  const [thumb, setThumb] = useState(176);
  const [viewer, setViewer] = useState(null);

  const album = photoAlbums.find((entry) => entry.id === albumId);
  const photos = album ? album.photos : allPhotos;
  const openAt = (index, playing = false) => setViewer({ index, playing });

  // "Slideshow" from the menu bar starts from the first photo of the current album.
  useEffect(() => { if (slideshowToken) openAt(0, true); }, [slideshowToken]);

  const toolbar = (
    <>
      <div className="seg" role="radiogroup" aria-label={t("View")}>
        {photoViews.map((entry) => (
          <button key={entry.id} type="button" role="radio" aria-checked={view === entry.id} className={view === entry.id ? "is-on" : ""} onClick={() => onView(entry.id)}>
            {entry.label}
          </button>
        ))}
      </div>
      {view === "grid" && (
        <label className="photos-zoom">
          <span className="sr-only">{t("Thumbnail size")}</span>
          <input type="range" min="120" max="280" step="4" value={thumb} onChange={(event) => setThumb(Number(event.target.value))} />
        </label>
      )}
      <button className="tool-button" type="button" onClick={() => openAt(0, true)}>
        {icons.play}<span>{t("Slideshow")}</span>
      </button>
    </>
  );

  return (
    <AppWindow {...windowProps} id="playground" title={t("Playground")} label={t("Playground photos")} toolbar={toolbar}>
      <div className="photos">
        <nav className="photos-sidebar" aria-label={t("Albums")}>
          <p>{t("Library")}</p>
          <AlbumLink active={albumId === "all"} icon={icons.all} label={t("All Photos")} count={allPhotos.length} onClick={() => setAlbumId("all")} />
          <p>{t("Albums")}</p>
          {photoAlbums.map((entry) => (
            <AlbumLink key={entry.id} active={albumId === entry.id} icon={icons.album} label={entry.title} count={entry.photos.length} onClick={() => setAlbumId(entry.id)} />
          ))}
        </nav>

        <div className="photos-main">
          <header className="photos-head">
            <div>
              <h2>{album ? album.title: t("All Photos")}</h2>
              <span>{tf("{count} photos", { count: photos.length })}</span>
            </div>
            <p>{album ? album.note : playground.lead}</p>
          </header>

          {view === "grid" && (
            <div className="photos-grid" style={{ "--thumb": `${thumb}px` }}>
              {photos.map((photo, index) => (
                <button key={photo.key} type="button" className="photos-tile" onClick={() => openAt(index)} aria-label={tf("Open {album} photo {number}", { album: photo.album, number: photo.index + 1 })}>
                  <img src={photo.thumb} alt="" loading="lazy" draggable="false" />
                </button>
              ))}
            </div>
          )}

          {view === "table" && <LightTable key={albumId} photos={photos} onOpen={openAt} />}

          {view === "sheet" && (
            <div className="contact-sheet">
              {photos.map((photo, index) => (
                <button key={photo.key} type="button" className={`sheet-frame${photo.pick ? " is-pick" : ""}`} onClick={() => openAt(index)} aria-label={`${tf("Open {album} photo {number}", { album: photo.album, number: photo.index + 1 })}${photo.pick ? t(", album pick") : ""}`}>
                  <img src={photo.thumb} alt="" loading="lazy" draggable="false" />
                  <span className="sheet-edge">{String(index + 1).padStart(2, "0")}<i>▸</i>{String(index + 1).padStart(2, "0")}A</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {viewer && <Viewer photos={photos} start={viewer} onClose={() => setViewer(null)} />}
      </div>
    </AppWindow>
  );
}

function AlbumLink({ active, icon, label, count, onClick }) {
  return (
    <button type="button" className={active ? "is-active" : ""} aria-current={active ? "true" : undefined} onClick={onClick}>
      {icon}<span>{label}</span><small>{count}</small>
    </button>
  );
}

// Loose prints you can push around, like photos spread on a light table.
const TILT = [-5, 3, -2, 6, -4, 2, -6, 4, -1, 5, -3, 1];
const NUDGE = [[0.01, 0.02], [-0.02, 0.05], [0.03, -0.01], [-0.01, 0.03], [0.02, 0.06], [-0.03, 0], [0.01, 0.04], [0.02, -0.02]];
function scatter(count) {
  const rows = Math.max(1, Math.round(Math.sqrt(count / 1.7)));
  const cols = Math.max(2, Math.ceil(count / rows));
  return Array.from({ length: count }, (_, index) => {
    const [dx, dy] = NUDGE[index % NUDGE.length];
    const col = index % cols;
    const row = Math.floor(index / cols);
    // Spread across the whole table (prints are ~20% wide, ~35% tall), then nudge.
    const x = (col / Math.max(cols - 1, 1)) * 0.72 + 0.03 + dx;
    const y = (row / Math.max(rows - 1, 1)) * 0.5 + 0.04 + dy + (col % 2) * 0.04;
    return [Math.min(0.78, Math.max(0.01, x)), Math.min(0.6, Math.max(0.02, y))];
  });
}

function LightTable({ photos, onOpen }) {
  const table = useRef(null);
  const [positions, setPositions] = useState(() => scatter(photos.length));
  const [order, setOrder] = useState(() => photos.map((_, index) => index));
  const lift = (index) => setOrder((current) => [...current.filter((entry) => entry !== index), index]);
  const move = (index, position) => setPositions((current) => current.map((entry, i) => (i === index ? position : entry)));

  return (
    <div className="lighttable" ref={table}>
      {photos.map((photo, index) => (
        <Print
          key={photo.key}
          photo={photo}
          index={index}
          position={positions[index]}
          z={order.indexOf(index) + 1}
          tilt={TILT[index % TILT.length]}
          tableRef={table}
          onMove={move}
          onLift={lift}
          onOpen={onOpen}
        />
      ))}
      <p className="lighttable-hint" aria-hidden="true">{t("Drag prints around · click one to look closer")}</p>
    </div>
  );
}

function Print({ photo, index, position, z, tilt, tableRef, onMove, onLift, onOpen }) {
  const { ref, dragging, wasDragged, dragProps } = useFreeDrag({ id: index, position, deskRef: tableRef, onMove, onLift });
  return (
    <button
      ref={ref}
      type="button"
      className={`print${dragging ? " is-dragging" : ""}`}
      style={{ left: `${position[0] * 100}%`, top: `${position[1] * 100}%`, zIndex: z, "--tilt": `${tilt}deg` }}
      aria-label={tf("Open {album} photo {number}", { album: photo.album, number: photo.index + 1 })}
      {...dragProps}
      onClick={() => { if (!wasDragged()) onOpen(index); }}
    >
      <img src={photo.thumb} alt="" draggable="false" />
      <span>{photo.album} · {photo.index + 1}</span>
    </button>
  );
}

// Quick Look for photos: arrows step through, Space plays or pauses, Esc closes.
export function Viewer({ photos, start, onClose: done }) {
  const [index, setIndex] = useState(start.index);
  const [playing, setPlaying] = useState(start.playing);
  const root = useRef(null);
  const photo = photos[index];
  const step = (delta) => setIndex((current) => (current + delta + photos.length) % photos.length);
  // Hand focus back to the window so Esc there closes it next.
  const onClose = () => { root.current?.closest(".appwin")?.focus({ preventScroll: true }); done(); };

  useEffect(() => { root.current?.focus(); }, []);
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => step(1), 3200);
    return () => clearInterval(timer);
  }, [playing, photos.length]);

  const nextUp = useMemo(() => photos[(index + 1) % photos.length], [photos, index]);

  return (
    <div
      className="photo-viewer"
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-label={`${photo.album} photo ${photo.index + 1}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); }
        if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
        if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
        if (event.key === " " && event.target === root.current) { event.preventDefault(); setPlaying((value) => !value); }
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="viewer-bar">
        <span><b>{photo.album}</b> {photo.index + 1} of {photo.total}</span>
        <div>
          <button type="button" onClick={() => step(-1)} aria-label={t("Previous photo")}>{icons.prev}</button>
          <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? t("Pause slideshow") : t("Play slideshow")}>{playing ? icons.pause : icons.play}</button>
          <button type="button" onClick={() => step(1)} aria-label={t("Next photo")}>{icons.next}</button>
          <button type="button" onClick={onClose} aria-label={t("Close viewer")}>{icons.close}</button>
        </div>
      </div>
      <img key={photo.key} className="viewer-image" src={photo.large} alt={photo.caption || tf("{album} photo {number}", { album: photo.album, number: photo.index + 1 })} onClick={() => step(1)} />
      {photo.caption && <p className="viewer-caption">{photo.caption}</p>}
      <img className="viewer-preload" src={nextUp.large} alt="" aria-hidden="true" />
    </div>
  );
}
