import React from "react";
import { AbsoluteFill } from "remotion";
import { Clip, H, Shot, Type, W, Wipe, inOut, keys, out, soft, tw, useL, useT } from "./kit.jsx";

const DARK = "#0b0d0c";
const GREEN = "#0d7a64";
const ORANGE = "#f2592b";
const BLUE = "#8fd3ea";
const LIME = "#b9f0b4";

export const MOTIONMEND = { seconds: 18.6, chapters: [0, 3.5, 6.3, 9.1, 11.9, 14.4] };

// The concept footage sits in a window that opens to the full frame, then keeps drifting in.
const View = ({ src, from = 0, start, open = [0.75, 1.5], focus = [50, 50], zoom = [1, 1.1], shake }) => {
  const t = useT();
  const p = tw(t, open[0], open[1], 0, 1, inOut);
  const rise = tw(t, 0, 0.8, 260, 0, out);
  const [x, y, w, h] = start.map((v, i) => v + ([0, 0, W, H][i] - v) * p);
  const z = tw(t, 0, 3, zoom[0], zoom[1], soft);
  // The wristband buzzes in three pulses, so the picture does too.
  const buzz = shake ? shake.reduce((a, s) => a + (t > s && t < s + 0.16 ? Math.sin((t - s) * 2 * Math.PI * 19) * 16 * (1 - (t - s) / 0.16) : 0), 0) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y + rise * (1 - p), width: w, height: h, overflow: "hidden", borderRadius: 26 * (1 - p) }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: Math.max(w, (h * W) / H), height: Math.max(h, (w * H) / W), transform: "translate(-50%, -50%)" }}>
        <div style={{ width: "100%", height: "100%", transform: `translateX(${buzz}px) scale(${z + (shake ? 0.03 : 0)})`, transformOrigin: `${focus[0]}% ${focus[1]}%` }}><Clip src={src} from={from} /></div>
      </div>
    </div>
  );
};

const Quote = () => {
  const l = useL();
  return <Type at={-0.1} until={3.0} x={140} align="left" size={150} gap={0.1} color="#fff" lead={1.14}>{l("“I just want the PT\nto be there with me\nwhen I am at home.”", "“我只希望在家的时候，\n治疗师也能陪着我。”")}</Type>;
};

const Beat = ({ text, color, at = "left", ...view }) => {
  const right = at === "right";
  return (
    <>
      <Type at={0.02} until={0.72} x={right ? 1060 : 140} width={780} align="left" size={170} color={color}>{text}</Type>
      <View {...view} start={right ? [140, 170, 820, 740] : [960, 170, 820, 740]} />
    </>
  );
};

const Title = () => {
  const t = useT();
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${keys(t, [[0, 1], [2, 1.03, soft]])})` }}>
      <Type at={0.05} size={290} weight={720} color={DARK}>MotionMend</Type>
    </div>
  );
};

export const MotionMend = () => {
  const l = useL();
  return (
    <AbsoluteFill style={{ background: DARK }}>
      <Shot at={0} until={3.5} bg={DARK}><Quote /></Shot>
      <Shot at={3.5} until={6.3} bg={GREEN}><Beat text={l("Say how\nit feels.", "说出\n感受。")} color="#fff" src="motionmend/checkin.mp4" from={0.95} focus={[46, 35]} zoom={[1, 1.22]} /></Shot>
      <Shot at={6.3} until={9.1} bg="#d9d3f4"><Beat at="right" text={l("See the\nexercise.", "看见\n动作。")} color={DARK} src="motionmend/demo.mp4" from={1.0} focus={[46, 70]} zoom={[1.05, 1.3]} /></Shot>
      <Shot at={9.1} until={11.9} bg={ORANGE}><Beat text={l("Feel the\nwarning.", "感到\n警示。")} color={DARK} src="motionmend/warning.mp4" from={0.85} focus={[62, 35]} zoom={[1, 1.16]} shake={[1.45, 1.75, 2.05]} open={[0.65, 1.3]} /></Shot>
      <Shot at={11.9} until={14.4} bg={BLUE}><Beat at="right" text={l("Follow\nthe arrow.", "跟随\n箭头。")} color={DARK} src="motionmend/guide.mp4" from={0.85} focus={[55, 45]} zoom={[1, 1.14]} open={[0.7, 1.35]} /></Shot>
      <Shot at={14.4} until={16.7} bg={LIME}><Beat text={l("Keep\ngoing.", "继续\n加油。")} color={DARK} src="motionmend/done.mp4" from={0} focus={[42, 45]} zoom={[1, 1.2]} open={[0.65, 1.3]} /></Shot>
      <AbsoluteFill><Wipe at={16.4} dur={0.5} color={LIME} from="bottom" /></AbsoluteFill>
      <Shot at={16.7} until={18.6}><Title /></Shot>
    </AbsoluteFill>
  );
};
