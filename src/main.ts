import type { BadgeVariant } from "../";

import badgeTemplateDefault from "./template.svg?raw";
import badgeTemplate88x31 from "./88x31.template.svg?raw";

import { strReplace, saveFile } from "./scripts/util";

import { serialize } from "./scripts/svg";
import converter from "./scripts/converter";

import { HumanThings, HumanThingsAll } from "../svg/dev/human";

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
      },

      text: d.getElementById("badge-text-select") as HTMLSelectElement,

    } as const
  ;

  for (const kind in HumanThings) {
    const optGroup = d.createElement("optgroup");
    optGroup.label = kind;

    for (const stuff of HumanThings[kind]) {
      const opt = d.createElement("option");
      opt.textContent = stuff;
      opt.value = stuff;

      optGroup.appendChild(opt);
    }

    inputs.text.appendChild(optGroup);
  }

  inputs.text.value = currentBadgeConf.text;

  inputs.text.addEventListener("change", () => {
    currentBadgeConf.text = inputs.text.value as typeof HumanThingsAll[number];
    updateCurrentBadge();
  });

  function getCurrentSVG() {
    return previewContEl.querySelector("svg") as unknown as SVGSVGElement;
  }

  function responsiviziseifyifySVG() {
    const
      svg = getCurrentSVG()
                                         // kinda dum
    , width = getCurrentBadgeStyle() === "88x31" ? "88" : (Math.ceil(
        svg.getElementsByTagName("text")[0].getBBox().width
        + 19 // right padding
      ).toString())
    ;

    svg.setAttribute("width", width);
    svg.setAttribute(
      "viewBox",
      svg
        .getAttribute("viewBox")
        .replace(/0 0 \d+ (\d+)/, "0 0 " + width + " $1")
      ,
    );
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
        "{textcontent}": currentBadgeConf.text,
        "{bgcolor}": currentBadgeConf.bgColor,
        "{textcolor_made}": currentBadgeConf.textColor.made,
        "{textcolor_withlove}": currentBadgeConf.textColor.withLove,
        "{textcolor_byhuman}": currentBadgeConf.textColor.byHuman,
      });

      responsiviziseifyifySVG();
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

      inputs.text.value = currentBadgeConf.text;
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
