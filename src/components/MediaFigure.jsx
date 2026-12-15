import { tf } from "../i18n/index.js";
// "Research Synthesis" + .../photo.png → research-synthesis.png
function fileName(item) {
  // Chinese titles keep their characters; anything else unsafe in a file name becomes a dash.
  const base = (item.title || item.alt || "figure").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "figure";
  const ext = item.video ? "mp4" : (item.src?.match(/\.(png|jpe?g|gif|webp|svg)(?:$|\?)/i)?.[1] || "png").toLowerCase();
  return `${base}.${ext}`;
}

export default function MediaFigure({ item, priority = false, className = "", hideCaption = false }) {
  const openLightbox = () =>
    window.dispatchEvent(new CustomEvent("open-lightbox", { detail: { src: item.src, alt: item.alt } }));

  return (
    <figure className={`media-figure ${className}`.trim()}>
      <div className="media-figure-bar" aria-hidden="true">
        <span className="media-figure-dots"><i /><i /><i /></span>
        <span className="media-figure-name">{fileName(item)}</span>
      </div>
      {item.video ? (
        <video
          src={item.video}
          poster={item.poster}
          aria-label={item.alt}
          autoPlay
          muted
          loop
          playsInline
          preload={priority ? "auto" : "metadata"}
        />
      ) : (
        <button type="button" className="media-zoom" onClick={openLightbox} aria-label={tf("Expand image: {name}", { name: item.alt })}>
          <img src={item.src} alt={item.alt} loading={priority ? "eager" : "lazy"} />
          <span className="media-zoom-cue" aria-hidden="true">⤢</span>
        </button>
      )}
      {!hideCaption && (
        <figcaption>
          <b>{item.title}</b>
          <span>{item.text}</span>
        </figcaption>
      )}
    </figure>
  );
}
