import { BUILDING_SKINS, BuildingSkinId, UNIT_ORDER, UNITS, UnitTypeId } from './types';
import { buildExtraSprites, composeUpgradedSprite, SpritePrimitives } from './spritesExtra';

export const TILE_W = 64;
export const TILE_H = 32;
export const HALF_W = TILE_W / 2;
export const HALF_H = TILE_H / 2;

export interface SpriteEntry {
  canvas: HTMLCanvasElement;
  anchorX: number; // pixel X corresponding to the top (minRx, minRy) corner of the footprint at z=0
  anchorY: number; // pixel Y corresponding to the top (minRx, minRy) corner of the footprint at z=0
  width: number;
  height: number;
}

export interface SpriteAtlas {
  units: Record<string, SpriteEntry>; // key: `${type}_${rotW}x${rotH}`
  icons: Record<UnitTypeId, string>; // data URLs for palette thumbnails (Lv 1)
  getUpgradedUnitSprite: (
    type: UnitTypeId,
    rotW: number,
    rotH: number,
    level: number
  ) => SpriteEntry | undefined;
  getSkinnedUnitSprite: (
    skinId: BuildingSkinId,
    type: UnitTypeId,
    rotW: number,
    rotH: number,
    level: number
  ) => SpriteEntry | undefined;
  getUpgradedUnitIcon: (type: UnitTypeId, level: number) => string;
  flareStack: SpriteEntry;
  padTiles: HTMLCanvasElement[]; // 3 subtle variations of sunlit industrial concrete
}

const OUTLINE = '#0f172a';
const STEEL_HI = '#e2e8f0';
const STEEL_LIGHT = '#cbd5e1';
const STEEL_MID = '#94a3b8';
const STEEL_DARK = '#64748b';
const STEEL_DEEP = '#475569';
const SAFETY_YELLOW = '#eab308';
const SAFETY_YELLOW_DARK = '#ca8a04';
const HAZARD_ORANGE = '#f97316';
const HAZARD_ORANGE_DARK = '#c2410c';
const CONCRETE_TOP = '#cbd5e1';
const CONCRETE_LEFT = '#94a3b8';
const CONCRETE_RIGHT = '#64748b';

function createPixelCanvas(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

/** Local isometric projection relative to sprite anchor (0,0) = top corner (u=0, v=0, z=0) */
function isoPt(ax: number, ay: number, u: number, v: number, z = 0): [number, number] {
  return [
    Math.round(ax + (u - v) * HALF_W),
    Math.round(ay + (u + v) * HALF_H - z),
  ];
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  fill: string,
  stroke?: string
) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/** Crisp 16-bit isometric ground shadow */
function drawFootprintShadow(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  w: number,
  h: number
) {
  const offsetU = 0.22;
  const offsetV = 0.14;
  const pts: Array<[number, number]> = [
    isoPt(ax, ay, offsetU, offsetV, 0),
    isoPt(ax, ay, w + offsetU, offsetV, 0),
    isoPt(ax, ay, w + offsetU, h + offsetV, 0),
    isoPt(ax, ay, offsetU, h + offsetV, 0),
  ];
  drawPolygon(ctx, pts, 'rgba(15, 23, 42, 0.24)');
}

/** Crisp concrete foundation slab for every unit */
function drawFoundationSlab(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  w: number,
  h: number,
  thickness = 5,
  stripeColor?: string
) {
  drawFootprintShadow(ctx, ax, ay, w, h);
  drawIsoBox(
    ctx,
    ax,
    ay,
    0.04,
    0.04,
    w - 0.08,
    h - 0.08,
    0,
    thickness,
    CONCRETE_TOP,
    CONCRETE_LEFT,
    CONCRETE_RIGHT,
    true
  );

  // Subtle industrial bolt/seam grid on pad top
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
  ctx.lineWidth = 1;
  for (let u = 1; u < w; u++) {
    const a = isoPt(ax, ay, u, 0.08, thickness);
    const b = isoPt(ax, ay, u, h - 0.08, thickness);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  for (let v = 1; v < h; v++) {
    const a = isoPt(ax, ay, 0.08, v, thickness);
    const b = isoPt(ax, ay, w - 0.08, v, thickness);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }

  // Optional hazard safety edge band on front bevel
  if (stripeColor) {
    const p1 = isoPt(ax, ay, 0.12, h - 0.04, thickness);
    const p2 = isoPt(ax, ay, w - 0.12, h - 0.04, thickness);
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.stroke();
  }
}

/** 16-bit isometric box with 1px dark outline, specular top-edge highlight, and optional pixel dithering */
function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  u: number,
  v: number,
  du: number,
  dv: number,
  z0: number,
  dz: number,
  topCol: string,
  leftCol: string,
  rightCol: string,
  dither = false
) {
  const t0 = isoPt(ax, ay, u, v, z0 + dz);
  const t1 = isoPt(ax, ay, u + du, v, z0 + dz);
  const t2 = isoPt(ax, ay, u + du, v + dv, z0 + dz);
  const t3 = isoPt(ax, ay, u, v + dv, z0 + dz);

  const b1 = isoPt(ax, ay, u + du, v, z0);
  const b2 = isoPt(ax, ay, u + du, v + dv, z0);
  const b3 = isoPt(ax, ay, u, v + dv, z0);

  // Left (SW) face
  drawPolygon(ctx, [t3, t2, b2, b3], leftCol, OUTLINE);
  // Right (SE) face
  drawPolygon(ctx, [t2, t1, b1, b2], rightCol, OUTLINE);
  // Top face
  drawPolygon(ctx, [t0, t1, t2, t3], topCol, OUTLINE);

  // Pixel dithering dots for metallic 16-bit texture
  if (dither) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    const minX = Math.min(t3[0], t2[0], b2[0], b3[0]);
    const maxX = Math.max(t1[0], t2[0]);
    const minY = Math.min(t0[1], t3[1]);
    const maxY = b2[1];
    for (let y = minY + 2; y < maxY - 2; y += 4) {
      for (let x = minX + 2; x < maxX - 2; x += 4) {
        if (((x + y) & 4) === 0 && y > t2[1]) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  // Crisp 1px bright bevel along top-front edge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(t3[0] + 1, t3[1]);
  ctx.lineTo(t2[0], t2[1] - 1);
  ctx.lineTo(t1[0] - 1, t1[1]);
  ctx.stroke();
}

/** 16-bit vertical industrial cylinder (columns, vessels, tanks, stacks) */
function drawIsoCylinder(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  u: number,
  v: number,
  z0: number,
  radiusPx: number,
  heightPx: number,
  lightCol: string,
  midCol: string,
  darkCol: string,
  topCol: string,
  ringZOffsets: number[] = [],
  ringColor: string = SAFETY_YELLOW
) {
  const [cx, cyBase] = isoPt(ax, ay, u, v, z0);
  const ry = Math.max(3, Math.round(radiusPx * 0.5));
  const cyTop = cyBase - heightPx;

  // Cylinder body shaded in crisp vertical pixel bands
  const xLeft = cx - radiusPx;
  const width = radiusPx * 2;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cyBase, radiusPx, ry, 0, 0, Math.PI);
  ctx.lineTo(xLeft, cyTop);
  ctx.ellipse(cx, cyTop, radiusPx, ry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fillStyle = midCol;
  ctx.fill();
  ctx.clip();

  // Left specular highlight band
  ctx.fillStyle = lightCol;
  ctx.fillRect(xLeft + 2, cyTop - ry, Math.max(3, Math.round(width * 0.28)), heightPx + ry * 2);
  // Crisp 1px white gleam
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(xLeft + 4, cyTop - ry, 2, heightPx + ry * 2);
  // Right shadow band
  ctx.fillStyle = darkCol;
  ctx.fillRect(cx + Math.round(radiusPx * 0.22), cyTop - ry, radiusPx, heightPx + ry * 2);

  // Subtle horizontal pixel seams every 12px
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  for (let y = cyTop + 10; y < cyBase - 2; y += 12) {
    ctx.fillRect(xLeft, y, width, 1);
  }
  ctx.restore();

  // Outer silhouette 1px dark outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cyBase, radiusPx, ry, 0, 0, Math.PI);
  ctx.moveTo(xLeft, cyBase);
  ctx.lineTo(xLeft, cyTop);
  ctx.moveTo(cx + radiusPx, cyBase);
  ctx.lineTo(cx + radiusPx, cyTop);
  ctx.stroke();

  // Safety yellow catwalk / flange rings
  for (const rz of ringZOffsets) {
    const ryPos = cyBase - rz;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, ryPos, radiusPx + 3, ry + 1, 0, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, ryPos, radiusPx + 3, ry + 1, 0, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();
  }

  // Top ellipse cap
  ctx.beginPath();
  ctx.ellipse(cx, cyTop, radiusPx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = topCol;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** Draws a crisp pixel pipe connecting two 3D iso points */
function drawPipeLine(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  pts: Array<[number, number, number]>,
  color: string,
  thickness = 3
) {
  if (pts.length < 2) return;
  const screen = pts.map(([u, v, z]) => isoPt(ax, ay, u, v, z));
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = thickness + 2;
  ctx.beginPath();
  ctx.moveTo(screen[0][0], screen[0][1]);
  for (let i = 1; i < screen.length; i++) ctx.lineTo(screen[i][0], screen[i][1]);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(screen[0][0], screen[0][1]);
  for (let i = 1; i < screen.length; i++) ctx.lineTo(screen[i][0], screen[i][1]);
  ctx.stroke();
}

/** Build a sprite canvas with standard anchor geometry for footprint (w, h) and elevation maxZ */
function initUnitCanvas(w: number, h: number, maxZ: number) {
  const padX = 16;
  const padTop = maxZ + 18;
  const padBottom = 16;
  const width = (w + h) * HALF_W + padX * 2;
  const height = (w + h) * HALF_H + padTop + padBottom;
  const anchorX = h * HALF_W + padX;
  const anchorY = padTop;
  const { canvas, ctx } = createPixelCanvas(width, height);
  return { canvas, ctx, anchorX, anchorY, width, height };
}

function drawIntakeSprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 42);
  drawFoundationSlab(ctx, ax, ay, w, h, 5, SAFETY_YELLOW);

  // Control metering kiosk
  drawIsoBox(ctx, ax, ay, 0.2, 0.2, 0.65, 0.65, 5, 22, STEEL_HI, STEEL_LIGHT, STEEL_DARK, true);
  // Cyan instrument glass window
  const g0 = isoPt(ax, ay, 0.28, 0.85, 19);
  const g1 = isoPt(ax, ay, 0.72, 0.85, 19);
  const g2 = isoPt(ax, ay, 0.72, 0.85, 13);
  const g3 = isoPt(ax, ay, 0.28, 0.85, 13);
  drawPolygon(ctx, [g0, g1, g2, g3], '#38bdf8', OUTLINE);

  // Heavy crude manifold header (dark steel)
  drawIsoBox(ctx, ax, ay, 0.25, 1.15, 1.45, 0.35, 5, 10, '#475569', '#334155', '#1e293b', true);
  // Natural gas manifold header (sky cyan accent)
  drawIsoBox(ctx, ax, ay, 1.15, 0.25, 0.55, 0.75, 5, 12, '#38bdf8', '#0ea5e9', '#0369a1', true);

  // Piping loops & yellow gate valves
  drawPipeLine(ctx, ax, ay, [[0.5, 1.32, 15], [0.5, 1.32, 24], [1.4, 1.32, 24], [1.4, 1.32, 15]], '#334155', 4);
  drawPipeLine(ctx, ax, ay, [[1.4, 0.45, 17], [1.4, 0.45, 28], [0.7, 0.45, 28]], '#0ea5e9', 3);

  // Safety yellow valve handwheels
  for (const [vu, vv, vz] of [[0.7, 1.32, 27], [1.2, 1.32, 27], [1.4, 0.6, 30]] as const) {
    const [vx, vy] = isoPt(ax, ay, vu, vv, vz);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(vx - 4, vy - 4, 8, 8);
    ctx.fillStyle = SAFETY_YELLOW;
    ctx.fillRect(vx - 3, vy - 3, 6, 6);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(vx - 1, vy - 1, 2, 2);
  }

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawCduSprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 106);
  drawFoundationSlab(ctx, ax, ay, w, h, 5, HAZARD_ORANGE);

  const tallAlongV = h > w;

  if (tallAlongV) {
    // Fired heater / preheat furnace at back (u: 0.2..1.7, v: 0.2..1.0)
    drawIsoBox(ctx, ax, ay, 0.2, 0.2, 1.5, 0.85, 5, 28, STEEL_MID, STEEL_DARK, STEEL_DEEP, true);
    // Hazard orange fired-heater bands
    drawIsoBox(ctx, ax, ay, 0.3, 0.3, 1.3, 0.65, 33, 6, HAZARD_ORANGE, HAZARD_ORANGE, HAZARD_ORANGE_DARK);
    // Furnace flue stack
    drawIsoCylinder(ctx, ax, ay, 0.6, 0.6, 39, 5, 38, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [30], HAZARD_ORANGE);

    // Tall Atmospheric Distillation Column (center-front)
    drawIsoCylinder(
      ctx,
      ax,
      ay,
      1.05,
      1.9,
      5,
      15,
      86,
      STEEL_HI,
      STEEL_LIGHT,
      STEEL_DARK,
      STEEL_HI,
      [22, 46, 70],
      SAFETY_YELLOW
    );

    // Overhead vapor line down to side condenser drum
    drawPipeLine(ctx, ax, ay, [[1.05, 1.9, 91], [1.05, 1.9, 97], [0.4, 2.5, 97], [0.4, 2.5, 28]], STEEL_LIGHT, 3);
    // Overhead condenser drum
    drawIsoBox(ctx, ax, ay, 0.18, 2.25, 0.52, 0.58, 12, 14, STEEL_HI, STEEL_MID, STEEL_DARK, true);
    // Heat exchanger rack
    drawIsoCylinder(ctx, ax, ay, 1.62, 2.55, 5, 8, 22, STEEL_LIGHT, STEEL_MID, STEEL_DARK, SAFETY_YELLOW);
  } else {
    // Rotated 3x2 orientation
    drawIsoBox(ctx, ax, ay, 0.2, 0.2, 0.85, 1.5, 5, 28, STEEL_MID, STEEL_DARK, STEEL_DEEP, true);
    drawIsoBox(ctx, ax, ay, 0.3, 0.3, 0.65, 1.3, 33, 6, HAZARD_ORANGE, HAZARD_ORANGE, HAZARD_ORANGE_DARK);
    drawIsoCylinder(ctx, ax, ay, 0.6, 0.6, 39, 5, 38, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [30], HAZARD_ORANGE);

    drawIsoCylinder(
      ctx,
      ax,
      ay,
      1.9,
      1.05,
      5,
      15,
      86,
      STEEL_HI,
      STEEL_LIGHT,
      STEEL_DARK,
      STEEL_HI,
      [22, 46, 70],
      SAFETY_YELLOW
    );

    drawPipeLine(ctx, ax, ay, [[1.9, 1.05, 91], [1.9, 1.05, 97], [2.5, 0.4, 97], [2.5, 0.4, 28]], STEEL_LIGHT, 3);
    drawIsoBox(ctx, ax, ay, 2.25, 0.18, 0.58, 0.52, 12, 14, STEEL_HI, STEEL_MID, STEEL_DARK, true);
    drawIsoCylinder(ctx, ax, ay, 2.55, 1.62, 5, 8, 22, STEEL_LIGHT, STEEL_MID, STEEL_DARK, SAFETY_YELLOW);
  }

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawCrackerSprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 80);
  drawFoundationSlab(ctx, ax, ay, w, h, 5, HAZARD_ORANGE);

  // Twin cracking furnace boxes
  drawIsoBox(ctx, ax, ay, 0.18, 0.18, 0.72, 1.55, 5, 34, STEEL_MID, STEEL_DARK, STEEL_DEEP, true);
  drawIsoBox(ctx, ax, ay, 1.08, 0.18, 0.72, 1.15, 5, 34, STEEL_MID, STEEL_DARK, STEEL_DEEP, true);

  // Glowing hazard-orange burner sight strips on furnace front
  drawIsoBox(ctx, ax, ay, 0.25, 1.58, 0.58, 0.18, 12, 7, HAZARD_ORANGE, HAZARD_ORANGE, HAZARD_ORANGE_DARK);
  drawIsoBox(ctx, ax, ay, 1.15, 1.18, 0.58, 0.18, 12, 7, HAZARD_ORANGE, HAZARD_ORANGE, HAZARD_ORANGE_DARK);

  // Twin tall cracking furnace stacks
  drawIsoCylinder(ctx, ax, ay, 0.52, 0.55, 39, 5, 34, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [24], SAFETY_YELLOW);
  drawIsoCylinder(ctx, ax, ay, 1.42, 0.55, 39, 5, 34, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [24], SAFETY_YELLOW);

  // Quench drum & cracked-gas overhead pipe bridge
  drawIsoCylinder(ctx, ax, ay, 1.48, 1.65, 5, 10, 32, '#5eead4', '#14b8a6', '#0f766e', STEEL_HI, [18], SAFETY_YELLOW);
  drawPipeLine(ctx, ax, ay, [[0.55, 1.25, 39], [1.48, 1.25, 44], [1.48, 1.65, 37]], '#2dd4bf', 3);

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawPolySprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 72);
  drawFoundationSlab(ctx, ax, ay, w, h, 5, '#8b5cf6');

  // Extruder / Pelletizer building (violet industrial trim)
  drawIsoBox(ctx, ax, ay, 0.18, 1.05, 1.62, 0.75, 5, 22, STEEL_HI, STEEL_LIGHT, STEEL_DARK, true);
  drawIsoBox(ctx, ax, ay, 0.22, 1.08, 1.54, 0.68, 27, 4, '#a78bfa', '#8b5cf6', '#6d28d9');

  // Twin high-pressure polymerization loop reactors
  drawIsoCylinder(ctx, ax, ay, 0.62, 0.58, 5, 11, 56, STEEL_HI, STEEL_LIGHT, STEEL_DARK, SAFETY_YELLOW, [28, 48], SAFETY_YELLOW);
  drawIsoCylinder(ctx, ax, ay, 1.42, 0.58, 5, 11, 56, STEEL_HI, STEEL_LIGHT, STEEL_DARK, SAFETY_YELLOW, [28, 48], SAFETY_YELLOW);

  // Connecting polymer transfer piping
  drawPipeLine(ctx, ax, ay, [[0.62, 0.58, 52], [1.42, 0.58, 52], [1.42, 1.35, 31]], '#a78bfa', 3);

  // Pellet loading silo
  drawIsoCylinder(ctx, ax, ay, 0.48, 1.48, 31, 7, 22, '#ddd6fe', '#a78bfa', '#7c3aed', STEEL_HI);

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawSmrSprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 88);
  drawFoundationSlab(ctx, ax, ay, w, h, 5, '#3b82f6');

  const wideAlongU = w >= h;

  if (wideAlongU) {
    // Steam-Methane Reformer box (left half)
    drawIsoBox(ctx, ax, ay, 0.18, 0.2, 1.25, 1.55, 5, 36, STEEL_MID, STEEL_DARK, STEEL_DEEP, true);
    drawIsoBox(ctx, ax, ay, 0.28, 0.3, 1.05, 1.35, 41, 5, HAZARD_ORANGE, HAZARD_ORANGE, HAZARD_ORANGE_DARK);
    drawIsoCylinder(ctx, ax, ay, 0.65, 0.6, 46, 5, 34, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [24], HAZARD_ORANGE);
    drawIsoCylinder(ctx, ax, ay, 1.05, 1.2, 46, 5, 34, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [24], HAZARD_ORANGE);

    // Shift & CO2 Absorber towers (middle)
    drawIsoCylinder(ctx, ax, ay, 1.85, 0.6, 5, 10, 62, STEEL_HI, STEEL_LIGHT, STEEL_DARK, STEEL_HI, [32], SAFETY_YELLOW);

    // Haber-Bosch high-pressure Ammonia synthesis converter (right-front, blue steel)
    drawIsoCylinder(ctx, ax, ay, 2.38, 1.32, 5, 14, 72, '#93c5fd', '#3b82f6', '#1d4ed8', STEEL_HI, [24, 52], SAFETY_YELLOW);

    // High-pressure synthesis loop piping
    drawPipeLine(ctx, ax, ay, [[1.35, 0.9, 41], [1.85, 0.6, 54], [2.38, 1.32, 62]], '#60a5fa', 3);
  } else {
    // Rotated 2x3 orientation
    drawIsoBox(ctx, ax, ay, 0.2, 0.18, 1.55, 1.25, 5, 36, STEEL_MID, STEEL_DARK, STEEL_DEEP, true);
    drawIsoBox(ctx, ax, ay, 0.3, 0.28, 1.35, 1.05, 41, 5, HAZARD_ORANGE, HAZARD_ORANGE, HAZARD_ORANGE_DARK);
    drawIsoCylinder(ctx, ax, ay, 0.6, 0.65, 46, 5, 34, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [24], HAZARD_ORANGE);
    drawIsoCylinder(ctx, ax, ay, 1.2, 1.05, 46, 5, 34, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [24], HAZARD_ORANGE);

    drawIsoCylinder(ctx, ax, ay, 0.6, 1.85, 5, 10, 62, STEEL_HI, STEEL_LIGHT, STEEL_DARK, STEEL_HI, [32], SAFETY_YELLOW);
    drawIsoCylinder(ctx, ax, ay, 1.32, 2.38, 5, 14, 72, '#93c5fd', '#3b82f6', '#1d4ed8', STEEL_HI, [24, 52], SAFETY_YELLOW);
    drawPipeLine(ctx, ax, ay, [[0.9, 1.35, 41], [0.6, 1.85, 54], [1.32, 2.38, 62]], '#60a5fa', 3);
  }

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawUreaSprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 86);
  drawFoundationSlab(ctx, ax, ay, w, h, 5, '#22c55e');

  // Granulation hall
  drawIsoBox(ctx, ax, ay, 0.2, 1.05, 1.55, 0.72, 5, 22, STEEL_HI, STEEL_LIGHT, STEEL_DARK, true);
  drawIsoBox(ctx, ax, ay, 0.24, 1.08, 1.48, 0.66, 27, 4, '#4ade80', '#22c55e', '#15803d');

  // Tall white/steel Urea Prilling Tower
  drawIsoCylinder(ctx, ax, ay, 0.95, 0.68, 5, 16, 70, '#f8fafc', '#e2e8f0', '#94a3b8', '#f8fafc', [36, 62], '#22c55e');

  // Top prill distributor dome
  drawIsoBox(ctx, ax, ay, 0.65, 0.38, 0.6, 0.6, 75, 7, '#4ade80', '#22c55e', '#15803d');

  // Covered product chute to bagging/granulation hall
  drawPipeLine(ctx, ax, ay, [[0.95, 0.68, 30], [1.35, 1.35, 24]], '#4ade80', 4);

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawCogenSprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 68);
  drawFoundationSlab(ctx, ax, ay, w, h, 5, SAFETY_YELLOW);

  // Dual-cell Cooling Tower block (front-left)
  drawIsoBox(ctx, ax, ay, 0.16, 0.92, 1.68, 0.88, 5, 26, STEEL_LIGHT, STEEL_MID, STEEL_DARK, true);
  // Two dark circular induced-draft fan shrouds on cooling tower roof
  for (const fu of [0.58, 1.42]) {
    drawIsoCylinder(ctx, ax, ay, fu, 1.35, 31, 9, 6, STEEL_MID, STEEL_DARK, STEEL_DEEP, '#0f172a');
  }

  // Gas Turbine Cogen Powerhouse (back)
  drawIsoBox(ctx, ax, ay, 0.18, 0.16, 1.05, 0.66, 5, 22, STEEL_HI, STEEL_LIGHT, STEEL_DARK, true);
  // Safety-yellow transformer / switchgear module
  drawIsoBox(ctx, ax, ay, 1.32, 0.22, 0.5, 0.55, 5, 16, SAFETY_YELLOW, SAFETY_YELLOW, SAFETY_YELLOW_DARK);

  // HRSG exhaust stack
  drawIsoCylinder(ctx, ax, ay, 0.65, 0.45, 27, 6, 32, STEEL_LIGHT, STEEL_MID, STEEL_DARK, OUTLINE, [22], HAZARD_ORANGE);

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawTankSprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 58);
  drawFoundationSlab(ctx, ax, ay, w, h, 6, SAFETY_YELLOW);

  // Concrete containment bund lip
  drawIsoBox(ctx, ax, ay, 0.1, 0.1, 1.8, 1.8, 6, 3, STEEL_LIGHT, STEEL_MID, STEEL_DARK);

  // Back storage tank
  drawIsoCylinder(ctx, ax, ay, 0.72, 0.65, 9, 16, 36, STEEL_HI, STEEL_LIGHT, STEEL_DARK, '#f1f5f9', [33], SAFETY_YELLOW);
  // Front primary storage tank (gets live dynamic pixel level gauge painted over its front face!)
  drawIsoCylinder(ctx, ax, ay, 1.28, 1.28, 9, 18, 40, STEEL_HI, STEEL_LIGHT, STEEL_DARK, '#f1f5f9', [37], SAFETY_YELLOW);

  // Connecting balance pipe between tanks
  drawPipeLine(ctx, ax, ay, [[0.72, 0.65, 18], [1.28, 1.28, 18]], STEEL_DARK, 3);

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawExportSprite(w: number, h: number): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(w, h, 64);
  drawFoundationSlab(ctx, ax, ay, w, h, 5, '#10b981');

  // Loading canopy steel pillars + elevated roof
  const pillarPts = [
    [0.25, 0.25],
    [1.75, 0.25],
    [0.25, 1.75],
    [1.75, 1.75],
  ];
  for (const [pu, pv] of pillarPts) {
    drawIsoBox(ctx, ax, ay, pu - 0.06, pv - 0.06, 0.12, 0.12, 5, 32, SAFETY_YELLOW, SAFETY_YELLOW, SAFETY_YELLOW_DARK);
  }

  // Dispatch control cabin under bay
  drawIsoBox(ctx, ax, ay, 0.22, 0.22, 0.68, 0.62, 5, 20, STEEL_HI, STEEL_LIGHT, STEEL_DARK, true);
  // Green export beacon strip
  drawIsoBox(ctx, ax, ay, 0.24, 0.24, 0.64, 0.58, 25, 3, '#34d399', '#10b981', '#059669');

  // Loading manifold & articulated loading arms
  drawIsoBox(ctx, ax, ay, 1.05, 0.35, 0.65, 1.25, 5, 12, '#334155', '#1e293b', '#0f172a');
  drawPipeLine(ctx, ax, ay, [[1.35, 0.6, 17], [1.35, 0.6, 30], [0.95, 1.35, 24]], SAFETY_YELLOW, 3);
  drawPipeLine(ctx, ax, ay, [[1.35, 1.2, 17], [1.35, 1.2, 30], [1.05, 1.65, 24]], HAZARD_ORANGE, 3);

  // Canopy roof deck
  drawIsoBox(ctx, ax, ay, 0.15, 0.15, 1.7, 1.7, 37, 5, STEEL_HI, STEEL_LIGHT, STEEL_DARK, true);
  // Safety yellow perimeter edge on canopy roof
  drawIsoBox(ctx, ax, ay, 0.25, 0.25, 1.5, 1.5, 42, 2, '#10b981', '#059669', '#047857');

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawFlareStackSprite(): SpriteEntry {
  const { canvas, ctx, anchorX: ax, anchorY: ay, width, height } = initUnitCanvas(2, 2, 122);
  drawFoundationSlab(ctx, ax, ay, 2, 2, 6, HAZARD_ORANGE);

  // Knockout drum at base
  drawIsoBox(ctx, ax, ay, 0.25, 1.15, 0.85, 0.45, 6, 12, STEEL_LIGHT, STEEL_MID, STEEL_DARK, true);
  drawPipeLine(ctx, ax, ay, [[0.65, 1.35, 18], [1.0, 1.0, 18]], HAZARD_ORANGE, 3);

  // Tall steel Flare Stack with red/orange-white aviation bands
  drawIsoCylinder(
    ctx,
    ax,
    ay,
    1.0,
    1.0,
    6,
    7,
    102,
    STEEL_HI,
    STEEL_LIGHT,
    STEEL_DARK,
    '#1e293b',
    [25, 50, 75, 96],
    HAZARD_ORANGE
  );

  // Derrick support tripod struts
  const top = isoPt(ax, ay, 1.0, 1.0, 76);
  for (const [su, sv] of [[0.35, 0.35], [1.65, 0.35], [1.65, 1.65]] as const) {
    const base = isoPt(ax, ay, su, sv, 6);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(base[0], base[1]);
    ctx.lineTo(top[0], top[1]);
    ctx.stroke();

    ctx.strokeStyle = STEEL_MID;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(base[0], base[1]);
    ctx.lineTo(top[0], top[1]);
    ctx.stroke();
  }

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}

function drawConcretePadTile(variant: number): HTMLCanvasElement {
  const { canvas, ctx } = createPixelCanvas(TILE_W, TILE_H);
  const top = [HALF_W, 0] as [number, number];
  const right = [TILE_W, HALF_H] as [number, number];
  const bottom = [HALF_W, TILE_H] as [number, number];
  const left = [0, HALF_H] as [number, number];

  const baseColors = ['#cbd5e1', '#c7d2df', '#cfd8e3'];
  drawPolygon(ctx, [top, right, bottom, left], baseColors[variant % baseColors.length]);

  // Crisp concrete expansion joint lines
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.38)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(top[0], top[1] + 0.5);
  ctx.lineTo(right[0] - 0.5, right[1]);
  ctx.lineTo(bottom[0], bottom[1] - 0.5);
  ctx.lineTo(left[0] + 0.5, left[1]);
  ctx.closePath();
  ctx.stroke();

  // Subtle sunlit concrete aggregate pixel grain
  ctx.fillStyle = variant === 1 ? 'rgba(255,255,255,0.28)' : 'rgba(71,85,105,0.14)';
  const dots = [
    [22, 13],
    [38, 17],
    [31, 22],
    [44, 15],
    [28, 11],
  ];
  for (let i = 0; i < dots.length; i++) {
    if ((i + variant) % 2 === 0) {
      ctx.fillRect(dots[i][0], dots[i][1], 1, 1);
    }
  }
  return canvas;
}

function makeThumbnailIcon(entry: SpriteEntry): string {
  const size = 48;
  const { canvas, ctx } = createPixelCanvas(size, size);
  const scale = Math.min((size - 4) / entry.width, (size - 4) / entry.height);
  const dw = Math.round(entry.width * scale);
  const dh = Math.round(entry.height * scale);
  const dx = Math.round((size - dw) / 2);
  const dy = Math.round((size - dh) / 2);
  ctx.drawImage(entry.canvas, dx, dy, dw, dh);
  return canvas.toDataURL();
}

let cachedAtlas: SpriteAtlas | null = null;
let atlasBuildPromise: Promise<SpriteAtlas> | null = null;

function yieldAnimationFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
}

function createSpritePrimitives(): SpritePrimitives {
  return {
    createPixelCanvas,
    isoPt,
    drawPolygon,
    drawFoundationSlab,
    drawIsoBox,
    drawIsoCylinder,
    drawPipeLine,
    colors: {
      OUTLINE,
      STEEL_HI,
      STEEL_LIGHT,
      STEEL_MID,
      STEEL_DARK,
      STEEL_DEEP,
      SAFETY_YELLOW,
      HAZARD_ORANGE,
    },
  };
}

function buildCoreUnitSprites(): Record<string, SpriteEntry> {
  return {
    intake_2x2: drawIntakeSprite(2, 2),
    cdu_2x3: drawCduSprite(2, 3),
    cdu_3x2: drawCduSprite(3, 2),
    cracker_2x2: drawCrackerSprite(2, 2),
    poly_2x2: drawPolySprite(2, 2),
    smr_3x2: drawSmrSprite(3, 2),
    smr_2x3: drawSmrSprite(2, 3),
    urea_2x2: drawUreaSprite(2, 2),
    cogen_2x2: drawCogenSprite(2, 2),
    tank_2x2: drawTankSprite(2, 2),
    export_2x2: drawExportSprite(2, 2),
  };
}

function finalizeAtlas(
  primitives: SpritePrimitives,
  units: Record<string, SpriteEntry>,
  icons: Record<UnitTypeId, string>
): SpriteAtlas {
  const upgradedSpriteCache = new Map<string, SpriteEntry>();
  const skinnedSpriteCache = new Map<string, SpriteEntry>();
  const upgradedIconCache = new Map<string, string>();

  const getUpgradedUnitSprite = (
    type: UnitTypeId,
    rotW: number,
    rotH: number,
    level: number
  ): SpriteEntry | undefined => {
    const baseKey = `${type}_${rotW}x${rotH}`;
    const base = units[baseKey];
    if (!base) return undefined;
    const lv = Math.max(1, Math.min(10, Math.floor(level || 1)));
    if (lv <= 1) return base;
    const cacheKey = `${baseKey}_L${lv}`;
    const hit = upgradedSpriteCache.get(cacheKey);
    if (hit) return hit;
    const composed = composeUpgradedSprite(primitives, base, rotW, rotH, lv);
    upgradedSpriteCache.set(cacheKey, composed);
    return composed;
  };

  const getSkinnedUnitSprite = (
    skinId: BuildingSkinId,
    type: UnitTypeId,
    rotW: number,
    rotH: number,
    level: number
  ): SpriteEntry | undefined => {
    const base = getUpgradedUnitSprite(type, rotW, rotH, level);
    if (!base) return undefined;
    if (!skinId || skinId === 'industrial_steel' || UNITS[type].kind === 'prop') {
      return base;
    }
    const skin = BUILDING_SKINS[skinId];
    if (!skin) return base;

    const lv = Math.max(1, Math.min(10, Math.floor(level || 1)));
    const cacheKey = `${skinId}_${type}_${rotW}x${rotH}_L${lv}`;
    const hit = skinnedSpriteCache.get(cacheKey);
    if (hit) return hit;

    const { canvas, ctx } = createPixelCanvas(base.width, base.height);
    ctx.drawImage(base.canvas, 0, 0);

    // Metallic cosmetic cladding tint clipped cleanly to opaque sprite pixels
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    if (skinId === 'obsidian_stealth') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.fillRect(0, 0, base.width, base.height);
    } else if (skinId === 'billionaire_gold') {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.fillRect(0, 0, base.width, base.height);
    } else if (skinId === 'eco_emerald') {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.20)';
      ctx.fillRect(0, 0, base.width, base.height);
    } else if (skinId === 'cobalt_master') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.21)';
      ctx.fillRect(0, 0, base.width, base.height);
    }
    ctx.restore();

    // Crisp skin-themed foundation accent trim along front SW & SE perimeter
    const frontLeft = isoPt(base.anchorX, base.anchorY, 0.08, rotH - 0.04, 3);
    const frontMid = isoPt(base.anchorX, base.anchorY, rotW - 0.04, rotH - 0.04, 3);
    const frontRight = isoPt(base.anchorX, base.anchorY, rotW - 0.04, 0.08, 3);

    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(frontLeft[0], frontLeft[1]);
    ctx.lineTo(frontMid[0], frontMid[1]);
    ctx.lineTo(frontRight[0], frontRight[1]);
    ctx.stroke();

    ctx.strokeStyle = skin.trimColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(frontLeft[0], frontLeft[1]);
    ctx.lineTo(frontMid[0], frontMid[1]);
    ctx.lineTo(frontRight[0], frontRight[1]);
    ctx.stroke();
    ctx.restore();

    const entry: SpriteEntry = {
      canvas,
      anchorX: base.anchorX,
      anchorY: base.anchorY,
      width: base.width,
      height: base.height,
    };
    skinnedSpriteCache.set(cacheKey, entry);
    return entry;
  };

  const getUpgradedUnitIcon = (type: UnitTypeId, level: number): string => {
    const lv = Math.max(1, Math.min(10, Math.floor(level || 1)));
    if (lv <= 1) return icons[type] ?? '';
    const cacheKey = `${type}_L${lv}`;
    const hit = upgradedIconCache.get(cacheKey);
    if (hit) return hit;
    const def = UNITS[type];
    const sprite = getUpgradedUnitSprite(type, def.width, def.height, lv);
    const dataUrl = sprite ? makeThumbnailIcon(sprite) : icons[type] ?? '';
    upgradedIconCache.set(cacheKey, dataUrl);
    return dataUrl;
  };

  return {
    units,
    icons,
    getUpgradedUnitSprite,
    getSkinnedUnitSprite,
    getUpgradedUnitIcon,
    flareStack: drawFlareStackSprite(),
    padTiles: [drawConcretePadTile(0), drawConcretePadTile(1), drawConcretePadTile(2)],
  };
}

export function isSpriteAtlasReady(): boolean {
  return cachedAtlas !== null;
}

export function getSpriteAtlas(): SpriteAtlas {
  if (cachedAtlas) return cachedAtlas;

  const primitives = createSpritePrimitives();
  const units: Record<string, SpriteEntry> = {
    ...buildCoreUnitSprites(),
    ...buildExtraSprites(primitives),
  };

  const icons = {} as Record<UnitTypeId, string>;
  for (const id of UNIT_ORDER) {
    const def = UNITS[id];
    const key = `${id}_${def.width}x${def.height}`;
    const entry = units[key];
    icons[id] = entry ? makeThumbnailIcon(entry) : '';
  }

  cachedAtlas = finalizeAtlas(primitives, units, icons);
  return cachedAtlas;
}

/**
 * Non-blocking chunked sprite atlas builder for the boot loading screen.
 * Yields to animation frames between synthesis batches so the turbine animation stays 60fps.
 */
export function buildSpriteAtlasAsync(
  onProgress?: (ratio: number) => void
): Promise<SpriteAtlas> {
  if (cachedAtlas) {
    onProgress?.(1);
    return Promise.resolve(cachedAtlas);
  }
  if (atlasBuildPromise) {
    return atlasBuildPromise.then((atlas) => {
      onProgress?.(1);
      return atlas;
    });
  }

  atlasBuildPromise = (async () => {
    const primitives = createSpritePrimitives();
    onProgress?.(0.05);
    await yieldAnimationFrame();

    const coreUnits = buildCoreUnitSprites();
    onProgress?.(0.28);
    await yieldAnimationFrame();

    const extraUnits = buildExtraSprites(primitives);
    const units: Record<string, SpriteEntry> = {
      ...coreUnits,
      ...extraUnits,
    };
    onProgress?.(0.56);
    await yieldAnimationFrame();

    const icons = {} as Record<UnitTypeId, string>;
    const batchSize = 10;
    for (let i = 0; i < UNIT_ORDER.length; i += batchSize) {
      const end = Math.min(UNIT_ORDER.length, i + batchSize);
      for (let j = i; j < end; j++) {
        const id = UNIT_ORDER[j];
        const def = UNITS[id];
        const key = `${id}_${def.width}x${def.height}`;
        const entry = units[key];
        icons[id] = entry ? makeThumbnailIcon(entry) : '';
      }
      onProgress?.(0.56 + 0.34 * (end / Math.max(1, UNIT_ORDER.length)));
      await yieldAnimationFrame();
    }

    cachedAtlas = finalizeAtlas(primitives, units, icons);
    onProgress?.(1);
    await yieldAnimationFrame();
    return cachedAtlas;
  })();

  return atlasBuildPromise;
}

/**
 * Pre-warms upgraded (Lv 2..10) and skinned sprites for placed units in a loaded facility
 * so the first rendered frame of a saved complex has zero stutter.
 */
export async function prewarmPlantSpritesAsync(
  atlas: SpriteAtlas,
  placedUnits: Array<{ type: UnitTypeId; level?: number; facing?: number }>,
  skinId: BuildingSkinId,
  onProgress?: (ratio: number) => void
): Promise<void> {
  const seen = new Set<string>();
  const tasks: Array<{ type: UnitTypeId; rotW: number; rotH: number; level: number }> = [];

  for (const u of placedUnits) {
    const def = UNITS[u.type];
    const lv = Math.max(1, Math.min(10, Math.floor(u.level || 1)));
    const needsWarm = lv > 1 || (skinId !== 'industrial_steel' && def.kind !== 'prop');
    if (!needsWarm) continue;
    const isRotated = u.facing === 1 || u.facing === 3;
    const rotW = isRotated ? def.height : def.width;
    const rotH = isRotated ? def.width : def.height;
    const key = `${u.type}_${rotW}x${rotH}_L${lv}`;
    if (!seen.has(key)) {
      seen.add(key);
      tasks.push({ type: u.type, rotW, rotH, level: lv });
    }
  }

  if (tasks.length === 0) {
    onProgress?.(1);
    return;
  }

  const batchSize = 6;
  for (let i = 0; i < tasks.length; i += batchSize) {
    const end = Math.min(tasks.length, i + batchSize);
    for (let j = i; j < end; j++) {
      const task = tasks[j];
      atlas.getSkinnedUnitSprite(skinId, task.type, task.rotW, task.rotH, task.level);
    }
    onProgress?.(end / tasks.length);
    await yieldAnimationFrame();
  }
}

