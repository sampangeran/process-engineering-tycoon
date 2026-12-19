import { SpriteEntry } from './sprites';
import { HALF_H, HALF_W } from './sprites';

export interface SpritePrimitives {
  createPixelCanvas: (w: number, h: number) => {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
  };
  isoPt: (ax: number, ay: number, u: number, v: number, z?: number) => [number, number];
  drawPolygon: (
    ctx: CanvasRenderingContext2D,
    pts: Array<[number, number]>,
    fill: string,
    stroke?: string
  ) => void;
  drawFoundationSlab: (
    ctx: CanvasRenderingContext2D,
    ax: number,
    ay: number,
    w: number,
    h: number,
    thickness?: number,
    stripeColor?: string
  ) => void;
  drawIsoBox: (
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
    dither?: boolean
  ) => void;
  drawIsoCylinder: (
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
    ringZOffsets?: number[],
    ringColor?: string
  ) => void;
  drawPipeLine: (
    ctx: CanvasRenderingContext2D,
    ax: number,
    ay: number,
    pts: Array<[number, number, number]>,
    color: string,
    thickness?: number
  ) => void;
  colors: {
    OUTLINE: string;
    STEEL_HI: string;
    STEEL_LIGHT: string;
    STEEL_MID: string;
    STEEL_DARK: string;
    STEEL_DEEP: string;
    SAFETY_YELLOW: string;
    HAZARD_ORANGE: string;
  };
}

function createSpriteFrame(
  p: SpritePrimitives,
  w: number,
  h: number,
  extraTop = 82
): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  ax: number;
  ay: number;
  width: number;
  height: number;
} {
  const width = (w + h) * HALF_W + 30;
  const height = (w + h) * HALF_H + extraTop + 22;
  const ax = h * HALF_W + 15;
  const ay = extraTop;
  const { canvas, ctx } = p.createPixelCanvas(width, height);
  return { canvas, ctx, ax, ay, width, height };
}

function drawSphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  light: string,
  mid: string,
  dark: string,
  outline: string
) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = mid;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + r * 0.25, cy + r * 0.25, r * 0.72, 0, Math.PI * 2);
  ctx.fillStyle = dark;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - r * 0.28, cy - r * 0.28, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = light;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function buildExtraSprites(p: SpritePrimitives): Record<string, SpriteEntry> {
  const C = p.colors;
  const res: Record<string, SpriteEntry> = {};

  // === 17 NEW PROCESS & UTILITY UNITS ===

  // 1. Diesel Hydrotreater (HDT) 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 78);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#f59e0b');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.15, 0.2, 0.85, 0.7, 5, 18, '#fbbf24', '#d97706', '#b45309', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.38, 0.65, 5, 11, 56, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, C.STEEL_LIGHT, [16, 36], '#f59e0b');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.65, 1.4, 5, 9, 36, '#fde68a', '#f59e0b', '#b45309', '#fef3c7', [14], C.STEEL_HI);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[0.55, 0.55, 23], [0.55, 0.55, 38], [1.38, 0.65, 38]], '#f59e0b', 3);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[1.38, 0.65, 22], [0.65, 1.4, 22]], '#fbbf24', 3);
    res['hdt_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 2. Catalytic Reformer (CCR) 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 88);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 5, '#e879f9');
    const longX = w >= h;
    for (let i = 0; i < 3; i++) {
      const u = longX ? 0.58 + i * 0.75 : 0.65;
      const v = longX ? 0.62 : 0.58 + i * 0.75;
      p.drawIsoCylinder(f.ctx, f.ax, f.ay, u, v, 5, 9, 44 + i * 8, '#f5d0fe', '#c026d3', '#86198f', '#fae8ff', [16, 30], C.SAFETY_YELLOW);
    }
    p.drawIsoBox(f.ctx, f.ax, f.ay, longX ? 0.35 : 1.15, longX ? 1.15 : 0.35, longX ? 1.8 : 0.65, longX ? 0.65 : 1.8, 5, 16, C.STEEL_LIGHT, C.STEEL_MID, C.STEEL_DARK, true);
    res[`reformer_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 3. Methanol Synthesis Unit 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 82);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#10b981');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.25, 0.8, 1.45, 5, 22, '#6ee7b7', '#10b981', '#047857', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.42, 0.75, 5, 11, 60, C.STEEL_HI, C.STEEL_LIGHT, C.STEEL_DARK, '#d1fae5', [18, 38, 50], '#10b981');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.42, 1.45, 5, 8, 34, '#a7f3d0', '#34d399', '#059669', '#ecfdf5', [14], C.STEEL_HI);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[0.6, 0.8, 27], [0.6, 0.8, 42], [1.42, 0.75, 42]], '#34d399', 3);
    res['methanol_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 4. Fluid Catalytic Cracker (FCC) 3x3
  {
    const f = createSpriteFrame(p, 3, 3, 106);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 3, 3, 6, '#06b6d4');
    // Massive FCC regenerator vessel + tall catalytic riser + fractionator
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 1.8, 1.3, 0.9, 6, 20, C.STEEL_LIGHT, C.STEEL_MID, C.STEEL_DARK, true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.0, 1.0, 6, 17, 56, '#cffafe', '#06b6d4', '#0e7490', '#ecfeff', [20, 40], C.SAFETY_YELLOW);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 2.15, 0.9, 6, 10, 82, C.STEEL_HI, C.STEEL_MID, C.STEEL_DEEP, C.STEEL_LIGHT, [22, 46, 68], '#22d3ee');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 2.2, 2.15, 6, 11, 48, C.STEEL_LIGHT, C.STEEL_DARK, C.STEEL_DEEP, C.STEEL_HI, [18, 34], C.HAZARD_ORANGE);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[1.0, 1.0, 56], [2.15, 0.9, 64], [2.2, 2.15, 48]], '#22d3ee', 4);
    res['fcc_3x3'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 5. Polypropylene Unit (PP) 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 76);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#6366f1');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 0.95, 1.62, 0.85, 5, 22, '#a5b4fc', '#6366f1', '#4338ca', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.55, 0.5, 5, 9, 46, '#e0e7ff', '#818cf8', '#4f46e5', '#eef2ff', [16, 32], C.STEEL_HI);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.38, 0.5, 5, 9, 46, '#e0e7ff', '#818cf8', '#4f46e5', '#eef2ff', [16, 32], C.STEEL_HI);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[0.55, 0.5, 44], [1.38, 0.5, 44]], '#c7d2fe', 3);
    res['pp_unit_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 6. Hydrocracker Unit (HCU) 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 92);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 5, '#0284c7');
    const longX = w >= h;
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.2, longX ? 1.1 : 0.8, longX ? 0.8 : 1.1, 5, 24, '#7dd3fc', '#0284c7', '#0369a1', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 1.75 : 0.65, longX ? 0.65 : 1.75, 5, 11, 70, C.STEEL_HI, C.STEEL_MID, C.STEEL_DEEP, '#bae6fd', [20, 42, 60], '#38bdf8');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.45 : 1.35, longX ? 1.35 : 2.45, 5, 10, 50, '#bae6fd', '#0ea5e9', '#0369a1', '#e0f2fe', [18, 36], C.SAFETY_YELLOW);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[longX ? 1.75 : 0.65, longX ? 0.65 : 1.75, 58], [longX ? 2.45 : 1.35, longX ? 1.35 : 2.45, 48]], '#38bdf8', 3);
    res[`hcu_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 7. PET Resin Complex 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 84);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 5, '#db2777');
    const longX = w >= h;
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.2, longX ? 1.55 : 1.55, longX ? 1.55 : 1.55, 5, 26, '#fbcfe8', '#ec4899', '#be185d', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.35 : 0.65, longX ? 0.65 : 2.35, 5, 10, 58, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, '#fce7f3', [20, 40], '#f472b6');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.35 : 1.35, longX ? 1.35 : 2.35, 5, 9, 44, '#f9a8d4', '#db2777', '#9d174d', '#fdf2f8', [18], C.STEEL_HI);
    res[`pet_plant_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 8. NPK Specialty Blender 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 76);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#84cc16');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 1.0, 1.6, 0.8, 5, 20, '#d9f99d', '#84cc16', '#4d7c0f', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.55, 0.55, 5, 8, 44, '#ecfccb', '#84cc16', '#3f6212', '#f7fee7', [18, 32], C.SAFETY_YELLOW);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.1, 0.55, 5, 8, 48, '#bbf7d0', '#22c55e', '#15803d', '#dcfce7', [18, 34], C.STEEL_HI);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.6, 0.55, 5, 8, 42, '#bfdbfe', '#3b82f6', '#1d4ed8', '#eff6ff', [18, 30], C.STEEL_HI);
    res['npk_plant_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 9. Formaldehyde & Resin Unit 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 80);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#d97706');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.2, 0.85, 1.55, 5, 24, '#fde68a', '#f59e0b', '#b45309', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.45, 0.65, 5, 10, 56, C.STEEL_HI, C.STEEL_LIGHT, C.STEEL_DARK, '#fef3c7', [18, 38], '#f59e0b');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.45, 1.45, 5, 9, 36, '#fed7aa', '#ea580c', '#9a3412', '#ffedd5', [14], C.SAFETY_YELLOW);
    res['resin_unit_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 10. PVC Compounding Unit 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 82);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 5, '#e11d48');
    const longX = w >= h;
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.25, longX ? 1.45 : 1.5, longX ? 1.5 : 1.45, 5, 24, '#fecdd3', '#f43f5e', '#be123c', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.25 : 0.65, longX ? 0.65 : 2.25, 5, 10, 54, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, '#ffe4e6', [18, 36], '#fb7185');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.25 : 1.35, longX ? 1.35 : 2.25, 5, 10, 42, C.STEEL_LIGHT, C.STEEL_DARK, C.STEEL_DEEP, C.STEEL_HI, [16], C.SAFETY_YELLOW);
    res[`pvc_plant_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 11. Combined-Cycle Utility Island (CCGT) 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 90);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 6, C.SAFETY_YELLOW);
    const longX = w >= h;
    // Turbine hall + twin HRSG stacks + cooling cells
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.2, longX ? 1.5 : 1.5, longX ? 1.5 : 1.5, 6, 28, '#e2e8f0', '#64748b', '#334155', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.35 : 0.65, longX ? 0.65 : 2.35, 6, 9, 68, C.STEEL_HI, C.STEEL_MID, C.STEEL_DEEP, '#fef08a', [22, 46], C.SAFETY_YELLOW);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.35 : 1.35, longX ? 1.35 : 2.35, 6, 9, 68, C.STEEL_HI, C.STEEL_MID, C.STEEL_DEEP, '#fef08a', [22, 46], C.SAFETY_YELLOW);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.45, 0.45, 0.9, 0.9, 34, 8, '#38bdf8', '#0284c7', '#0369a1');
    res[`ccgt_utility_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 12. Deep-Water Marine Terminal 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 84);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 6, '#10b981');
    const longX = w >= h;
    // Heavy cargo loading gantry + manifold bank + container bay
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.2, longX ? 1.3 : 1.5, longX ? 1.5 : 1.3, 6, 16, '#34d399', '#059669', '#047857', true);
    p.drawIsoBox(f.ctx, f.ax, f.ay, longX ? 1.7 : 0.3, longX ? 0.3 : 1.7, 0.9, 0.9, 6, 14, '#fbbf24', '#d97706', '#b45309');
    // Tall gantry crane towers
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.3, 0.3, 0.25, 0.25, 22, 34, '#f87171', '#dc2626', '#991b1b');
    p.drawIsoBox(f.ctx, f.ax, f.ay, longX ? 2.4 : 0.3, longX ? 0.3 : 2.4, 0.25, 0.25, 20, 36, '#f87171', '#dc2626', '#991b1b');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.25, 0.25, longX ? 2.45 : 0.35, longX ? 0.35 : 2.45, 54, 6, '#fca5a5', '#ef4444', '#b91c1c');
    res[`mega_export_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 13. Solar & Battery Microgrid 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 62);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 5, '#38bdf8');
    // Rows of crisp deep-blue photovoltaic panels + white battery Megapacks
    for (let iu = 0; iu < w; iu++) {
      for (let iv = 0; iv < h; iv++) {
        if (iu === w - 1 && iv === h - 1) {
          // Battery inverter block
          p.drawIsoBox(f.ctx, f.ax, f.ay, iu + 0.12, iv + 0.12, 0.76, 0.76, 5, 16, '#f8fafc', '#cbd5e1', '#94a3b8', true);
          p.drawIsoBox(f.ctx, f.ax, f.ay, iu + 0.22, iv + 0.22, 0.56, 0.2, 21, 3, '#34d399', '#10b981', '#059669');
        } else {
          // Photovoltaic solar rack
          p.drawIsoBox(f.ctx, f.ax, f.ay, iu + 0.12, iv + 0.15, 0.76, 0.7, 5, 6, '#1e3a8a', '#1d4ed8', '#172554');
          p.drawIsoBox(f.ctx, f.ax, f.ay, iu + 0.16, iv + 0.19, 0.68, 0.62, 11, 2, '#38bdf8', '#0284c7', '#1e40af');
        }
      }
    }
    res[`solar_grid_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 14. Green Hydrogen Electrolyzer 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 76);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#06b6d4');
    // Twin modular PEM electrolyzer stacks + spherical H2 buffer
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 0.2, 0.75, 1.55, 5, 22, '#e0f2fe', '#38bdf8', '#0284c7', true);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 1.05, 0.2, 0.75, 0.75, 5, 22, '#cffafe', '#22d3ee', '#0891b2', true);
    const [sx, sy] = p.isoPt(f.ax, f.ay, 1.45, 1.42, 18);
    drawSphere(f.ctx, sx, sy, 13, '#ecfeff', '#67e8f9', '#0891b2', C.OUTLINE);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[0.55, 0.55, 27], [1.45, 0.55, 27], [1.45, 1.42, 24]], '#67e8f9', 3);
    res['electrolyzer_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 15. Carbon Capture & E-Methanol 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 88);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 5, '#10b981');
    const longX = w >= h;
    // Direct air capture fan banks + CO2 absorber column + e-methanol reactor
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 0.2, longX ? 1.35 : 1.55, longX ? 1.55 : 1.35, 5, 22, '#d1fae5', '#10b981', '#047857', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.15 : 0.65, longX ? 0.65 : 2.15, 5, 11, 64, '#ecfdf5', '#34d399', '#065f46', '#f0fdf4', [20, 42], '#38bdf8');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.45 : 1.4, longX ? 1.4 : 2.45, 5, 9, 44, C.STEEL_HI, C.STEEL_LIGHT, C.STEEL_DARK, '#d1fae5', [16], '#10b981');
    res[`ccus_emethanol_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 16. Sustainable Aviation Fuel (SAF) Plant 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 92);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 5, '#14b8a6');
    const longX = w >= h;
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.2, longX ? 1.4 : 1.55, longX ? 1.55 : 1.4, 5, 26, '#ccfbf1', '#14b8a6', '#0f766e', true);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.1 : 0.65, longX ? 0.65 : 2.1, 5, 11, 72, '#f0fdfa', '#2dd4bf', '#115e59', '#ccfbf1', [22, 44, 60], '#fbbf24');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 2.5 : 1.4, longX ? 1.4 : 2.5, 5, 10, 50, '#bae6fd', '#0284c7', '#075985', '#e0f2fe', [18, 34], '#2dd4bf');
    res[`saf_plant_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 17. Clean Modular Steam Core (Lv 100 Endgame) 3x3
  {
    const f = createSpriteFrame(p, 3, 3, 106);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 3, 3, 7, '#fbbf24');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 0.18, 2.64, 2.64, 7, 14, '#e2e8f0', '#94a3b8', '#475569', true);
    // Clean central cylindrical containment vessel with radiant sky-emerald energy rings
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.5, 1.5, 21, 24, 52, '#f8fafc', '#cbd5e1', '#64748b', '#e0f2fe', [14, 30, 44], '#38bdf8');
    // Dome cap
    const [dx, dy] = p.isoPt(f.ax, f.ay, 1.5, 1.5, 73);
    drawSphere(f.ctx, dx, dy, 21, '#f0f9ff', '#bae6fd', '#0284c7', C.OUTLINE);
    // Twin perimeter steam condensers
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.55, 2.4, 21, 8, 36, '#fef3c7', '#f59e0b', '#b45309', '#fffbeb', [16], '#fbbf24');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 2.4, 0.55, 21, 8, 36, '#fef3c7', '#f59e0b', '#b45309', '#fffbeb', [16], '#fbbf24');
    res['clean_core_3x3'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // === 10 FUNCTIONAL SUPPORT BUILDINGS ===

  // 1. Assembly Point (Muster Area) 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 50);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 3, '#22c55e');
    // Green safety tarmac diamond
    const pts = [
      p.isoPt(f.ax, f.ay, 0.14, 0.14, 4),
      p.isoPt(f.ax, f.ay, 0.86, 0.14, 4),
      p.isoPt(f.ax, f.ay, 0.86, 0.86, 4),
      p.isoPt(f.ax, f.ay, 0.14, 0.86, 4),
    ];
    p.drawPolygon(f.ctx, pts, '#15803d', C.OUTLINE);
    // Crisp white cross painted on ground
    const [cx, cy] = p.isoPt(f.ax, f.ay, 0.5, 0.5, 4);
    f.ctx.fillStyle = '#f8fafc';
    f.ctx.fillRect(cx - 6, cy - 2, 12, 4);
    f.ctx.fillRect(cx - 2, cy - 4, 4, 8);
    // Standing green Assembly Point sign post on back corner
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 0.18, 0.12, 0.12, 4, 18, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.12, 0.12, 0.36, 0.14, 20, 12, '#4ade80', '#16a34a', '#15803d');
    res['assembly_point_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 2. Central Control Room (CCR) 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 74);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#38bdf8');
    // Blast-resistant fortified concrete DCS bunker + illuminated blue control windows + roof comms dish
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.16, 0.18, 1.66, 1.64, 5, 24, '#e2e8f0', '#94a3b8', '#64748b', true);
    // Blue-tinted observation control room windows on front faces
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.3, 1.72, 1.38, 0.12, 14, 9, '#7dd3fc', '#0284c7', '#0369a1');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 1.72, 0.3, 0.12, 1.38, 14, 9, '#7dd3fc', '#0284c7', '#0369a1');
    // Roof HVAC + DCS antenna tower & parabolic dish
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.3, 0.3, 0.6, 0.6, 29, 7, C.STEEL_LIGHT, C.STEEL_MID, C.STEEL_DARK);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.4, 0.6, 29, 3, 24, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, '#38bdf8');
    const [dx, dy] = p.isoPt(f.ax, f.ay, 1.4, 0.6, 52);
    drawSphere(f.ctx, dx, dy, 6, '#f8fafc', '#cbd5e1', '#64748b', C.OUTLINE);
    res['control_room_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 3. Site Admin Office 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 74);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#60a5fa');
    // Two-story corporate glass-and-concrete office block
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.2, 1.6, 1.6, 5, 16, '#f1f5f9', '#cbd5e1', '#94a3b8', true);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.24, 0.24, 1.52, 1.52, 21, 16, '#e2e8f0', '#60a5fa', '#2563eb');
    // Horizontal concrete roof fascia
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 0.18, 1.64, 1.64, 37, 4, '#f8fafc', '#94a3b8', '#64748b');
    // Front entrance canopy
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.65, 1.72, 0.7, 0.22, 13, 3, '#38bdf8', '#0284c7', '#0369a1');
    res['admin_office_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 4. Security Gatehouse 2x1 & 1x2
  for (const [w, h] of [[2, 1], [1, 2]] as const) {
    const f = createSpriteFrame(p, w, h, 56);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 4, C.SAFETY_YELLOW);
    const longX = w >= h;
    // Guard booth + striped red/white boom barrier
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.15, 0.15, 0.7, 0.7, 4, 18, '#f8fafc', '#94a3b8', '#475569');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.12, 0.12, 0.76, 0.76, 22, 4, '#38bdf8', '#0284c7', '#0369a1');
    // Boom barrier arm spanning the roadway lane
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [longX ? 0.85 : 0.5, longX ? 0.5 : 0.85, 11],
        [longX ? 1.85 : 0.5, longX ? 0.5 : 1.85, 11],
      ],
      '#ef4444',
      4
    );
    res[`security_gate_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 5. Emergency Fire Station 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 76);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#ef4444');
    // Red station hall + twin white roll-up truck bay doors + hose drying tower
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.16, 0.2, 1.66, 1.56, 5, 22, '#f87171', '#dc2626', '#991b1b', true);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.3, 1.72, 0.55, 0.08, 6, 14, '#f8fafc', '#e2e8f0', '#cbd5e1');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 1.05, 1.72, 0.55, 0.08, 6, 14, '#f8fafc', '#e2e8f0', '#cbd5e1');
    // Hose & siren tower
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.22, 0.24, 0.5, 0.5, 27, 22, '#fca5a5', '#ef4444', '#b91c1c');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.35, 0.37, 0.24, 0.24, 49, 5, '#fde047', '#f59e0b', '#d97706');
    res['fire_station_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 6. Quality Control Laboratory 2x1 & 1x2
  for (const [w, h] of [[2, 1], [1, 2]] as const) {
    const f = createSpriteFrame(p, w, h, 64);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 4, '#2dd4bf');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.14, 0.14, w - 0.28, h - 0.28, 4, 20, '#f8fafc', '#e2e8f0', '#94a3b8', true);
    // Cleanroom teal accent stripe & roof fume hood stacks
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.12, 0.12, w - 0.24, h - 0.24, 20, 4, '#2dd4bf', '#14b8a6', '#0f766e');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, w * 0.35, h * 0.5, 24, 4, 16, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, '#99f6e4');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, w * 0.7, h * 0.5, 24, 4, 16, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, '#99f6e4');
    res[`qc_lab_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 7. Maintenance Workshop 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 72);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, C.SAFETY_YELLOW);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.16, 0.18, 1.66, 1.62, 5, 22, '#cbd5e1', '#64748b', '#475569', true);
    // Industrial sawtooth yellow crane bay stripe
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.24, 0.24, 1.52, 0.45, 27, 8, '#fde047', '#eab308', '#ca8a04');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.24, 1.15, 1.52, 0.45, 27, 8, '#fde047', '#eab308', '#ca8a04');
    res['workshop_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 8. Automated Truck Weighbridge 2x1 & 1x2
  for (const [w, h] of [[2, 1], [1, 2]] as const) {
    const f = createSpriteFrame(p, w, h, 58);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 4, '#f59e0b');
    const longX = w >= h;
    // Steel scale deck + small operator kiosk + overhead canopy
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.12, 0.16, w - 0.24, h - 0.32, 4, 4, '#475569', '#334155', '#1e293b');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.15, 0.15, 0.45, 0.45, 8, 14, '#fef3c7', '#f59e0b', '#b45309');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.2, 0.2, longX ? 1.6 : 0.6, longX ? 0.6 : 1.6, 22, 4, '#e2e8f0', '#94a3b8', '#64748b');
    res[`weighbridge_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 9. Staff Canteen & Clinic 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 70);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#34d399');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 0.18, 1.64, 1.64, 5, 20, '#f8fafc', '#cbd5e1', '#94a3b8', true);
    // Warm amber dining windows + green clinic cross badge on roof
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.3, 1.74, 1.4, 0.08, 11, 8, '#fde68a', '#f59e0b', '#d97706');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.26, 0.26, 1.48, 1.48, 25, 4, '#6ee7b7', '#10b981', '#059669');
    res['canteen_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 10. Corporate R&D Innovation Center 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 88);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 6, '#38bdf8');
    const longX = w >= h;
    // Sleek 3-tier architectural glass headquarters + helical roof spire
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 0.18, w - 0.36, h - 0.36, 6, 18, '#e0f2fe', '#38bdf8', '#0284c7', true);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.35, 0.35, w - 0.7, h - 0.7, 24, 18, '#f8fafc', '#60a5fa', '#1d4ed8');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 1.5 : 1.0, longX ? 1.0 : 1.5, 42, 7, 26, '#fef3c7', '#fbbf24', '#d97706', '#fffbeb', [12], '#38bdf8');
    res[`rd_center_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 11. Process Research Lab 2x2 (Era 2 Tech Tree Facility)
  {
    const f = createSpriteFrame(p, 2, 2, 82);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#06b6d4');
    // Cleanroom lower laboratory block (crisp architectural white/slate)
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.16, 0.18, 1.66, 1.64, 5, 22, '#f8fafc', '#cbd5e1', '#64748b', true);
    // Illuminated cyan/cobalt analytical lab windows along front SW & SE facades
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.28, 1.74, 1.38, 0.1, 13, 9, '#67e8f9', '#06b6d4', '#0e7490');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 1.74, 0.28, 0.1, 1.38, 13, 9, '#67e8f9', '#06b6d4', '#0e7490');
    // Upper cleanroom penthouse & cobalt trim band
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.32, 0.34, 1.32, 1.28, 27, 10, '#e0f2fe', '#38bdf8', '#0284c7');
    // Glazed cyan geodesic skylight dome on roof center-left
    const [dx, dy] = p.isoPt(f.ax, f.ay, 0.86, 0.92, 41);
    drawSphere(f.ctx, dx, dy, 10, '#ecfeff', '#22d3ee', '#0369a1', C.OUTLINE);
    // Twin laboratory fume-hood exhaust stacks + catalyst telemetry mast on back-right corner
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.45, 0.52, 37, 4, 22, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, '#67e8f9', [10], '#06b6d4');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.5, 1.36, 37, 3, 28, C.STEEL_HI, C.STEEL_LIGHT, C.STEEL_DARK, '#fde047');
    // Precision piping from rooftop cooling skid to skylight dome
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[0.45, 1.4, 29], [0.45, 1.4, 38], [0.86, 0.92, 38]], '#22d3ee', 2.5);
    res['research_lab_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 12. R&D-Exclusive Deep Catalytic Cracker (DCC) 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 102);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 6, '#f43f5e');
    const longX = w >= h;
    // Industrial catalyst preheat furnace block
    p.drawIsoBox(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 0.2 : 0.25,
      longX ? 1.15 : 0.2,
      longX ? 1.45 : 0.72,
      longX ? 0.72 : 1.45,
      6,
      20,
      '#fda4af',
      '#e11d48',
      '#881337',
      true
    );
    // Primary deep-cracking regenerator vessel (large crimson/steel cylinder)
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 0.85 : 1.28,
      longX ? 0.65 : 0.85,
      6,
      15,
      58,
      '#ffe4e6',
      '#f43f5e',
      '#9f1239',
      '#fff1f2',
      [18, 38],
      C.SAFETY_YELLOW
    );
    // Twin ultra-tall catalytic riser & quench fractionator towers
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 2.1 : 1.32,
      longX ? 0.68 : 2.1,
      6,
      10,
      82,
      C.STEEL_HI,
      C.STEEL_MID,
      C.STEEL_DEEP,
      '#fde047',
      [20, 44, 66],
      '#fb7185'
    );
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 2.25 : 0.65,
      longX ? 1.42 : 2.25,
      6,
      9,
      54,
      '#fef3c7',
      '#f59e0b',
      '#b45309',
      '#fffbeb',
      [16, 36],
      C.STEEL_HI
    );
    // Overhead cyclone crossover riser pipes
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [longX ? 0.85 : 1.28, longX ? 0.65 : 0.85, 60],
        [longX ? 1.48 : 1.3, longX ? 0.66 : 1.48, 72],
        [longX ? 2.1 : 1.32, longX ? 0.68 : 2.1, 70],
      ],
      '#fb7185',
      4
    );
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [longX ? 2.1 : 1.32, longX ? 0.68 : 2.1, 48],
        [longX ? 2.25 : 0.65, longX ? 1.42 : 2.25, 48],
      ],
      '#fbbf24',
      3
    );
    res[`dcc_unit_${w}x${h}`] = {
      canvas: f.canvas,
      anchorX: f.ax,
      anchorY: f.ay,
      width: f.width,
      height: f.height,
    };
  }

  // 13. R&D-Exclusive Hydrogen Fuel Cell Array 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 82);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#06b6d4');
    // Modular PEM fuel cell stack cabinets (2 cleanroom white/cyan arrays)
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.16, 0.22, 0.72, 1.54, 5, 24, '#f8fafc', '#cbd5e1', '#64748b', true);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.22, 0.3, 0.6, 1.38, 29, 4, '#67e8f9', '#06b6d4', '#0e7490');
    // Glowing cyan fuel-cell status strips along cabinet side
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.86, 0.36, 0.06, 1.24, 13, 8, '#a5f3fc', '#22d3ee', '#0284c7');

    // Second modular inverter & transformer cabinet
    p.drawIsoBox(f.ctx, f.ax, f.ay, 1.1, 1.05, 0.74, 0.74, 5, 20, '#e0f2fe', '#38bdf8', '#0369a1', true);
    // Clean water-vapor exhaust stack
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.48, 1.42, 25, 5, 24, '#f8fafc', '#94a3b8', '#475569', '#67e8f9', [10], '#38bdf8');

    // Twin pressurized Green H2 buffer spheres on back-right pad
    const [s1x, s1y] = p.isoPt(f.ax, f.ay, 1.42, 0.48, 16);
    drawSphere(f.ctx, s1x, s1y, 11, '#ecfeff', '#22d3ee', '#0e7490', C.OUTLINE);
    const [s2x, s2y] = p.isoPt(f.ax, f.ay, 1.65, 0.78, 14);
    drawSphere(f.ctx, s2x, s2y, 8, '#ecfeff', '#38bdf8', '#0369a1', C.OUTLINE);

    // Cyan H2 manifold piping connecting spheres into PEM stacks
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [1.42, 0.48, 22],
        [0.98, 0.55, 22],
        [0.52, 0.55, 22],
      ],
      '#22d3ee',
      3
    );
    res['h2_fuel_cell_2x2'] = {
      canvas: f.canvas,
      anchorX: f.ax,
      anchorY: f.ay,
      width: f.width,
      height: f.height,
    };
  }

  // 14. R&D-Exclusive High-Efficiency Steam Cracker 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 92);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#38bdf8');
    // Twin radiant cracking furnace chambers with sleek titanium/slate cladding
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.14, 0.22, 0.72, 1.48, 5, 24, '#e2e8f0', '#64748b', '#334155', true);
    // Glowing high-temp amber furnace sight-glass firebox band
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.12, 1.66, 0.76, 0.08, 11, 7, '#fef08a', '#f97316', '#c2410c');
    // Cyan heat-recovery economizer & convection hood on furnace roof
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.22, 0.32, 0.56, 1.28, 29, 10, '#e0f2fe', '#0284c7', '#0369a1');
    // Sleek insulated flue-gas economizer stack
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.5, 0.62, 39, 5, 30, '#f8fafc', '#94a3b8', '#475569', '#67e8f9', [10, 20], '#38bdf8');

    // Primary high-yield quench fractionator & Transfer Line Exchanger (TLE) column
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      1.42,
      0.56,
      5,
      11,
      68,
      '#f1f5f9',
      '#64748b',
      '#1e293b',
      '#fde047',
      [18, 36, 54],
      '#22d3ee'
    );
    // Secondary heat-recovery steam generator drum on front-right pad
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      1.48,
      1.42,
      5,
      9,
      36,
      '#cffafe',
      '#06b6d4',
      '#155e75',
      '#ecfeff',
      [14, 26],
      C.SAFETY_YELLOW
    );
    // Overhead heat-recovery transfer crossover pipes
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [0.5, 0.96, 39],
        [0.95, 0.76, 48],
        [1.42, 0.56, 48],
      ],
      '#38bdf8',
      3.5
    );
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [1.42, 0.56, 36],
        [1.48, 1.42, 36],
      ],
      '#fbbf24',
      3
    );
    res['he_cracker_2x2'] = {
      canvas: f.canvas,
      anchorX: f.ax,
      anchorY: f.ay,
      width: f.width,
      height: f.height,
    };
  }

  // 15. Industrial Air Filter 1x1 (Lv 15 Passive CO2 & Particulate Abatement)
  {
    const f = createSpriteFrame(p, 1, 1, 64);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 4, '#10b981');
    // Baghouse steel enclosure with louver intake strips
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.14, 0.16, 0.72, 0.68, 4, 20, '#e2e8f0', '#94a3b8', '#475569', true);
    // Emerald HEPA intake filter grilles on both front faces
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.22, 0.8, 0.56, 0.06, 9, 10, '#6ee7b7', '#10b981', '#047857');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.82, 0.24, 0.06, 0.52, 9, 10, '#6ee7b7', '#059669', '#065f46');
    // Rooftop centrifugal exhaust blower housing + clean vent stack
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.24, 0.26, 0.52, 0.48, 24, 6, '#f8fafc', '#cbd5e1', '#64748b');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.5, 0.48, 30, 5, 18, '#f1f5f9', '#cbd5e1', '#64748b', '#34d399', [8], '#10b981');
    res['industrial_filter_1x1'] = {
      canvas: f.canvas,
      anchorX: f.ax,
      anchorY: f.ay,
      width: f.width,
      height: f.height,
    };
  }

  // 16. Carbon Scrubber Tower 2x2 (Lv 25 Active Green Tech CO2 Abatement)
  {
    const f = createSpriteFrame(p, 2, 2, 88);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#10b981');
    // Chemical caustic wash skid & pump house on front-left
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.14, 1.05, 0.76, 0.78, 5, 18, '#d1fae5', '#10b981', '#065f46', true);
    // Twin packed-bed CO2 absorber & mist-eliminator towers
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.62, 0.54, 5, 11, 62, '#ecfdf5', '#10b981', '#065f46', '#6ee7b7', [18, 36, 52], C.STEEL_HI);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.44, 0.64, 5, 10, 54, C.STEEL_HI, C.STEEL_MID, C.STEEL_DEEP, '#34d399', [16, 34], '#10b981');
    // Clean-vapor knockout drum on front-right
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.42, 1.45, 5, 8, 28, '#f8fafc', '#cbd5e1', '#64748b', '#a7f3d0', [12], '#059669');
    // Overhead scrubber crossover ducts
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[0.62, 0.54, 52], [1.04, 0.58, 58], [1.44, 0.64, 50]], '#34d399', 3.5);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[1.44, 0.64, 30], [1.42, 1.45, 28]], '#6ee7b7', 3);
    res['carbon_scrubber_2x2'] = {
      canvas: f.canvas,
      anchorX: f.ax,
      anchorY: f.ay,
      width: f.width,
      height: f.height,
    };
  }

  // 17. R&D-Exclusive Carbon Capture Module 2x2 (Amine Absorber + Cryogenic CO2 Liquefaction)
  {
    const f = createSpriteFrame(p, 2, 2, 94);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#06b6d4');
    // Cryogenic compression & liquefaction module housing
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.14, 0.22, 0.72, 1.54, 5, 22, '#e0f2fe', '#0284c7', '#0c4a6e', true);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.18, 1.72, 0.64, 0.08, 10, 8, '#a5f3fc', '#22d3ee', '#0e7490');
    // Gleaming high-capacity amine capture column with emerald/cyan telemetry rings
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.38, 0.56, 5, 12, 72, '#f8fafc', '#14b8a6', '#115e59', '#67e8f9', [18, 36, 54], '#22d3ee');
    // Twin pressurized liquid-CO2 sequestration spheres on front-right
    const [c1x, c1y] = p.isoPt(f.ax, f.ay, 1.24, 1.46, 15);
    drawSphere(f.ctx, c1x, c1y, 10, '#ecfeff', '#14b8a6', '#0f766e', C.OUTLINE);
    const [c2x, c2y] = p.isoPt(f.ax, f.ay, 1.66, 1.28, 13);
    drawSphere(f.ctx, c2x, c2y, 8, '#ecfeff', '#38bdf8', '#0369a1', C.OUTLINE);
    // Cryogenic insulated crossover header
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[0.5, 0.65, 27], [0.95, 0.6, 42], [1.38, 0.56, 42]], '#22d3ee', 3.5);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[1.38, 0.56, 24], [1.24, 1.46, 22]], '#34d399', 3);
    res['carbon_capture_module_2x2'] = {
      canvas: f.canvas,
      anchorX: f.ax,
      anchorY: f.ay,
      width: f.width,
      height: f.height,
    };
  }

  // 18. R&D-Exclusive Advanced Fractional Distillation Tower 3x2 & 2x3
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 112);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 6, '#38bdf8');
    const longX = w >= h;
    // Dual crude charge preheater furnace with amber sight-glass
    p.drawIsoBox(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 0.16 : 1.08,
      longX ? 1.08 : 0.16,
      longX ? 1.15 : 0.78,
      longX ? 0.78 : 1.15,
      6,
      22,
      '#e2e8f0',
      '#475569',
      '#1e293b',
      true
    );
    p.drawIsoBox(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 0.24 : 1.82,
      longX ? 1.82 : 0.24,
      longX ? 0.96 : 0.08,
      longX ? 0.08 : 0.96,
      11,
      7,
      '#fef08a',
      '#f97316',
      '#c2410c'
    );
    // Primary ultra-tall Atmospheric Super-Fractionator Column (z=90!)
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 1.45 : 0.65,
      longX ? 0.65 : 1.45,
      6,
      13,
      90,
      '#f8fafc',
      '#94a3b8',
      '#334155',
      '#38bdf8',
      [18, 36, 54, 72],
      '#38bdf8'
    );
    // Secondary Vacuum Side-Draw & Aromatics Stabilizer Tower
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 2.38 : 1.35,
      longX ? 1.25 : 2.38,
      6,
      10,
      68,
      '#e0f2fe',
      '#0284c7',
      '#075985',
      '#fde047',
      [16, 36, 54],
      C.STEEL_HI
    );
    // Overhead cryogenic reflux condenser drum
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 0.65 : 0.58,
      longX ? 0.58 : 0.65,
      6,
      8,
      44,
      '#cffafe',
      '#06b6d4',
      '#155e75',
      '#ecfeff',
      [14, 28],
      '#38bdf8'
    );
    // Multi-stage side-draw overhead vapor lines
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [longX ? 0.65 : 0.58, longX ? 0.58 : 0.65, 46],
        [longX ? 1.45 : 0.65, longX ? 0.65 : 1.45, 76],
        [longX ? 2.38 : 1.35, longX ? 1.25 : 2.38, 66],
      ],
      '#38bdf8',
      3.5
    );
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [longX ? 0.72 : 1.45, longX ? 1.45 : 0.72, 28],
        [longX ? 1.45 : 0.65, longX ? 0.65 : 1.45, 34],
      ],
      '#f59e0b',
      3.5
    );
    res[`adv_distillation_${w}x${h}`] = {
      canvas: f.canvas,
      anchorX: f.ax,
      anchorY: f.ay,
      width: f.width,
      height: f.height,
    };
  }

  // 19. R&D-Exclusive Heavy Cracker Unit 3x2 & 2x3 (Dual-Feed Pyrolysis Furnace + Quench Complex)
  for (const [w, h] of [[3, 2], [2, 3]] as const) {
    const f = createSpriteFrame(p, w, h, 108);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, w, h, 6, '#f97316');
    const longX = w >= h;
    // Heavy twin-cell pyrolysis cracking furnace block
    p.drawIsoBox(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 0.16 : 0.22,
      longX ? 0.22 : 0.16,
      longX ? 1.35 : 0.85,
      longX ? 0.85 : 1.35,
      6,
      28,
      '#e2e8f0',
      '#475569',
      '#1e293b',
      true
    );
    // Glowing twin amber/crimson pyrolysis radiant burner strips
    p.drawIsoBox(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 0.22 : 1.03,
      longX ? 1.03 : 0.22,
      longX ? 1.2 : 0.08,
      longX ? 0.08 : 1.2,
      12,
      8,
      '#fef08a',
      '#f97316',
      '#b91c1c'
    );
    // Twin radiant convection flue stacks above furnace
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 0.55 : 0.6, longX ? 0.6 : 0.55, 34, 5, 42, C.STEEL_HI, C.STEEL_MID, C.STEEL_DEEP, '#fbbf24', [14, 28], '#f97316');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, longX ? 1.15 : 0.62, longX ? 0.62 : 1.15, 34, 5, 38, C.STEEL_HI, C.STEEL_MID, C.STEEL_DEEP, '#fbbf24', [14, 26], '#f97316');
    // Massive Heavy Quench Oil & Olefin Splitter Column
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 2.25 : 1.35,
      longX ? 0.68 : 2.25,
      6,
      13,
      84,
      '#ffedd5',
      '#ea580c',
      '#7c2d12',
      '#fde047',
      [18, 38, 60],
      '#38bdf8'
    );
    // Secondary high-pressure steam-drum / TLE quench vessel on front apron
    p.drawIsoCylinder(
      f.ctx,
      f.ax,
      f.ay,
      longX ? 2.2 : 0.68,
      longX ? 1.46 : 2.2,
      6,
      10,
      46,
      '#e0f2fe',
      '#0284c7',
      '#0c4a6e',
      '#bae6fd',
      [16, 32],
      C.SAFETY_YELLOW
    );
    // High-temp transfer-line crossover ducts
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [longX ? 1.15 : 0.62, longX ? 0.62 : 1.15, 44],
        [longX ? 1.7 : 0.98, longX ? 0.65 : 1.7, 56],
        [longX ? 2.25 : 1.35, longX ? 0.68 : 2.25, 56],
      ],
      '#f97316',
      4
    );
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [longX ? 2.25 : 1.35, longX ? 0.68 : 2.25, 40],
        [longX ? 2.2 : 0.68, longX ? 1.46 : 2.2, 40],
      ],
      '#38bdf8',
      3.5
    );
    res[`heavy_cracker_${w}x${h}`] = {
      canvas: f.canvas,
      anchorX: f.ax,
      anchorY: f.ay,
      width: f.width,
      height: f.height,
    };
  }

  // === 14 DECORATIVE SITE PROPS ===

  // 1. Rubber Safety Cones 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 36);
    const spots: Array<[number, number]> = [[0.28, 0.32], [0.68, 0.34], [0.46, 0.68], [0.76, 0.72]];
    for (const [cu, cv] of spots) {
      const [x, y] = p.isoPt(f.ax, f.ay, cu, cv, 2);
      // Black rubber base
      f.ctx.fillStyle = '#1e293b';
      f.ctx.fillRect(x - 4, y - 1, 8, 3);
      // Bright orange cone body
      p.drawPolygon(f.ctx, [[x, y - 10], [x + 3, y], [x - 3, y]], '#f97316', C.OUTLINE);
      // Reflective white stripe
      f.ctx.fillStyle = '#f8fafc';
      f.ctx.fillRect(x - 2, y - 5, 4, 2);
    }
    res['rubber_cones_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 2. Industrial Asphalt Road 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 32);
    const pts = [
      p.isoPt(f.ax, f.ay, 0.02, 0.02, 1),
      p.isoPt(f.ax, f.ay, 0.98, 0.02, 1),
      p.isoPt(f.ax, f.ay, 0.98, 0.98, 1),
      p.isoPt(f.ax, f.ay, 0.02, 0.98, 1),
    ];
    p.drawPolygon(f.ctx, pts, '#334155', '#1e293b');
    // Subtle yellow road markings
    const a = p.isoPt(f.ax, f.ay, 0.15, 0.5, 2);
    const b = p.isoPt(f.ax, f.ay, 0.85, 0.5, 2);
    f.ctx.strokeStyle = '#eab308';
    f.ctx.lineWidth = 2;
    f.ctx.setLineDash([4, 4]);
    f.ctx.beginPath();
    f.ctx.moveTo(a[0], a[1]);
    f.ctx.lineTo(b[0], b[1]);
    f.ctx.stroke();
    f.ctx.setLineDash([]);
    res['asphalt_road_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 3. Safety Hazard Bollards 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 38);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 2);
    for (const [bu, bv] of [[0.24, 0.24], [0.76, 0.24], [0.24, 0.76], [0.76, 0.76]] as const) {
      p.drawIsoCylinder(f.ctx, f.ax, f.ay, bu, bv, 2, 3, 13, '#fef08a', '#eab308', '#a16207', '#fef9c3', [6], '#0f172a');
    }
    res['hazard_bollards_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 4. Perimeter Security Fence 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 44);
    const p1 = p.isoPt(f.ax, f.ay, 0.1, 0.5, 2);
    const p2 = p.isoPt(f.ax, f.ay, 0.9, 0.5, 2);
    const t1 = p.isoPt(f.ax, f.ay, 0.1, 0.5, 20);
    const t2 = p.isoPt(f.ax, f.ay, 0.9, 0.5, 20);
    p.drawPolygon(f.ctx, [t1, t2, p2, p1], 'rgba(148, 163, 184, 0.42)', '#475569');
    for (const u of [0.1, 0.5, 0.9]) {
      p.drawIsoCylinder(f.ctx, f.ax, f.ay, u, 0.5, 1, 2, 22, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, C.STEEL_HI);
    }
    res['security_fence_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 5. Floodlight Mast Tower 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 74);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 3);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.5, 0.5, 3, 3, 52, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, C.STEEL_HI);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.22, 0.35, 0.56, 0.3, 54, 6, '#fef9c3', '#fde047', '#eab308');
    res['floodlight_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 6. Greenbelt Buffer Trees 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 56);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.08, 0.08, 0.84, 0.84, 0, 4, '#4d7c0f', '#3f6212', '#365314');
    // Two lush pixel trees
    for (const [tu, tv, h] of [[0.38, 0.4, 24], [0.68, 0.64, 19]] as const) {
      p.drawIsoCylinder(f.ctx, f.ax, f.ay, tu, tv, 4, 2, 10, '#92400e', '#78350f', '#451a03', '#78350f');
      const [cx, cy] = p.isoPt(f.ax, f.ay, tu, tv, h);
      drawSphere(f.ctx, cx, cy, 10, '#4ade80', '#16a34a', '#14532d', C.OUTLINE);
    }
    res['buffer_trees_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 7. Windsock & Weather Mast 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 68);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 3);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.45, 0.5, 3, 2, 46, '#f8fafc', '#cbd5e1', '#64748b', '#f8fafc');
    // Classic orange & white windsock streaming out
    const [wx, wy] = p.isoPt(f.ax, f.ay, 0.45, 0.5, 46);
    p.drawPolygon(f.ctx, [[wx, wy - 4], [wx + 18, wy - 1], [wx + 18, wy + 4], [wx, wy + 4]], '#f97316', C.OUTLINE);
    f.ctx.fillStyle = '#f8fafc';
    f.ctx.fillRect(wx + 5, wy - 2, 4, 6);
    f.ctx.fillRect(wx + 12, wy - 1, 3, 5);
    res['windsock_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 8. Employee Parking Lot 2x1 & 1x2
  for (const [w, h] of [[2, 1], [1, 2]] as const) {
    const f = createSpriteFrame(p, w, h, 42);
    const pts = [
      p.isoPt(f.ax, f.ay, 0.04, 0.04, 1),
      p.isoPt(f.ax, f.ay, w - 0.04, 0.04, 1),
      p.isoPt(f.ax, f.ay, w - 0.04, h - 0.04, 1),
      p.isoPt(f.ax, f.ay, 0.04, h - 0.04, 1),
    ];
    p.drawPolygon(f.ctx, pts, '#334155', '#1e293b');
    const longX = w >= h;
    // Two parked industrial pickup trucks
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.25, 0.25, 0.55, 0.45, 2, 7, '#f8fafc', '#cbd5e1', '#94a3b8');
    p.drawIsoBox(f.ctx, f.ax, f.ay, longX ? 1.15 : 0.25, longX ? 0.28 : 1.15, 0.55, 0.45, 2, 7, '#38bdf8', '#0284c7', '#0369a1');
    res[`parking_lot_${w}x${h}`] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 9. Overhead Pipe Rack Arch 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 56);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.16, 0.5, 1, 3, 30, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, C.STEEL_HI);
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.84, 0.5, 1, 3, 30, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, C.STEEL_HI);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.1, 0.36, 0.8, 0.28, 30, 5, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK);
    p.drawPipeLine(f.ctx, f.ax, f.ay, [[0.14, 0.45, 36], [0.86, 0.45, 36]], '#eab308', 3);
    res['pipe_arch_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 10. Safety Shower & Eyewash 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 50);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 3, '#22c55e');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.5, 0.5, 3, 3, 26, '#86efac', '#22c55e', '#15803d', '#bbf7d0');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.32, 0.32, 0.36, 0.36, 26, 4, '#fde047', '#eab308', '#ca8a04');
    res['safety_shower_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 11. Chemical Drum Yard 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 44);
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.12, 0.12, 0.76, 0.76, 0, 4, '#fde047', '#eab308', '#ca8a04');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.34, 0.34, 4, 5, 13, '#93c5fd', '#3b82f6', '#1d4ed8', '#dbeafe');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.66, 0.36, 4, 5, 13, '#fca5a5', '#ef4444', '#b91c1c', '#fee2e2');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.5, 0.68, 4, 5, 13, '#86efac', '#22c55e', '#15803d', '#dcfce7');
    res['drum_yard_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 12. Flagpole Plaza 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 74);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 4, '#38bdf8');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.5, 0.5, 4, 2, 52, C.STEEL_HI, C.STEEL_LIGHT, C.STEEL_MID, '#fbbf24');
    const [fx, fy] = p.isoPt(f.ax, f.ay, 0.5, 0.5, 54);
    p.drawPolygon(f.ctx, [[fx, fy], [fx + 16, fy + 2], [fx + 16, fy + 11], [fx, fy + 9]], '#0284c7', C.OUTLINE);
    f.ctx.fillStyle = '#fbbf24';
    f.ctx.fillRect(fx + 3, fy + 3, 10, 2);
    res['flagpole_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 13. Industrial Helipad 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 50);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, C.SAFETY_YELLOW);
    const padPts = [
      p.isoPt(f.ax, f.ay, 0.12, 0.12, 6),
      p.isoPt(f.ax, f.ay, 1.88, 0.12, 6),
      p.isoPt(f.ax, f.ay, 1.88, 1.88, 6),
      p.isoPt(f.ax, f.ay, 0.12, 1.88, 6),
    ];
    p.drawPolygon(f.ctx, padPts, '#334155', '#0f172a');
    // Yellow circle & H emblem
    const [hx, hy] = p.isoPt(f.ax, f.ay, 1.0, 1.0, 6);
    f.ctx.strokeStyle = '#eab308';
    f.ctx.lineWidth = 2.5;
    f.ctx.beginPath();
    f.ctx.ellipse(hx, hy, 22, 11, 0, 0, Math.PI * 2);
    f.ctx.stroke();
    f.ctx.fillStyle = '#fef08a';
    f.ctx.fillRect(hx - 7, hy - 5, 3, 10);
    f.ctx.fillRect(hx + 4, hy - 5, 3, 10);
    f.ctx.fillRect(hx - 7, hy - 1, 14, 2);
    // Corner safety lights
    for (const [lu, lv] of [[0.18, 0.18], [1.82, 0.18], [0.18, 1.82], [1.82, 1.82]] as const) {
      const [lx, ly] = p.isoPt(f.ax, f.ay, lu, lv, 7);
      f.ctx.fillStyle = '#22c55e';
      f.ctx.fillRect(lx - 2, ly - 2, 4, 4);
    }
    res['helipad_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 14. Executive Turbine Plaza 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 78);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#fbbf24');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.25, 0.25, 1.5, 1.5, 5, 5, '#4ade80', '#16a34a', '#15803d');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.65, 0.65, 0.7, 0.7, 10, 8, '#f8fafc', '#cbd5e1', '#64748b');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.0, 1.0, 18, 5, 32, '#fef9c3', '#fbbf24', '#d97706', '#fffbeb', [12, 24], '#38bdf8');
    const [tx, ty] = p.isoPt(f.ax, f.ay, 1.0, 1.0, 52);
    drawSphere(f.ctx, tx, ty, 9, '#fffbeb', '#fbbf24', '#b45309', C.OUTLINE);
    res['turbine_plaza_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // === 4 EXCLUSIVE MILESTONE ACHIEVEMENT MONUMENTS ===

  // 15. Zero-Incident Safety Bell (Bronze Milestone) 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 66);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 4, '#f59e0b');
    // Stepped sunlit granite plinth
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.14, 0.14, 0.72, 0.72, 4, 6, '#e2e8f0', '#94a3b8', '#64748b');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.24, 0.24, 0.52, 0.52, 10, 4, '#cbd5e1', '#64748b', '#475569');
    // Dark iron A-frame bell gantry posts & overhead yoke
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.26, 0.5, 14, 2, 30, '#64748b', '#334155', '#1e293b', '#94a3b8');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.74, 0.5, 14, 2, 30, '#64748b', '#334155', '#1e293b', '#94a3b8');
    p.drawPipeLine(
      f.ctx,
      f.ax,
      f.ay,
      [
        [0.24, 0.5, 44],
        [0.5, 0.5, 47],
        [0.76, 0.5, 44],
      ],
      '#475569',
      3
    );
    // Brushed-brass safety bell suspended from yoke
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 0.5, 0.5, 28, 7, 13, '#fef08a', '#f59e0b', '#b45309', '#fde047', [4], '#78350f');
    const [bx, by] = p.isoPt(f.ax, f.ay, 0.5, 0.5, 28);
    // Flared bell lip & clapper
    f.ctx.fillStyle = '#d97706';
    f.ctx.strokeStyle = C.OUTLINE;
    f.ctx.lineWidth = 1;
    f.ctx.beginPath();
    f.ctx.ellipse(bx, by, 9, 4.5, 0, 0, Math.PI * 2);
    f.ctx.fill();
    f.ctx.stroke();
    f.ctx.fillStyle = '#fef9c3';
    f.ctx.fillRect(bx - 4, by - 9, 2, 6);
    f.ctx.fillStyle = '#78350f';
    f.ctx.fillRect(bx - 1, by + 2, 3, 3);
    // Bronze safety plaque on front face
    const [px, py] = p.isoPt(f.ax, f.ay, 0.5, 0.86, 8);
    f.ctx.fillStyle = '#b45309';
    f.ctx.fillRect(px - 5, py - 2, 10, 4);
    f.ctx.fillStyle = '#fde68a';
    f.ctx.fillRect(px - 3, py - 1, 6, 2);
    res['safety_bell_monument_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 16. Crisis Responder Memorial (Silver Milestone) 1x1
  {
    const f = createSpriteFrame(p, 1, 1, 74);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 1, 1, 4, '#ef4444');
    // Dark slate memorial base + silver-trimmed pedestal
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.12, 0.12, 0.76, 0.76, 4, 6, '#475569', '#334155', '#1e293b');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.24, 0.24, 0.52, 0.52, 10, 5, '#e2e8f0', '#94a3b8', '#64748b');
    // Central brushed-silver memorial obelisk with crimson responder bands
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.34, 0.34, 0.32, 0.32, 15, 28, '#f8fafc', '#cbd5e1', '#64748b');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.33, 0.33, 0.34, 0.34, 22, 4, '#fca5a5', '#ef4444', '#b91c1c');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.33, 0.33, 0.34, 0.34, 34, 3, '#fca5a5', '#ef4444', '#b91c1c');
    // Sculpted silver crest + glowing safety beacon finial
    const [fx, fy] = p.isoPt(f.ax, f.ay, 0.5, 0.5, 48);
    drawSphere(f.ctx, fx, fy, 6, '#ffffff', '#cbd5e1', '#475569', C.OUTLINE);
    p.drawPolygon(
      f.ctx,
      [
        [fx, fy - 12],
        [fx + 4, fy - 4],
        [fx, fy - 2],
        [fx - 4, fy - 4],
      ],
      '#f87171',
      C.OUTLINE
    );
    f.ctx.fillStyle = '#fef08a';
    f.ctx.fillRect(fx - 1, fy - 8, 2, 4);
    res['crisis_memorial_1x1'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 17. Coastal Eco Fountain (Gold Milestone) 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 74);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#10b981');
    // Outer travertine stone basin rim
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.16, 0.16, 1.68, 1.68, 5, 7, '#f1f5f9', '#cbd5e1', '#94a3b8');
    // Turquoise coastal water pool inside basin
    const waterPts = [
      p.isoPt(f.ax, f.ay, 0.28, 0.28, 12),
      p.isoPt(f.ax, f.ay, 1.72, 0.28, 12),
      p.isoPt(f.ax, f.ay, 1.72, 1.72, 12),
      p.isoPt(f.ax, f.ay, 0.28, 1.72, 12),
    ];
    p.drawPolygon(f.ctx, waterPts, '#06b6d4', '#0e7490');
    // Sunlit inner water ripples
    const ripplePts = [
      p.isoPt(f.ax, f.ay, 0.44, 0.44, 12),
      p.isoPt(f.ax, f.ay, 1.56, 0.44, 12),
      p.isoPt(f.ax, f.ay, 1.56, 1.56, 12),
      p.isoPt(f.ax, f.ay, 0.44, 1.56, 12),
    ];
    p.drawPolygon(f.ctx, ripplePts, '#22d3ee');
    // Corner emerald planters & manicured shrubs
    for (const [pu, pv] of [
      [0.14, 0.14],
      [1.62, 0.14],
      [0.14, 1.62],
      [1.62, 1.62],
    ] as const) {
      p.drawIsoBox(f.ctx, f.ax, f.ay, pu, pv, 0.24, 0.24, 5, 8, '#cbd5e1', '#94a3b8', '#64748b');
      const [sx, sy] = p.isoPt(f.ax, f.ay, pu + 0.12, pv + 0.12, 15);
      drawSphere(f.ctx, sx, sy, 6, '#86efac', '#10b981', '#047857', C.OUTLINE);
    }
    // Tiered central marble pedestal & water bowl
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.0, 1.0, 12, 11, 10, '#f8fafc', '#e2e8f0', '#94a3b8', '#22d3ee');
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.0, 1.0, 22, 6, 14, '#ffffff', '#cbd5e1', '#64748b', '#67e8f9');
    // Cascading water jet plume & mist droplets
    const [jx, jy] = p.isoPt(f.ax, f.ay, 1.0, 1.0, 36);
    f.ctx.strokeStyle = '#cffafe';
    f.ctx.lineWidth = 2;
    f.ctx.beginPath();
    f.ctx.moveTo(jx, jy);
    f.ctx.lineTo(jx, jy - 16);
    f.ctx.stroke();
    f.ctx.strokeStyle = '#67e8f9';
    f.ctx.lineWidth = 1.5;
    for (const dx of [-12, -6, 6, 12]) {
      f.ctx.beginPath();
      f.ctx.moveTo(jx, jy - 14);
      f.ctx.quadraticCurveTo(jx + dx * 0.7, jy - 18, jx + dx, jy + 8);
      f.ctx.stroke();
    }
    f.ctx.fillStyle = '#ffffff';
    f.ctx.fillRect(jx - 3, jy - 18, 6, 3);
    f.ctx.fillRect(jx - 8, jy - 12, 2, 2);
    f.ctx.fillRect(jx + 6, jy - 12, 2, 2);
    res['eco_fountain_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  // 18. Golden Molecular Spire (Platinum Milestone) 2x2
  {
    const f = createSpriteFrame(p, 2, 2, 96);
    p.drawFoundationSlab(f.ctx, f.ax, f.ay, 2, 2, 5, '#fbbf24');
    // Dark obsidian-marble stepped monument plaza with gold border inlay
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.14, 0.14, 1.72, 1.72, 5, 5, '#334155', '#1e293b', '#0f172a');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.34, 0.34, 1.32, 1.32, 10, 5, '#fbbf24', '#d97706', '#92400e');
    p.drawIsoBox(f.ctx, f.ax, f.ay, 0.48, 0.48, 1.04, 1.04, 15, 6, '#1e293b', '#0f172a', '#020617');
    // Central gilded steel core column
    p.drawIsoCylinder(f.ctx, f.ax, f.ay, 1.0, 1.0, 21, 5, 48, '#fef9c3', '#fbbf24', '#b45309', '#fffbeb', [14, 30], '#38bdf8');
    // 3D sculpted hexagonal benzene molecular ring framing the spire
    const [cx, cy] = p.isoPt(f.ax, f.ay, 1.0, 1.0, 48);
    const ringPts: Array<[number, number]> = [
      [cx, cy - 22],
      [cx + 19, cy - 11],
      [cx + 19, cy + 11],
      [cx, cy + 22],
      [cx - 19, cy + 11],
      [cx - 19, cy - 11],
    ];
    // Strut outlines + gold metallic bars
    f.ctx.strokeStyle = C.OUTLINE;
    f.ctx.lineWidth = 4;
    f.ctx.beginPath();
    f.ctx.moveTo(ringPts[0][0], ringPts[0][1]);
    for (let i = 1; i < ringPts.length; i++) f.ctx.lineTo(ringPts[i][0], ringPts[i][1]);
    f.ctx.closePath();
    f.ctx.stroke();

    f.ctx.strokeStyle = '#fbbf24';
    f.ctx.lineWidth = 2;
    f.ctx.beginPath();
    f.ctx.moveTo(ringPts[0][0], ringPts[0][1]);
    for (let i = 1; i < ringPts.length; i++) f.ctx.lineTo(ringPts[i][0], ringPts[i][1]);
    f.ctx.closePath();
    f.ctx.stroke();

    // Inner aromatic ring accent
    f.ctx.strokeStyle = '#38bdf8';
    f.ctx.lineWidth = 1.5;
    f.ctx.beginPath();
    f.ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    f.ctx.stroke();

    // 6 gleaming golden atom nodes at hexagon vertices
    for (const [nx, ny] of ringPts) {
      drawSphere(f.ctx, nx, ny, 4.5, '#fffbeb', '#fbbf24', '#92400e', C.OUTLINE);
    }
    // Apex platinum-gold crown orb & spire needle
    const [axTop, ayTop] = p.isoPt(f.ax, f.ay, 1.0, 1.0, 74);
    f.ctx.strokeStyle = '#fef08a';
    f.ctx.lineWidth = 2;
    f.ctx.beginPath();
    f.ctx.moveTo(axTop, ayTop);
    f.ctx.lineTo(axTop, ayTop - 12);
    f.ctx.stroke();
    drawSphere(f.ctx, axTop, ayTop, 6, '#ffffff', '#fde047', '#b45309', C.OUTLINE);
    res['golden_molecular_spire_2x2'] = { canvas: f.canvas, anchorX: f.ax, anchorY: f.ay, width: f.width, height: f.height };
  }

  return res;
}

/**
 * Composes distinct, unmistakable procedural 2.5D hardware and material upgrades
 * for EVERY level from Lv 2 through Lv 10 on top of any base SpriteEntry.
 */
export function composeUpgradedSprite(
  p: SpritePrimitives,
  base: SpriteEntry,
  rotW: number,
  rotH: number,
  level: number
): SpriteEntry {
  const lv = Math.max(1, Math.min(10, Math.floor(level)));
  if (lv <= 1) return base;

  const extraTop = lv >= 5 ? 26 : 12;
  const width = base.width + 12;
  const height = base.height + extraTop;
  const offsetX = 6;
  const offsetY = extraTop;
  const ax = base.anchorX + offsetX;
  const ay = base.anchorY + offsetY;

  const { canvas, ctx } = p.createPixelCanvas(width, height);
  const C = p.colors;

  // --- BEHIND-UNIT ARCHITECTURE (drawn BEFORE base sprite so it frames the rear cleanly) ---

  // Lv 3+: Reinforced Rear Service Catwalk & Safety Railing
  if (lv >= 3) {
    const railCol = lv >= 10 ? '#fbbf24' : lv >= 8 ? '#10b981' : lv >= 5 ? '#38bdf8' : C.SAFETY_YELLOW;
    const pA = p.isoPt(ax, ay, 0.06, 0.06, 12);
    const pB = p.isoPt(ax, ay, rotW - 0.06, 0.06, 12);
    const pC = p.isoPt(ax, ay, 0.06, rotH - 0.06, 12);
    ctx.strokeStyle = C.OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pC[0], pC[1]);
    ctx.lineTo(pA[0], pA[1]);
    ctx.lineTo(pB[0], pB[1]);
    ctx.stroke();

    ctx.strokeStyle = railCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pC[0], pC[1]);
    ctx.lineTo(pA[0], pA[1]);
    ctx.lineTo(pB[0], pB[1]);
    ctx.stroke();
  }

  // Lv 6+: Elevated Booster Bypass Stack rising on the back-left corner
  if (lv >= 6) {
    const stackH = lv >= 9 ? 68 : 54;
    const ringCol = lv >= 10 ? '#fbbf24' : lv >= 8 ? '#10b981' : '#38bdf8';
    p.drawIsoCylinder(
      ctx,
      ax,
      ay,
      0.22,
      0.22,
      5,
      6,
      stackH,
      C.STEEL_HI,
      C.STEEL_MID,
      C.STEEL_DEEP,
      ringCol,
      [18, 36],
      ringCol
    );
  }

  // Lv 9+: Second High-Capacity Booster Exhaust Stack on back-right corner
  if (lv >= 9) {
    const ringCol = lv >= 10 ? '#fbbf24' : '#10b981';
    p.drawIsoCylinder(
      ctx,
      ax,
      ay,
      rotW - 0.22,
      0.22,
      5,
      6,
      72,
      '#fef3c7',
      C.STEEL_MID,
      C.STEEL_DEEP,
      ringCol,
      [20, 42, 58],
      ringCol
    );
  }

  // Lv 7+: Overhead Steel Maintenance Gantry Arch & Shift Floodlamp Pole (back side)
  if (lv >= 7) {
    const lampCol = lv >= 10 ? '#fde047' : '#fbbf24';
    p.drawIsoCylinder(ctx, ax, ay, rotW * 0.5, 0.14, 5, 2, 64, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, lampCol);
    p.drawIsoBox(ctx, ax, ay, rotW * 0.5 - 0.22, 0.08, 0.44, 0.18, 67, 5, '#fef9c3', lampCol, '#b45309');
  }

  // --- DRAW BASE UNIT SPRITE ---
  ctx.drawImage(base.canvas, offsetX, offsetY);

  // --- IN-FRONT & ROOFTOP UPGRADE HARDWARE (drawn OVER base sprite) ---

  // Foundation Accent Trim Band (evolves across Lv 2 -> Lv 5 Cobalt -> Lv 8 Emerald -> Lv 10 Gold)
  const frontLeft = p.isoPt(ax, ay, 0.06, rotH - 0.04, 5);
  const frontMid = p.isoPt(ax, ay, rotW - 0.04, rotH - 0.04, 5);
  const frontRight = p.isoPt(ax, ay, rotW - 0.04, 0.06, 5);

  const trimColor =
    lv >= 10
      ? '#fbbf24'
      : lv >= 8
        ? '#10b981'
        : lv >= 5
          ? '#38bdf8'
          : '#eab308';

  ctx.strokeStyle = C.OUTLINE;
  ctx.lineWidth = lv >= 8 ? 5 : 4;
  ctx.beginPath();
  ctx.moveTo(frontLeft[0], frontLeft[1]);
  ctx.lineTo(frontMid[0], frontMid[1]);
  ctx.lineTo(frontRight[0], frontRight[1]);
  ctx.stroke();

  ctx.strokeStyle = trimColor;
  ctx.lineWidth = lv >= 8 ? 3 : 2;
  if (lv === 2) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(frontLeft[0], frontLeft[1]);
  ctx.lineTo(frontMid[0], frontMid[1]);
  ctx.lineTo(frontRight[0], frontRight[1]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Lv 2+: External Corner Pressure Manifold Gauge on right apron
  if (lv >= 2 && rotW >= 1 && rotH >= 1) {
    p.drawIsoBox(
      ctx,
      ax,
      ay,
      rotW - 0.34,
      0.16,
      0.24,
      0.24,
      5,
      10,
      lv >= 10 ? '#fde047' : '#e2e8f0',
      lv >= 5 ? '#0284c7' : '#64748b',
      '#334155'
    );
  }

  // Lv 4+: Auxiliary Finned Condenser / Heat-Exchanger Skid on left front corner
  if (lv >= 4) {
    const skidTop = lv >= 10 ? '#fde68a' : lv >= 8 ? '#6ee7b7' : lv >= 5 ? '#7dd3fc' : C.STEEL_LIGHT;
    const skidLeft = lv >= 10 ? '#d97706' : lv >= 8 ? '#059669' : lv >= 5 ? '#0284c7' : C.STEEL_MID;
    const skidRight = lv >= 10 ? '#92400e' : lv >= 8 ? '#065f46' : lv >= 5 ? '#0369a1' : C.STEEL_DARK;
    p.drawIsoBox(ctx, ax, ay, 0.1, rotH - 0.42, 0.36, 0.32, 5, 13, skidTop, skidLeft, skidRight, true);
  }

  // Lv 5+: DCS Telemetry Sensor Mast on right front flank
  if (lv >= 5) {
    const mastH = lv >= 10 ? 48 : 34;
    p.drawIsoCylinder(ctx, ax, ay, rotW - 0.2, rotH - 0.65, 5, 2, mastH, C.STEEL_HI, C.STEEL_MID, C.STEEL_DARK, trimColor);
    const [bx, by] = p.isoPt(ax, ay, rotW - 0.2, rotH - 0.65, 5 + mastH);
    ctx.fillStyle = C.OUTLINE;
    ctx.fillRect(bx - 3, by - 3, 6, 6);
    ctx.fillStyle = trimColor;
    ctx.fillRect(bx - 2, by - 2, 4, 4);
  }

  // Lv 8+: Twin High-Pressure Accumulator Spheres on front corners
  if (lv >= 8) {
    const [s1x, s1y] = p.isoPt(ax, ay, rotW - 0.28, rotH - 0.26, 13);
    drawSphere(
      ctx,
      s1x,
      s1y,
      6,
      lv >= 10 ? '#fef9c3' : '#d1fae5',
      lv >= 10 ? '#f59e0b' : '#10b981',
      lv >= 10 ? '#92400e' : '#065f46',
      C.OUTLINE
    );
  }

  // Lv 10: Apex Flagship Gold Parabolic Dish + Crown Spire
  if (lv >= 10) {
    const [dx, dy] = p.isoPt(ax, ay, rotW - 0.2, rotH - 0.65, 56);
    drawSphere(ctx, dx, dy, 6, '#fffbeb', '#fbbf24', '#b45309', C.OUTLINE);
    // Crisp golden corner bollards at the front apex
    const [fx, fy] = p.isoPt(ax, ay, rotW - 0.08, rotH - 0.08, 9);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(fx - 3, fy - 5, 6, 7);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(fx - 2, fy - 4, 4, 5);
  }

  // Crisp Stenciled Foundation Level Plate (L2..L10) integrated at front-bottom tip
  const [lx, ly] = p.isoPt(ax, ay, rotW - 0.14, rotH - 0.14, 1);
  const badgeW = lv >= 10 ? 22 : 18;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(lx - Math.round(badgeW / 2), ly - 6, badgeW, 11);
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(lx - Math.round(badgeW / 2) + 0.5, ly - 5.5, badgeW - 1, 10);
  ctx.font = '700 8px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = trimColor;
  ctx.fillText(`L${lv}`, lx, ly + 2.5);

  return { canvas, anchorX: ax, anchorY: ay, width, height };
}
