import { useEffect, useState } from "react";

const SESSION_KEY = "ml-intro-played";

export default function IntroAnimation() {
  const [phase, setPhase] = useState(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyPlayed = sessionStorage.getItem(SESSION_KEY);

    if (reduced || alreadyPlayed) {
      setPhase("done");
      return undefined;
    }

    setPhase("enter");
    const exitTimer = setTimeout(() => setPhase("exit"), 1000);
    const doneTimer = setTimeout(() => {
      setPhase("done");
      sessionStorage.setItem(SESSION_KEY, "1");
    }, 1480);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  useEffect(() => {
    if (phase !== "enter" && phase !== "exit") return undefined;

    const skip = () => {
      setPhase("done");
      sessionStorage.setItem(SESSION_KEY, "1");
    };

    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [phase]);

  if (phase === null || phase === "done") return null;

  const skip = () => {
    setPhase("done");
    sessionStorage.setItem(SESSION_KEY, "1");
  };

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
