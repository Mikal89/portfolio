import React from "react";
import { AbsoluteFill } from "remotion";
import { At, Camera, Clip, Device, H, Shot, Still, Type, Wipe, inOut, out, soft, tw, useL, useT } from "./kit.jsx";

const YELLOW = "#ffc62b";
const CREAM = "#fff6d6";
const INK = "#17150f";
const GREY = "#e4e4e2";

export const BUMBLE = { seconds: 18.2, chapters: [0, 3.0, 6.9, 9.8, 12.2, 15.7] };

const PHONE = 560;
const PH = PHONE * 2.101;

const Phone = ({ x, y, children, z, o }) => (
  <At x={x} y={y} z={z} o={o} w={PHONE} h={PH}><Device kind="bumble" width={PHONE}>{children}</Device></At>
);
// Grey mid-fi screens sit inside the same phone the final prototype was recorded in.
const Grey = ({ src }) => (
  <div style={{ position: "absolute", inset: 0, background: "#fafafa" }}>
    <div style={{ position: "absolute", left: "9.2%", top: "2.9%", width: "82.1%" }}><Still src={`bumble/mid-${src}.png`} /></div>
  </div>
);

const X = 1370;
const Brief = () => {
  const l = useL();
  return (
    <>
      <Type at={-0.12} until={0.95} size={230} color={INK}>{l("Not how far.", "不只是距离。")}</Type>
      <Camera
        x={[[0.95, 3900], [2.2, 2350, soft], [3.0, 960]]}
        y={[[0.85, -900], [1.55, 560, out], [2.2, 600, soft], [3.0, H / 2]]}
        rz={[[0.95, -14], [2.2, -11, soft], [3.0, 0]]} ry={[[0.95, 26], [2.2, 20, soft], [3.0, 0]]} rx={[[0.95, 22], [2.2, 18, soft], [3.0, 0]]}
        s={[[0.95, 1.06], [2.2, 1.0, soft], [3.0, 1]]}>
        {["map", "sheet", "spot", "profile", "match"].map((src, i) => <Phone key={src} x={X + i * 660} y={600 + (i % 2) * 130}><Grey src={src} /></Phone>)}
      </Camera>
    </>
  );
};

const Spots = () => {
  const l = useL();
  return (
    <>
      <Type at={0.45} until={3.35} x={130} y={H / 2} width={900} align="left" size={180} color={INK}>{l("Find your\nspots.", "找到常去\n的地点。")}</Type>
      <Camera x={[[0.8, 960], [1.75, 1030, soft], [2.7, 960], [3.9, 975, soft]]} y={[[0, H / 2], [1.5, 560, soft], [2.7, 700], [3.9, 720, soft]]} s={[[0, 1], [1.5, 1.06, soft], [2.6, 1.22], [3.9, 1.26, soft]]}>
        <Phone x={X} y={600}><Clip src="bumble/map.mp4" from={0.1} /></Phone>
      </Camera>
    </>
  );
};

const Share = () => {
  const l = useL();
  return (
    <>
      <Camera x={[[0, 620], [1.15, 640, soft], [1.85, 960]]} y={[[0, 860], [1.15, 845, soft], [1.85, H / 2]]} s={[[0, 2.3], [1.15, 2.18, soft], [1.85, 1], [2.9, 1.03, soft]]} rz={[[0, 3], [1.15, 1.5, soft], [1.85, 0]]}>
        <Phone x={560} y={600}><Clip src="bumble/profile.mp4" from={0.35} /></Phone>
      </Camera>
      <Type at={1.45} x={960} y={H / 2} width={900} align="left" size={158} color={INK}>{l("Meet people\nwho go\nthere too.", "遇见也去\n那里的人。")}</Type>
    </>
  );
};

const Match = () => {
  return (
    <>
      <Wipe at={0.75} dur={0.45} color={YELLOW} from="right" />
      <Camera depth={2200} x={960} y={[[0, 560], [1.0, 600, soft], [2.4, 640, soft]]} rx={[[0, 14], [1.2, 0, out]]} ry={[[0, -24], [0.7, -14, soft], [1.5, 0, out]]} rz={[[0, 6], [1.5, 0, out]]} s={[[0, 1.16], [0.9, 1.2, soft], [2.4, 1.42, soft]]}>
        <Phone x={960} y={620}><Clip src="bumble/match.mp4" from={0.05} /></Phone>
      </Camera>
    </>
  );
};

const Invite = () => {
  const l = useL();
  return (
    <>
      <Type at={0.05} until={1.35} x={130} y={H / 2} width={900} align="left" size={160} color={YELLOW}>{l("Invite them\nto it.", "发出\n一份邀约。")}</Type>
      <Camera x={[[0, 960], [1.3, 985, soft], [2.1, 1440], [3.5, 1430, soft]]} y={[[0, H / 2], [1.3, 570, soft], [2.1, 760], [3.5, 790, soft]]} s={[[0, 1], [1.3, 1.05, soft], [2.1, 2.1], [3.5, 2.2, soft]]}>
        <Phone x={X} y={600}><Clip src="bumble/chat.mp4" from={0.05} /></Phone>
      </Camera>
    </>
  );
};

const Title = () => {
  const l = useL();
  return (
    <>
      <Type at={0.1} y={510} size={270} weight={720} color={INK}>Bumble Spots</Type>
      <Type at={0.5} y={760} size={46} weight={540} gap={0.03} color={INK}>{l("Independent student project, not affiliated with Bumble.", "独立学生项目，与 Bumble 官方无关。")}</Type>
    </>
  );
};

export const Bumble = () => {
  const t = useT();
  const edge = tw(t, 3.0, 3.65, 0, 100, inOut);
  return (
    <AbsoluteFill style={{ background: GREY }}>
      <Shot at={0} until={3.7} bg={GREY}><Brief /></Shot>
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${100 - edge}%)` }}>
        <Shot at={3.0} until={6.9} bg={YELLOW}><Spots /></Shot>
      </AbsoluteFill>
      <Shot at={6.9} until={9.8} bg={CREAM}><Share /></Shot>
      <Shot at={9.8} until={12.2} bg={CREAM}><Match /></Shot>
      <Shot at={12.2} until={15.7} bg={INK}><Invite /></Shot>
      <AbsoluteFill><Wipe at={15.4} dur={0.5} color={YELLOW} from="bottom" /></AbsoluteFill>
      <Shot at={15.7} until={18.2}><Title /></Shot>
    </AbsoluteFill>
  );
};
