import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import "@fontsource-variable/manrope";

// Shared camera, type and device tools. All times are in seconds.
export const FPS = 60;
export const W = 1920;
export const H = 1080;
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.76, 0, 0.24, 1);
export const inn = Easing.bezier(0.7, 0, 0.84, 0);
export const soft = Easing.bezier(0.4, 0, 0.2, 1);

export const useT = () => useCurrentFrame() / FPS;
export const tw = (t, a, b, from, to, easing = out) =>
  interpolate(t, [a, b], [from, to], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Keyframes: [[time, value, easing into it], ...]
export const keys = (t, list) => {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i += 1) {
    const [a, from] = list[i - 1];
    const [b, to, e = inOut] = list[i];
    if (t <= b) return tw(t, a, b, from, to, e);
  }
  return list[list.length - 1][1];
};

export const LangContext = React.createContext("en");
export const useL = () => {
  const lang = React.useContext(LangContext);
  return (en, zh) => (lang === "zh" ? zh : en);
};
const FONT = '"Manrope Variable", "PingFang SC", "Hiragino Sans GB", sans-serif';

// A shot: mounts only while it plays, and its children count from its own start.
export const Shot = ({ at, until, children, bg }) => (
  <Sequence from={Math.round(at * FPS)} durationInFrames={Math.round((until - at) * FPS)}>
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>{children}</AbsoluteFill>
  </Sequence>
);

// The camera looks at (x, y) on the stage. Every property takes keyframes or a number.
export const Camera = ({ x = W / 2, y = H / 2, s = 1, rx = 0, ry = 0, rz = 0, depth = 2600, children }) => {
  const t = useT();
  const v = (p) => (Array.isArray(p) ? keys(t, p) : p);
  return (
    <AbsoluteFill style={{ perspective: depth }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transformStyle: "preserve-3d",
        transform: `translate(${W / 2}px, ${H / 2}px) scale(${v(s)}) rotateX(${v(rx)}deg) rotateY(${v(ry)}deg) rotateZ(${v(rz)}deg) translate(${-v(x)}px, ${-v(y)}px)` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Something placed on the stage by its centre.
export const At = ({ x, y, z = 0, w, h, s = 1, r = 0, o = 1, children, style }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - (h || 0) / 2, width: w, height: h, opacity: o, transform: `translateZ(${z}px) rotate(${r}deg) scale(${s})`, ...style }}>{children}</div>
);

export const Still = ({ src, style }) => <Img src={staticFile(src)} style={{ display: "block", width: "100%", ...style }} />;

export const Clip = ({ src, from = 0, rate = 1, style }) => (
  <OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", ...style }} />
);

// Phones are cut out of the recordings just inside their own bezel, then given a clean edge.
const DEVICES = {
  noteful: { w: 1920, h: 936, l: 32, t: 32, r: 1888, b: 898, radius: 122 },
  bumble: { w: 1134, h: 2160, l: 74, t: 32, r: 1064, b: 2112, radius: 146 }
};
export const Device = ({ kind, width, children, dark = "#0c0c0e", shadow = "0 40px 90px rgba(10,12,30,.22)" }) => {
  const d = DEVICES[kind];
  const k = width / (d.r - d.l);
  const pad = 9 * k;
  return (
    <div style={{ position: "relative", width, height: (d.b - d.t) * k, borderRadius: d.radius * k, boxShadow: `0 0 0 ${pad}px ${dark}, 0 0 0 ${pad + 3 * k}px #55565c, ${shadow}`, background: dark }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: d.radius * k }}>
        <div style={{ position: "absolute", left: -d.l * k, top: -d.t * k, width: d.w * k, height: d.h * k }}>{children}</div>
      </div>
    </div>
  );
};

// Type that rises out of a line, word by word, and leaves the same way.
export const Type = ({ children, at = 0, until, size = 150, color = "#111", x = W / 2, y = H / 2, align = "center", weight = 640, gap = 0.055, width = 1700, lead }) => {
  const t = useT();
  const lang = React.useContext(LangContext);
  const zh = lang === "zh";
  const lines = String(children).split("\n");
  let n = 0;
  const left = align === "center" ? x - width / 2 : x;
  return (
    <div style={{ position: "absolute", left, top: y, width, textAlign: align, transform: "translateY(-50%)", fontFamily: FONT, fontWeight: zh ? 600 : weight, fontSize: zh ? size * 0.92 : size, letterSpacing: zh ? "0" : "-0.045em", lineHeight: lead || (zh ? 1.22 : 1.06), color }}>
      {lines.map((line, li) => (
        <div key={li} style={{ whiteSpace: "nowrap" }}>
          {line.split(" ").map((word, i, all) => {
            const start = at + n * gap;
            n += 1;
            const up = tw(t, start, start + 0.75, 135, 0);
            const off = until == null ? 0 : tw(t, until + i * 0.02, until + 0.4 + i * 0.02, 0, -140, inn);
            return (
              <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0.08em 0.06em 0.16em", margin: "-0.08em -0.06em -0.16em" }}>
                <span style={{ display: "inline-block", transform: `translateY(${up + off}%)` }}>{word}{i < all.length - 1 ? "\u00a0" : ""}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// Flat colour that covers the frame, edge first.
export const Wipe = ({ at, dur = 0.7, color, from = "left", children }) => {
  const t = useT();
  const p = tw(t, at, at + dur, 100, 0, inOut);
  const inset = { left: `inset(0 ${p}% 0 0)`, right: `inset(0 0 0 ${p}%)`, bottom: `inset(${p}% 0 0 0)`, top: `inset(0 0 ${p}% 0)` }[from];
  return t < at ? null : <AbsoluteFill style={{ background: color, clipPath: inset }}>{children}</AbsoluteFill>;
};
