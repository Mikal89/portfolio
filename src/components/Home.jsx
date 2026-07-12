import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { caseStudies } from "../data/siteContent.js";
import { assetSources } from "../data/assets.js";
import { contactHref } from "../data/navigation.js";
import ProjectCard from "./ProjectCard.jsx";

gsap.registerPlugin(ScrollTrigger, Draggable);

const fragments = [
  { className: "fragment-intro", kind: "statement", content: <>Product designer <i>and</i> AI product manager.</> },
  { className: "fragment-portrait", kind: "image", image: assetSources.personal.portrait, alt: "Michael Li" },
  { className: "fragment-system", kind: "note", content: <>Turns ambiguity<br />into systems.</> },
  { className: "fragment-quirk", kind: "mono", content: <>names layers<br /><span>eventually_</span></> },
  { className: "fragment-sketch", kind: "image", image: assetSources.nio.finalExplore, alt: "NIO in-vehicle AI exploration interface" },
  { className: "fragment-context", kind: "note", content: <>HCI × business × code<br /><b>built to connect</b></> },
];

export default function Home() {
  const root = useRef(null);

  const nudgeFragment = (event) => {
    const delta = event.shiftKey ? 24 : 8;
    const moves = { ArrowLeft: [-delta, 0], ArrowRight: [delta, 0], ArrowUp: [0, -delta], ArrowDown: [0, delta] };
    if (!moves[event.key]) return;
    event.preventDefault();
    const [x, y] = moves[event.key];
    gsap.to(event.currentTarget, { x: `+=${x}`, y: `+=${y}`, duration: 0.25, ease: "power2.out" });
  };

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    // Runs at every viewport: the intro reveal and per-project scroll timelines.
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from(".studio-title span", { yPercent: 120, rotate: 2, duration: 1.05, stagger: 0.07 })
        .from(".studio-fragment", {
          opacity: 0,
          scale: 0.72,
          y: () => gsap.utils.random(40, 110),
          rotate: () => gsap.utils.random(-9, 9),
          duration: 1,
          stagger: { amount: 0.6, from: "random" },
        }, "-=.65")
        .from(".studio-status, .studio-scroll", { opacity: 0, y: 12, stagger: 0.08 }, "-=.35")
        .set(".studio-title span", { overflow: "visible" });

      gsap.utils.toArray(".work-project-slot").forEach((slot) => {
        const card = slot.querySelector(".work-project");
        const media = card.querySelector(".work-project-media");
        const copy = card.querySelector(".work-project-copy");
        gsap.timeline({
          scrollTrigger: {
            trigger: slot,
            start: "top 82%",
            end: "top 18%",
            scrub: 0.7,
          },
        })
          .fromTo(media, { clipPath: "inset(12% 10% 12% 10%)", scale: 0.92, opacity: 0.35 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1, ease: "none" }, 0)
          .fromTo(copy, { y: 80, opacity: 0 }, { y: 0, opacity: 1, ease: "none" }, 0.08);
      });
    }, root);

    // Desktop-only: pinning, fragment scatter, snap, and drag. matchMedia reverts
    // these (clearing their inline transforms) when the viewport drops below 901px,
    // so the hero title never gets stranded off-screen after a resize/rotate.
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      const draggables = Draggable.create(root.current.querySelectorAll(".studio-fragment"), {
        type: "x,y",
        bounds: root.current.querySelector(".studio-hero"),
        edgeResistance: 0.72,
        zIndexBoost: true,
        dragClickables: true,
        onPress() {
          gsap.killTweensOf(this.target);
          this.target.classList.add("is-dragging");
        },
        onRelease() { this.target.classList.remove("is-dragging"); },
      });

      gsap.timeline({
        scrollTrigger: {
          trigger: ".studio-hero",
          start: "top top",
          end: "+=105%",
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      })
        .fromTo(".studio-title",
          { scale: 1, opacity: 1, yPercent: 0 },
          { scale: 0.84, opacity: 0.08, yPercent: -15, ease: "none", immediateRender: false },
          0
        )
        .fromTo(".studio-fragment",
          { scale: 1, opacity: 1 },
          {
            rotate: 0,
            scale: 0.42,
            opacity: 0,
            stagger: { amount: 0.3, from: "random" },
            ease: "power2.in",
            immediateRender: false,
          },
          0.08
        )
        .fromTo(".work-heading", { clipPath: "inset(48% 0 48% 0)" }, { clipPath: "inset(0% 0 0% 0)", ease: "power3.out" }, 0.45);

      const projectSlots = gsap.utils.toArray(".work-project-slot");
      if (projectSlots.length > 1) {
        ScrollTrigger.create({
          trigger: ".work-grid",
          start: "top top",
          end: "bottom bottom",
          snap: {
            snapTo: 1 / (projectSlots.length - 1),
            duration: { min: 0.22, max: 0.55 },
            delay: 0.08,
            ease: "power2.inOut",
          },
        });
      }

      return () => draggables.forEach((instance) => instance.kill());
    });

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <div className="studio-home" ref={root}>
      <section className="studio-hero" aria-labelledby="home-title">
        <div className="studio-grid" aria-hidden="true" />
        <p className="studio-status">Michael Li · Product design / AI PM</p>
        <h1 className="studio-title" id="home-title">
          <span>Designing</span>
          <span>what’s next.</span>
        </h1>
        <p className="studio-subtitle">I make complex products feel clear, useful, and a little more human.</p>

        <div className="studio-fragments" aria-label="A draggable collection of notes and work from Michael's practice">
          {fragments.map((fragment) => (
            <div className={`studio-fragment ${fragment.className} fragment-${fragment.kind}`} key={fragment.className} tabIndex="0" onKeyDown={nudgeFragment}>
              {fragment.image ? <img src={fragment.image} alt={fragment.alt} draggable="false" /> : fragment.content}
            </div>
          ))}
        </div>
        <p className="studio-scroll">Drag the fragments · Scroll for work ↓</p>
      </section>

      <section className="studio-work" id="work" aria-labelledby="work-title">
        <div className="work-content">
          <div className="work-heading">
            <h2 id="work-title">Selected work</h2>
            <p>Products shaped through research, systems thinking, and hands-on prototyping.</p>
          </div>
          <div className="work-grid">
            {caseStudies.map((project, index) => (
              <div className="work-project-slot" key={project.slug}>
                <ProjectCard project={project} index={index} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="studio-contact">
        <p>Open to product design and product leadership conversations.</p>
        <a href={contactHref} target="_blank" rel="noreferrer">Let’s make something useful <span aria-hidden="true">↗</span></a>
      </section>
    </div>
  );
}
