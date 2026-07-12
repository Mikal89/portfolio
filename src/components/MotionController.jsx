import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function MotionController({ routeKey }) {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const ctx = gsap.context(() => {
      const title = document.querySelector("main .case-hero h1, main .about-hero h1, main .playground-hero h1");
      if (title) gsap.from(title, { opacity: 0, y: 46, duration: 0.9, ease: "power4.out" });

      gsap.utils.toArray("main .story-intro, main .story-chapter, main .about-card, main .about-visual, main .timeline-row, main .play-card, main .media-figure").forEach((element) => {
        gsap.from(element, {
          opacity: 0,
          y: 34,
          duration: 0.78,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 90%", once: true },
        });
      });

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
