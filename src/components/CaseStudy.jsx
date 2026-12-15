import { caseStudies } from "../data/siteContent.js";
import BrandLogo from "./BrandLogo.jsx";
import MediaFigure from "./MediaFigure.jsx";
import { original, t, tf } from "../i18n/index.js";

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

function SectionHeading({ section, eyebrow = section.label }) {
  return (
    <header className="story-heading">
      <p className="section-index">{eyebrow}</p>
      <h2>{section.title}</h2>
      <p>{section.text}</p>
    </header>
  );
}

// Chapters for the sidebar, toolbar and View menu. CaseDesk sorts them into page order.
export function caseChapters(project) {
  return [
    { id: "tldr", label: t("Summary") },
    { id: "overview", label: t("Overview") },
    { id: "final-design", label: t("Final design") },
    ...project.sections.map((section) => ({ id: section.id, label: section.label.replace(/^[0-9]+\s*/, "") })),
  ];
}

// A Finder-style sidebar: the chapter you are reading stays highlighted.
function DetailRail({ project, chapters, active, onChapter }) {
  return (
    <aside className="case-rail" aria-label={tf("{name} chapters", { name: project.title })}>
      <BrandLogo brand={project.brand} />
      <p className="case-rail-title">{t("Chapters")}</p>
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

// Key numbers as small desktop widgets: "+38% positive remarks" → a big figure over its label.
const METRIC = /^([+\-~<>]?\$?[\d.,]+[%KMB]?\+?)\s+(.+)$/;
function MetricStrip({ metrics, className = "" }) {
  return (
    <div className={`metric-strip metric-widgets ${className}`.trim()}>
      {metrics.map((metric) => {
        const [, figure, label] = metric.match(METRIC) || [];
        return (
          <span className={`metric-widget${figure ? "" : " is-text"}`} key={metric}>
            {figure ? <><b>{figure}</b><small>{label}</small></> : <b>{metric}</b>}
          </span>
        );
      })}
    </div>
  );
}

function InsightCards({ cards, className = "" }) {
  return (
    <div className={`insight-cards ${className}`.trim()}>
      {cards.map(([title, text], index) => (
        <article className="insight-card" key={title}>
          <span>{String(index + 1).padStart(2, "0")}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </article>
      ))}
    </div>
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

// A connected, numbered 3-step "loop" — used to state a product concept as a sequence.
function ConceptLoop({ cards, kickers }) {
  return (
    <ol className="concept-loop">
      {cards.map(([title, text], index) => (
        <li className="concept-step" key={title}>
          <span className="concept-step-num">{String(index + 1).padStart(2, "0")}</span>
          <span className="concept-step-kicker">{kickers[index]}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

// Final-design moments as a numbered, cinematic vertical sequence.
function FinalSequence({ items, kickers, setClassName }) {
  return (
    <ol className="final-sequence">
      {items.map((item, index) => (
        <li className="final-moment" key={item.title}>
          <div className="final-moment-head">
            <span className="final-moment-num">{String(index + 1).padStart(2, "0")}</span>
            <span className="final-moment-kicker">{kickers[index]}</span>
          </div>
          <MediaFigure
            item={item}
            priority={index === 0}
            className={getMediaRoleClasses(item, setClassName, index === 0)}
          />
        </li>
      ))}
    </ol>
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

// Big-number scoreboard for outcome metrics — leads a results-driven story with impact.
function StatScoreboard({ cards, values }) {
  return (
    <div className="stat-scoreboard">
      {cards.map(([title, text], index) => (
        <article className="stat-tile" key={title}>
          <span className="stat-value">{values[index]}</span>
          <b>{title}</b>
          <p>{text}</p>
        </article>
      ))}
    </div>
  );
}

// Before → After transformations, each labeled by subject with the shift called out.
function BeforeAfter({ media, groups }) {
  return (
    <div className="before-after">
      {groups.map((group) => (
        <div className="ba-pair" key={group.label}>
          <span className="ba-subject">{group.label}</span>
          <div className="ba-frames">
            <div className="ba-frame">
              <span className="ba-tag">{t("Before")}</span>
              <MediaFigure item={media[group.before]} hideCaption />
            </div>
            <span className="ba-arrow" aria-hidden="true">→</span>
            <div className="ba-frame">
              <span className="ba-tag ba-tag--after">{t("After")}</span>
              <MediaFigure item={media[group.after]} hideCaption />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Four therapy moments framed as a repeating loop: equal numbered stages that cycle back.
function CareLoop({ items, phases }) {
  return (
    <div className="care-loop-cycle">
      <ol className="care-stages">
        {items.map((item, index) => (
          <li className="care-stage" key={item.title}>
            <div className="care-stage-head">
              <span className="care-stage-num">{String(index + 1).padStart(2, "0")}</span>
              <span className="care-stage-phase">{phases[index]}</span>
            </div>
            <MediaFigure item={item} priority={index === 0} className="care-loop-figure" />
          </li>
        ))}
      </ol>
      <p className="care-loop-repeat">
        <span aria-hidden="true">↻</span> {t("Each routine adapts to the last — then the loop begins again.")}
      </p>
    </div>
  );
}

// Editorial "brief → reframe" pivot — the intellectual move at the heart of the project.
function ReframePivot({ from, to }) {
  return (
    <div className="reframe-pivot">
      <div className="reframe-side reframe-from">
        <span className="reframe-tag">{t("The brief")}</span>
        <p>{from}</p>
      </div>
      <span className="reframe-arrow" aria-hidden="true">→</span>
      <div className="reframe-side reframe-to">
        <span className="reframe-tag">{t("The reframe")}</span>
        <p>{to}</p>
      </div>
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

function NioStory({ project }) {
  const context = getSection(project, "context");
  const problem = getSection(project, "problem-solution");
  const research = getSection(project, "research");
  const insights = getSection(project, "insights");
  const ideation = getSection(project, "ideation");
  const breakdown = getSection(project, "breakdown");
  const reflection = getSection(project, "reflection");

  return (
    <>
      <section className="story-intro nio-intro" id="overview">
        <p className="section-index">{t("Opportunity")}</p>
        <h2>{project.summary}</h2>
        <p>{project.description}</p>
        <MetricStrip metrics={project.metrics} />
      </section>

      <section className="story-chapter nio-context" id={context.id}>
        <SectionHeading section={context} />
        <InsightCards cards={context.cards} className="nio-focus" />
      </section>

      <section className="story-chapter nio-concept" id={problem.id}>
        <div className="story-heading">
          <p className="section-index">{t("02 The concept")}</p>
          <h2>{problem.title}</h2>
          <p>{problem.text}</p>
        </div>
        <ConceptLoop cards={problem.cards} kickers={[t("Record"), t("Recommend"), t("Remind")]} />
      </section>

      <section className="story-chapter nio-final" id="final-design">
        <div className="story-heading">
          <p className="section-index">{t("03 Final design")}</p>
          <h2>{project.outcome}</h2>
          <p>{t("The final concept plays out as a sequence of natural in-car moments: notice a place, save the intent, and return to it when the route and timing make sense.")}</p>
        </div>
        <FinalSequence items={project.finalMedia} kickers={[t("Explore"), t("Remind"), t("Recommend"), t("Act")]} setClassName="nio-final-rail" />
      </section>

      <section className="story-chapter nio-research" id={research.id}>
        <SectionHeading section={research} />
        <InsightCards cards={research.cards} className="insight-triptych" />
        <MediaSet items={research.media} className="persona-pair" />
      </section>

      <section className="story-chapter nio-insights" id={insights.id}>
        <SectionHeading section={insights} />
        <InsightCards cards={insights.cards} className="insight-triptych" />
      </section>

      <section className="story-chapter nio-ideation" id={ideation.id}>
        <SectionHeading section={ideation} />
        <MediaSet items={ideation.media.slice(0, 1)} className="journey-hero" />
        <div className="flow-note"><b>{t("From broad service space to a commute-specific loop")}</b><span>{t("The journey becomes three connected service flows: explore, remember, and act.")}</span></div>
        <FlowTriptych items={ideation.media.slice(1, 4)} labels={[t("Explore"), t("Remember"), t("Act")]} />
        <p className="strip-label">{t("Prototype iterations before the final flow")}</p>
        <MediaSet items={ideation.media.slice(4)} className="nio-iteration-strip" />
      </section>

      <section className="story-chapter nio-breakdown" id={breakdown.id}>
        <SectionHeading section={breakdown} />
        <PrincipleEvidence
          cards={breakdown.cards}
          media={breakdown.media}
          groups={[{ card: 0, media: [0, 1] }, { card: 1, media: [2] }, { card: 2, media: [3, 4] }]}
          setClassName="nio-breakdown"
        />
      </section>

      <section className="story-chapter reflection-note" id={reflection.id}>
        <SectionHeading section={reflection} />
        <InsightCards cards={reflection.cards} />
      </section>
    </>
  );
}

function NotefulStory({ project }) {
  const background = getSection(project, "background");
  const problem = getSection(project, "problem");
  const solution = getSection(project, "solution");
  const research = getSection(project, "research");
  const insights = getSection(project, "insights");
  const ideation = getSection(project, "ideation");
  const comparison = getSection(project, "before-after");
  const system = getSection(project, "system");
  const next = getSection(project, "next-steps");

  return (
    <>
      <section className="story-intro noteful-intro" id="overview">
        <p className="section-index">{t("Learning experience redesign")}</p>
        <h2>{project.summary}</h2>
        <p>{project.description}</p>
        <MetricStrip metrics={project.metrics} />
      </section>

      <section className="story-chapter noteful-background" id={background.id}>
        <SectionHeading section={background} />
        <InsightCards cards={background.cards} />
      </section>

      <section className="story-chapter noteful-problem" id={problem.id}>
        <div className="problem-copy"><SectionHeading section={problem} /></div>
        <MediaSet items={problem.media} className="journey-hero" />
      </section>

      <section className="story-chapter noteful-solution" id={solution.id}>
        <SectionHeading section={solution} />
        <StatScoreboard cards={solution.cards} values={["+38%", "−41%", "44→89%", "33→89%"]} />
        <MediaSet items={solution.media} className="lesson-support" />
      </section>

      <section className="story-chapter lesson-theater" id="final-design">
        <div className="story-heading">
          <p className="section-index">{t("Final learning loops")}</p>
          <h2>{project.outcome}</h2>
          <p>{t("Instead of presenting static screens, the lesson experience stays in motion so the relationship between prompt, action, feedback, and recovery is visible.")}</p>
        </div>
        <MediaSet items={project.finalMedia} className="lesson-video-grid" priority />
      </section>

      <section className="story-chapter noteful-research" id={research.id}>
        <div className="research-evidence">
          <SectionHeading section={research} />
          <div className="quote-list">
            {research.quotes.map((quote) => <blockquote key={quote}>{quote}</blockquote>)}
          </div>
        </div>
        <MediaSet items={research.media} className="affinity-stack" />
      </section>

      <section className="story-chapter noteful-insights" id={insights.id}>
        <SectionHeading section={insights} />
        <InsightCards cards={insights.cards} className="insight-triptych" />
      </section>

      <section className="story-chapter noteful-process" id={ideation.id}>
        <SectionHeading section={ideation} />
        <MediaSet items={ideation.media} className="process-spread" />
      </section>

      <section className="story-chapter comparison-lab" id={comparison.id}>
        <SectionHeading section={comparison} />
        <BeforeAfter
          media={comparison.media}
          groups={[
            { label: t("Rhythm · Progress"), before: 0, after: 1 },
            { label: t("Sing-back · Progress"), before: 2, after: 3 },
            { label: t("Rhythm · Feedback"), before: 4, after: 5 },
            { label: t("Sing-back · Feedback"), before: 6, after: 7 }
          ]}
        />
      </section>

      <section className="story-chapter noteful-system" id={system.id}>
        <SectionHeading section={system} />
        <MediaSet items={system.media} className="component-shelf" />
      </section>

      <section className="story-chapter reflection-note" id={next.id}>
        <SectionHeading section={next} />
        <InsightCards cards={next.cards} />
      </section>
    </>
  );
}

function MotionMendStory({ project }) {
  const background = getSection(project, "background");
  const problem = getSection(project, "problem");
  const outcome = getSection(project, "outcome");
  const research = getSection(project, "research");
  const synthesis = getSection(project, "synthesis");
  const walkthrough = getSection(project, "walkthrough");
  const reflection = getSection(project, "reflection");

  return (
    <>
      <section className="story-intro motion-intro" id="overview">
        <p className="section-index">{t("At-home care loop")}</p>
        <h2>{project.summary}</h2>
        <p>{project.description}</p>
        <MetricStrip metrics={project.metrics} />
      </section>

      <section className="story-chapter motion-background" id={background.id}>
        <SectionHeading section={background} />
        <InsightCards cards={background.cards} className="market-signal" />
      </section>

      <section className="story-chapter motion-problem" id={problem.id}>
        <div><SectionHeading section={problem} /><InsightCards cards={problem.cards} /></div>
        <MediaSet items={problem.media} className="scene-plate" />
      </section>

      <section className="story-chapter motion-outcome" id={outcome.id}>
        <SectionHeading section={outcome} />
        <MediaSet items={outcome.media} className="scene-plate" />
      </section>

      <section className="story-chapter care-loop" id="final-design">
        <div className="story-heading">
          <p className="section-index">{t("Product concept movie")}</p>
          <h2>{project.outcome}</h2>
          <p>{t("These four moments explain the full care loop, from showing up to adapting the next routine, in the language of a motion prototype.")}</p>
        </div>
        <CareLoop items={project.finalMedia} phases={[t("Show up"), t("Guide"), t("Correct"), t("Adapt")]} />
      </section>

      <section className="story-chapter motion-research" id={research.id}>
        <div className="research-evidence"><SectionHeading section={research} /><div className="quote-list">{research.quotes.map((quote) => <blockquote key={quote}>{quote}</blockquote>)}</div></div>
        <MediaSet items={research.media} className="research-plates" />
      </section>

      <section className="story-chapter motion-synthesis" id={synthesis.id}>
        <SectionHeading section={synthesis} />
        <MediaSet items={synthesis.media} className="concept-pair" />
      </section>

      <section className="story-chapter motion-walkthrough" id={walkthrough.id}>
        <SectionHeading section={walkthrough} />
        <MediaSet items={walkthrough.media.slice(0, 1)} className="journey-hero" />
        <div className="flow-note"><b>{t("Detect form, guide correction, learn from the session")}</b><span>{t("The interface, wearable, and follow-up questions form one connected therapeutic interaction.")}</span></div>
        <MediaSet items={walkthrough.media.slice(1)} className="therapy-detail-grid" />
      </section>

      <section className="story-chapter reflection-note" id={reflection.id}>
        <SectionHeading section={reflection} />
        <InsightCards cards={reflection.cards} />
      </section>
    </>
  );
}

function BumbleStory({ project }) {
  const background = getSection(project, "background");
  const concept = getSection(project, "concept");
  const research = getSection(project, "research");
  const persona = getSection(project, "persona");
  const ideation = getSection(project, "ideation");
  const prototyping = getSection(project, "prototyping");
  const system = getSection(project, "system");
  const reflection = getSection(project, "reflection");

  return (
    <>
      <section className="story-intro bumble-intro" id="overview">
        <p className="section-index">{t("Premium-value concept")}</p>
        <h2>{project.summary}</h2>
        <p>{project.description}</p>
        <MetricStrip metrics={project.metrics} />
      </section>

      <section className="story-chapter bumble-background" id={background.id}>
        <SectionHeading section={background} />
        <InsightCards cards={background.cards} className="market-signal" />
        <ReframePivot
          from={t("Sharpen the precision of Bumble's location feature to lift premium subscriptions.")}
          to={t("Reframe location from raw distance into shared meaning — a real reason for the right people to match.")}
        />
      </section>

      <section className="story-chapter bumble-concept" id={concept.id}>
        <SectionHeading section={concept} />
        <InsightCards cards={concept.cards} className="spot-sequence" />
      </section>

      <section className="story-chapter spots-theater" id="final-design">
        <div className="story-heading">
          <p className="section-index">{t("SPOTS in motion")}</p>
          <h2>{project.outcome}</h2>
          <p>{t("The concept is told as a three-part product story: discover a location, find a compatible person through it, then turn shared context into an invite.")}</p>
        </div>
        <SpotsActs items={project.finalMedia} acts={[t("Discover a spot"), t("Match through it"), t("Invite to it")]} />
      </section>

      <section className="story-chapter bumble-research" id={research.id}>
        <div className="bumble-research-copy"><SectionHeading section={research} /><InsightCards cards={research.cards} /></div>
        <MediaSet items={research.media} className="research-board" />
      </section>

      <section className="story-chapter persona-focus" id={persona.id}>
        <div className="persona-copy"><SectionHeading section={persona} /><InsightCards cards={persona.cards} /></div>
        <MediaSet items={persona.media} className="persona-plate" />
      </section>

      <section className="story-chapter bumble-ideation" id={ideation.id}>
        <SectionHeading section={ideation} />
        <InsightCards cards={ideation.cards} className="idea-criteria" />
        <div className="ideation-phases">
          <div className="ideation-phase">
            <div className="phase-heading"><span>{t("Phase 01")}</span><h3>{t("Translate the insight into a mid-fi concept")}</h3><p>{t("Define how people discover shared places and use them as a new matching signal.")}</p></div>
            <MediaSet items={ideation.media.slice(0, 1)} className="ideation-phase-media" />
          </div>
          <div className="ideation-phase">
            <div className="phase-heading"><span>{t("Phase 02")}</span><h3>{t("Critique, test, and refine the interaction")}</h3><p>{t("Address privacy, map legibility, category clarity, and the amount of place detail shown in profiles.")}</p></div>
            <MediaSet items={ideation.media.slice(1)} className="ideation-phase-media" />
          </div>
        </div>
      </section>

      <section className="story-chapter bumble-prototype" id={prototyping.id}>
        <SectionHeading section={prototyping} />
        <MediaSet items={prototyping.media.slice(0, 1)} className="prototype-overview" />
        <div className="prototype-flow-heading"><h3>{t("Three connected parts of the experience")}</h3><p>{t("Each set of screens resolves a specific step in the SPOTS journey.")}</p></div>
        <MediaSet items={prototyping.media.slice(1)} className="prototype-flow-gallery" />
      </section>

      <section className="story-chapter bumble-system" id={system.id}>
        <SectionHeading section={system} />
        <div className="system-layer">
          <div className="system-layer-copy"><span>{t("Core system")}</span><h3>{t("Reusable SPOTS components")}</h3><p>{t("The mobile feature is built from repeatable place, map, profile, and invitation patterns—not isolated screens.")}</p></div>
          <MediaSet items={system.media.slice(0, 1)} className="system-components" />
        </div>
        <div className="system-layer system-layer--platforms">
          <div className="system-layer-copy"><span>{t("Platform adaptation")}</span><h3>{t("One concept, adapted to context")}</h3><p>{t("Desktop supports deeper browsing; the watch keeps nearby places and lightweight actions glanceable.")}</p></div>
          <h4 className="platform-label">{t("Desktop")}</h4>
          <MediaSet items={system.media.slice(1, 4)} className="desktop-adaptation" />
          <h4 className="platform-label">Apple Watch</h4>
          <MediaSet items={system.media.slice(4)} className="watch-adaptation" />
        </div>
      </section>

      <section className="story-chapter reflection-note" id={reflection.id}>
        <SectionHeading section={reflection} />
        <InsightCards cards={reflection.cards} />
      </section>
    </>
  );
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

      <GetInfo project={project} onChapter={onChapter} />

      <div className="case-layout">
        <DetailRail project={project} chapters={chapters} active={active} onChapter={onChapter} />
        <article className="case-content">
          <ProjectNarrative project={project} />
        </article>
      </div>
    </div>
  );
}
