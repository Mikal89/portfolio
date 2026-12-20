import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { At, Camera, H, Shot, Still, Type, W, Wipe, inOut, keys, out, soft, tw, useL, useT } from "./kit.jsx";

const INK = "#0d1b24";
const CYAN = "#12cfe2";
const PALE = "#dff4f6";
const BOARD = "#c5c5c5";

export const NIO = { seconds: 19, chapters: [0, 3.5, 7.35, 9.9, 13.3, 16.6] };

// The centre display. Children are placed in the screen's own 2880 px coordinates.
const SW = 1560;
const K = SW / 2880;
const Screen = ({ x, y, plate = "nio/plate.png", h = 1800, children }) => (
  <At x={x} y={y} w={SW} h={h * K} style={{ transformStyle: "preserve-3d" }}>
    <div style={{ position: "absolute", inset: -14, borderRadius: 54, background: "#0b1014", boxShadow: "0 0 0 2px #4a5258, 0 50px 110px rgba(8,30,40,.28)" }} />
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 42 }}><Still src={plate} /></div>
    {children}
  </At>
);
const Layer = ({ src, x, y, w, h, r, z = 0, o = 1, s = 1, dy = 0, lift = 0 }) => (
  <div style={{ position: "absolute", left: x * K, top: y * K, width: w * K, height: h * K, overflow: "hidden", borderRadius: r * K, opacity: o, boxShadow: `0 ${20 + lift * 50}px ${50 + lift * 70}px rgba(8,30,40,${0.14 + lift * 0.12})`, transform: `translateZ(${z}px) translateY(${dy}px) scale(${s})` }}><Still src={src} /></div>
);
// A fingertip: presses in, lets go.
const Tap = ({ x, y, z, at }) => {
  const t = useT();
  if (t < at - 0.3 || t > at + 0.5) return null;
  const s = keys(t, [[at - 0.3, 1.9], [at, 1, inOut], [at + 0.12, 0.86, soft], [at + 0.45, 1.5, out]]);
  const o = keys(t, [[at - 0.3, 0], [at - 0.05, 0.5, soft], [at + 0.12, 0.6, soft], [at + 0.45, 0, soft]]);
  return <div style={{ position: "absolute", left: x * K - 40, top: y * K - 40, width: 80, height: 80, borderRadius: 40, background: INK, opacity: o, transform: `translateZ(${z}px) scale(${s})` }} />;
};

const Board = () => {
  const t = useT();
  const l = useL();
  // Ends exactly on one wireframe screen of the working prototype board.
  return (
    <>
      <AbsoluteFill style={{ opacity: t > 1.1 ? 1 : 0, background: BOARD }}>
        <Camera x={[[1.1, 1500], [2.35, 1330, soft], [3.35, 1257.5]]} y={[[1.1, 960], [2.35, 520, soft], [3.35, 261]]} s={[[1.1, 1.5], [2.35, 1.9, soft], [3.35, SW / 293]]} rx={[[1.1, 40], [2.35, 28, soft], [3.35, 0]]} rz={[[1.1, -18], [2.35, -10, soft], [3.35, 0]]}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 3052 }}><Still src="nio/board.jpg" /></div>
        </Camera>
      </AbsoluteFill>
      <Type at={-0.12} until={0.62} size={210} color={INK}>{l("A broad brief.", "宽泛的课题。")}</Type>
    </>
  );
};

const Ask = () => {
  const t = useT();
  const l = useL();
  const up = tw(t, 0.35, 1.15, 0, 1, out);
  const hit = 2.9;
  const gone = tw(t, hit + 0.2, hit + 0.75, 0, 1, inOut);
  return (
    <>
      <Type at={0.75} until={hit - 0.75} x={110} y={H / 2} width={760} align="left" size={134} color={INK}>{l("Ask about\na place\nyou pass.", "问问路过\n的地方。")}</Type>
      <Type at={hit - 0.15} x={110} y={H / 2} width={760} align="left" size={134} color={INK}>{l("Save it for\nthe way\nback.", "留到回程\n再去。")}</Type>
      <Camera depth={2400}
        x={[[0, 960], [1.1, 405], [2.9, 430, soft], [4.1, 420, soft]]} y={[[0, H / 2], [1.1, 560], [4.1, 590, soft]]}
        ry={[[0, 0], [1.1, -24], [2.9, -18, soft], [4.1, -15, soft]]} rx={[[0, 0], [1.1, 9], [4.1, 5, soft]]} rz={[[0, 0], [1.1, 3], [4.1, 1.5, soft]]} s={[[0, 1], [1.1, 1.05], [2.9, 1.1, soft], [4.1, 1.08, soft]]}>
        <Screen x={960} y={H / 2}>
          <Layer src="nio/bakery.png" x={963} y={114} w={960} h={1089} r={100} z={up * 150 - gone * 60} lift={up} o={Math.min(1, up * 2) * (1 - tw(t, hit + 0.5, hit + 0.75, 0, 1, soft))} s={(0.8 + up * 0.2) * (1 - gone * 0.86)} dy={(1 - up) * 70 - gone * 250} />
          <Tap x={1230} y={1080} z={170} at={hit} />
        </Screen>
      </Camera>
    </>
  );
};

const Remind = () => {
  const t = useT();
  const l = useL();
  const drop = tw(t, 0.15, 0.85, 0, 1, out);
  return (
    <>
      <Camera x={[[0, 960], [2.3, 960]]} y={[[0, 300], [2.3, 322, soft]]} s={[[0, 2.0], [2.3, 2.16, soft]]}>
        <Screen x={960} y={H / 2}>
          <Layer src="nio/pill.png" x={1120} y={115} w={640} h={134} r={67} lift={0.5} dy={(1 - drop) * -150} s={1} />
          <Tap x={1604} y={183} z={0} at={1.75} />
        </Screen>
      </Camera>
      <AbsoluteFill style={{ top: 600, height: 480, background: CYAN, transform: `translateY(${tw(t, 0, 0.7, 480, 0, out)}px)` }} />
      <Type at={0.35} y={840} size={150} color={INK}>{l("A nudge, right on time.", "提醒，恰逢其时。")}</Type>
    </>
  );
};

const Choose = () => {
  const t = useT();
  const l = useL();
  const hit = 1.35;
  const swap = tw(t, hit + 0.15, hit + 0.7, 0, 1, inOut);
  const hit2 = 2.75;
  return (
    <>
      <Type at={0.05} until={hit - 0.1} x={1130} width={760} align="left" size={150} color="#fff">{l("Pick what\nyou need.", "选一件\n想做的事。")}</Type>
      <Type at={hit + 0.35} x={1130} width={760} align="left" size={150} color="#fff">{l("NOMI finds\nthe stop.", "NOMI 帮你\n找到停靠点。")}</Type>
      <Camera depth={1900} ry={[[0, 30], [1.2, 16, out], [3.4, 8, soft]]} rx={[[0, 10], [1.2, 5, out], [3.4, 2, soft]]} rz={[[0, -5], [1.2, -2, out], [3.4, 0, soft]]} s={[[0, 1], [1.2, 1.12, out], [3.4, 1.2, soft]]}>
        <At x={560 - swap * 900} y={H / 2} w={860} h={745} o={1 - tw(t, hit + 0.5, hit + 0.7, 0, 1, soft)} r={-swap * 8}>
          <div style={{ width: 860, height: 745, overflow: "hidden", borderRadius: 88 }}><Still src="nio/tasks.png" /></div>
          <Finger x={240} y={310} at={hit} />
        </At>
        {t > hit + 0.1 && (
          <At x={560 + (1 - swap) * 1500} y={H / 2} w={860} h={782} r={(1 - swap) * 8}>
            <div style={{ width: 860, height: 782, overflow: "hidden", borderRadius: 88 }}><Still src="nio/options.png" /></div>
            <Finger x={240} y={330} at={hit2} />
          </At>
        )}
      </Camera>
    </>
  );
};
const Finger = ({ x, y, at }) => <div style={{ position: "absolute", left: x, top: y }}><Tap x={0} y={0} z={20} at={at} /></div>;

// The route exactly as it runs on the real screen, drawn from the car to the stop.
const PATH = "M 2680 1352 L 2180 1024 C 2080 958, 1980 912, 1880 911 C 1740 914, 1600 978, 1452 1040 C 1446 980, 1450 900, 1468 815";
const Route = () => {
  const t = useT();
  const l = useL();
  const p = tw(t, 0.35, 1.75, 0, 1, inOut);
  return (
    <>
      <Camera x={[[0, 1330], [0.35, 1300, soft], [1.6, 905], [2.5, 960], [3.3, 960, soft]]} y={[[0, 760], [0.35, 745, soft], [1.6, 560], [2.5, 420], [3.3, 412, soft]]} s={[[0, 2.1], [0.35, 2.05, soft], [1.6, 1.75], [2.5, 0.93], [3.3, 0.91, soft]]} rx={[[0, 34], [1.6, 22, soft], [2.5, 0]]} rz={[[0, 10], [1.6, 4, soft], [2.5, 0]]}>
        <Screen x={960} y={H / 2 + 90} plate="nio/route-base.png" h={1778}>
          <svg viewBox="0 0 2880 1778" style={{ position: "absolute", left: 0, top: 0, width: SW, height: 1778 * K }}>
            <defs><mask id="route" maskUnits="userSpaceOnUse" x="0" y="0" width="2880" height="1778"><path d={PATH} fill="none" stroke="#fff" strokeWidth="70" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - p} /></mask></defs>
            <image href={LINE} width="2880" height="1778" mask="url(#route)" />
          </svg>
          <Tap x={392} y={1138} z={2} at={2.75} />
        </Screen>
      </Camera>
      <Type at={2.0} y={118} size={130} color={INK}>{l("The route updates itself.", "路线自动更新。")}</Type>
    </>
  );
};
const LINE = staticFile("nio/route-line.png");

const Title = () => {
  const l = useL();
  return (
    <>
      <Type at={0.1} y={470} size={360} weight={720} color={INK}>NIO</Type>
      <Type at={0.35} y={760} size={96} weight={560} color={INK}>{l("In-Vehicle AI Agent", "车载 AI 智能体")}</Type>
    </>
  );
};

export const Nio = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: PALE }}>
      <Shot at={0} until={3.65} bg={PALE}><Board /></Shot>
      <AbsoluteFill style={{ opacity: tw(t, 3.3, 3.5, 0, 1, soft) }}><Shot at={3.3} until={7.35} bg={t < 3.5 ? "transparent" : PALE}><Ask /></Shot></AbsoluteFill>
      <Shot at={7.35} until={9.9} bg={PALE}><Remind /></Shot>
      <Shot at={9.9} until={13.3} bg={INK}><Choose /></Shot>
      <Shot at={13.3} until={16.9} bg={PALE}><Route /></Shot>
      <AbsoluteFill><Wipe at={16.6} dur={0.5} color={CYAN} from="bottom" /></AbsoluteFill>
      <Shot at={16.85} until={19}><Title /></Shot>
    </AbsoluteFill>
  );
};
