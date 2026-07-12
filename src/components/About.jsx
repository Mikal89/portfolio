import { about } from "../data/siteContent.js";
import { assetSources } from "../data/assets.js";

export default function About() {
  return (
    <div className="about-page studio-subpage">
      <section className="about-hero about-page-hero">
        <div>
          <p className="eyebrow">About</p>
          <h1>Designer, builder, human.</h1>
          <p className="lead">{about.lead}</p>
        </div>
        <figure className="about-portrait">
          <img src={assetSources.personal.portrait} alt="Michael Li portrait" />
        </figure>
      </section>

      <section className="section timeline">
        <div className="section-header">
          <div>
            <p className="eyebrow">Path</p>
            <h2>Professional proof with personal texture.</h2>
          </div>
          <p>Current product work, vehicle UX, CMU training, and creative practice all feed the same design point of view.</p>
        </div>
        <div className="timeline-list">
          {about.timeline.map(([time, text]) => (
            <article className="timeline-row" key={time}>
              <b>{time}</b>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
