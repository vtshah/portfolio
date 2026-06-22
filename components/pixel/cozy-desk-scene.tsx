"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  px,
  drawSprite,
  lerp,
  clamp,
  lerpColor,
  rand,
  type Particle,
} from "./render";
import { DAY, NIGHT, PIX, CHAR, PLANT, POSTER, type Ambient } from "./sprites";
import { useKonami } from "./use-konami";

// Virtual scene resolution (drawn at SCALE, then CSS-upscaled crisply).
const VW = 200;
const VH = 128;
const SCALE = 4;

// Object anchors (virtual units). Grouped here so the scene is easy to tune.
const DESK_Y = 104;
const CHAR_X = 56;
const CHAR_Y = 64;
const MON_X = 100; // screen left
const MON_Y = 54;
const MON_W = 56;
const MON_H = 34;
const MUG_X = 80;
const PLANT_X = 166;
const PLANT_Y = 88;
const LAMP_X = 22;

type ObjId = "character" | "monitor" | "mug" | "plant" | "lamp";

const HIT: { id: ObjId; x: number; y: number; w: number; h: number }[] = [
  { id: "lamp", x: 20, y: 60, w: 30, h: 44 },
  { id: "character", x: 54, y: 62, w: 20, h: 44 },
  { id: "mug", x: 78, y: 90, w: 14, h: 16 },
  { id: "monitor", x: 96, y: 50, w: 64, h: 44 },
  { id: "plant", x: 164, y: 84, w: 20, h: 22 },
];

type Scene = {
  mx: number; // mouse normalized -1..1
  my: number;
  inside: boolean;
  hovered: ObjId | null;
  lampOn: boolean;
  monitorMode: number;
  waveUntil: number;
  jumpUntil: number;
  plantUntil: number;
  mugUntil: number;
  partyUntil: number;
  dayNight: number; // animated 0 (day) -> 1 (night)
  particles: Particle[];
  stars: { x: number; y: number; p: number }[];
  clouds: { x: number; y: number; w: number; speed: number }[];
  blinkUntil: number;
  nextBlink: number;
};

export function CozyDeskScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const themeRef = useRef(resolvedTheme);
  themeRef.current = resolvedTheme;
  const [reduced, setReduced] = useState(false);
  const reducedRef = useRef(false);
  reducedRef.current = reduced;

  const sceneRef = useRef<Scene | null>(null);
  if (!sceneRef.current) {
    sceneRef.current = {
      mx: 0,
      my: 0,
      inside: false,
      hovered: null,
      lampOn: true,
      monitorMode: 0,
      waveUntil: 0,
      jumpUntil: 0,
      plantUntil: 0,
      mugUntil: 0,
      partyUntil: 0,
      dayNight: resolvedTheme === "dark" ? 1 : 0,
      particles: [],
      stars: Array.from({ length: 26 }, () => ({
        x: rand(17, 62),
        y: rand(15, 52),
        p: Math.random() * Math.PI * 2,
      })),
      clouds: [
        { x: 24, y: 22, w: 12, speed: 0.12 },
        { x: 48, y: 32, w: 9, speed: 0.08 },
      ],
      blinkUntil: 0,
      nextBlink: 1500,
    };
  }

  useKonami(() => {
    const s = sceneRef.current!;
    if (reducedRef.current) return;
    s.partyUntil = performance.now() + 6500;
    burstConfetti(s);
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const container = containerRef.current!;
    const ctx = canvas.getContext("2d")!;
    canvas.width = VW * SCALE;
    canvas.height = VH * SCALE;

    const s = sceneRef.current!;

    const toVirtual = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        vx: ((clientX - rect.left) / rect.width) * VW,
        vy: ((clientY - rect.top) / rect.height) * VH,
        nx: ((clientX - rect.left) / rect.width) * 2 - 1,
        ny: ((clientY - rect.top) / rect.height) * 2 - 1,
      };
    };

    const hitTest = (vx: number, vy: number): ObjId | null => {
      for (const h of HIT) {
        if (vx >= h.x && vx <= h.x + h.w && vy >= h.y && vy <= h.y + h.h) return h.id;
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      const { vx, vy, nx, ny } = toVirtual(e.clientX, e.clientY);
      s.mx = clamp(nx, -1, 1);
      s.my = clamp(ny, -1, 1);
      s.inside = true;
      s.hovered = hitTest(vx, vy);
      canvas.style.cursor = s.hovered ? "pointer" : "default";
    };
    const onLeave = () => {
      s.inside = false;
      s.mx = 0;
      s.my = 0;
      s.hovered = null;
      canvas.style.cursor = "default";
    };
    const onDown = (e: PointerEvent) => {
      const { vx, vy } = toVirtual(e.clientX, e.clientY);
      const hit = hitTest(vx, vy);
      if (!hit) return;
      const now = performance.now();
      const motion = !reducedRef.current;
      switch (hit) {
        case "character":
          if (motion) {
            s.waveUntil = now + 1600;
            s.jumpUntil = now + 600;
          }
          break;
        case "monitor":
          s.monitorMode = (s.monitorMode + 1) % 3;
          break;
        case "mug":
          if (motion) {
            s.mugUntil = now + 1400;
            for (let i = 0; i < 8; i++) spawnSteam(s, MUG_X + 4, 94);
          }
          break;
        case "plant":
          if (motion) {
            s.plantUntil = now + 1400;
            for (let i = 0; i < 12; i++) spawnSparkle(s, PLANT_X + 7, PLANT_Y + 4);
          }
          break;
        case "lamp":
          s.lampOn = !s.lampOn;
          break;
      }
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    let raf = 0;
    let last = performance.now();
    let ambSteam = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(64, now - last);
      last = now;
      const motion = !reducedRef.current;

      // Animate day/night toward the active theme.
      const target = themeRef.current === "dark" ? 1 : 0;
      s.dayNight = lerp(s.dayNight, target, 1 - Math.pow(0.001, dt / 1000));

      // Idle blink scheduling.
      if (now > s.nextBlink) {
        s.blinkUntil = now + 130;
        s.nextBlink = now + rand(2200, 5200);
      }

      // Ambient steam from the mug.
      if (motion) {
        ambSteam += dt;
        if (ambSteam > 420) {
          ambSteam = 0;
          spawnSteam(s, MUG_X + 4, 94);
        }
      }

      const party = motion && now < s.partyUntil;
      if (party && Math.random() < 0.4) burstConfetti(s, 3);

      updateParticles(s, dt);

      draw(ctx, s, now, motion, party);
    };
    raf = requestAnimationFrame(frame);

    const ro = new ResizeObserver(() => {
      // Backing store is fixed; CSS handles responsive sizing. Nothing to do,
      // but keep the observer so future tweaks are easy.
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="pixel-scene-wrap">
      <canvas
        ref={canvasRef}
        className="pixel-scene"
        role="img"
        aria-label="Pixel-art scene of Vineet at a cozy desk with a glowing monitor, plant, coffee, and lamp"
      />
      <span className="sr-only">
        Interactive pixel-art scene. Move your mouse for depth, click the desk
        objects, toggle the theme for day and night.
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Particles
// ---------------------------------------------------------------------------

function spawnSteam(s: Scene, x: number, y: number) {
  s.particles.push({
    x: x + rand(-1.5, 1.5),
    y,
    vx: rand(-0.06, 0.06),
    vy: rand(-0.35, -0.22),
    life: 1,
    maxLife: rand(900, 1500),
    size: 1,
    color: "#e9e2d8",
    gravity: 0,
  });
}

function spawnSparkle(s: Scene, x: number, y: number) {
  const colors = ["#fff7c2", "#bff7c9", "#9be0ff"];
  s.particles.push({
    x,
    y,
    vx: rand(-0.5, 0.5),
    vy: rand(-0.7, -0.1),
    life: 1,
    maxLife: rand(600, 1100),
    size: 1,
    color: colors[(Math.random() * colors.length) | 0],
    gravity: 0.0008,
  });
}

function burstConfetti(s: Scene, n = 40) {
  const colors = ["#ff5d8f", "#ffd166", "#6ee7ff", "#9b8cff", "#7CFC9B"];
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x: rand(20, VW - 20),
      y: rand(-6, 30),
      vx: rand(-0.5, 0.5),
      vy: rand(0.2, 0.7),
      life: 1,
      maxLife: rand(1400, 2600),
      size: Math.random() < 0.4 ? 2 : 1,
      color: colors[(Math.random() * colors.length) | 0],
      gravity: 0.0015,
    });
  }
}

function updateParticles(s: Scene, dt: number) {
  const arr = s.particles;
  for (let i = arr.length - 1; i >= 0; i--) {
    const p = arr[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.life -= dt / p.maxLife;
    if (p.life <= 0 || p.y > VH + 4) arr.splice(i, 1);
  }
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

function blendAmbient(t: number): Ambient {
  const out = {} as Record<string, string>;
  for (const k in DAY) {
    out[k] = lerpColor((DAY as Record<string, string>)[k], (NIGHT as Record<string, string>)[k], t);
  }
  return out as Ambient;
}

function draw(
  ctx: CanvasRenderingContext2D,
  s: Scene,
  now: number,
  motion: boolean,
  party: boolean,
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, VW * SCALE, VH * SCALE);
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.imageSmoothingEnabled = false;

  const amb = blendAmbient(clamp(s.dayNight, 0, 1));
  const night = s.dayNight;

  // Parallax offsets (eased toward the mouse). Foreground moves more than bg.
  const maxShift = motion ? 2.6 : 0;
  const offX = -s.mx * maxShift;
  const offY = -s.my * maxShift * 0.6;
  const bob = motion ? Math.sin(now / 1400) * 0.8 : 0;

  // ---- Far layer ----
  ctx.save();
  ctx.translate(offX * 0.25, offY * 0.25);
  drawWall(ctx, amb, party, now);
  drawWindow(ctx, s, amb, now, night, motion);
  drawSprite(ctx, POSTER, PIX, 164, 14);
  drawShelf(ctx, amb);
  ctx.restore();

  // ---- Near layer ----
  ctx.save();
  ctx.translate(offX * 0.7, offY * 0.7 + bob);
  drawChair(ctx);
  drawCharacter(ctx, s, now, motion, party);
  drawDesk(ctx, amb);
  drawLamp(ctx, s);
  drawMug(ctx, s, now);
  drawMonitor(ctx, s, now, night, motion);
  drawSprite(ctx, PLANT, PIX, PLANT_X, PLANT_Y + plantSway(s, now));

  // Lamp glow sits above the desk objects.
  if (s.lampOn) drawLampGlow(ctx, night);

  // Hover highlight outline.
  if (s.hovered) drawHoverOutline(ctx, s.hovered, now);
  ctx.restore();

  // ---- Foreground particles ----
  ctx.save();
  ctx.translate(offX, offY + bob);
  drawParticles(ctx, s);
  ctx.restore();
}

function drawWall(ctx: CanvasRenderingContext2D, amb: Ambient, party: boolean, now: number) {
  const bands = 10;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    let color = lerpColor(amb.wallTop, amb.wallBottom, t);
    if (party) {
      const hue = (now / 6 + i * 28) % 360;
      color = `hsl(${hue}, 70%, 62%)`;
    }
    px(ctx, -4, (DESK_Y / bands) * i, VW + 8, DESK_Y / bands + 1, color);
  }
  // baseboard
  px(ctx, -4, DESK_Y - 3, VW + 8, 3, lerpColor(amb.wallBottom, "#000000", 0.18));
}

function drawShelf(ctx: CanvasRenderingContext2D, amb: Ambient) {
  const y = 60;
  px(ctx, 150, y + 8, 40, 2, lerpColor(amb.floorEdge, "#000000", 0.1));
  // books
  const books = ["#c8553d", "#e1a730", "#3a7d6e", "#6a5acd", "#b5654a"];
  let bx = 153;
  for (let i = 0; i < books.length; i++) {
    const h = 6 + ((i * 3) % 4);
    px(ctx, bx, y + 8 - h, 3, h, books[i]);
    bx += 4;
  }
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  s: Scene,
  amb: Ambient,
  now: number,
  night: number,
  motion: boolean,
) {
  const x = 14;
  const y = 12;
  const w = 52;
  const h = 46;
  // frame
  px(ctx, x - 3, y - 3, w + 6, h + 6, "#6f5b42");
  px(ctx, x - 1, y - 1, w + 2, h + 2, "#8a6f50");
  // sky gradient
  const bands = 8;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    px(ctx, x, y + (h / bands) * i, w, h / bands + 1, lerpColor(amb.sky, amb.skyLow, t));
  }
  // sun / moon
  const ox = x + 36;
  const oy = y + 12;
  // glow
  ctx.globalAlpha = 0.35;
  px(ctx, ox - 2, oy - 2, 12, 12, amb.orbGlow);
  ctx.globalAlpha = 1;
  px(ctx, ox, oy, 8, 8, amb.orb);
  px(ctx, ox + 1, oy - 1, 6, 1, amb.orb);
  px(ctx, ox + 1, oy + 8, 6, 1, amb.orb);
  px(ctx, ox - 1, oy + 1, 1, 6, amb.orb);
  px(ctx, ox + 8, oy + 1, 1, 6, amb.orb);
  // moon crater shadow
  if (night > 0.5) {
    ctx.globalAlpha = clamp((night - 0.5) * 2, 0, 1) * 0.5;
    px(ctx, ox + 4, oy + 1, 2, 2, "#bcc2e8");
    px(ctx, ox + 1, oy + 4, 2, 2, "#bcc2e8");
    ctx.globalAlpha = 1;
  }
  // stars (night)
  if (night > 0.05) {
    for (const st of s.stars) {
      const tw = 0.5 + 0.5 * Math.sin(now / 500 + st.p);
      ctx.globalAlpha = clamp(night, 0, 1) * tw;
      px(ctx, st.x, st.y, 1, 1, amb.star);
    }
    ctx.globalAlpha = 1;
  }
  // clouds (day)
  if (night < 0.95) {
    ctx.globalAlpha = clamp(1 - night, 0, 1) * 0.9;
    for (const c of s.clouds) {
      if (motion) c.x += c.speed * 0.3;
      if (c.x > x + w) c.x = x - c.w;
      const cx = Math.max(x, Math.min(x + w - c.w, c.x));
      px(ctx, cx, c.y, c.w, 3, amb.cloud);
      px(ctx, cx + 2, c.y - 2, c.w - 4, 2, amb.cloud);
    }
    ctx.globalAlpha = 1;
  }
  // muntins
  px(ctx, x + w / 2 - 1, y, 2, h, "#7a6248");
  px(ctx, x, y + h / 2 - 1, w, 2, "#7a6248");
}

function drawDesk(ctx: CanvasRenderingContext2D, amb: Ambient) {
  // surface highlight
  px(ctx, 0, DESK_Y, VW, 2, "#caa06f");
  px(ctx, 0, DESK_Y + 2, VW, 1, "#b58a55");
  // front face (wood grain bands)
  px(ctx, 0, DESK_Y + 3, VW, VH - DESK_Y - 3, "#a87c4d");
  for (let gx = 6; gx < VW; gx += 14) {
    px(ctx, gx, DESK_Y + 5, 1, VH - DESK_Y - 8, "#9c7044");
  }
  px(ctx, 0, VH - 4, VW, 4, amb.floorEdge);
}

function drawChair(ctx: CanvasRenderingContext2D) {
  px(ctx, CHAR_X - 4, CHAR_Y + 12, 24, 36, "#6a4f7c");
  px(ctx, CHAR_X - 4, CHAR_Y + 12, 24, 3, "#7d5e90");
  px(ctx, CHAR_X - 2, CHAR_Y + 16, 20, 30, "#5b4369");
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  s: Scene,
  now: number,
  motion: boolean,
  party: boolean,
) {
  let yOff = 0;
  if (motion && now < s.jumpUntil) {
    const p = 1 - (s.jumpUntil - now) / 600;
    yOff = -Math.sin(p * Math.PI) * 6;
  }
  if (party) yOff += Math.sin(now / 120) * 2;
  const breathe = motion ? Math.sin(now / 900) * 0.5 : 0;
  const cy = CHAR_Y + yOff + breathe;

  // torso extension down to the desk
  px(ctx, CHAR_X + 2, cy + 18, 12, DESK_Y - (cy + 18), "#3b7dd8");
  px(ctx, CHAR_X + 2, cy + 18, 2, DESK_Y - (cy + 18), "#2b5fa6");
  px(ctx, CHAR_X + 12, cy + 18, 2, DESK_Y - (cy + 18), "#2b5fa6");

  drawSprite(ctx, CHAR, PIX, CHAR_X, cy);

  // blink: cover eyes with skin
  if (now < s.blinkUntil) {
    px(ctx, CHAR_X + 4, cy + 5, 2, 1, PIX.S);
    px(ctx, CHAR_X + 10, cy + 5, 2, 1, PIX.S);
  }

  const shoulderY = cy + 13;
  // left arm resting on desk
  px(ctx, CHAR_X + 1, shoulderY, 4, DESK_Y - shoulderY - 2, "#3b7dd8");
  px(ctx, CHAR_X + 1, DESK_Y - 4, 5, 3, PIX.S);

  // right arm: wave when active, otherwise rest
  const waving = motion && now < s.waveUntil;
  if (waving) {
    const wobble = Math.sin(now / 110) * 2;
    px(ctx, CHAR_X + 12, cy + 4, 3, 11, "#3b7dd8"); // raised upper arm
    px(ctx, CHAR_X + 13 + wobble, cy, 4, 5, PIX.S); // hand
  } else {
    px(ctx, CHAR_X + 11, shoulderY, 4, DESK_Y - shoulderY - 2, "#3b7dd8");
    px(ctx, CHAR_X + 11, DESK_Y - 4, 5, 3, PIX.S);
  }
}

function drawMonitor(
  ctx: CanvasRenderingContext2D,
  s: Scene,
  now: number,
  night: number,
  motion: boolean,
) {
  const x = MON_X;
  const y = MON_Y;
  const w = MON_W;
  const h = MON_H;
  // stand
  px(ctx, x + w / 2 - 3, y + h, 6, 8, "#2b2b33");
  px(ctx, x + w / 2 - 8, DESK_Y - 2, 16, 3, "#1f1f26");
  // bezel
  px(ctx, x - 3, y - 3, w + 6, h + 6, "#33333d");
  px(ctx, x - 3, y - 3, w + 6, 2, "#45454f");
  // screen
  drawScreen(ctx, x, y, w, h, s, now, motion);
  // screen glow at night
  if (s.lampOn || night > 0.3) {
    ctx.globalAlpha = 0.12 + night * 0.18;
    px(ctx, x - 6, y - 6, w + 12, h + 12, "#9fd0ff");
    ctx.globalAlpha = 1;
  }
}

function drawScreen(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  s: Scene,
  now: number,
  motion: boolean,
) {
  px(ctx, x, y, w, h, "#10131c");
  px(ctx, x, y, w, 4, "#161a26"); // title bar
  // window dots
  px(ctx, x + 2, y + 1, 1, 1, "#ff5f57");
  px(ctx, x + 4, y + 1, 1, 1, "#febc2e");
  px(ctx, x + 6, y + 1, 1, 1, "#28c840");

  const mode = s.monitorMode;
  const palettes = [
    ["#56b6c2", "#c678dd", "#98c379", "#e5c07b", "#61afef"], // code
    ["#7CFC9B", "#9be0ff", "#ffd166", "#ff6fa5"], // greeting
    ["#e5c07b", "#61afef", "#98c379", "#c678dd"], // project
  ];
  const pal = palettes[mode];
  const lineCount = 7;
  const reveal = motion ? (now / 90) % (lineCount + 6) : lineCount; // typing sweep
  let yy = y + 6;
  for (let i = 0; i < lineCount; i++) {
    const indent = ((i * 7 + mode * 3) % 4);
    let lx = x + 3 + indent;
    const visible = i < reveal;
    if (!visible) {
      yy += 4;
      continue;
    }
    const partial = i === Math.floor(reveal);
    const segs = 2 + ((i * 5 + mode) % 3);
    for (let sIdx = 0; sIdx < segs; sIdx++) {
      let segW = 3 + ((i * 3 + sIdx * 5 + mode * 2) % 8);
      if (lx + segW > x + w - 3) segW = x + w - 3 - lx;
      if (segW <= 0) break;
      const color = pal[(sIdx + i) % pal.length];
      px(ctx, lx, yy, segW, 2, color);
      lx += segW + 2;
      if (partial && motion && sIdx === ((now / 120) | 0) % segs) break;
    }
    // blinking cursor on the active line
    if (partial && motion && Math.floor(now / 350) % 2 === 0) {
      px(ctx, lx, yy, 1, 2, "#cdd6e0");
    }
    yy += 4;
  }
  // subtle scanlines
  ctx.globalAlpha = 0.06;
  for (let sy = y; sy < y + h; sy += 2) px(ctx, x, sy, w, 1, "#000000");
  ctx.globalAlpha = 1;
}

function drawMug(ctx: CanvasRenderingContext2D, s: Scene, now: number) {
  const x = MUG_X;
  const lift = now < s.mugUntil ? -1 : 0;
  const y = 94 + lift;
  px(ctx, x, y, 9, 10, "#d14b3a");
  px(ctx, x, y, 9, 2, "#a3382b"); // rim
  px(ctx, x + 1, y + 3, 2, 5, "#e8705f"); // highlight
  px(ctx, x + 9, y + 2, 3, 5, "#b8412f"); // handle
  px(ctx, x + 9, y + 3, 1, 3, "#10131c"); // handle hole
}

function drawLamp(ctx: CanvasRenderingContext2D, s: Scene) {
  const x = LAMP_X;
  // base
  px(ctx, x, DESK_Y - 4, 14, 4, "#4a4a56");
  px(ctx, x + 1, DESK_Y - 5, 12, 1, "#5c5c6a");
  // pole
  px(ctx, x + 6, 78, 2, DESK_Y - 78 - 4, "#5c5c6a");
  // arm (diagonal toward desk center)
  for (let i = 0; i < 8; i++) {
    px(ctx, x + 7 + i, 78 - i, 2, 2, "#6a6a78");
  }
  // shade
  px(ctx, x + 13, 68, 12, 4, "#4a4a56");
  px(ctx, x + 14, 72, 9, 2, "#3a3a44");
  // bulb
  px(ctx, x + 16, 74, 5, 2, s.lampOn ? "#fff1b8" : "#555560");
}

function drawLampGlow(ctx: CanvasRenderingContext2D, night: number) {
  const cx = LAMP_X + 18;
  const topY = 76;
  ctx.globalAlpha = 0.16 + night * 0.12;
  // widening cone toward the desk
  for (let i = 0; i < 7; i++) {
    const yy = topY + i * 4;
    const halfW = 4 + i * 3;
    px(ctx, cx - halfW, yy, halfW * 2, 4, "#ffe9a8");
  }
  ctx.globalAlpha = 1;
}

function plantSway(s: Scene, now: number) {
  if (now < s.plantUntil) return Math.sin(now / 70) * 0.6;
  return Math.sin(now / 900) * 0.3;
}

function drawHoverOutline(ctx: CanvasRenderingContext2D, id: string, now: number) {
  const h = HIT.find((b) => b.id === id);
  if (!h) return;
  ctx.globalAlpha = 0.45 + 0.25 * Math.sin(now / 200);
  const c = "#ffffff";
  px(ctx, h.x, h.y, h.w, 1, c);
  px(ctx, h.x, h.y + h.h - 1, h.w, 1, c);
  px(ctx, h.x, h.y, 1, h.h, c);
  px(ctx, h.x + h.w - 1, h.y, 1, h.h, c);
  ctx.globalAlpha = 1;
}

function drawParticles(ctx: CanvasRenderingContext2D, s: Scene) {
  for (const p of s.particles) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    px(ctx, p.x, p.y, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;
}
