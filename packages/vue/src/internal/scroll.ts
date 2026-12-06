import { svg } from "./svg";

/** How far past the edge, in px, until the backdrop under it is as soft as it gets (WebKit). */
const REACH = 24;
/** The blur at the very top, as a standard deviation: this much of the band's depth, and never past the most. */
const PER = 0.25;
const MOST = 12;
// One blur laid over the last, from the least to the most: each is of the
// picture itself, this much of the blur at the top, and takes the band down
// to where it ends, fading out over its lowest part, so the blur lessens all
// the way down to none at the band's foot. (Each of the picture, not of the
// blur before it: a filter works out again whatever is read twice, and each
// would be read by the next both to blur it and to lay over it.)
const STAGES: [share: number, end: number][] = [
  [0.15, 1],
  [0.34, 0.8],
  [0.6, 0.6],
  [1, 0.4],
];

// How much of the picture a blur takes, down the band, as the alpha of a
// picture a filter can read. A bitmap, which is drawn once and then only
// stretched: one written as SVG is drawn again, at its new size, on every
// frame the view's size changes, as it does beside a sidebar sliding away.
const ramps = new Map<number, string>();
/** `up` is the same turned over, for a band at the foot. */
function ramp(end: number, up = false): string {
  const key = up ? -end : end;
  let url = ramps.get(key);
  if (url === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 64;
    const context = canvas.getContext("2d");
    if (!context) return "";
    const fade = up ? context.createLinearGradient(0, canvas.height, 0, 0) : context.createLinearGradient(0, 0, 0, canvas.height);
    fade.addColorStop(Math.max(0, end - 0.4), "#000");
    fade.addColorStop(end, "transparent");
    context.fillStyle = fade;
    context.fillRect(0, 0, 1, canvas.height);
    url = canvas.toDataURL();
    ramps.set(key, url);
  }
  return url;
}

// Glass is see-through, so there's nothing behind the text for a blurred
// backdrop to cover it with: the blurred copy is drawn over the sharp one,
// which shows on through it. So the text itself is blurred, by a filter that
// blurs it more the nearer the top it is. The filter never changes while its
// view scrolls, which a browser can draw without stopping.
export function soften(id: string, foot = false): { filter: SVGElement; fit(band: number, width: number, under?: number, height?: number): void } {
  const filter = svg("filter", { id, x: 0, y: 0, width: "100%", height: "100%", "color-interpolation-filters": "sRGB" });
  // One band: the blurs over it, and what's left of the picture outside it.
  // Everything but its last step is worked out over the band alone.
  const band = (from: string, up: boolean) => {
    const name = up ? "foot" : "";
    const parts: SVGElement[] = [];
    const blurs: SVGElement[] = [];
    const boxed = (kind: string, attributes: Record<string, string | number>) => {
      const part = svg(kind, { x: 0, y: 0, ...attributes });
      parts.push(part);
      return part;
    };
    let last = "SourceGraphic";
    STAGES.forEach(([, end], at) => {
      const blur = boxed("feGaussianBlur", { in: "SourceGraphic", stdDeviation: 0, result: `${name}blurred${at}` });
      blurs.push(blur);
      filter.append(
        boxed("feImage", { href: ramp(end, up), preserveAspectRatio: "none", result: `${name}ramp${at}` }),
        blur,
        boxed("feComposite", { in: `${name}blurred${at}`, in2: `${name}ramp${at}`, operator: "in", result: `${name}more${at}` }),
        boxed("feComposite", { in: last, in2: `${name}ramp${at}`, operator: "out", result: `${name}less${at}` }),
        boxed("feComposite", {
          in: `${name}more${at}`,
          in2: `${name}less${at}`,
          operator: "arithmetic",
          k1: 0,
          k2: 1,
          k3: 1,
          k4: 0,
          result: `${name}soft${at}`,
        }),
      );
      last = `${name}soft${at}`;
    });
    filter.append(
      boxed("feFlood", { "flood-color": "#000", result: `${name}band` }),
      svg("feComposite", { in: from, in2: `${name}band`, operator: "out", result: `${name}sharp` }),
      svg("feComposite", { in: last, in2: `${name}sharp`, operator: "arithmetic", k1: 0, k2: 1, k3: 1, k4: 0, result: `${name}done` }),
    );
    return (depth: number, width: number, y: number) => {
      for (const part of parts) {
        part.setAttribute("y", String(y));
        part.setAttribute("width", String(width));
        part.setAttribute("height", String(depth));
      }
      const most = Math.min(MOST, depth * PER);
      blurs.forEach((blur, at) => blur.setAttribute("stdDeviation", String(Math.round(most * STAGES[at]![0] * 100) / 100)));
    };
  };
  const top = band("SourceGraphic", false);
  // What lies over its foot softens what's under it the same way, turned over.
  const bottom = foot ? band("done", true) : undefined;
  return {
    filter,
    fit(depth, width, under = 0, height = 0) {
      top(depth, width, 0);
      bottom?.(under, width, Math.max(0, height - under));
    },
  };
}

/** The px past the edge at which a backdrop is as soft as it gets. */
export { REACH };
