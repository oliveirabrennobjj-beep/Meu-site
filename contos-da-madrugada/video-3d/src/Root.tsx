import React from "react";
import { Composition } from "remotion";
import { Poste13, TOTAL_FRAMES } from "./Video";
import { FPS } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Poste13" component={Poste13} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
  </>
);
