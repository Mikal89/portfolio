import React, { useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { Studio } from "./studio.js";
import { FPS } from "../kit.jsx";

// One film's 3D, without type. Rendered once to video, then reused for both languages.
export const Plate = ({ build }) => {
  const canvas = useRef(null);
  const studio = useRef(null);
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender("studio"));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const { passes = 40 } = getInputProps();
    const open = (assets) => { studio.current = new Studio(canvas.current, (ctx) => build({ ...ctx, assets }), { passes }); setReady(true); continueRender(handle); };
    Promise.resolve(build.load?.()).then(open);
  }, []);
  useLayoutEffect(() => { if (ready) studio.current.render(frame / FPS, frame); }, [frame, ready]);
  return <canvas ref={canvas} style={{ width: "100%", height: "100%", display: "block" }} />;
};
