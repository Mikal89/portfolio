import React from "react";
import { AbsoluteFill } from "remotion";
import { At, Camera, Clip, Device, H, Shot, Still, Type, W, Wipe, inOut, keys, out, soft, tw, useL, useT } from "./kit.jsx";

const PAPER = "#f3f2ee";
const INK = "#12142b";
const BLUE = "#a9b9f0";
const DEEP = "#2f57d6";
const PINK = "#fbd3d8";
const GREEN = "#d2f7c4";

export const NOTEFUL = { seconds: 17, chapters: [0, 2.95, 7.5, 10.7, 13.7] };

const PHONE = 1300;
const PX = W / 2;
const PY = 640;

const Sheet = ({ x, y, w, h, r, src }) => (
  <At x={x} y={y} w={w} h={h} r={r}>
    <div style={{ background: "#fff", boxShadow: "0 18px 50px rgba(20,20,40,.14)", padding: 30, borderRadius: 4 }}><Still src={src} /></div>
  </At>
);

// The tap sketch, cropped to the phone's own shape.
const SketchPhone = () => (
  <Device kind="noteful" width={PHONE}>
    <div style={{ position: "absolute", inset: 0, background: "#fff" }}>
      <div style={{ position: "absolute", left: "9%", top: "9%", width: "84%" }}><Still src="noteful/sketch-tap.png" /></div>
    </div>
  </Device>
);

// One camera move across the table: two sheets, then the tap sketch, which lands as the phone.
const Sketches = () => {
  const l = useL();
  return (
    <>
      <Type at={-0.12} until={0.7} size={250} color={INK}>{l("Sketch it.", "先画出来。")}</Type>
      <Camera
        x={[[0.8, -3300], [1.5, -3230, soft], [2.0, -1480], [2.35, -1440, soft], [2.95, PX]]}
        y={[[0.55, -900], [1.15, 560, out], [1.5, 590, soft], [2.0, 420], [2.35, 440, soft], [2.95, H / 2]]}
        s={[[0.8, 1.02], [1.5, 1.08, soft], [2.35, 1.12, soft], [2.95, 1]]}
        rz={[[0.8, 3], [1.5, 2.4, soft], [2.0, -2.5], [2.35, -2, soft], [2.95, 0]]}>
        <Sheet x={-3250} y={600} w={1560} h={1100} r={-3} src="noteful/sketch-sing.png" />
        <Sheet x={-1450} y={420} w={1480} h={1040} r={2.5} src="noteful/sketch-notes.png" />
        <At x={PX} y={PY} w={PHONE} h={PHONE * 0.467}><SketchPhone /></At>
      </Camera>
    </>
  );
};

const Rhythm = () => {
  const t = useT();
  const l = useL();
  return (
    <>
      <Wipe at={3.72} dur={0.5} color={GREEN} from="bottom" />
      <Type at={0.35} until={1.25} y={190} size={170} color={INK}>{l("See every beat.", "看见每一拍。")}</Type>
      <Camera x={[[1.15, PX], [1.95, 760], [3.5, 1170, soft], [4.1, PX]]} y={[[1.15, H / 2], [1.95, 545], [3.5, 545], [4.1, 610]]} s={[[1.15, 1], [1.95, 2.35], [3.5, 2.35], [4.1, 1.16]]}>
        <At x={PX} y={PY} w={PHONE} h={PHONE * 0.467}><Device kind="noteful" width={PHONE}><Clip src="noteful/rhythm.mp4" from={0.15} rate={1.08} /></Device></At>
      </Camera>
    </>
  );
};

const Slipped = () => {
  const l = useL();
  return (
    <>
      <Camera x={[[0, 900], [0.95, 1000, soft], [1.6, PX], [2.2, PX], [3.2, 1010]]} y={[[0, 545], [0.95, 545], [1.6, H / 2], [2.2, H / 2], [3.2, 805]]} s={[[0, 2.5], [0.95, 2.35, soft], [1.6, 1], [2.2, 1], [3.2, 1.75]]} rz={[[0, -1.5], [0.95, 0, soft]]}>
        <At x={PX} y={PY} w={PHONE} h={PHONE * 0.467}><Device kind="noteful" width={PHONE}><Clip src="noteful/close.mp4" from={1.15} /></Device></At>
      </Camera>
      <Type at={1.25} until={2.2} y={190} size={170} color={INK}>{l("See what slipped.", "看见错在哪里。")}</Type>
    </>
  );
};

const Sing = () => {
  const l = useL();
  return (
    <>
      <Type at={1.95} y={190} size={170} color="#fff">{l("Sing it back.", "再唱一遍。")}</Type>
      <Camera depth={2000} x={[[0, 1250], [1.7, 900, soft], [2.35, PX]]} y={[[0, 560], [1.7, 590, soft], [2.35, H / 2]]} rx={[[0, 30], [1.7, 24, soft], [2.35, 0]]} ry={[[0, -22], [1.7, 14, soft], [2.35, 0]]} rz={[[0, 8], [1.7, -3, soft], [2.35, 0]]} s={[[0, 1.5], [1.7, 1.42, soft], [2.35, 1.02], [3, 1.05, soft]]}>
        <At x={PX} y={PY} w={PHONE} h={PHONE * 0.467}><Device kind="noteful" width={PHONE} shadow="0 40px 90px rgba(8,16,60,.35)"><Clip src="noteful/sing.mp4" from={1.9} /></Device></At>
      </Camera>
    </>
  );
};

const Result = () => {
  const t = useT();
  const l = useL();
  const n = Math.round(tw(t, 0.45, 1.35, 44, 89, inOut));
  return (
    <>
      <AbsoluteFill style={{ background: `color-mix(in srgb, ${GREEN} ${tw(t, 0.45, 1.35, 0, 100, inOut)}%, ${PINK})` }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${tw(t, 2.0, 2.6, 0, -H, inOut)}px)` }}>
        <Type at={0} y={470} size={560} weight={700} color={INK}>{`${n}%`}</Type>
        <Type at={0.2} y={860} size={84} weight={560} color={INK}>{l("rhythm lesson success", "节奏课程成功率")}</Type>
      </div>
      <Wipe at={2.0} dur={0.6} color={BLUE} from="bottom">
        <Type at={2.2} size={300} weight={720} color={INK}>Noteful</Type>
      </Wipe>
    </>
  );
};

export const Noteful = () => {
  const t = useT();
  const edge = tw(t, 2.95, 3.6, 0, 100, inOut);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Shot at={0} until={3.65} bg={PAPER}><Sketches /></Shot>
      {/* One edge crosses the frame: sketch and paper on one side, the product on the other. */}
      <AbsoluteFill style={{ clipPath: `inset(0 ${100 - edge}% 0 0)` }}>
        <Shot at={2.95} until={7.5} bg={BLUE}><Rhythm /></Shot>
      </AbsoluteFill>
      <Shot at={7.5} until={10.7} bg={PINK}><Slipped /></Shot>
      <Shot at={10.7} until={13.7} bg={DEEP}><Sing /></Shot>
      <Shot at={13.7} until={17} bg={PINK}><Result /></Shot>
    </AbsoluteFill>
  );
};
