import React from "react";
import { Composition, registerRoot } from "remotion";
import { FPS, H, LangContext, W } from "./kit.jsx";
import { Nio, NIO } from "./Nio.jsx";
import { Noteful, NOTEFUL } from "./Noteful.jsx";
import { MotionMend, MOTIONMEND } from "./MotionMend.jsx";
import { Bumble, BUMBLE } from "./Bumble.jsx";

const films = { nio: [Nio, NIO], noteful: [Noteful, NOTEFUL], motionmend: [MotionMend, MOTIONMEND], bumble: [Bumble, BUMBLE] };

const Root = () => Object.entries(films).flatMap(([id, [Film, info]]) =>
  ["en", "zh"].map((lang) => (
    <Composition key={id + lang} id={`${id}-${lang}`} width={W} height={H} fps={FPS} durationInFrames={Math.round(info.seconds * FPS)}
      component={() => <LangContext.Provider value={lang}><Film /></LangContext.Provider>} />
  )));
registerRoot(Root);
