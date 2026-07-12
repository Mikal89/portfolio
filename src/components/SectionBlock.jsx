import MediaFigure from "./MediaFigure.jsx";

export default function SectionBlock({ section }) {
  return (
    <section className="case-section" id={section.id}>
      <p className="section-index">{section.label}</p>
      <h2>{section.title}</h2>
      <p>{section.text}</p>

      {section.cards?.length > 0 && (
        <div className="evidence-grid">
          {section.cards.map(([title, text]) => (
            <article className="evidence-card" key={title + text}>
              <b>{title}</b>
              <span>{text}</span>
            </article>
          ))}
        </div>
      )}

      {section.quotes?.length > 0 && (
        <div className="quote-list">
          {section.quotes.map((quote) => (
            <blockquote key={quote}>{quote}</blockquote>
          ))}
        </div>
      )}

      {section.media?.length > 0 && (
        <div className="media-grid">
          {section.media.map((item) => (
            <MediaFigure item={item} key={item.title} />
          ))}
        </div>
      )}
    </section>
  );
}
