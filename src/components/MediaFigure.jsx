export default function MediaFigure({ item, priority = false, className = "", hideCaption = false }) {
  const openLightbox = () =>
    window.dispatchEvent(new CustomEvent("open-lightbox", { detail: { src: item.src, alt: item.alt } }));

  return (
    <figure className={`media-figure ${className}`.trim()}>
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
        <button type="button" className="media-zoom" onClick={openLightbox} aria-label={`Expand image: ${item.alt}`}>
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
