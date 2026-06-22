// Palettes + grid sprites for the cozy desk scene.
// Scene shapes (desk, walls, monitor) are drawn as rects in the component for
// easy animation; richer props live here as pixel grids.

import { makeSprite, type Palette } from "./render";

// --- Day / night ambient colors (interpolated for a smooth theme transition) ---
export const DAY = {
  wallTop: "#f3d9c0",
  wallBottom: "#e7c2a6",
  floor: "#caa06f",
  floorEdge: "#a87c4d",
  sky: "#8fd3ff",
  skyLow: "#cdeeff",
  orb: "#fff3b0", // sun
  orbGlow: "#ffe27a",
  cloud: "#ffffff",
  star: "#8fd3ff",
  ambient: "#fff4e0",
};

export const NIGHT = {
  wallTop: "#2a2740",
  wallBottom: "#3a3152",
  floor: "#3b2f4a",
  floorEdge: "#241c30",
  sky: "#10162e",
  skyLow: "#1d2748",
  orb: "#f6f1d5", // moon
  orbGlow: "#cfd6ff",
  cloud: "#3a4673",
  star: "#fdf6c9",
  ambient: "#23203a",
};

export type Ambient = typeof DAY;

// Fixed palette shared by the grid sprites below.
export const PIX: Palette = {
  // outline / shadow
  x: "#241a14",
  // hair
  h: "#2b1a10",
  H: "#3d281a",
  // skin
  S: "#e8b27d",
  s: "#cf9460",
  // eyes / mouth
  e: "#241a14",
  M: "#a85b4b",
  // shirt
  c: "#3b7dd8",
  C: "#2b5fa6",
  // plant
  p: "#cd6a3c",
  P: "#a04c28",
  l: "#5cc070",
  L: "#3a9152",
  // poster
  f: "#9a7d52",
  k: "#9fd6f5",
  o: "#ffe89a",
  m: "#7a8f5a",
  g: "#5c7a3e",
};

// Character: head + torso, facing the viewer. Arms are drawn separately so they
// can wave. 16 wide x 20 tall.
export const CHAR = makeSprite([
  "................",
  "....hhhhhhhh....",
  "...hhhhhhhhhh...",
  "..hhSSSSSSSShh..",
  "..hSSSSSSSSSSh..",
  "..hSSeSSSSeSSh..",
  "..hSSSSSSSSSSh..",
  "..hSSSMMMMSSSh..",
  "...sSSSSSSSSs...",
  "....SSSSSSSS....",
  ".....SSSSSS.....",
  "....cccccccc....",
  "...cccccccccc...",
  "..cccccccccccc..",
  "..cCccccccccCc..",
  "..cCccccccccCc..",
  "..cCccccccccCc..",
  "..cccccccccccc..",
  "..cccccccccccc..",
  "..cccccccccccc..",
]);

// Potted plant. 14 wide x 16 tall.
export const PLANT = makeSprite([
  "......ll......",
  "....llLLll....",
  "...lLLLLLLl...",
  "..llLLllLLll..",
  "..lLLLLLLLLl..",
  "...lLLLLLLl...",
  "....lLLLl.....",
  ".....llll.....",
  "......pp......",
  ".....pppp.....",
  "....pppppp....",
  "....pppppp....",
  "....pPPPPp....",
  "....pPPPPp....",
  ".....pPPp.....",
  "......pp......",
]);

// Framed wall art (little sunset + mountains). 18 wide x 14 tall.
export const POSTER = makeSprite([
  "ffffffffffffffffff",
  "fkkkkkkkkkkkkkkkkf",
  "fkkkkkokkkkkkkkkkf",
  "fkkkkokokkkkkkkkkf",
  "fkkkkkokkkkkkkkkkf",
  "fkkkkkkkkkkkkkkkkf",
  "fkkkkkkkkmkkkkkkkf",
  "fkkkkkkkmmmkkkkkkf",
  "fkkkkkkmmmmmkkkkkf",
  "fkkkkkgmmmmmgkkkkf",
  "fkkkggggmmmgggkkkf",
  "fggggggggggggggggf",
  "fggggggggggggggggf",
  "ffffffffffffffffff",
]);
