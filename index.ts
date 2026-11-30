import fs from "fs";
import { optimize, type Config } from "svgo";

import { HumanThingsAll } from "./svg/dev/human";

export interface BadgeVariant {
  text: typeof HumanThingsAll[number],
  bgColor: string,
  textColor: {
    made: string,
    withLove: string,
    byHuman: string,
  },
}

if (process.argv.includes("--build")) {

  const
    variants: Record<string, BadgeVariant> = {

      light: {
        text: "Made",
        bgColor: "#f6f6f6",
        textColor: {
          made: "#0d0e12",
          withLove: "#a60638",
          byHuman: "#724c0a",
        },
      },

      dark: {
        text: "Made",
        bgColor: "#0d0e12",
        textColor: {
          made: "#eaeaea",
          withLove: "#ff6797",
          byHuman: "#f5cf0e",
        },
      },

    }
  , svgoConf: Config = {
      multipass: true,
    }
  ;

  for (const base of [
    "base",
    "base.88x31",
  ]) {
    const
      svgBaseStr = fs.readFileSync("./svg/" + base + ".svg", { encoding: "utf8" })
    , pref = base.split(".")[1]
    , prefName = (pref ? pref + "." : "")
    ;

    fs.writeFileSync(
      "./package/dist/" + prefName + "template" + ".svg",
      optimize(
        svgBaseStr.replace(/<svg/, `<svg id="badge-template"`),
        svgoConf,
      ).data,
    );

    for (const variant in variants) {
      const
        data = variants[variant]!
      , svgVariant = svgBaseStr
          // lord forgive me
          .replace("{textcontent}", data.text)
          .replaceAll("{bgColor}", data.bgColor)
          .replaceAll("{textColor_made}", data.textColor.made)
          .replaceAll("{textColor_withLove}", data.textColor.withLove)
          .replaceAll("{textColor_byHuman}", data.textColor.byHuman)
      ;

      fs.writeFileSync(
        "./package/dist/" + prefName + variant + ".svg",
        optimize(svgVariant, svgoConf).data,
      );
    }
  }
}
