// Tiny procedural pixel-art renderer.
// All drawing happens in "virtual" pixel units; the canvas context is scaled by
// an integer factor and the <canvas> element is CSS-upscaled with
// image-rendering: pixelated, so everything stays crisp at any display size.

export type Sprite = { w: number; h: number; rows: string[] };
export type Palette = Record<string, string>;

/** Build a sprite from rows of single-char palette keys ('.' / ' ' = transparent). */
export function makeSprite(rows: string[]): Sprite {
  const w = rows[0]?.length ?? 0;
  for (const r of rows) {
    if (r.length !== w) {
      throw new Error(`makeSprite: inconsistent row width ${r.length} (expected ${w})`);
    }
  }
  return { w, h: rows.length, rows };
}

/** Fill a rectangle in virtual pixel units (coords snapped to the pixel grid). */
export function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

/** Draw a sprite grid with its top-left at (ox, oy) in virtual units. */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  spr: Sprite,
  palette: Palette,
  ox: number,
  oy: number,
) {
  for (let y = 0; y < spr.rows.length; y++) {
    const row = spr.rows[y];
    for (let x = 0; x < spr.w; x++) {
      const ch = row[x];
      if (ch === "." || ch === " ") continue;
      const color = palette[ch];
      if (!color) continue;
      px(ctx, ox + x, oy + y, 1, 1, color);
    }
  }
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

/** Linearly interpolate between two #rrggbb colors. t = 0 -> a, t = 1 -> b. */
export function lerpColor(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(lerp(ca[0], cb[0], t));
  const g = Math.round(lerp(ca[1], cb[1], t));
  const bl = Math.round(lerp(ca[2], cb[2], t));
  return `rgb(${r},${g},${bl})`;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
};
