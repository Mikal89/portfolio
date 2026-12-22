import React from "react";
import { AbsoluteFill, OffthreadVideo, Img, staticFile } from "remotion";
import { LangContext, Type, W, inOut, out, soft, tw, useT } from "../kit.jsx";
import { H as PICTURE, project } from "./studio.js";
import { LABELS, canopyView } from "./canopy.js";
import { KOSHI_LABELS, koshiView } from "./koshi.js";
import { THEATRE_LABELS, theatreView } from "./theatre.js";

// The architecture films as they ship: the 3D above, and a drawing sheet's title block below.
// Beside each stage sits the real photograph or drawing it is modelled on, and the last frame
// gives way to the real thing. Words follow the project pages.
const PAPER = "#f6f5f1", INK = "#1d1d1a", SOFT = "#5f5f58";
const FONT = '"Manrope Variable", "PingFang SC", "Hiragino Sans GB", sans-serif';

const stories = {
  koshi: {
    accent: "#66712c", end: { src: "final-model.jpg", at: 37.3, y: 0.55 }, view: koshiView, labels: KOSHI_LABELS,
    parts: [
      [0, ["Five idea models", "五个概念模型"], [[0, ["Weaving runs through most of them,\nafter the Tharu house.", "编织贯穿了其中大多数，\n灵感来自塔鲁民居。"]], [5.4, ["1d: layers with gaps for airflow,\nand woven walls that let air through.", "1d：层与层之间留出空隙通风，\n编织墙也让空气穿过。"]]]],
      [8.4, ["One idea, three ways", "一个构想，三种做法"], [[8.4, ["Layering and weaving worked best,\nso one idea was made three ways.", "分层和编织效果最好，\n于是同一个想法做了三个版本。"]], [11.6, ["Made to see how people and other species\nwould move through the structure.", "用来观察人和其他物种\n如何在结构中穿行。"]]]],
      [14.8, ["One test model", "一个测试模型"], [[14.8, ["2a: layered, woven walls with slits facing\nsoutheast to let the wind through.", "2a：分层的编织墙，\n朝东南的缝隙让风穿过。"]], [17.0, ["The first section of the shelter: how the roof\nsits on the walls, how the floor is woven.", "庇护所的第一段：屋顶如何搭在墙上，\n地面如何编织。"]]]],
      [20.6, ["A weave that responds", "会回应的编织"], [[20.6, ["Local materials, so the people who live there\ncan take part in building it.", "使用本地材料，\n让当地居民可以参与建造。"]], [25.0, ["Tighter weave on the south for protection,\nlooser on the north so the wind passes through.", "南面编织更密以提供遮护，\n北面更疏让风穿过。"]], [28.0, ["Openings in the woven floor become places\nto talk, with legs hanging out.", "编织地面上的开口\n成为垂着腿聊天的地方。"]]]],
      [31.4, ["A bamboo roof", "竹屋顶"], [[31.4, ["Bamboo, held by wire tied back\nto the exterior poles.", "竹制屋顶由铁丝加固，\n并拉结到外侧的立柱上。"]]]]
    ],
    photos: [[1.7, 2.8, "idea-1c.jpg", ["Idea model 1c", "概念模型 1c"]], [3.2, 4.8, "idea-1d.jpg", ["Idea model 1d", "概念模型 1d"]], [5.8, 8.0, "tharu-airflow.jpg", ["Tharu house: airflow", "塔鲁民居：气流"], 480], [11.0, 12.0, "sketch-2a.jpg", ["Sketch model 2a", "草图模型 2a"]], [12.2, 13.1, "sketch-2b.jpg", ["Sketch model 2b", "草图模型 2b"]], [13.4, 14.4, "sketch-2c.jpg", ["Sketch model 2c", "草图模型 2c"]], [18.0, 20.2, "test-model.jpg", ["Test model", "测试模型"]], [21.2, 24.4, "process-drawing.jpg", ["Process drawing: wall slits and\nconversation spaces", "过程草图：墙体缝隙与交谈空间"]], [25.4, 30.8, "experiential-drawing.jpg", ["Experiential drawing", "体验图"], 520, 420], [33.6, 36.0, "detail-wire.jpg", ["Wire reinforcements", "铁丝加固"]]]
  },
  theatre: {
    accent: "#3b3684", end: { src: "hero-night.jpg", at: 47.1, y: 60 / 180 }, view: theatreView, labels: THEATRE_LABELS,
    parts: [
      [0, ["Two streets, mapped first", "先把两条街道画清楚"], [[0, ["Frontages, transit, how busy each block is,\nand how sunlight crosses the site.", "沿街立面、交通、街区的繁忙程度，\n以及阳光如何掠过场地。"]]]],
      [5.6, ["Program in steps", "功能层层展开"], [[5.6, ["Front of house, then the house, then back\nof house, across four levels.", "从前台区、观众厅到后台，\n分布在四个楼层上。"]], [10.4, ["The audience chamber rises through\nthe first floor, the second and the roof.", "观众厅从一层、二层\n一直贯穿到屋顶。"]]]],
      [14.2, ["The house, from a precedent", "源自先例的观众厅"], [[14.2, ["Studies of the shell, acoustic liner and seating\nended with one selected variation.", "对壳体、声学内衬和座席的多次研究，\n最终选定一个方案。"]], [18.5, ["Its section is extruded into\nthe building mass.", "它的剖面被挤出，\n嵌入建筑体量。"]]]],
      [23.2, ["Two routes, tied together", "两条流线，彼此相连"], [[23.2, ["Theatregoers and students get one route,\nstaff and actors another.", "观众和学生走一条流线，\n工作人员和演员走另一条。"]], [27.0, ["Vertical circulation joins the two.", "垂直交通把两者连接起来。"]], [31.4, ["The long section, from the lobby\nthrough the house to the stage.", "长剖面：从大堂\n穿过观众厅直到舞台。"]]]],
      [35.4, ["Fold the face", "折叠立面"], [[35.4, ["Walls fold toward the sun where spaces\nneed it, and away where they don’t.", "墙体在需要阳光的空间折向阳光，\n不需要的地方则背向阳光。"]], [38.2, ["The folds rise over the entrance, then deform\ninto a face that opens views inside.", "入口上方的折墙抬起，\n再变形为打开室内视线的立面。"]], [43.0, ["A beacon on the corner of Forbes and Craig\nthat draws theatregoers inside.", "在 Forbes 与 Craig 路口成为灯塔，\n吸引观众走进来。"]]]]
    ],
    photos: [[0.8, 2.6, "function.jpg", ["Function", "功能分布"]], [3.1, 5.0, "sunlight.jpg", ["Sunlight analysis", "日照分析"]], [8.2, 13.4, "program.jpg", ["Program diagram", "功能分析图"], 520], [18.0, 21.2, "precedent-obliques.jpg", ["Elevation obliques: selected variation", "立面斜轴测：选定方案"]], [25.0, 29.8, "theatre-circulation.jpg", ["Circulation diagram", "流线分析图"], 520], [32.4, 34.9, "long-section-crop.jpg", ["Long section", "长剖面"], 300, 420, true], [40.4, 42.4, "model-2.jpg", ["Final model", "最终模型"]]]
  },
  canopy: {
    accent: "#3e6a45", end: { src: "aerial.jpg", at: 37.7, y: 0.5 }, view: canopyView, labels: LABELS,
    parts: [
      [0, ["Unfold a drawing", "展开一张图"], [[0, ["The field drawing unfolds the walls\nof two precedents.", "场域图把两个先例的\n墙一一展开。"]], [3.2, ["The field model: zigzagging walls and columns\nthat dissolve into columns alone.", "场域模型：曲折的墙和柱\n逐渐消解为只剩柱子。"]], [7.4, ["Test massings set program blocks in its voids,\nbut the two barely engaged.", "体量测试把功能块放进它的空隙，\n但两者几乎没有咬合。"]]]],
      [11.6, ["Parti 1: on the site", "构思 1：放到场地上"], [[11.6, ["The same field model is placed on the site,\nbetween the street and Frick Park.", "把同一个场域模型放到场地上，\n位于街道与 Frick 公园之间。"]], [13.8, ["The program divides into public and private\nalong the roads and paths.", "功能沿道路和小径\n划分为公共和私密。"]], [16.5, ["Apertures directed into Frick Park.", "开口朝向 Frick 公园。"]]]],
      [18.7, ["Parti 2: the roof drops", "构思 2：屋顶落下"], [[18.7, ["The steep slope allows stepped construction\nthat brings light into every level.", "陡坡让建筑层层跌落，\n把光带进每一层。"]], [20.8, ["The mesh and its columns become the roof,\ncascading down into the forest.", "网格和它的柱子成为屋顶，\n层层下落、伸入树林。"]], [22.6, ["The roof’s triangles carry into\nthe grass and paths.", "屋顶的三角形延续到\n草地和小路上。"]]]],
      [24.3, ["How people move", "人如何行走"], [[24.3, ["The first floor is public, and the program\nbecomes more private the further down it goes.", "一层是公共功能，\n越往下功能越私密。"]], [27.4, ["Public and student routes in red,\nservice routes in blue.", "红色是公共与学生路线，\n蓝色是服务路线。"]]]],
      [30.2, ["A timber canopy", "木结构顶棚"], [[30.2, ["Cross-laminated timber under an ETFE\nfoil roof that lets sunlight through.", "正交胶合木，\n屋顶为透光的 ETFE 膜。"]], [33.6, ["Passive solar strategies keep it warm\nin winter and cool in summer.", "被动式太阳能策略\n让室内冬暖夏凉。"]]]]
    ],
    photos: [[5.0, 6.8, "field-model.jpg", ["Field model", "场域模型"]], [9.8, 11.2, "topo-1.jpg", ["Test massing on the site", "场地上的体量测试"]], [13.2, 16.6, "parti-1.jpg", ["Parti 1", "构思 1"], 440], [19.4, 22.3, "parti-2.jpg", ["Parti 2", "构思 2"], 440], [26.0, 29.4, "circulation.jpg", ["Circulation diagram", "流线分析图"], 520], [34.0, 36.4, "solar.jpg", ["Passive solar strategy", "被动式太阳能策略"], 440]]
  }
};

export const ARCH = { koshi: { seconds: 40.2 }, theatre: { seconds: 50.5 }, canopy: { seconds: 40.0 } };

// A print of the real photograph, uncovered from its top edge.
const Print = ({ from, to, src, label, tall = 300, wide = 366, low }) => {
  const t = useT();
  if (t < from || t > to + 0.5) return null;
  const open = tw(t, from, from + 0.7, 100, 0, inOut), close = tw(t, to, to + 0.45, 0, 100, inOut);
  return (
    <div style={{ position: "absolute", right: 48, ...(low ? { bottom: 26 } : { top: 44 }), background: "#fff", padding: 9, clipPath: `inset(${close}% 0 ${open}% 0)` }}>
      <Img src={staticFile(`arch/${src}`)} style={{ display: "block", maxWidth: wide, maxHeight: tall, height: "auto", width: "auto" }} />
      <div style={{ padding: "9px 3px 1px", fontFamily: FONT, fontSize: 23, fontWeight: 560, lineHeight: 1.25, whiteSpace: "pre", color: INK }}>{label}</div>
    </div>
  );
};

// A name set on the model, following the point it belongs to.
const Tag = ({ from, to, text, side, point }) => {
  const t = useT();
  if (t < from || t > to) return null;
  const [x, y] = point(), seen = Math.min(tw(t, from, from + 0.3, 0, 1, out), tw(t, to - 0.3, to, 1, 0, soft));
  return <div style={{ position: "absolute", left: x, top: y, transform: side === "left" ? "translate(calc(-100% - 12px), -50%)" : "translate(-50%, -50%)", padding: "5px 11px 6px", background: PAPER, border: `1.5px solid ${INK}`, whiteSpace: "nowrap", fontFamily: FONT, fontSize: 25, lineHeight: 1.2, fontWeight: 600, color: INK, opacity: seen }}>{text}</div>;
};

// Progress as a drawing's scale bar: one length for each part, filled as it passes.
const ScaleBar = ({ parts, seconds, accent }) => {
  const t = useT();
  const w = 288 / parts.length;
  return (
    <div style={{ position: "absolute", right: 48, top: 76, width: 288, height: 13 }}>
      {parts.map(([a], i) => {
        const b = parts[i + 1]?.[0] ?? seconds, p = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return (
          <div key={a} style={{ position: "absolute", left: i * w, top: 0, width: w, height: 13, boxSizing: "border-box", border: `1.5px solid ${INK}`, marginLeft: i ? -1.5 * i : 0 }}>
            <div style={{ height: "100%", width: `${p * 100}%`, background: i % 2 ? accent : INK }} />
          </div>
        );
      })}
    </div>
  );
};

export const ArchFilm = ({ id }) => {
  const t = useT();
  const zh = React.useContext(LangContext) === "zh" ? 1 : 0;
  const { accent, end, parts, photos, labels, view } = stories[id];
  const { seconds } = ARCH[id];
  const real = tw(t, end.at, end.at + 1.1, 0, 1, soft), push = tw(t, end.at + 0.9, seconds, 1, 1.018, soft);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: PICTURE, overflow: "hidden" }}>
        <OffthreadVideo muted src={staticFile(`arch/plate-${id}.mp4`)} style={{ display: "block", width: W, height: PICTURE }} />
        {real > 0 && <Img src={staticFile(`arch/${end.src}`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${end.y * 100}%`, opacity: real, transform: `scale(${push})` }} />}
        {photos.map(([from, to, src, label, tall, wide, low]) => <Print key={src} from={from} to={to} src={src} label={label[zh]} tall={tall} wide={wide} low={low} />)
        }{labels && labels.map(([from, to, text, where, side]) => <Tag key={text[0] + from} from={from} to={to} text={text[zh]} side={side} point={() => project(view(t), where(t))} />)}
      </div>
      <div style={{ position: "absolute", left: 0, top: PICTURE, width: W, height: 1080 - PICTURE, background: PAPER, borderTop: `2px solid ${INK}`, boxSizing: "border-box", overflow: "hidden" }}>
        {parts.map(([a, name], i) => { const b = parts[i + 1]?.[0]; return t < a || (b && t > b + 0.45) ? null : <Type key={a} at={a === 0 ? -0.6 : a + 0.12} until={b ? b - 0.35 : undefined} x={48} y={89} align="left" size={58} weight={620} color={INK} width={760} gap={0.04}>{name[zh]}</Type>; })}
        <div style={{ position: "absolute", left: 800, top: 40, width: 1.5, height: 98, background: "rgba(29,29,26,.28)" }} />
        {parts.flatMap(([, , lines], i) => lines.map(([a, text], n) => {
          const b = lines[n + 1]?.[0] ?? parts[i + 1]?.[0];
          if (t < a || (b && t > b)) return null;
          const on = a === 0 ? 1 : tw(t, a + 0.25, a + 0.75, 0, 1, out), off = b ? tw(t, b - 0.3, b - 0.02, 1, 0, soft) : 1;
          return <div key={a} style={{ position: "absolute", left: 836, top: 89, transform: "translateY(-50%)", whiteSpace: "pre", fontFamily: FONT, fontSize: zh ? 32 : 33, lineHeight: 1.36, fontWeight: 500, letterSpacing: zh ? 0 : "-0.01em", color: SOFT, opacity: Math.min(on, off) }}>{text[zh]}</div>;
        }))}
        <ScaleBar parts={parts} seconds={seconds} accent={accent} />
      </div>
    </AbsoluteFill>
  );
};
