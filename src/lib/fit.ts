/** How BridgeX looks and reads on this device. Kept in a cookie, so it works before anyone signs up. */
export const FIT_COOKIE = "bx_fit";

export const fitOptions = {
  size: [["100", "Standard"], ["125", "Large"], ["150", "Larger"], ["200", "Largest"]],
  colour: [["auto", "Same as my device"], ["light", "Light"], ["dark", "Dark"], ["yellow", "Yellow on black"]],
  space: [["normal", "Standard"], ["wide", "More space between lines and words"]],
  motion: [["auto", "Same as my device"], ["none", "No movement"]],
  listen: [["off", "Hide it"], ["on", "Show a button that reads the page aloud"]],
} as const;

export type FitKey = keyof typeof fitOptions;
export type Fit = Record<FitKey, string>;
const keys = Object.keys(fitOptions) as FitKey[];

/** Anything unknown falls back to the first option, so an old or edited cookie can't break a page. */
export function readFit(raw: string | undefined): Fit {
  const given = new URLSearchParams(raw ?? "");
  return Object.fromEntries(keys.map((k) => [k, fitOptions[k].some(([id]) => id === given.get(k)) ? given.get(k)! : fitOptions[k][0][0]])) as Fit;
}

export const writeFit = (fit: Fit) => new URLSearchParams(fit).toString();
