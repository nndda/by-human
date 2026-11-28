import type { FrameOptions } from "imagescript";
import { rasterize } from "./svg";

export default function(svg: SVGSVGElement) {
  const
    duration = parseFloat(
      svg
        .getElementsByTagName("animate")[0]
        .getAttribute("dur")
    )
  , width = parseInt(svg.getAttribute("width"))
  , height = parseInt(svg.getAttribute("height"))

  , framesTotal = duration * 24
  , frameOptions: FrameOptions = {
      duration: ( duration / framesTotal ) * 1000,
    }
  ;

  async function forEachFrame(cb: (
    rasterizedSVG: Blob,
    frame: number,
  ) => Promise<void>) {
    svg.pauseAnimations();
    svg.setCurrentTime(0);

    for (
      let frame = 0;
      frame <= framesTotal;
      frame++
    ) {
      svg.setCurrentTime((frame / framesTotal) * duration);

      await cb(await rasterize(svg), frame);
    }
  }

  return {
    duration,
    framesTotal,
    width, height,

    forEachFrame,
    frameOptions,
  }
}
