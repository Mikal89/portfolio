import React from "react";
import { Composition, registerRoot } from "remotion";
import { FPS, H, LangContext, W } from "./kit.jsx";
import { Nio, NIO } from "./Nio.jsx";
import { Noteful, NOTEFUL } from "./Noteful.jsx";
import { MotionMend, MOTIONMEND } from "./MotionMend.jsx";
import { Bumble, BUMBLE } from "./Bumble.jsx";
import { Plate } from "./arch/Plate.jsx";
import { PLATES } from "./arch/plates.js";
import { ARCH, ArchFilm } from "./arch/ArchFilm.jsx";
import { H as PLATE_H } from "./arch/studio.js";

const films = { nio: [Nio, NIO], noteful: [Noteful, NOTEFUL], motionmend: [MotionMend, MOTIONMEND], bumble: [Bumble, BUMBLE],
  "koshi-tappu": [() => <ArchFilm id="koshi" />, ARCH.koshi], "folding-light": [() => <ArchFilm id="theatre" />, ARCH.theatre], "cascading-canopy": [() => <ArchFilm id="canopy" />, ARCH.canopy] };

// The 3D in the architecture films, without type: rendered first, then used by both languages.
const plates = Object.entries(PLATES).map(([id, { build, seconds }]) => (
  <Composition key={id} id={`plate-${id}`} width={W} height={PLATE_H} fps={FPS} durationInFrames={Math.round(seconds * FPS)} component={() => <Plate build={build} />} />
));

const Root = () => [...plates, ...Object.entries(films).flatMap(([id, [Film, info]]) =>
  ["en", "zh"].map((lang) => (
    <Composition key={id + lang} id={`${id}-${lang}`} width={W} height={H} fps={FPS} durationInFrames={Math.round(info.seconds * FPS)}
      component={() => <LangContext.Provider value={lang}><Film /></LangContext.Provider>} />
  )))];
registerRoot(Root);
