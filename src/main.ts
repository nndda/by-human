import { HumanThings, HumanThingsAll } from "../svg/dev/human";
import { badges, presets } from "./scripts/badges";
import { current, save } from "./scripts/storage";
import { elId, strReplace, saveFile } from "./scripts/util";
import { serialize, responsiviziseifyify } from "./scripts/svg";
import converter from "./scripts/converter";

window.addEventListener("DOMContentLoaded", async () => {
  const
    d = document
  , savingIndicator = elId("saving-indicator")
  , previewContEl = elId("preview-container-svg")

  , inputs = {
      bgColor: elId<HTMLInputElement>("color-bg"),

      textColor: {
        made: elId<HTMLInputElement>("color-text-made"),
        withLove: elId<HTMLInputElement>("color-text-with-love"),
        byHuman: elId<HTMLInputElement>("color-text-by-human"),
      },

      style: {
        default: elId<HTMLInputElement>("style-default"),
        "88x31": elId<HTMLInputElement>("style-8831"),
      },

      text: elId<HTMLInputElement>("badge-text-select"),
      textCustom: elId<HTMLInputElement>("badge-text-custom"),

    } as const
  ;

  const optHumanThingCustom = d.createElement("option");
  optHumanThingCustom.textContent = "(Custom text)";
  optHumanThingCustom.value = "custom";
  inputs.text.appendChild(optHumanThingCustom);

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

  inputs.text.value = (HumanThingsAll as string[]).includes(current.text)
    ? current.text
    : "custom"
  ;

  function badgeTextUpdate() {
    const val = inputs.text.value;

    current.text = val === "custom"
      ? inputs.textCustom.value
      : val
    ;

    updateCurrentBadge();
  }

  inputs.text.addEventListener("change", badgeTextUpdate);
  inputs.textCustom.addEventListener("input", () => {
    inputs.text.value = "custom";
    badgeTextUpdate();
  });

  function getCurrentSVG() {
    return previewContEl.querySelector("svg") as unknown as SVGSVGElement;
  }

  for (const styleInput of Object.values(inputs.style)) {
    styleInput.addEventListener("input", () => {
      updateCurrentBadge();
    });
  }

  function updateCurrentBadge() {
    requestAnimationFrame(() => {
      previewContEl.innerHTML = strReplace(
        badges[
          (
            d.querySelector(`input[name="badge-style"]:checked`) as HTMLInputElement
          )?.value ?? "default"
        ].template,
        {
          "{textcontent}": current.text,
          "{bgcolor}": current.bgColor,
          "{textcolor_made}": current.textColor.made,
          "{textcolor_withlove}": current.textColor.withLove,
          "{textcolor_byhuman}": current.textColor.byHuman,
        },
      );

      responsiviziseifyify(
        getCurrentSVG(),
        inputs.style["88x31"].checked
          ? 88
          : undefined
        ,
      );
    });

    save();
  }

  const
    presetButtonsContainer = d
      .getElementById("preset-buttons")
  ;
  for (const preset in presets) {
    const btn = d.createElement("button");
    btn.textContent = preset;
    btn.addEventListener("click", () => {
      const currentText = inputs.text.value as typeof HumanThingsAll[number];

      Object.assign(current, presets[preset]);

      current.text = currentText;

      inputs.text.value = current.text;
      inputs.bgColor.value = current.bgColor;
      inputs.textColor.made.value = current.textColor.made;
      inputs.textColor.byHuman.value = current.textColor.byHuman;
      inputs.textColor.withLove.value = current.textColor.withLove;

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
    dlButtonsContainerPlace =
      elId("download-buttons")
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
  inputs.bgColor.value = current.bgColor;
  inputs.bgColor.addEventListener("input", () => {
    current.bgColor = inputs.bgColor.value;
    updateCurrentBadge();
  });

  inputs.textColor.made.value = current.textColor.made;
  inputs.textColor.made.addEventListener("input", () => {
    current.textColor.made = inputs.textColor.made.value;
    updateCurrentBadge();
  });

  inputs.textColor.withLove.value = current.textColor.withLove;
  inputs.textColor.withLove.addEventListener("input", () => {
    current.textColor.withLove = inputs.textColor.withLove.value;
    updateCurrentBadge();
  });

  inputs.textColor.byHuman.value = current.textColor.byHuman;
  inputs.textColor.byHuman.addEventListener("input", () => {
    current.textColor.byHuman = inputs.textColor.byHuman.value;
    updateCurrentBadge();
  });

  updateCurrentBadge();

  d.body.classList.add("loaded")

});
