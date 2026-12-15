import { layerShellClassName } from "./layer";

export const popupClassName =
  "rounded-sato-card border border-sato-line bg-sato-overlay p-1 text-sm text-sato-ink shadow-lg outline-none";

export const optionClassName =
  "flex cursor-pointer items-center gap-2 rounded-sato-sm px-2 py-1.5 text-sm text-sato-ink outline-none data-[highlighted]:bg-sato-tint data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50";

export const dialogShellClassName = layerShellClassName + " text-sm text-sato-ink shadow-lg outline-none";
export const dialogHeaderClassName = "relative shrink-0 py-2 ps-3 pe-12";
export const dialogCloseClassName = "absolute end-2 top-2";
