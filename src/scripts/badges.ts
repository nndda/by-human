import type { BadgeVariant } from "../..";

import badgeTemplateDefault from "../template.svg?raw";
import badgeTemplate88x31 from "../88x31.template.svg?raw";

export const

  badges = {

    default: {
      template: badgeTemplateDefault,
    },

    "88x31": {
      template: badgeTemplate88x31,
    },

  } as const

, presets: Record<string, BadgeVariant > = {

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

  } as const
;
