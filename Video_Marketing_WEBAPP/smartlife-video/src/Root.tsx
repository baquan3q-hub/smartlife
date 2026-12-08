import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./timeline";
import { SmartLifeLaunch } from "./Video";
import { AD30_FRAMES, SmartLifeAd30 } from "./ad30/SmartLifeAd30";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SmartLifeLaunch" component={SmartLifeLaunch} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="SmartLifeAd30" component={SmartLifeAd30} durationInFrames={AD30_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
