import type { BadgeVariant } from "../";

import badgeTemplateDefault from "../package/dist/template.svg?raw";
import badgeTemplate88x31 from "../package/dist/88x31.template.svg?raw";

import { strReplace, saveFile } from "./scripts/util";

import { serialize } from "./scripts/svg";
import converter from "./scripts/converter";

window.addEventListener("DOMContentLoaded", async () => {
  const
    d = document
  , savingIndicator = d.getElementById("saving-indicator")
  , previewContEl = d.getElementById("preview-container-svg")!

  , badges = {

      default: {
        template: badgeTemplateDefault,
      },

      "88x31": {
        template: badgeTemplate88x31,
      },

    } as const

  , presets: Record<string, BadgeVariant> = {

      light: {
        bgColor: "#f6f6f6",
        textColor: {
          made: "#0c0c09",
          withLove: "#a60638",
          byHuman: "#724c0a",
        },
      },

      dark: {
        bgColor: "#0c0c09",
        textColor: {
          made: "#eaeaea",
          withLove: "#ff6797",
          byHuman: "#f5cf0e",
        },
      },

    } as const

  , savedConf: Partial<BadgeVariant> = JSON.parse(localStorage.getItem("withlovebyhuman__currentBadgeConf") ?? "{}")

  , currentBadgeConf: BadgeVariant = {
      ... presets.dark,
      ... savedConf,
    }

  , inputs = {
      bgColor: d.getElementById("color-bg") as HTMLInputElement,

      textColor: {
        made: d.getElementById("color-text-made") as HTMLInputElement,
        withLove: d.getElementById("color-text-with-love") as HTMLInputElement,
        byHuman: d.getElementById("color-text-by-human") as HTMLInputElement,
      },

      style: {
        default: d.getElementById("style-default") as HTMLInputElement,
        "88x31": d.getElementById("style-8831") as HTMLInputElement,
      }

    } as const
  ;

  function getCurrentSVG() {
    return d.getElementById("badge-template") as unknown as SVGSVGElement;
  }

  function getCurrentBadgeStyle() {
    const el = d.querySelector(`input[name="badge-style"]:checked`) as HTMLInputElement;
    if (el) return el.value as keyof typeof badges;
    return "default";
  }

  for (const styleInput of Object.values(inputs.style)) {
    styleInput.addEventListener("input", () => {
      updateCurrentBadge();
    });
  }

  function updateCurrentBadge() {
    requestAnimationFrame(() => {
      previewContEl.innerHTML = strReplace(badges[getCurrentBadgeStyle()].template, {
        "{bgcolor}": currentBadgeConf.bgColor,
        "{textcolor_made}": currentBadgeConf.textColor.made,
        "{textcolor_withlove}": currentBadgeConf.textColor.withLove,
        "{textcolor_byhuman}": currentBadgeConf.textColor.byHuman,
      });
    });

    localStorage.setItem(
      "withlovebyhuman__currentBadgeConf",
      JSON.stringify(
        currentBadgeConf,
      ),
    );
  }

  const
    presetButtonsContainer = d
      .getElementById("preset-buttons")
  ;
  for (const preset in presets) {
    const btn = d.createElement("button");
    btn.textContent = preset;
    btn.addEventListener("click", () => {
      Object.assign(currentBadgeConf, presets[preset]);

      inputs.bgColor.value = currentBadgeConf.bgColor;
      inputs.textColor.made.value = currentBadgeConf.textColor.made;
      inputs.textColor.byHuman.value = currentBadgeConf.textColor.byHuman;
      inputs.textColor.withLove.value = currentBadgeConf.textColor.withLove;

      updateCurrentBadge();
    });

    presetButtonsContainer.appendChild(btn);
  }

  interface Formats {
    [format: string] : {
      callback: Function,
    },
  }

  const
    formats: Formats = {
      SVG: {
        callback() {
          saveFile(serialize(getCurrentSVG(), true), "with-love-by-human");
        },
      },

      GIF: {
        async callback() {
          await converter.gif(getCurrentSVG());
        },
      },

      WebP: {
        async callback() {
          await converter.webp(getCurrentSVG());
        },
      },

      APNG: {
        async callback() {
          await converter.apng(getCurrentSVG());
        },
      },
    } as const

  ;

  const
    dlButtonsContainerPlace = d
      .getElementById("download-buttons")
      .getElementsByTagName("p")[0] // dum
  , dlButtons: HTMLButtonElement[] = []
  ;
  for (const format in formats) {
    const btn = d.createElement("button");
    btn.textContent = format;
    btn.addEventListener("click", async () => {
      downloading(true);
      await formats[format].callback();
      downloading(false);
    });

    dlButtonsContainerPlace.insertAdjacentElement("beforebegin", btn);
    dlButtons.push(btn);
  }

  savingIndicator.hidden = true;
  function downloading(disabled: boolean) {
    savingIndicator.hidden = !disabled;
    for (const btn of dlButtons) {
      btn.disabled = disabled;
    }
  }

  // TODO: heavens forgive me
  inputs.bgColor.value = currentBadgeConf.bgColor;
  inputs.bgColor.addEventListener("input", () => {
    currentBadgeConf.bgColor = inputs.bgColor.value;
    updateCurrentBadge();
  });

  inputs.textColor.made.value = currentBadgeConf.textColor.made;
  inputs.textColor.made.addEventListener("input", () => {
    currentBadgeConf.textColor.made = inputs.textColor.made.value;
    updateCurrentBadge();
  });

  inputs.textColor.withLove.value = currentBadgeConf.textColor.withLove;
  inputs.textColor.withLove.addEventListener("input", () => {
    currentBadgeConf.textColor.withLove = inputs.textColor.withLove.value;
    updateCurrentBadge();
  });

  inputs.textColor.byHuman.value = currentBadgeConf.textColor.byHuman;
  inputs.textColor.byHuman.addEventListener("input", () => {
    currentBadgeConf.textColor.byHuman = inputs.textColor.byHuman.value;
    updateCurrentBadge();
  });

  updateCurrentBadge();

  d.body.classList.add("loaded")

});
