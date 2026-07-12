import { caseStudies } from "../data/siteContent.js";
import BrandLogo from "./BrandLogo.jsx";
import MediaFigure from "./MediaFigure.jsx";
import { casePath } from "../utils/router.js";

const getSection = (project, id) => project.sections.find((section) => section.id === id);

const tldrContent = {
  nio: {
    label: "Vehicle-native AI service",
    points: [
      ["Problem", "Drivers notice places and small leisure opportunities during commutes, but busy routines make them easy to forget."],
      ["Product move", "Use NOMI and the vehicle UI as a context-aware memory, reminder, and recommendation layer."],
      ["Final design", "Three commute flows: explore and schedule a place, receive a reminder, and act on route-aware recommendations."],
      ["Why it matters", "The concept uses the car's context instead of copying a phone planning experience into the dashboard."]
    ]
  },
  noteful: {
    label: "Music-learning redesign",
    points: [
      ["Problem", "Students lacked guidance, feedback, and clear lesson interactions, lowering retention and confidence."],
      ["Product move", "Add real-time feedback, comparable post-exercise review, and clearer lesson layout/iconography."],
      ["Final design", "Motion prototypes show rhythm and sing-back loops from prompt to action to recovery feedback."],
      ["Why it matters", "Testing showed stronger positive remarks, fewer negative remarks, and higher module success."]
    ]
  },
  motionmend: {
    label: "At-home physical therapy loop",
    points: [
      ["Problem", "Patients lose guidance, correction, and motivation once physical therapy moves from clinic to home."],
      ["Product move", "Blend mixed reality, wearables, and adaptive follow-up questions into one recovery loop."],
      ["Final design", "The concept movie highlights form detection, correction, exercise flow, and routine adaptation."],
      ["Why it matters", "The design makes the invisible care gap visible and gives patients real-time support between appointments."]
    ]
  },
  bumble: {
    label: "Premium matching concept",
    points: [
      ["Problem", "Premium value and location precision needed a more meaningful product reason to exist."],
      ["Product move", "Reframe location as shared place context through SPOTS: explore, match, and invite."],
      ["Final design", "Three motion flows show discovering a spot, matching through it, and turning the shared context into an invite."],
      ["Why it matters", "The concept connects dating intent with social context instead of treating location as a raw distance signal."]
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

function DetailRail({ project }) {
  const scrollToChapter = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <aside className="case-rail" aria-label={`${project.title} project details`}>
      <BrandLogo brand={project.brand} />
      <dl>
        <div><dt>Role</dt><dd>{project.role}</dd></div>
        <div><dt>Team</dt><dd>{project.team}</dd></div>
        <div><dt>Time frame</dt><dd>{project.timeline}</dd></div>
        <div><dt>Tools</dt><dd>{project.tools}</dd></div>
      </dl>
      <nav className="case-nav" aria-label="Project chapters">
        <button type="button" onClick={() => scrollToChapter("tldr")}>TLDR</button>
        <button type="button" onClick={() => scrollToChapter("overview")}>Overview</button>
        {project.sections.map((section) => (
          <button type="button" onClick={() => scrollToChapter(section.id)} key={section.id}>{section.label.replace(/^[0-9]+\s*/, "")}</button>
        ))}
      </nav>
    </aside>
  );
}

function MetricStrip({ metrics, className = "" }) {
  return (
    <div className={`metric-strip ${className}`.trim()}>
      {metrics.map((metric) => <span key={metric}>{metric}</span>)}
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
  const descriptor = `${setClassName} ${item.title || ""} ${item.text || ""} ${item.alt || ""}`.toLowerCase();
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

function QuickScan({ project }) {
  const quick = tldrContent[project.slug];

  return (
    <section className="case-tldr" id="tldr">
      <div className="tldr-topline">
        <span className="tldr-tab">TLDR</span>
        <p>{quick.label}</p>
      </div>
      <div className="tldr-grid">
        {quick.points.map(([title, text]) => (
          <article key={title}>
            <b>{title}</b>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <button type="button" className="tldr-final-link" onClick={() => document.getElementById("final-design")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
        Jump to final design
      </button>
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
        <p className="section-index">Opportunity</p>
        <h2>{project.summary}</h2>
        <p>{project.description}</p>
        <MetricStrip metrics={project.metrics} />
      </section>

      <section className="story-chapter nio-context" id={context.id}>
        <SectionHeading section={context} />
        <InsightCards cards={context.cards} className="nio-focus" />
      </section>

      <section className="story-chapter nio-solution" id={problem.id}>
        <SectionHeading section={problem} />
        <InsightCards cards={problem.cards} className="solution-sequence" />
      </section>

      <section className="story-chapter nio-final" id="final-design">
        <div className="story-heading">
          <p className="section-index">03 Final design</p>
          <h2>{project.outcome}</h2>
          <p>The final concept is introduced as a sequence of natural in-car moments: notice a place, save the intent, and return to it when the route and timing make sense.</p>
        </div>
        <MediaSet items={project.finalMedia} className="nio-final-rail" priority />
      </section>

      <section className="story-chapter nio-research" id={research.id}>
        <div className="research-copy">
          <SectionHeading section={research} />
          <InsightCards cards={research.cards} />
        </div>
        <MediaSet items={research.media} className="persona-pair" />
      </section>

      <section className="story-chapter nio-insights" id={insights.id}>
        <SectionHeading section={insights} />
        <InsightCards cards={insights.cards} className="insight-triptych" />
      </section>

      <section className="story-chapter nio-ideation" id={ideation.id}>
        <SectionHeading section={ideation} />
        <MediaSet items={ideation.media.slice(0, 1)} className="journey-hero" />
        <div className="flow-note"><b>From broad service space to a commute-specific loop</b><span>The journey becomes three connected service flows: explore, remember, and act.</span></div>
        <MediaSet items={ideation.media.slice(1)} className="nio-flow-atlas" />
      </section>

      <section className="story-chapter nio-breakdown" id={breakdown.id}>
        <SectionHeading section={breakdown} />
        <InsightCards cards={breakdown.cards} className="principle-cards" />
        <MediaSet items={breakdown.media} className="nio-breakdown-gallery" />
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
        <p className="section-index">Learning experience redesign</p>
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
        <InsightCards cards={solution.cards} className="outcome-scoreboard" />
        <MediaSet items={solution.media} className="lesson-support" />
      </section>

      <section className="story-chapter lesson-theater" id="final-design">
        <div className="story-heading">
          <p className="section-index">Final learning loops</p>
          <h2>{project.outcome}</h2>
          <p>Instead of presenting static screens, the lesson experience stays in motion so the relationship between prompt, action, feedback, and recovery is visible.</p>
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
        <div className="comparison-lanes">
          {[0, 2, 4, 6].map((start) => (
            <div className="comparison-lane" key={comparison.media[start].title}>
              <p>Before / After</p>
              <MediaSet items={comparison.media.slice(start, start + 2)} />
            </div>
          ))}
        </div>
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
        <p className="section-index">At-home care loop</p>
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
        <MediaSet items={outcome.media} className="scene-plate" />
        <SectionHeading section={outcome} />
      </section>

      <section className="story-chapter care-loop" id="final-design">
        <div className="story-heading">
          <p className="section-index">Product concept movie</p>
          <h2>{project.outcome}</h2>
          <p>These four moments explain the full care loop, from showing up to adapting the next routine, in the language of a motion prototype.</p>
        </div>
        <MediaSet items={project.finalMedia} className="care-loop-grid" priority />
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
        <div className="flow-note"><b>Detect form, guide correction, learn from the session</b><span>The interface, wearable, and follow-up questions form one connected therapeutic interaction.</span></div>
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
        <p className="section-index">Premium-value concept</p>
        <h2>{project.summary}</h2>
        <p>{project.description}</p>
        <MetricStrip metrics={project.metrics} />
      </section>

      <section className="story-chapter bumble-background" id={background.id}>
        <SectionHeading section={background} />
        <InsightCards cards={background.cards} className="market-signal" />
      </section>

      <section className="story-chapter bumble-concept" id={concept.id}>
        <SectionHeading section={concept} />
        <InsightCards cards={concept.cards} className="spot-sequence" />
      </section>

      <section className="story-chapter spots-theater" id="final-design">
        <div className="story-heading">
          <p className="section-index">SPOTS in motion</p>
          <h2>{project.outcome}</h2>
          <p>The concept is told as a three-part product story: discover a location, find a compatible person through it, then turn shared context into an invite.</p>
        </div>
        <MediaSet items={project.finalMedia} className="spots-video-trio" priority />
      </section>

      <section className="story-chapter bumble-research" id={research.id}>
        <div><SectionHeading section={research} /><InsightCards cards={research.cards} /></div>
        <MediaSet items={research.media} className="research-board" />
      </section>

      <section className="story-chapter persona-focus" id={persona.id}>
        <MediaSet items={persona.media} className="persona-plate" />
        <div><SectionHeading section={persona} /><InsightCards cards={persona.cards} /></div>
      </section>

      <section className="story-chapter bumble-ideation" id={ideation.id}>
        <SectionHeading section={ideation} />
        <InsightCards cards={ideation.cards} className="idea-criteria" />
        <MediaSet items={ideation.media} className="prototype-critique" />
      </section>

      <section className="story-chapter bumble-prototype" id={prototyping.id}>
        <SectionHeading section={prototyping} />
        <MediaSet items={prototyping.media} className="spots-prototype-gallery" />
      </section>

      <section className="story-chapter bumble-system" id={system.id}>
        <SectionHeading section={system} />
        <MediaSet items={system.media} className="platform-continuum" />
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

export default function CaseStudy({ project }) {
  const nextProject = caseStudies.find((item) => item.slug === project.next) || caseStudies[0];

  return (
    <div className={`case-study case-study--${project.slug}`}>
      <section className="case-hero">
        <div>
          <p className="eyebrow">{project.type}</p>
          <BrandLogo brand={project.brand} />
          <h1>{project.title}</h1>
          <p>{project.headline}</p>
          <div className="chip-row">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        </div>
        <div className="case-cover"><img src={project.cover} alt={`${project.title} cover`} /></div>
      </section>

      <QuickScan project={project} />

      <div className="case-layout">
        <DetailRail project={project} />
        <article className="case-content">
          <ProjectNarrative project={project} />
          <section className="source-note">
            <p>Original project details and media are preserved in this local case-study archive.</p>
          </section>
          <a className="next-project" href={casePath(nextProject.slug)}><span>Next project</span><strong>{nextProject.title}</strong></a>
        </article>
      </div>
    </div>
  );
}
