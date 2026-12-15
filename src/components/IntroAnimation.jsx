import { useEffect, useState } from "react";

export default function IntroAnimation() {
  const [phase, setPhase] = useState(null);

  useEffect(() => {
    // Respect reduced-motion; otherwise play the splash on every full page load.
    // Also skip it right after a language switch, which reloads the page.
    let switched = false;
    try { switched = sessionStorage.getItem("skip-intro") === "1"; sessionStorage.removeItem("skip-intro"); } catch { /* storage unavailable */ }
    if (switched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      return undefined;
    }

    setPhase("enter");
    const exitTimer = setTimeout(() => setPhase("exit"), 1000);
    const doneTimer = setTimeout(() => setPhase("done"), 1480);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  useEffect(() => {
    if (phase !== "enter" && phase !== "exit") return undefined;

    const skip = () => setPhase("done");
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [phase]);

  if (phase === null || phase === "done") return null;

  const skip = () => setPhase("done");

  return (
    <div className={`intro-splash intro-splash--${phase}`} onClick={skip} role="presentation" aria-hidden="true">
      <span className="intro-panel intro-panel-coral" />
      <span className="intro-panel intro-panel-lime" />
      <div className="intro-mark">
        <span>M</span>
        <span>L</span>
      </div>
    </div>
  );
}
