import { Animation, Image, } from "imagescript";
import { Blobify, removeRx, saveFile } from "./util";
import animation from "./animation";

export default function(
  encoder:
  // not a fan of this
    typeof Animation.gifEncoder
  | typeof Animation.webpEncoder
  | typeof Animation.apngEncoder
  ,
  blobifier: keyof typeof Blobify,
) {
  return async function(svg: SVGSVGElement) {
    const
      readdRx = removeRx(svg)

    , {

        width,
        height,

        forEachFrame,
        frameOptions,

      } = animation(svg)

    , enc = encoder(width, height, {
        loopCount: Infinity,
      })
    ;

    await forEachFrame(async (rasterizedSVG) => {

      await enc.add(
        await Image.decode(
          await rasterizedSVG.arrayBuffer(),
        ),

        frameOptions,
      );

    });

    saveFile(
      Blobify[blobifier](
        await enc.finish(),
      ),
      "with-love-by-human",
    );

    readdRx();
    svg.unpauseAnimations();
  };
}
