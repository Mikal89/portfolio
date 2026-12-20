import { useState } from "react";
import { caseStudies } from "../data/siteContent.js";
import BrandLogo from "./BrandLogo.jsx";
import MediaFigure from "./MediaFigure.jsx";
import { original, t, tf } from "../i18n/index.js";
import { FilmBlock } from "./Film.jsx";

const getSection = (project, id) => project.sections.find((section) => section.id === id);

const tldrContent = {
  nio: {
    label: t("Vehicle-native AI service"),
    points: [
      [t("Problem"), t("Drivers notice places and small leisure opportunities during commutes, but busy routines make them easy to forget.")],
      [t("Product move"), t("Use NOMI and the vehicle UI as a context-aware memory, reminder, and recommendation layer.")],
      [t("Final design"), t("Three commute flows: explore and schedule a place, receive a reminder, and act on route-aware recommendations.")],
      [t("Why it matters"), t("The concept uses the car's context instead of copying a phone planning experience into the dashboard.")]
    ]
  },
  noteful: {
    label: t("Music-learning redesign"),
    points: [
      [t("Problem"), t("Students lacked guidance, feedback, and clear lesson interactions, lowering retention and confidence.")],
      [t("Product move"), t("Add real-time feedback, comparable post-exercise review, and clearer lesson layout/iconography.")],
      [t("Final design"), t("Motion prototypes show rhythm and sing-back loops from prompt to action to recovery feedback.")],
      [t("Why it matters"), t("Testing showed stronger positive remarks, fewer negative remarks, and higher module success.")]
    ]
  },
  motionmend: {
    label: t("At-home physical therapy loop"),
    points: [
      [t("Problem"), t("Patients lose guidance, correction, and motivation once physical therapy moves from clinic to home.")],
      [t("Product move"), t("Blend mixed reality, wearables, and adaptive follow-up questions into one recovery loop.")],
      [t("Final design"), t("The concept movie highlights form detection, correction, exercise flow, and routine adaptation.")],
      [t("Why it matters"), t("The design makes the invisible care gap visible and gives patients real-time support between appointments.")]
    ]
  },
  bumble: {
    label: t("Premium matching concept"),
    points: [
      [t("Problem"), t("Premium value and location precision needed a more meaningful product reason to exist.")],
      [t("Product move"), t("Reframe location as shared place context through SPOTS: explore, match, and invite.")],
      [t("Final design"), t("Three motion flows show discovering a spot, matching through it, and turning the shared context into an invite.")],
      [t("Why it matters"), t("The concept connects dating intent with social context instead of treating location as a raw distance signal.")]
    ]
  }
};

const openerLabels = { nio: t("The short version"), noteful: t("The results"), motionmend: t("The short version"), bumble: t("The reframe") };
const finalLabels = { nio: t("The drive"), noteful: t("The lessons"), motionmend: t("The film"), bumble: "SPOTS" };

// Chapters for the sidebar, toolbar and View menu. CaseDesk sorts them into page order.
export function caseChapters(project) {
  return [
    { id: "tldr", label: openerLabels[project.slug] || t("Summary") },
    { id: "overview", label: t("Overview") },
    { id: "final-design", label: finalLabels[project.slug] || t("Final design") },
    ...project.sections.map((section) => ({ id: section.id, label: section.label.replace(/^[0-9]+\s*/, "") })),
  ];
}

// A Finder-style sidebar: the chapter you are reading stays highlighted.
export function DetailRail({ project, chapters, active, onChapter, title = t("Chapters") }) {
  return (
    <aside className="case-rail" aria-label={tf("{name} chapters", { name: project.title })}>
      {project.brand && <BrandLogo brand={project.brand} />}
      <p className="case-rail-title">{title}</p>
      <nav className="case-nav" aria-label={t("Project chapters")}>
        {chapters.map((chapter) => (
          <button
            type="button"
            key={chapter.id}
            className={chapter.id === active ? "is-active" : undefined}
            aria-current={chapter.id === active ? "location" : undefined}
            onClick={() => onChapter(chapter.id)}
          >
            {chapter.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}

function getMediaRoleClasses(item, setClassName, isPriority) {
  const descriptor = `${setClassName} ${original(item.title) || ""} ${original(item.text) || ""} ${original(item.alt) || ""}`.toLowerCase();
  const classes = [];

  if (isPriority) classes.push("media-figure--priority");
  if (item.video) classes.push("media-figure--video");
  if (/spots|apple watch/.test(descriptor) && item.video) classes.push("media-figure--phone-motion");
  if (/happy path|error path|retry|hint|accountability|guidance|intervention|routine|motion/.test(descriptor) && item.video) classes.push("media-figure--wide-motion");
  if (/flow|journey|map|diagram|synthesis|research|overview|affinity|process|system|prototype|multi-modal|task-oriented|context while|problem scene|outcome scene|opportunity|concept/.test(descriptor)) classes.push("media-figure--information");
  if (/persona|legend/.test(descriptor)) classes.push("media-figure--document");
  if (/component|progress bar|navigation heading|sample layout|lesson components|apple watch/.test(descriptor)) classes.push("media-figure--compact");
  if (/before|after/.test(descriptor)) classes.push("media-figure--comparison");

  return classes.join(" ");
}

function MediaSet({ items, className = "", priority = false }) {
  return (
    <div className={`media-set ${className}`.trim()}>
      {items.map((item, index) => {
        const isPriority = priority && index === 0;

        return (
          <MediaFigure
            item={item}
            priority={isPriority}
            className={getMediaRoleClasses(item, className, isPriority)}
            key={item.title}
          />
        );
      })}
    </div>
  );
}

// Three labeled flow steps shown left-to-right as a connected sequence.
function FlowTriptych({ items, labels }) {
  return (
    <ol className="flow-triptych">
      {items.map((item, index) => (
        <li className="flow-step" key={item.title}>
          <span className="flow-step-tag">{labels[index]}</span>
          <MediaFigure item={item} className={getMediaRoleClasses(item, "flow-triptych", false)} />
        </li>
      ))}
    </ol>
  );
}

// Each design principle sits next to the screens that prove it, alternating sides.
function PrincipleEvidence({ cards, media, groups, setClassName }) {
  return (
    <div className="principle-evidence">
      {groups.map((group, index) => (
        <article className="principle-row" key={cards[group.card][0]}>
          <div className="principle-copy">
            <span className="principle-num">{String(index + 1).padStart(2, "0")}</span>
            <h3>{cards[group.card][0]}</h3>
            <p>{cards[group.card][1]}</p>
          </div>
          <div className="principle-shots">
            {group.media.map((m) => (
              <MediaFigure
                key={media[m].title}
                item={media[m]}
                className={getMediaRoleClasses(media[m], setClassName, false)}
              />
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

// Three phone videos read left-to-right as one product story: labeled, numbered acts.
function SpotsActs({ items, acts }) {
  return (
    <ol className="spots-acts">
      {items.map((item, index) => (
        <li className="spots-act" key={item.title}>
          <span className="spots-act-label">
            <span className="spots-act-num">{String(index + 1).padStart(2, "0")}</span>
            {acts[index]}
          </span>
          <MediaFigure item={item} priority={index === 0} className="spots-act-figure" />
        </li>
      ))}
    </ol>
  );
}

// The summary as a macOS "Get Info" panel: project facts on the left, the short story on the right.
function GetInfo({ project, onChapter }) {
  const quick = tldrContent[project.slug];

  return (
    <section className="case-info" id="tldr" aria-labelledby="case-info-title">
      <div className="case-info-bar" aria-hidden="true">
        <span className="case-info-dots"><i /><i /><i /></span>
        <span>{tf("{name} Info", { name: project.title })}</span>
      </div>
      <div className="case-info-body">
        <div className="case-info-general">
          <div className="case-info-identity">
            <BrandLogo brand={project.brand} />
            <div>
              <h2 id="case-info-title">{project.title}</h2>
              <p>{project.type} · {quick.label}</p>
            </div>
          </div>
          <p className="case-info-heading">{t("General")}</p>
          <dl>
            <div><dt>{t("Role")}</dt><dd>{project.role}</dd></div>
            <div><dt>{t("Team")}</dt><dd>{project.team}</dd></div>
            <div><dt>{t("Timeline")}</dt><dd>{project.timeline}</dd></div>
            <div><dt>{t("Tools")}</dt><dd>{project.tools}</dd></div>
          </dl>
        </div>
        <div className="case-info-summary">
          <p className="case-info-heading">{t("Summary")}</p>
          <div className="case-info-points">
            {quick.points.map(([title, text]) => (
              <article key={title}>
                <b>{title}</b>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <button type="button" className="case-info-jump" onClick={() => onChapter("final-design")}>
            {t("Jump to final design")} <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </section>
  );
}

// ——— NIO: told as one commute. A road with stops runs through the whole story: across the
// summary, across the idea, and down the final design, where each stop is one moment of a drive.

function NioHeading({ index, section, label = section.label, title = section.title, text = section.text }) {
  return (
    <header className="nio-heading">
      <p className="nio-heading-label"><span>{String(index).padStart(2, "0")}</span>{label}</p>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </header>
  );
}

// The summary as a short trip: four stops from the problem to why it matters, facts below.
function NioTrip({ project, onChapter }) {
  const quick = tldrContent.nio;
  return (
    <section className="nio-trip" id="tldr" aria-labelledby="nio-trip-title">
      <div className="nio-trip-head">
        <div>
          <p>{project.type} · {quick.label}</p>
          <h2 id="nio-trip-title">{t("The short version")}</h2>
        </div>
        <button type="button" className="nio-trip-jump" onClick={() => onChapter("final-design")}>
          {t("Jump to final design")} <span aria-hidden="true">↓</span>
        </button>
      </div>
      <ol className="nio-route nio-route--trip">
        {quick.points.map(([title, text]) => (
          <li key={title}><b>{title}</b><p>{text}</p></li>
        ))}
      </ol>
      <FactList project={project} className="nio-trip-facts" />
    </section>
  );
}

function NioStory({ project }) {
  const why = getSection(project, "why-car");
  const drivers = getSection(project, "drivers");
  const concept = getSection(project, "concept");
  const rules = getSection(project, "rules");
  const process = getSection(project, "process");
  const lessons = getSection(project, "reflection");
  const stops = [t("Explore"), t("Remind"), t("Recommend"), t("Act")];

  return (
    <>
      <section className="nio-chapter nio-why" id={why.id}>
        <NioHeading index={1} section={why} />
        <ul className="nio-dash" aria-label={t("What made in-car services worth exploring")}>
          {why.cards.map(([title, text]) => (
            <li key={title}><i aria-hidden="true" /><b>{title}</b><p>{text}</p></li>
          ))}
        </ul>
        <p className="nio-aside">{t("Who it's for")}</p>
        <MediaSet items={why.media} className="persona-pair nio-personas" />
      </section>

      <section className="nio-chapter nio-drivers" id={drivers.id}>
        <NioHeading index={2} section={drivers} />
        <blockquote className="nio-pull">{project.summary}</blockquote>
        <ol className="nio-needs">
          {drivers.cards.map(([title, text]) => (
            <li key={title}><b>{title}</b><p>{text}</p></li>
          ))}
        </ol>
      </section>

      <section className="nio-chapter nio-idea" id={concept.id}>
        <NioHeading index={3} section={concept} />
        <ol className="nio-route nio-route--idea">
          {concept.cards.map(([title, text], index) => (
            <li key={title}>
              <span className="nio-route-kicker">{[t("Record"), t("Recommend"), t("Remind")][index]}</span>
              <b>{title}</b>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="nio-chapter nio-drive" id="final-design">
        <NioHeading
          index={4}
          section={{}}
          label={t("The drive")}
          title={t("One commute, four moments.")}
          text={t("Notice a place, save it, and come back to it when the route and timing make sense.")}
        />
        <ol className="nio-road">
          {project.finalMedia.map((item, index) => (
            <li className="nio-stop" key={item.title}>
              <p className="nio-stop-name"><span>{String(index + 1).padStart(2, "0")}</span>{stops[index]}<em>{item.title}</em></p>
              <MediaFigure item={item} priority={index === 0} hideCaption className="nio-stop-screen" />
              <div className="nio-talk">
                <p className="nio-say nio-say--driver"><span>{t("Driver")}</span>{item.driver}</p>
                <p className="nio-say nio-say--nomi"><span>NOMI</span>{item.nomi}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="nio-arrive"><span aria-hidden="true" />{t("Arrived: the plan the driver made in passing is now on the route.")}</p>
      </section>

      <section className="nio-chapter nio-rules" id={rules.id}>
        <NioHeading index={5} section={rules} />
        <PrincipleEvidence
          cards={rules.cards}
          media={rules.media}
          groups={[{ card: 0, media: [0, 1] }, { card: 1, media: [2] }, { card: 2, media: [3, 4] }]}
          setClassName="nio-breakdown"
        />
      </section>

      <section className="nio-chapter nio-process" id={process.id}>
        <NioHeading index={6} section={process} />
        <MediaSet items={process.media.slice(0, 1)} className="journey-hero" />
        <p className="nio-aside">{t("The journey became three flows, one for each stop")}</p>
        <FlowTriptych items={process.media.slice(1, 4)} labels={[t("Explore"), t("Remember"), t("Act")]} />
        <details className="nio-more">
          <summary>{t("Show prototype iterations")}</summary>
          <MediaSet items={process.media.slice(4)} className="nio-iteration-strip" />
        </details>
      </section>

      <section className="nio-chapter nio-lessons" id={lessons.id}>
        <NioHeading index={7} section={lessons} />
        <ol className="nio-lesson-list">
          {lessons.cards.map(([title, text]) => (
            <li key={title}><b>{title}</b><p>{text}</p></li>
          ))}
        </ol>
      </section>
    </>
  );
}

// A chapter heading shared by Noteful, MotionMend and Bumble. Each study styles it its own way.
export function ChapterHeading({ tone, index, kicker, section, title = section.title, text = section.text, label = section.label }) {
  return (
    <header className={`ch-heading ch-heading--${tone}`}>
      <p className="ch-heading-label">
        <span>{String(index).padStart(2, "0")}</span>
        {kicker ? <>{kicker}<em>{label}</em></> : label}
      </p>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </header>
  );
}

// Role, team, timeline and tools, led by what Michael did himself, in his own voice ("What I did") (a recruiter's first question).
function FactList({ project, className }) {
  return (
    <dl className={className}>
      <div className="fact-wide"><dt>{t("What I did")}</dt><dd>{project.ownership}</dd></div>
      <div><dt>{t("Role")}</dt><dd>{project.role}</dd></div>
      <div><dt>{t("Team")}</dt><dd>{project.team}</dd></div>
      <div><dt>{t("Timeline")}</dt><dd>{project.timeline}</dd></div>
      <div><dt>{t("Tools")}</dt><dd>{project.tools}</dd></div>
      {project.disclaimer && <p className="fact-note">{project.disclaimer}</p>}
    </dl>
  );
}

export function NumberedList({ cards, className = "" }) {
  return (
    <ol className={`ch-list ${className}`.trim()}>
      {cards.map(([title, text]) => <li key={title}><b>{title}</b><p>{text}</p></li>)}
    </ol>
  );
}

// ——— Noteful: told as a music lesson. The results open the page as a score; each chapter is a
// step of a lesson (warm-up, listen, practice, perform, review), and staff lines run through it.

function NotefulScore({ project, onChapter }) {
  const quick = tldrContent.noteful;
  const meters = [
    { label: t("Rhythm lessons"), from: 44, to: 89 },
    { label: t("Sing-back lessons"), from: 33, to: 89 }
  ];
  return (
    <section className="nf-score" id="tldr" aria-labelledby="nf-score-title">
      <div className="nf-score-head">
        <div>
          <p>{project.type} · {quick.label}</p>
          <h2 id="nf-score-title">{t("The results")}</h2>
        </div>
        <button type="button" className="nf-jump" onClick={() => onChapter("final-design")}>
          {t("Watch the lessons")} <span aria-hidden="true">↓</span>
        </button>
      </div>
      <div className="nf-score-body">
        <div className="nf-meters">
          <p className="nf-meters-title">{t("Module success rate")}</p>
          {meters.map((meter) => (
            <div className="nf-meter" key={meter.label}>
              <b>{meter.label}</b>
              <div className="nf-meter-row">
                <span className="nf-meter-tag">{t("Before")}</span>
                <span className="nf-meter-track"><i style={{ width: `${meter.from}%` }} /></span>
                <span className="nf-meter-value">{meter.from}%</span>
              </div>
              <div className="nf-meter-row is-after">
                <span className="nf-meter-tag">{t("After")}</span>
                <span className="nf-meter-track"><i style={{ width: `${meter.to}%` }} /></span>
                <span className="nf-meter-value">{meter.to}%</span>
              </div>
            </div>
          ))}
        </div>
        <div className="nf-remarks">
          <p className="nf-meters-title">{t("What testers said")}</p>
          <div className="nf-remark is-up"><b>+38%</b><span>{t("more positive remarks, like “easy”, “clear”, and “helpful”")}</span></div>
          <div className="nf-remark is-down"><b>−41%</b><span>{t("fewer negative remarks, like “confused”, “unsure”, and “difficult”")}</span></div>
        </div>
      </div>
      <div className="nf-score-story">
        {quick.points.slice(0, 2).map(([title, text]) => (
          <p key={title}><b>{title}</b>{text}</p>
        ))}
      </div>
      <FactList project={project} className="nf-facts" />
    </section>
  );
}

// Drag the handle to wipe between a lesson screen before and after the redesign.
function CompareSlider({ media, pairs }) {
  const [pair, setPair] = useState(0);
  const [split, setSplit] = useState(50);
  const dragTo = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    setSplit(Math.round(Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100))));
  };
  const before = media[pairs[pair].before];
  const after = media[pairs[pair].after];
  return (
    <div className="nf-compare">
      <div className="nf-compare-tabs" role="tablist" aria-label={t("Lesson screens")}>
        {pairs.map((item, index) => (
          <button
            type="button"
            role="tab"
            key={item.label}
            aria-selected={index === pair}
            className={index === pair ? "is-active" : undefined}
            onClick={() => { setPair(index); setSplit(50); }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        className="nf-compare-stage"
        style={{ "--split": `${split}%` }}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); dragTo(event); }}
        onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) dragTo(event); }}
      >
        <img src={after.src} alt={after.alt} loading="lazy" />
        <img className="nf-compare-before" src={before.src} alt={before.alt} loading="lazy" />
        <span className="nf-compare-line" aria-hidden="true"><i>⟷</i></span>
        <span className="nf-compare-tag">{t("Before")}</span>
        <span className="nf-compare-tag is-after">{t("After")}</span>
        <input
          type="range"
          min="0"
          max="100"
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label={t("Drag to compare before and after")}
        />
      </div>
      <div className="nf-compare-notes">
        <p><b>{t("Before")}</b>{before.text}</p>
        <p><b>{t("After")}</b>{after.text}</p>
      </div>
    </div>
  );
}

function NotefulStory({ project }) {
  const problem = getSection(project, "problem");
  const research = getSection(project, "research");
  const ideation = getSection(project, "ideation");
  const comparison = getSection(project, "before-after");
  const system = getSection(project, "system");
  const next = getSection(project, "next-steps");
  const helpers = getSection(project, "results").media;
  const [rhythmRight, rhythmWrong, singRight, singWrong] = project.finalMedia;
  const tracks = [
    { name: t("Rhythm tapping"), takes: [rhythmRight, rhythmWrong] },
    { name: t("Sing-back"), takes: [singRight, singWrong] }
  ];

  return (
    <>
      <section className="ch-chapter nf-chapter" id={problem.id}>
        <ChapterHeading tone="nf" index={1} kicker={problem.kicker} section={problem} />
        <MediaSet items={problem.media} className="journey-hero" />
      </section>

      <section className="ch-chapter nf-chapter" id={research.id}>
        <ChapterHeading tone="nf" index={2} kicker={research.kicker} section={research} />
        <div className="nf-quotes">
          {research.quotes.map((quote) => <blockquote key={quote}>{quote}</blockquote>)}
        </div>
        <p className="ch-aside">{t("What we heard, in three bars")}</p>
        <ol className="nf-measures">
          {research.cards.map(([title, text]) => <li key={title}><b>{title}</b><p>{text}</p></li>)}
        </ol>
        <details className="ch-more">
          <summary>{t("Show the affinity diagram")}</summary>
          <MediaSet items={research.media} className="affinity-stack" />
        </details>
      </section>

      <section className="ch-chapter nf-chapter" id={ideation.id}>
        <ChapterHeading tone="nf" index={3} kicker={ideation.kicker} section={ideation} />
        <MediaSet items={ideation.media} className="process-spread" />
      </section>

      <section className="ch-chapter nf-chapter nf-perform" id="final-design">
        <ChapterHeading
          tone="nf"
          index={4}
          kicker={t("Perform")}
          section={{}}
          label={t("The lessons")}
          title={t("Play it right. Play it wrong. Both teach.")}
          text={t("Each lesson is shown twice: once played right, and once with a mistake, to show how the lesson helps the student recover.")}
        />
        {tracks.map((track) => (
          <div className="nf-track" key={track.name}>
            <h3 className="nf-track-name">{track.name}</h3>
            <div className="nf-takes">
              {track.takes.map((item, index) => (
                <figure className="nf-take" key={item.title}>
                  <span className={`nf-take-tag${index ? " is-miss" : ""}`}>{index ? t("With a mistake") : t("Played right")}</span>
                  <MediaFigure item={item} hideCaption className="nf-take-video" />
                  <figcaption>{item.text}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
        <p className="ch-aside">{t("Two ways back in")}</p>
        <div className="nf-takes nf-helpers">
          {helpers.map((item) => (
            <figure className="nf-take" key={item.title}>
              <span className="nf-take-tag is-help">{item.title}</span>
              <MediaFigure item={item} hideCaption className="nf-take-video" />
              <figcaption>{item.text}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="ch-chapter nf-chapter" id={comparison.id}>
        <ChapterHeading tone="nf" index={5} kicker={comparison.kicker} section={comparison} />
        <CompareSlider
          media={comparison.media}
          pairs={[
            { label: t("Rhythm · Progress"), before: 0, after: 1 },
            { label: t("Sing-back · Progress"), before: 2, after: 3 },
            { label: t("Rhythm · Feedback"), before: 4, after: 5 },
            { label: t("Sing-back · Feedback"), before: 6, after: 7 }
          ]}
        />
      </section>

      <section className="ch-chapter nf-chapter" id={system.id}>
        <ChapterHeading tone="nf" index={6} kicker={system.kicker} section={system} />
        <MediaSet items={system.media} className="component-shelf" />
      </section>

      <section className="ch-chapter nf-chapter" id={next.id}>
        <ChapterHeading tone="nf" index={7} kicker={next.kicker} section={next} />
        <NumberedList cards={next.cards} className="nf-list" />
      </section>
    </>
  );
}

// ——— MotionMend: told as a short film about one at-home session. A film slate opens it, the
// final design plays as four scenes on a film strip, and the lessons roll as end credits.

function MotionSlate({ project, onChapter }) {
  const quick = tldrContent.motionmend;
  const stats = getSection(project, "background").cards;
  return (
    <section className="mm-slate" id="tldr" aria-labelledby="mm-slate-title">
      <div className="mm-slate-stripes" aria-hidden="true" />
      <div className="mm-slate-head">
        <div>
          <p>{project.type} · {quick.label}</p>
          <h2 id="mm-slate-title">{project.title}</h2>
        </div>
        <button type="button" className="mm-jump" onClick={() => onChapter("final-design")}>
          {t("Watch the film")} <span aria-hidden="true">↓</span>
        </button>
      </div>
      <p className="mm-logline"><span>{t("Logline")}</span>{project.summary}</p>
      <div className="mm-slate-points">
        {quick.points.map(([title, text]) => <p key={title}><b>{title}</b>{text}</p>)}
      </div>
      <div className="mm-slate-stats">
        {stats.map(([value, text]) => <p key={value}><b>{value}</b>{text}</p>)}
      </div>
      <FactList project={project} className="mm-slate-facts" />
    </section>
  );
}

function MotionMendStory({ project }) {
  const gap = getSection(project, "gap");
  const research = getSection(project, "research");
  const idea = getSection(project, "idea");
  const walkthrough = getSection(project, "walkthrough");
  const reflection = getSection(project, "reflection");
  const [flow, warning, warningMotion, direction, directionMotion, question, survey, calibrate, modified] = walkthrough.media;
  const days = [t("Mon"), t("Tue"), t("Wed"), t("Thu"), t("Fri"), t("Sat"), t("Sun")];
  const scenes = [t("Show up"), t("Guide"), t("Correct"), t("Adapt")];
  const signals = [
    { name: t("Warning"), what: t("Something is wrong with your form."), still: warning, motion: warningMotion, pulse: "warn" },
    { name: t("Direction"), what: t("Move this way to fix it."), still: direction, motion: directionMotion, pulse: "dir" }
  ];
  const session = [
    [t("Before you start"), calibrate],
    [t("Before you start"), question],
    [t("After you finish"), survey],
    [t("Next time"), modified]
  ];

  return (
    <>
      <section className="ch-chapter mm-chapter" id={gap.id}>
        <ChapterHeading tone="mm" index={1} section={gap} />
        <ol className="mm-week" aria-label={t("A week of physical therapy")}>
          {days.map((day, index) => (
            <li key={day} className={index === 0 ? "is-visit" : undefined}>
              <b>{day}</b>
              <span>{index === 0 ? t("PT visit, with guidance") : t("At home, alone")}</span>
            </li>
          ))}
        </ol>
        <div className="mm-risks">
          {gap.cards.map(([title, text]) => <p key={title}><b>{title}</b>{text}</p>)}
        </div>
        <MediaSet items={gap.media} className="scene-plate" />
      </section>

      <section className="ch-chapter mm-chapter" id={research.id}>
        <ChapterHeading tone="mm" index={2} section={research} />
        <div className="mm-quotes">
          {research.quotes.map((quote) => <blockquote key={quote}>{quote}</blockquote>)}
        </div>
        <MediaSet items={research.media} className="research-plates" />
      </section>

      <section className="ch-chapter mm-chapter" id={idea.id}>
        <ChapterHeading tone="mm" index={3} section={idea} />
        <MediaSet items={idea.media.slice(0, 2)} className="concept-pair" />
        <p className="ch-aside">{t("The same room, with MotionMend")}</p>
        <MediaSet items={idea.media.slice(2)} className="scene-plate" />
      </section>

      <section className="ch-chapter mm-chapter mm-film" id="final-design">
        <ChapterHeading
          tone="mm"
          index={4}
          section={{}}
          label={t("The film")}
          title={t("One session, in four scenes.")}
          text={t("The team prototyped MotionMend as a short film. Each scene is one moment of an at-home session.")}
        />
        <ol className="mm-strip">
          {project.finalMedia.map((item, index) => (
            <li className="mm-frame" key={item.title}>
              <p className="mm-frame-slate"><span>{tf("Scene {n}", { n: String(index + 1).padStart(2, "0") })}</span>{scenes[index]}</p>
              <MediaFigure item={item} priority={index === 0} hideCaption className="mm-frame-video" />
              <p className="mm-frame-caption"><b>{item.title}</b>{item.text}</p>
            </li>
          ))}
        </ol>
        <p className="mm-repeat"><span aria-hidden="true">↻</span>{t("Each routine adapts to the last — then the loop begins again.")}</p>
      </section>

      <section className="ch-chapter mm-chapter" id={walkthrough.id}>
        <ChapterHeading tone="mm" index={5} section={walkthrough} />
        <p className="ch-aside">{t("Sensation legend")}</p>
        <div className="mm-legend">
          {signals.map((signal) => (
            <article className="mm-signal" key={signal.name}>
              <div className="mm-signal-key">
                <span className={`mm-pulse mm-pulse--${signal.pulse}`} aria-hidden="true"><i /><i /><i /></span>
                <b>{signal.name}</b>
                <p>{signal.what}</p>
                <small>{signal.still.text}</small>
              </div>
              <MediaFigure item={signal.still} hideCaption className="mm-signal-still" />
              <MediaFigure item={signal.motion} hideCaption className="mm-signal-motion" />
            </article>
          ))}
        </div>
        <p className="ch-aside">{t("Around the exercise")}</p>
        <MediaSet items={[flow]} className="journey-hero" />
        <ol className="mm-session">
          {session.map(([when, item], index) => (
            <li key={item.title}>
              <span>{String(index + 1).padStart(2, "0")} · {when}</span>
              <MediaFigure item={item} hideCaption className="mm-session-video" />
              <b>{item.title}</b>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="ch-chapter mm-chapter mm-credits" id={reflection.id}>
        <ChapterHeading tone="mm" index={6} section={reflection} />
        <ol className="mm-credit-list">
          {reflection.cards.map(([title, text]) => <li key={title}><b>{title}</b><p>{text}</p></li>)}
        </ol>
        <p className="mm-credit-end">{tf("A film by {team}, made in {time}.", { team: project.team, time: project.timeline })}</p>
      </section>
    </>
  );
}

// ——— Bumble Spots: told as a reframe. The brief is crossed out and rewritten at the top, research
// is pinned up as notes, Jason appears as a profile, and SPOTS plays on three phones.

function BumbleReframe({ project, onChapter }) {
  const quick = tldrContent.bumble;
  const stats = getSection(project, "background").cards;
  return (
    <section className="bb-reframe" id="tldr" aria-labelledby="bb-reframe-title">
      <div className="bb-reframe-head">
        <div>
          <p>{project.type} · {quick.label}</p>
          <h2 id="bb-reframe-title">{t("The reframe")}</h2>
        </div>
        <button type="button" className="bb-jump" onClick={() => onChapter("final-design")}>
          {t("See SPOTS")} <span aria-hidden="true">↓</span>
        </button>
      </div>
      <div className="bb-pivot">
        <div className="bb-pivot-from">
          <span>{t("The brief")}</span>
          <p><s>{t("Sharpen the precision of Bumble's location feature to lift premium subscriptions.")}</s></p>
        </div>
        <span className="bb-pivot-arrow" aria-hidden="true">→</span>
        <div className="bb-pivot-to">
          <span>{t("The reframe")}</span>
          <p>{t("Reframe location from raw distance into shared meaning — a real reason for the right people to match.")}</p>
        </div>
      </div>
      <div className="bb-stats">
        {stats.map(([value, text]) => <p key={value}><b>{value}</b>{text}</p>)}
      </div>
      <FactList project={project} className="bb-facts" />
    </section>
  );
}

function BumbleStory({ project }) {
  const research = getSection(project, "research");
  const persona = getSection(project, "persona");
  const concept = getSection(project, "concept");
  const critique = getSection(project, "critique");
  const system = getSection(project, "system");
  const reflection = getSection(project, "reflection");

  return (
    <>
      <section className="ch-chapter bb-chapter" id={research.id}>
        <ChapterHeading tone="bb" index={1} section={research} />
        <div className="bb-board">
          <ul className="bb-notes">
            {research.cards.map(([title, text]) => <li key={title}><b>{title}</b><p>{text}</p></li>)}
          </ul>
          <MediaSet items={research.media} className="research-board" />
        </div>
      </section>

      <section className="ch-chapter bb-chapter" id={persona.id}>
        <ChapterHeading tone="bb" index={2} section={persona} />
        <article className="bb-profile" aria-label={t("Jason as a dating profile")}>
          <div className="bb-profile-photo">
            <img src={persona.media[0].src} alt={persona.media[0].alt} loading="lazy" />
            <div className="bb-profile-name">
              <h3>{t("Jason Knight")}, 33</h3>
              <p>{t("Accountant")} · {t("Pittsburgh")}</p>
            </div>
          </div>
          <div className="bb-profile-body">
            <div className="bb-profile-chips">
              <span>{t("Local galleries")}</span>
              <span>{t("Craft shops")}</span>
              <span>{t("Wants something serious")}</span>
            </div>
            {persona.cards.map(([title, text]) => (
              <div className="bb-prompt" key={title}><span>{title}</span><p>{text}</p></div>
            ))}
          </div>
        </article>
      </section>

      <section className="ch-chapter bb-chapter" id={concept.id}>
        <ChapterHeading tone="bb" index={3} section={concept} text="" />
        <blockquote className="bb-hmw"><span>{t("How might we")}</span>{concept.text}</blockquote>
        <p className="ch-aside">{t("Why places work")}</p>
        <ul className="bb-pins">
          {concept.cards.map(([title, text]) => <li key={title}><b>{title}</b><p>{text}</p></li>)}
        </ul>
      </section>

      <section className="ch-chapter bb-chapter bb-stage" id="final-design">
        <ChapterHeading
          tone="bb"
          index={4}
          section={{}}
          label="SPOTS"
          title={t("Find a spot. Match through it. Meet there.")}
          text={t("Three short flows: discover a place, find someone through it, then turn it into an invite.")}
        />
        <SpotsActs items={project.finalMedia} acts={[t("Discover a spot"), t("Match through it"), t("Invite to it")]} />
        <div className="bb-act-notes">
          {project.finalMedia.map((item) => <p key={item.title}><b>{item.title}</b>{item.text}</p>)}
        </div>
      </section>

      <section className="ch-chapter bb-chapter" id={critique.id}>
        <ChapterHeading tone="bb" index={5} section={critique} />
        <MediaSet items={critique.media.slice(0, 2)} className="bb-critique-pair" />
        <ul className="bb-notes bb-notes--critique">
          {critique.cards.map(([title, text]) => <li key={title}><b>{title}</b><p>{text}</p></li>)}
        </ul>
        <p className="ch-aside">{t("The final prototype")}</p>
        <MediaSet items={critique.media.slice(2, 3)} className="prototype-overview" />
        <details className="ch-more">
          <summary>{t("Show every final screen")}</summary>
          <MediaSet items={critique.media.slice(3)} className="prototype-flow-gallery" />
        </details>
      </section>

      <section className="ch-chapter bb-chapter" id={system.id}>
        <ChapterHeading tone="bb" index={6} section={system} />
        <MediaSet items={system.media.slice(0, 1)} className="system-components" />
        <p className="ch-aside">{t("Desktop")}</p>
        <MediaSet items={system.media.slice(1, 4)} className="desktop-adaptation" />
        <p className="ch-aside">Apple Watch</p>
        <MediaSet items={system.media.slice(4)} className="watch-adaptation" />
      </section>

      <section className="ch-chapter bb-chapter" id={reflection.id}>
        <ChapterHeading tone="bb" index={7} section={reflection} />
        <NumberedList cards={reflection.cards} className="bb-list" />
      </section>
    </>
  );
}

// Each study opens its own way: a trip, a score, a film slate, a crossed-out brief.
function Opener({ project, onChapter }) {
  const openers = { nio: NioTrip, noteful: NotefulScore, motionmend: MotionSlate, bumble: BumbleReframe };
  const Open = openers[project.slug] || GetInfo;
  return <Open project={project} onChapter={onChapter} />;
}

function ProjectNarrative({ project }) {
  const stories = {
    nio: NioStory,
    noteful: NotefulStory,
    motionmend: MotionMendStory,
    bumble: BumbleStory
  };
  const Story = stories[project.slug];
  return <Story project={project} />;
}

export default function CaseStudy({ project, chapters, active, onChapter }) {
  const projectNumber = String(caseStudies.findIndex((item) => item.slug === project.slug) + 1).padStart(2, "0");

  return (
    <div className={`case-study case-study--${project.slug}`}>
      <section className="case-hero">
        <div className="case-hero-copy">
          <div className="case-hero-topline">
            <p className="eyebrow">{project.type}</p>
            <span>{projectNumber} / {String(caseStudies.length).padStart(2, "0")}</span>
          </div>
          <div className="case-hero-identity"><h1>{project.title}</h1><BrandLogo brand={project.brand} /></div>
          <div className="case-hero-statement">
            <p className="case-hero-headline">{project.headline}</p>
            <div className="chip-row">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </div>
        </div>
        <div className="case-cover">
          <img
            className="case-cover-art"
            src={project.cover}
            alt={`${project.title} cover`}
            loading="eager"
            fetchpriority="high"
            decoding="sync"
          />
        </div>
        <div className="case-hero-scroll" aria-hidden="true"><span>{t("Continue to case study")}</span><i /></div>
      </section>

      <Opener project={project} onChapter={onChapter} />
      <FilmBlock project={project} />

      <div className="case-layout">
        <DetailRail project={project} chapters={chapters} active={active} onChapter={onChapter} />
        <article className="case-content">
          <ProjectNarrative project={project} />
        </article>
      </div>
    </div>
  );
}
