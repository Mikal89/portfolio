import { useRef } from "react";
import { casePath } from "../utils/router.js";

export default function ProjectCard({ project, index = 0 }) {
  const card = useRef(null);

  const onPointerMove = (event) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const rect = card.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.current.style.setProperty("--mx", `${x * 100}%`);
    card.current.style.setProperty("--my", `${y * 100}%`);
    card.current.style.setProperty("--rx", `${(0.5 - y) * 2.5}deg`);
    card.current.style.setProperty("--ry", `${(x - 0.5) * 2.5}deg`);
  };

  const reset = () => {
    card.current?.style.setProperty("--rx", "0deg");
    card.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <article className={`work-project work-project-${index + 1}`} ref={card} onPointerMove={onPointerMove} onPointerLeave={reset}>
      <div className="work-project-copy">
        <p className="work-project-index">{String(index + 1).padStart(2, "0")} / {project.type}</p>
        <h3>{project.title}</h3>
        <p className="work-project-headline">{project.headline}</p>
        <p className="work-project-description">{project.description}</p>
        <dl className="work-project-details">
          <div><dt>Role</dt><dd>{project.role}</dd></div>
          <div><dt>Timeline</dt><dd>{project.timeline}</dd></div>
        </dl>
        <div className="work-project-tags">{project.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div>
        <a className="work-project-link" href={casePath(project.slug)}>View case study <span aria-hidden="true">↗</span></a>
      </div>
      <a className="work-project-media" href={casePath(project.slug)} aria-label={`Read ${project.title}`}>
        <img src={project.cover} alt={`${project.title} project visual`} loading={index === 0 ? "eager" : "lazy"} />
      </a>
    </article>
  );
}
