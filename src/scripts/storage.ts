import type { BadgeVariant } from "../../";
import { presets } from "./badges";

const id = "withlovebyhuman__currentBadgeConf";

export const current: BadgeVariant = {
  ... presets.dark,
  ... JSON.parse(localStorage.getItem(id) ?? "{}"),
};

export function save() {
  localStorage.setItem(
    "withlovebyhuman__currentBadgeConf",
    JSON.stringify(current),
  );
}
