import { playground } from "../data/siteContent.js";

export default function Playground() {
  return (
    <div className="playground-page studio-subpage">
      <section className="about-hero playground-hero">
        <div>
          <p className="eyebrow">Creative Playground</p>
          <h1>{playground.title}</h1>
        </div>
        <p className="lead">{playground.lead}</p>
      </section>

      <section className="section playground-grid playground-board">
        {playground.groups.map((group, index) => (
          <article
            className={`play-card play-card-${group.layout || "default"}`}
            key={group.title}
            style={{ "--play-index": index }}
          >
            <div className="play-card-copy">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <b>{group.title}</b>
              <p>{group.text}</p>
            </div>
            <div className="play-card-gallery" aria-label={`${group.title} image gallery`}>
              {(group.images || [group.image]).map((image, imageIndex) => (
                <figure className="play-shot" key={`${group.title}-${image}`}>
                  <img
                    src={image}
                    alt={`${group.title} visual ${imageIndex + 1}`}
                    loading={imageIndex > 1 ? "lazy" : "eager"}
                  />
                </figure>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
