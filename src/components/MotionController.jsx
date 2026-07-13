import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function MotionController({ routeKey }) {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const ctx = gsap.context(() => {
      const caseHero = document.querySelector("main .case-hero");
      const caseStudy = document.querySelector("main .case-study");

      const revealOnScroll = (targets, fromVars = {}, trigger = null) => {
        const elements = gsap.utils.toArray(targets);
        if (!elements.length) return;
        gsap.from(elements, {
          opacity: 0,
          y: 28,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          ...fromVars,
          scrollTrigger: {
            trigger: trigger || elements[0],
            start: "top 86%",
            once: true,
            ...(fromVars.scrollTrigger || {}),
          },
        });
      };

      if (caseHero) {
        const copy = caseHero.querySelector(".case-hero-copy");
        const cover = caseHero.querySelector(".case-cover");
        const coverImage = cover?.querySelector(".case-cover-art");
        const coverBackdrop = cover?.querySelector(".case-cover-backdrop");
        const facts = caseHero.querySelector(".case-hero-facts");
        const scrollCue = caseHero.querySelector(".case-hero-scroll");
        const copyParts = caseHero.querySelectorAll(".case-hero-topline, .case-hero-identity, .case-hero-statement, .case-hero-facts");
        const slug = ["nio", "noteful", "motionmend", "bumble"].find((name) => caseStudy?.classList.contains(`case-study--${name}`));
        const heroTimeline = gsap.timeline({ defaults: { ease: "power4.out" } });

        if (slug === "nio") {
          heroTimeline
            .from(copyParts, { opacity: 0, x: -34, duration: 0.85, stagger: 0.07 })
            .from(cover, { clipPath: "inset(0 100% 0 0)", duration: 1.15 }, 0.08)
            .from(coverImage, { xPercent: -3, duration: 1.2 }, 0.08);
        } else if (slug === "noteful") {
          heroTimeline
            .from(copyParts, { opacity: 0, y: 24, duration: 0.7, stagger: 0.1 })
            .from(cover, { clipPath: "inset(100% 0 0 0)", duration: 1 }, 0.18)
            .from(coverImage, { scale: 0.96, duration: 1.15 }, 0.18);
        } else if (slug === "motionmend") {
          heroTimeline
            .from(cover, { clipPath: "circle(0% at 50% 50%)", duration: 1.2 })
            .from(coverImage, { scale: 0.9, duration: 1.2 }, 0)
            .from(copyParts, { opacity: 0, x: 36, duration: 0.8, stagger: 0.08 }, 0.2);
        } else {
          heroTimeline
            .from(cover, { clipPath: "inset(0 100% 0 0)", duration: 1.05 })
            .from(coverImage, { scale: 0.96, duration: 1.1 }, 0)
            .from(copyParts, { opacity: 0, y: 28, duration: 0.75, stagger: 0.07 }, 0.25);
        }

        heroTimeline
          .from(coverBackdrop, { opacity: 0, scale: 1.16, duration: 1.1 }, 0)
          .from(scrollCue, { opacity: 0, y: 10, duration: 0.5 }, "-=0.35");

        const exitMotion = {
          nio: { xPercent: -10, yPercent: 0 },
          noteful: { xPercent: 0, yPercent: 18 },
          motionmend: { xPercent: 0, yPercent: -14 },
          bumble: { xPercent: 0, yPercent: -12 },
        }[slug] || { xPercent: 0, yPercent: 10 };

        gsap.timeline({
          scrollTrigger: {
            trigger: caseHero,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        })
          .to(copy, { ...exitMotion, opacity: 0.15, ease: "none" }, 0)
          .to(facts, { yPercent: 40, opacity: 0, ease: "none" }, 0)
          .to(coverImage, { scale: 1.035, ease: "none" }, 0)
          .to(coverBackdrop, { scale: 1.12, opacity: 0.72, ease: "none" }, 0)
          .to(scrollCue, { opacity: 0, y: 12, ease: "none" }, 0);

        gsap.utils.toArray(".story-intro, .story-chapter > .story-heading, .story-chapter > .section-index").forEach((heading) => {
          revealOnScroll(heading, { y: 24 }, heading);
        });

        if (slug === "nio") {
          revealOnScroll(".concept-step", { x: -32, y: 0, stagger: 0.13 }, ".concept-loop");
          gsap.utils.toArray(".final-moment").forEach((item, index) => revealOnScroll(item, { x: index % 2 ? 38 : -38, y: 0 }, item));
          revealOnScroll(".flow-step", { x: -30, y: 0, stagger: 0.14 }, ".flow-triptych");
          revealOnScroll(".principle-row", { y: 34, stagger: 0.14 }, ".principle-evidence");
        }

        if (slug === "noteful") {
          revealOnScroll(".stat-tile", { scale: 0.94, y: 0, stagger: 0.12 }, ".stat-scoreboard");
          gsap.utils.toArray(".lesson-theater .media-figure").forEach((item, index) => revealOnScroll(item, { x: index % 2 ? 32 : -32, y: 0 }, item));
          gsap.utils.toArray(".ba-pair").forEach((pair) => revealOnScroll(pair.querySelectorAll(".ba-frame, .ba-arrow"), { x: -20, y: 0, stagger: 0.14 }, pair));
          revealOnScroll(".noteful-system .media-figure", { y: 24, stagger: 0.1 }, ".noteful-system");
        }

        if (slug === "motionmend") {
          revealOnScroll(".care-stage", { scale: 0.96, y: 24, stagger: 0.16 }, ".care-stages");
          revealOnScroll(".care-loop-repeat", { opacity: 0, scale: 0.96, y: 0 }, ".care-loop-repeat");
          revealOnScroll(".motion-research .media-figure", { x: 28, y: 0, stagger: 0.12 }, ".motion-research");
          revealOnScroll(".motion-walkthrough .media-figure", { scale: 0.97, y: 18, stagger: 0.12 }, ".motion-walkthrough");
        }

        if (slug === "bumble") {
          revealOnScroll(".reframe-from", { x: -38, y: 0 }, ".reframe-pivot");
          revealOnScroll(".reframe-arrow", { opacity: 0, scale: 0.7, y: 0 }, ".reframe-pivot");
          revealOnScroll(".reframe-to", { x: 38, y: 0 }, ".reframe-pivot");
          revealOnScroll(".spots-act", { x: -28, y: 0, stagger: 0.16 }, ".spots-acts");
          revealOnScroll(".ideation-phase", { y: 34, stagger: 0.15 }, ".ideation-phases");
          revealOnScroll(".prototype-flow-gallery .media-figure", { x: 30, y: 0, stagger: 0.12 }, ".prototype-flow-gallery");
          revealOnScroll(".desktop-adaptation .media-figure, .watch-adaptation .media-figure", { y: 24, stagger: 0.12 }, ".system-layer--platforms");
        }
      } else {
        const title = document.querySelector("main .about-hero h1, main .playground-hero h1");
        if (title) gsap.from(title, { opacity: 0, y: 46, duration: 0.9, ease: "power4.out" });
        gsap.utils.toArray("main .about-card, main .about-visual, main .timeline-row, main .play-card, main .media-figure").forEach((element) => {
          gsap.from(element, {
            opacity: 0,
            y: 34,
            duration: 0.78,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 90%", once: true },
          });
        });
      }

      const footer = document.querySelector(".studio-footer");
      if (footer) {
        gsap.from(footer.querySelectorAll(".footer-main, .footer-directory, .footer-bottom"), {
          opacity: 0,
          y: 48,
          stagger: 0.12,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: footer, start: "top 78%", once: true },
        });
      }
    });
    return () => ctx.revert();
  }, [routeKey]);

  return null;
}
