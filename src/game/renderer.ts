import {
  AccessoryFootprintSpec,
  canPlaceUnit,
  getAccessoryRadius,
  getPlantPerks,
  getTankCapacityForUnit,
  getUnitsAffectedByAccessory,
} from './simulation';
import { getSpriteAtlas, HALF_H, HALF_W, SpriteAtlas, TILE_H, TILE_W } from './sprites';
import {
  ActiveDisaster,
  BuildingSkinId,
  COMMODITIES,
  DEMOLISH_REFUND_RATIO,
  GameState,
  getUnitFootprint,
  PlacedUnit,
  Rotation,
  UNITS,
  UnitTypeId,
} from './types';

export interface CameraState {
  x: number; // world pixel pan offset X
  y: number; // world pixel pan offset Y
  zoom: number; // 0.5 to 2.5
}

export interface FloatingPopup {
  id: number;
  gx: number;
  gy: number;
  text: string;
  color: string;
  age: number; // seconds
  maxAge: number;
  offsetY?: number; // optional pixel stagger so co-occurring $ and EXP popups stack cleanly
}

interface SteamParticle {
  gx: number;
  gy: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  age: number;
  maxAge: number;
  kind: 'steam' | 'flame' | 'smoke' | 'spark';
}

export interface PendingPlacementPreview {
  type: UnitTypeId;
  gx: number;
  gy: number;
  facing: Rotation;
}

export interface RenderOptions {
  state: GameState;
  camera: CameraState;
  rotation: Rotation;
  selectedUnitId: string | null;
  activeTool: UnitTypeId | 'demolish' | null;
  hoverTile: { gx: number; gy: number } | null;
  pendingPlacement?: PendingPlacementPreview | null;
  timeSec: number;
  isTitleDemo?: boolean;
  popups: FloatingPopup[];
  flareLabel: string;
}

/** Convert canonical grid cell (gx, gy) into rotated grid space (rx, ry) */
export function gridToRotated(
  gx: number,
  gy: number,
  gridSize: number,
  rotation: Rotation
): { rx: number; ry: number } {
  switch (rotation) {
    case 0:
      return { rx: gx, ry: gy };
    case 1:
      return { rx: gridSize - 1 - gy, ry: gx };
    case 2:
      return { rx: gridSize - 1 - gx, ry: gridSize - 1 - gy };
    case 3:
      return { rx: gy, ry: gridSize - 1 - gx };
  }
}

/** Convert rotated grid cell (rx, ry) back to canonical (gx, gy) */
export function rotatedToGrid(
  rx: number,
  ry: number,
  gridSize: number,
  rotation: Rotation
): { gx: number; gy: number } {
  switch (rotation) {
    case 0:
      return { gx: rx, gy: ry };
    case 1:
      return { gx: ry, gy: gridSize - 1 - rx };
    case 2:
      return { gx: gridSize - 1 - rx, gy: gridSize - 1 - ry };
    case 3:
      return { gx: gridSize - 1 - ry, gy: rx };
  }
}

/** Transform a rectangular footprint (gx, gy, w, h) into rotated grid coordinates */
export function footprintToRotated(
  gx: number,
  gy: number,
  w: number,
  h: number,
  gridSize: number,
  rotation: Rotation
): { minRx: number; minRy: number; rotW: number; rotH: number } {
  switch (rotation) {
    case 0:
      return { minRx: gx, minRy: gy, rotW: w, rotH: h };
    case 1:
      return { minRx: gridSize - (gy + h), minRy: gx, rotW: h, rotH: w };
    case 2:
      return { minRx: gridSize - (gx + w), minRy: gridSize - (gy + h), rotW: w, rotH: h };
    case 3:
      return { minRx: gy, minRy: gridSize - (gx + w), rotW: h, rotH: w };
  }
}

/** Project continuous rotated grid coordinates (rx, ry) to world pixel coordinates */
export function rotToWorld(rx: number, ry: number): { wx: number; wy: number } {
  return {
    wx: (rx - ry) * HALF_W,
    wy: (rx + ry) * HALF_H,
  };
}

/** Convert canvas client pixel (cx, cy) to canonical grid tile (gx, gy) */
export function screenToGrid(
  cx: number,
  cy: number,
  canvasWidth: number,
  canvasHeight: number,
  camera: CameraState,
  gridSize: number,
  rotation: Rotation
): { gx: number; gy: number } {
  const wx = (cx - canvasWidth / 2) / camera.zoom + camera.x;
  const wy = (cy - canvasHeight / 2) / camera.zoom + camera.y;
  const rx = Math.floor((wx / HALF_W + wy / HALF_H) / 2);
  const ry = Math.floor((wy / HALF_H - wx / HALF_W) / 2);
  return rotatedToGrid(rx, ry, gridSize, rotation);
}

/** Project a grid footprint to screen pixel coordinates (center + top/bottom diamond bounds) */
export function gridFootprintToScreen(
  gx: number,
  gy: number,
  w: number,
  h: number,
  gridSize: number,
  rotation: Rotation,
  camera: CameraState,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number; topY: number; bottomY: number } {
  const rot = footprintToRotated(gx, gy, w, h, gridSize, rotation);
  const center = rotToWorld(rot.minRx + rot.rotW / 2, rot.minRy + rot.rotH / 2);
  const top = rotToWorld(rot.minRx, rot.minRy);
  const bottom = rotToWorld(rot.minRx + rot.rotW, rot.minRy + rot.rotH);
  const toScreenX = (wx: number) => (wx - camera.x) * camera.zoom + canvasWidth / 2;
  const toScreenY = (wy: number) => (wy - camera.y) * camera.zoom + canvasHeight / 2;
  return {
    x: toScreenX(center.wx),
    y: toScreenY(center.wy),
    topY: toScreenY(top.wy),
    bottomY: toScreenY(bottom.wy),
  };
}

interface PlantWorker {
  id: number;
  gx: number;
  gy: number;
  path: Array<{ gx: number; gy: number }>;
  speed: number;
  pauseTimer: number;
  walkCycle: number;
  facing: 1 | -1;
  role: 'operator' | 'technician';
  inspecting: boolean;
}

type DepthItem =
  | {
      kind: 'unit';
      unit: PlacedUnit;
      minRx: number;
      minRy: number;
      rotW: number;
      rotH: number;
    }
  | {
      kind: 'worker';
      worker: PlantWorker;
      minRx: number;
      minRy: number;
      rotW: number;
      rotH: number;
      rx: number;
      ry: number;
    };

/** Convert continuous canonical coordinate (gx, gy) in [0..N] to continuous rotated (rx, ry) */
function continuousGridToRotated(
  gx: number,
  gy: number,
  gridSize: number,
  rotation: Rotation
): { rx: number; ry: number } {
  switch (rotation) {
    case 0:
      return { rx: gx, ry: gy };
    case 1:
      return { rx: gridSize - gy, ry: gx };
    case 2:
      return { rx: gridSize - gx, ry: gridSize - gy };
    case 3:
      return { rx: gy, ry: gridSize - gx };
  }
}

/**
 * Exact topological depth sort for multi-tile isometric buildings AND animated plant workers.
 * Ensures zero clipping or z-fighting across all 4 rotations and non-square footprints.
 */
function sortDrawablesByDepth(
  units: PlacedUnit[],
  workers: PlantWorker[],
  gridSize: number,
  rotation: Rotation
): DepthItem[] {
  const items: DepthItem[] = units.map((unit) => {
    const fp = getUnitFootprint(unit.type, unit.facing);
    const rot = footprintToRotated(unit.gx, unit.gy, fp.width, fp.height, gridSize, rotation);
    return { kind: 'unit' as const, unit, ...rot };
  });

  for (const worker of workers) {
    const { rx, ry } = continuousGridToRotated(worker.gx, worker.gy, gridSize, rotation);
    items.push({
      kind: 'worker',
      worker,
      rx,
      ry,
      minRx: rx - 0.14,
      minRy: ry - 0.14,
      rotW: 0.28,
      rotH: 0.28,
    });
  }

  const n = items.length;
  const adj: number[][] = Array.from({ length: n }, () => []);
  const inDeg = new Int32Array(n);

  for (let i = 0; i < n; i++) {
    const a = items[i];
    const ax2 = a.minRx + a.rotW;
    const ay2 = a.minRy + a.rotH;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const b = items[j];
      const bx2 = b.minRx + b.rotW;
      const by2 = b.minRy + b.rotH;

      const aBehindX = ax2 <= b.minRx + 0.001 && a.minRy < by2 - 0.001;
      const aBehindY = ay2 <= b.minRy + 0.001 && a.minRx < bx2 - 0.001;
      const aInFrontX = a.minRx >= bx2 - 0.001;
      const aInFrontY = a.minRy >= by2 - 0.001;
      if ((aBehindX || aBehindY) && !aInFrontX && !aInFrontY) {
        adj[i].push(j);
        inDeg[j]++;
      }
    }
  }

  const queue: number[] = [];
  for (let i = 0; i < n; i++) {
    if (inDeg[i] === 0) queue.push(i);
  }
  const ordered: DepthItem[] = [];
  while (queue.length > 0) {
    queue.sort((i, j) => items[i].minRx + items[i].minRy - (items[j].minRx + items[j].minRy));
    const curr = queue.shift()!;
    ordered.push(items[curr]);
    for (const next of adj[curr]) {
      inDeg[next]--;
      if (inDeg[next] === 0) queue.push(next);
    }
  }

  if (ordered.length < n) {
    const used = new Set(ordered);
    for (const it of items) {
      if (!used.has(it)) ordered.push(it);
    }
  }
  return ordered;
}

export class IsoSceneRenderer {
  private atlas: SpriteAtlas;
  private particles: SteamParticle[] = [];
  private workers: PlantWorker[] = [];
  private workerSeq = 1;
  private particleTimer = 0;

  constructor() {
    this.atlas = getSpriteAtlas();
  }

  public updateParticles(dt: number, state: GameState, paused: boolean): void {
    const step = paused ? dt * 0.25 : dt;
    this.particleTimer += step;

    // Spawn cooling-tower steam plumes & flare fire/smoke particles
    if (this.particleTimer >= 0.085) {
      this.particleTimer = 0;

      for (const u of state.units) {
        if (
          (u.type === 'cogen' ||
            u.type === 'ccgt_utility' ||
            u.type === 'clean_core' ||
            u.type === 'h2_fuel_cell' ||
            u.type === 'he_cracker' ||
            u.type === 'carbon_scrubber' ||
            u.type === 'carbon_capture_module' ||
            u.type === 'adv_distillation' ||
            u.type === 'heavy_cracker') &&
          u.status === 'RUNNING'
        ) {
          const offsets =
            u.type === 'cogen'
              ? [0.58, 1.42]
              : u.type === 'h2_fuel_cell'
                ? [1.48]
                : u.type === 'he_cracker'
                  ? [0.5]
                  : u.type === 'carbon_scrubber' || u.type === 'carbon_capture_module'
                    ? [1.38]
                    : [0.8, 1.9];
          for (const offsetU of offsets) {
            if (Math.random() < 0.65) {
              this.particles.push({
                gx: u.gx + offsetU + (Math.random() - 0.5) * 0.14,
                gy:
                  u.gy +
                  (u.type === 'h2_fuel_cell'
                    ? 1.42
                    : u.type === 'he_cracker' || u.type === 'carbon_scrubber' || u.type === 'carbon_capture_module'
                      ? 0.58
                      : 1.25) +
                  (Math.random() - 0.5) * 0.14,
                z:
                  u.type === 'he_cracker' || u.type === 'carbon_capture_module'
                    ? 68
                    : u.type === 'adv_distillation' || u.type === 'heavy_cracker'
                      ? 78
                      : u.type === 'clean_core' || u.type === 'carbon_scrubber'
                        ? 56
                        : u.type === 'h2_fuel_cell'
                          ? 48
                          : 42,
                vx: 0.12 + Math.random() * 0.14,
                vy: -0.06 + Math.random() * 0.08,
                vz: 20 + Math.random() * 14,
                size: 4 + Math.random() * 3,
                age: 0,
                maxAge: 1.5 + Math.random() * 0.9,
                kind: 'steam',
              });
            }
          }
        } else if (u.type === 'industrial_filter' && Math.random() < 0.3) {
          this.particles.push({
            gx: u.gx + 0.5,
            gy: u.gy + 0.48,
            z: 48,
            vx: 0.08 + Math.random() * 0.08,
            vy: -0.04,
            vz: 16 + Math.random() * 10,
            size: 3 + Math.random() * 2,
            age: 0,
            maxAge: 1.1 + Math.random() * 0.5,
            kind: 'steam',
          });
        }
      }

      // Coastal Flare Stack at canonical (-2.0, 1.0)
      const isFlaring = state.lastReport.flaredTons > 0.1;
      const flareGx = -1.0;
      const flareGy = 1.0;

      if (isFlaring) {
        for (let i = 0; i < 3; i++) {
          this.particles.push({
            gx: flareGx + (Math.random() - 0.5) * 0.14,
            gy: flareGy + (Math.random() - 0.5) * 0.14,
            z: 112,
            vx: (Math.random() - 0.5) * 0.12,
            vy: (Math.random() - 0.5) * 0.12,
            vz: 30 + Math.random() * 24,
            size: 5 + Math.random() * 4,
            age: 0,
            maxAge: 0.55 + Math.random() * 0.35,
            kind: 'flame',
          });
        }
        if (Math.random() < 0.7) {
          this.particles.push({
            gx: flareGx + (Math.random() - 0.5) * 0.15,
            gy: flareGy + (Math.random() - 0.5) * 0.15,
            z: 124,
            vx: 0.2 + Math.random() * 0.16,
            vy: -0.1,
            vz: 22 + Math.random() * 12,
            size: 6 + Math.random() * 5,
            age: 0,
            maxAge: 1.4 + Math.random() * 0.8,
            kind: 'smoke',
          });
        }
      } else if (Math.random() < 0.35) {
        // Small standby pilot flame on Flare Stack
        this.particles.push({
          gx: flareGx,
          gy: flareGy,
          z: 110,
          vx: 0,
          vy: 0,
          vz: 12,
          size: 3,
          age: 0,
          maxAge: 0.32,
          kind: 'flame',
        });
      }

      // Dynamic Disaster Particles on affected unit
      const disaster = state.disaster?.active;
      if (disaster) {
        const affected = state.units.find((u) => u.id === disaster.unitId);
        if (affected) {
          const fp = getUnitFootprint(affected.type, affected.facing);
          const cx = affected.gx + fp.width / 2;
          const cy = affected.gy + fp.height / 2;

          if (disaster.status === 'REPAIRING') {
            // Cyan repair welding sparks
            for (let i = 0; i < 2; i++) {
              this.particles.push({
                gx: cx + (Math.random() - 0.5) * fp.width * 0.5,
                gy: cy + (Math.random() - 0.5) * fp.height * 0.5,
                z: 24 + Math.random() * 14,
                vx: (Math.random() - 0.5) * 0.65,
                vy: (Math.random() - 0.5) * 0.65,
                vz: 24 + Math.random() * 22,
                size: 3 + Math.random() * 2,
                age: 0,
                maxAge: 0.35 + Math.random() * 0.25,
                kind: 'spark',
              });
            }
          } else if (disaster.status === 'SHUTDOWN') {
            // Contained residual venting wisp while isolated under ESD
            if (Math.random() < 0.32) {
              this.particles.push({
                gx: cx + (Math.random() - 0.5) * fp.width * 0.35,
                gy: cy + (Math.random() - 0.5) * fp.height * 0.35,
                z: 22 + Math.random() * 8,
                vx: 0.08,
                vy: -0.04,
                vz: 16 + Math.random() * 8,
                size: 4 + Math.random() * 2,
                age: 0,
                maxAge: 1.0 + Math.random() * 0.4,
                kind: 'steam',
              });
            }
          } else if (disaster.kind === 'mini_fire') {
            for (let i = 0; i < 3; i++) {
              this.particles.push({
                gx: cx + (Math.random() - 0.5) * fp.width * 0.55,
                gy: cy + (Math.random() - 0.5) * fp.height * 0.55,
                z: 22 + Math.random() * 12,
                vx: (Math.random() - 0.5) * 0.16,
                vy: (Math.random() - 0.5) * 0.16,
                vz: 34 + Math.random() * 24,
                size: 5 + Math.random() * 4,
                age: 0,
                maxAge: 0.55 + Math.random() * 0.35,
                kind: 'flame',
              });
            }
            this.particles.push({
              gx: cx + (Math.random() - 0.5) * 0.4,
              gy: cy + (Math.random() - 0.5) * 0.4,
              z: 38,
              vx: 0.18 + Math.random() * 0.16,
              vy: -0.08,
              vz: 22 + Math.random() * 14,
              size: 7 + Math.random() * 5,
              age: 0,
              maxAge: 1.5 + Math.random() * 0.7,
              kind: 'smoke',
            });
          } else if (disaster.kind === 'pipeline_rupture') {
            for (let i = 0; i < 2; i++) {
              this.particles.push({
                gx: cx + (Math.random() - 0.5) * fp.width * 0.6,
                gy: cy + (Math.random() - 0.5) * fp.height * 0.6,
                z: 18 + Math.random() * 10,
                vx: (Math.random() - 0.5) * 0.55,
                vy: (Math.random() - 0.5) * 0.55,
                vz: 36 + Math.random() * 24,
                size: 5 + Math.random() * 3,
                age: 0,
                maxAge: 0.6 + Math.random() * 0.35,
                kind: i === 0 ? 'flame' : 'smoke',
              });
            }
          } else if (disaster.kind === 'cw_pump_failure') {
            for (let i = 0; i < 3; i++) {
              this.particles.push({
                gx: cx + (Math.random() - 0.5) * fp.width * 0.5,
                gy: cy + (Math.random() - 0.5) * fp.height * 0.5,
                z: 28 + Math.random() * 14,
                vx: 0.14 + (Math.random() - 0.5) * 0.25,
                vy: -0.08 + (Math.random() - 0.5) * 0.2,
                vz: 28 + Math.random() * 16,
                size: 6 + Math.random() * 4,
                age: 0,
                maxAge: 1.1 + Math.random() * 0.6,
                kind: 'steam',
              });
            }
          }
        }
      }
    }

    // Advance particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += step;
      if (p.age >= p.maxAge) {
        this.particles.splice(i, 1);
        continue;
      }
      p.gx += p.vx * step;
      p.gy += p.vy * step;
      p.z += p.vz * step;
    }
    if (this.particles.length > 260) {
      this.particles.splice(0, this.particles.length - 260);
    }

    this.updateWorkers(step, state);
  }

  private buildBlockedGrid(state: GameState): Uint8Array {
    const N = state.gridSize;
    const blocked = new Uint8Array(N * N);
    for (const u of state.units) {
      if (u.type === 'asphalt_road' || u.type === 'pipe_arch') continue;
      const fp = getUnitFootprint(u.type, u.facing);
      for (let dx = 0; dx < fp.width; dx++) {
        for (let dy = 0; dy < fp.height; dy++) {
          const x = u.gx + dx;
          const y = u.gy + dy;
          if (x >= 0 && y >= 0 && x < N && y < N) {
            blocked[y * N + x] = 1;
          }
        }
      }
    }
    return blocked;
  }

  private getWalkableUnitNeighbors(
    unit: PlacedUnit,
    blocked: Uint8Array,
    N: number
  ): Array<{ gx: number; gy: number }> {
    const fp = getUnitFootprint(unit.type, unit.facing);
    const res: Array<{ gx: number; gy: number }> = [];
    for (let x = unit.gx - 1; x <= unit.gx + fp.width; x++) {
      for (let y = unit.gy - 1; y <= unit.gy + fp.height; y++) {
        const inside =
          x >= unit.gx && x < unit.gx + fp.width && y >= unit.gy && y < unit.gy + fp.height;
        const corner =
          (x === unit.gx - 1 || x === unit.gx + fp.width) &&
          (y === unit.gy - 1 || y === unit.gy + fp.height);
        if (!inside && !corner && x >= 0 && y >= 0 && x < N && y < N && blocked[y * N + x] === 0) {
          res.push({ gx: x, gy: y });
        }
      }
    }
    return res;
  }

  private findWorkerPath(
    startX: number,
    startY: number,
    goalX: number,
    goalY: number,
    blocked: Uint8Array,
    N: number
  ): Array<{ gx: number; gy: number }> {
    if (startX === goalX && startY === goalY) return [];
    const total = N * N;
    const visited = new Uint8Array(total);
    const parent = new Int32Array(total).fill(-1);
    const sIdx = startY * N + startX;
    const gIdx = goalY * N + goalX;
    visited[sIdx] = 1;
    const queue: number[] = [sIdx];
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    let found = false;
    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (curr === gIdx) {
        found = true;
        break;
      }
      const cx = curr % N;
      const cy = Math.floor(curr / N);
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const nIdx = ny * N + nx;
        if (visited[nIdx] || blocked[nIdx]) continue;
        visited[nIdx] = 1;
        parent[nIdx] = curr;
        queue.push(nIdx);
      }
    }
    if (!found) return [];
    const path: Array<{ gx: number; gy: number }> = [];
    let t = gIdx;
    while (t !== -1 && t !== sIdx) {
      path.push({ gx: (t % N) + 0.5, gy: Math.floor(t / N) + 0.5 });
      t = parent[t];
    }
    path.reverse();
    return path;
  }

  private updateWorkers(dt: number, state: GameState): void {
    const N = state.gridSize;
    if (state.units.length === 0) {
      this.workers = [];
      return;
    }

    const blocked = this.buildBlockedGrid(state);
    const targetCount = Math.min(14, Math.max(2, Math.ceil(state.units.length * 1.4)));

    // Collect walkable anchor points around units
    const turnaroundNeighbors: Array<{ gx: number; gy: number }> = [];
    const generalNeighbors: Array<{ gx: number; gy: number }> = [];
    for (const u of state.units) {
      const nb = this.getWalkableUnitNeighbors(u, blocked, N);
      if (u.status === 'HARD_TURNAROUND' || u.status === 'TURNAROUND_IN_PROGRESS') {
        turnaroundNeighbors.push(...nb);
      }
      generalNeighbors.push(...nb);
    }

    if (generalNeighbors.length === 0) {
      this.workers = [];
      return;
    }

    // Spawn or trim workers cleanly
    while (this.workers.length < targetCount) {
      const spawn = generalNeighbors[Math.floor(Math.random() * generalNeighbors.length)];
      this.workers.push({
        id: this.workerSeq++,
        gx: spawn.gx + 0.5,
        gy: spawn.gy + 0.5,
        path: [],
        speed: 1.15 + Math.random() * 0.55,
        pauseTimer: Math.random() * 1.2,
        walkCycle: Math.random() * Math.PI * 2,
        facing: 1,
        role: this.workers.length % 3 === 0 ? 'technician' : 'operator',
        inspecting: false,
      });
    }
    if (this.workers.length > targetCount) {
      this.workers.length = targetCount;
    }

    for (const w of this.workers) {
      const tx = Math.max(0, Math.min(N - 1, Math.floor(w.gx)));
      const ty = Math.max(0, Math.min(N - 1, Math.floor(w.gy)));

      // If a building was newly placed on top of a worker, relocate safely
      if (blocked[ty * N + tx] === 1) {
        const safe = generalNeighbors[Math.floor(Math.random() * generalNeighbors.length)];
        w.gx = safe.gx + 0.5;
        w.gy = safe.gy + 0.5;
        w.path = [];
        continue;
      }

      if (w.path.length > 0) {
        const next = w.path[0];
        const nextTx = Math.floor(next.gx);
        const nextTy = Math.floor(next.gy);
        if (nextTx < 0 || nextTy < 0 || nextTx >= N || nextTy >= N || blocked[nextTy * N + nextTx]) {
          w.path = [];
          continue;
        }
        const dx = next.gx - w.gx;
        const dy = next.gy - w.gy;
        const dist = Math.hypot(dx, dy);
        const stepDist = w.speed * dt;
        w.inspecting = false;
        w.walkCycle += dt * 11;
        if (dx - dy !== 0) {
          w.facing = dx - dy >= 0 ? 1 : -1;
        }

        if (dist <= stepDist) {
          w.gx = next.gx;
          w.gy = next.gy;
          w.path.shift();
          if (w.path.length === 0) {
            w.pauseTimer = 1.2 + Math.random() * 2.2;
            w.inspecting = true;
          }
        } else {
          w.gx += (dx / dist) * stepDist;
          w.gy += (dy / dist) * stepDist;
        }
      } else {
        w.pauseTimer -= dt;
        if (w.pauseTimer <= 0) {
          const pool =
            w.role === 'technician' && turnaroundNeighbors.length > 0 && Math.random() < 0.75
              ? turnaroundNeighbors
              : generalNeighbors;
          const dest = pool[Math.floor(Math.random() * pool.length)];
          const path = this.findWorkerPath(tx, ty, dest.gx, dest.gy, blocked, N);
          if (path.length > 0) {
            w.path = path;
            w.inspecting = false;
          } else {
            w.pauseTimer = 0.8 + Math.random();
          }
        }
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number, opts: RenderOptions): void {
    const {
      state,
      camera,
      rotation,
      selectedUnitId,
      activeTool,
      hoverTile,
      pendingPlacement,
      timeSec,
      popups,
      flareLabel,
    } = opts;
    const N = state.gridSize;

    ctx.imageSmoothingEnabled = false;

    // 1. Daylight Coastal Seawater Backdrop with Animated Pixel Shimmer
    this.drawCoastalOcean(ctx, width, height, camera, timeSec);

    ctx.save();
    ctx.translate(Math.round(width / 2), Math.round(height / 2));
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

    // 2. Concrete Seawall Skirt + Gravel Apron + Concrete Pad Tiles
    this.drawConcretePadAndSeawall(ctx, N, rotation);

    // 3. Dedicated Coastal Flare Pier (anchored just off canonical (-2, 0)..(0, 2))
    const flareRot = footprintToRotated(-2, 0, 2, 2, N, rotation);
    const flareInBack = flareRot.minRx + flareRot.minRy < N;
    if (flareInBack) {
      this.drawFlarePierAndStack(ctx, N, rotation, state.lastReport.flaredTons > 0.1, timeSec, flareLabel);
    }

    const perks = getPlantPerks(state);

    // 4. Auto-Routed Elevated Silver Pipe Racks + Pulsing Fluid Flow Packets
    this.drawPipeRacks(ctx, state, rotation, timeSec, perks.pipeSpeedMult);

    // 4B. Resolve Active Accessory Effect Radius Overlay (placement preview OR selected accessory)
    let radiusPreviewSpec: AccessoryFootprintSpec | null = null;
    if (pendingPlacement && UNITS[pendingPlacement.type].kind === 'building') {
      radiusPreviewSpec = {
        type: pendingPlacement.type,
        gx: pendingPlacement.gx,
        gy: pendingPlacement.gy,
        facing: pendingPlacement.facing,
        level: 1,
      };
    } else if (
      !pendingPlacement &&
      hoverTile &&
      activeTool &&
      activeTool !== 'demolish' &&
      UNITS[activeTool].kind === 'building' &&
      hoverTile.gx >= 0 &&
      hoverTile.gy >= 0 &&
      hoverTile.gx < N &&
      hoverTile.gy < N
    ) {
      radiusPreviewSpec = {
        type: activeTool,
        gx: hoverTile.gx,
        gy: hoverTile.gy,
        facing: 0,
        level: 1,
      };
    } else if (!pendingPlacement && !activeTool && selectedUnitId) {
      const selUnit = state.units.find((u) => u.id === selectedUnitId);
      if (selUnit && UNITS[selUnit.type].kind === 'building') {
        radiusPreviewSpec = {
          type: selUnit.type,
          gx: selUnit.gx,
          gy: selUnit.gy,
          facing: selUnit.facing,
          level: selUnit.level || 1,
        };
      }
    }

    const affectedUnitIds = new Set<string>();
    if (radiusPreviewSpec) {
      const covered = getUnitsAffectedByAccessory(radiusPreviewSpec, state.units);
      for (const u of covered) affectedUnitIds.add(u.id);
      this.drawAccessoryRadiusOverlay(ctx, state, radiusPreviewSpec, rotation, timeSec);
    }

    // 5. Placement Preview (locked confirmation preview OR soft cursor hover ghost)
    if (pendingPlacement) {
      this.drawPlacementGhost(
        ctx,
        state,
        pendingPlacement.type,
        pendingPlacement.gx,
        pendingPlacement.gy,
        rotation,
        pendingPlacement.facing,
        true
      );
      // Subtle cursor outline when hovering another tile so user knows clicking moves preview
      if (
        hoverTile &&
        (hoverTile.gx !== pendingPlacement.gx || hoverTile.gy !== pendingPlacement.gy) &&
        hoverTile.gx >= 0 &&
        hoverTile.gy >= 0 &&
        hoverTile.gx < N &&
        hoverTile.gy < N
      ) {
        const fp = getUnitFootprint(pendingPlacement.type, pendingPlacement.facing);
        const hRot = footprintToRotated(hoverTile.gx, hoverTile.gy, fp.width, fp.height, N, rotation);
        const p0 = rotToWorld(hRot.minRx, hRot.minRy);
        const p1 = rotToWorld(hRot.minRx + hRot.rotW, hRot.minRy);
        const p2 = rotToWorld(hRot.minRx + hRot.rotW, hRot.minRy + hRot.rotH);
        const p3 = rotToWorld(hRot.minRx, hRot.minRy + hRot.rotH);
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p0.wx, p0.wy);
        ctx.lineTo(p1.wx, p1.wy);
        ctx.lineTo(p2.wx, p2.wy);
        ctx.lineTo(p3.wx, p3.wy);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    } else if (hoverTile && activeTool && activeTool !== 'demolish') {
      this.drawPlacementGhost(ctx, state, activeTool, hoverTile.gx, hoverTile.gy, rotation, 0, false);
    }

    const activeDisaster = state.disaster?.active ?? null;

    // 6. Placed Units & Animated Plant Workers in Exact Topological Painter's Order
    const sorted = sortDrawablesByDepth(state.units, this.workers, N, rotation);
    for (const item of sorted) {
      if (item.kind === 'worker') {
        this.drawWorker(ctx, item.worker, item.rx, item.ry, timeSec);
      } else {
        const fp = getUnitFootprint(item.unit.type, item.unit.facing);
        const isHoveredUnit =
          !activeTool &&
          hoverTile !== null &&
          hoverTile.gx >= item.unit.gx &&
          hoverTile.gx < item.unit.gx + fp.width &&
          hoverTile.gy >= item.unit.gy &&
          hoverTile.gy < item.unit.gy + fp.height;

        const isDemolishHover =
          activeTool === 'demolish' && hoverTile
            ? hoverTile.gx >= item.unit.gx &&
              hoverTile.gx < item.unit.gx + fp.width &&
              hoverTile.gy >= item.unit.gy &&
              hoverTile.gy < item.unit.gy + fp.height
            : false;

        this.drawUnit(
          ctx,
          item.unit,
          item.minRx,
          item.minRy,
          item.rotW,
          item.rotH,
          selectedUnitId === item.unit.id || isHoveredUnit,
          isDemolishHover,
          timeSec,
          perks.tankCapMult,
          perks.turnaroundDronesUnlocked,
          activeDisaster && activeDisaster.unitId === item.unit.id ? activeDisaster : null,
          state.activeBuildingSkin ?? 'industrial_steel',
          affectedUnitIds.has(item.unit.id)
        );
      }
    }

    // Draw Flare Stack after buildings if camera rotated so pier is in front
    if (!flareInBack) {
      this.drawFlarePierAndStack(ctx, N, rotation, state.lastReport.flaredTons > 0.1, timeSec, flareLabel);
    }

    // 6B. Animated Automated Turnaround Drones flying from Labs/Workshops to active Turnaround units
    if (perks.turnaroundDronesUnlocked) {
      this.drawDispatchingRepairDrones(ctx, state, N, rotation, timeSec);
    }

    // 7. Animated Steam Plumes & Flare Fire Particles
    this.drawParticles(ctx, N, rotation);

    // 8. Floating Export Revenue Popups
    for (const pop of popups) {
      const rot = gridToRotated(pop.gx, pop.gy, N, rotation);
      const { wx, wy } = rotToWorld(rot.rx + 0.5, rot.ry + 0.5);
      const t = pop.age / pop.maxAge;
      const alpha = Math.max(0, 1 - t * t);
      const lift = 58 + (pop.offsetY ?? 0) + t * 34;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0f172a';
      ctx.strokeText(pop.text, Math.round(wx), Math.round(wy - lift));
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(wx), Math.round(wy - lift));
      ctx.restore();
    }

    ctx.restore();
  }

  private drawCoastalOcean(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    camera: CameraState,
    timeSec: number
  ): void {
    // Sunlit coastal teal-blue ocean gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#0e7490');
    grad.addColorStop(0.55, '#0891b2');
    grad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle crisp 16-bit coastal pixel wave crests locked to world scroll
    const spacing = Math.max(36, Math.round(52 * camera.zoom));
    const offsetX = ((-camera.x * camera.zoom) % spacing + spacing) % spacing;
    const offsetY = ((-camera.y * camera.zoom) % spacing + spacing) % spacing;

    ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
    const drift = Math.sin(timeSec * 1.4) * 5;
    for (let y = offsetY - spacing; y < height + spacing; y += spacing) {
      const rowPhase = Math.floor((y - offsetY) / spacing);
      for (let x = offsetX - spacing; x < width + spacing; x += spacing) {
        const waveX = Math.round(x + ((rowPhase & 1) ? spacing * 0.5 : 0) + Math.sin(timeSec * 1.8 + rowPhase) * 4 + drift);
        const waveY = Math.round(y);
        ctx.fillRect(waveX, waveY, Math.max(8, Math.round(14 * camera.zoom)), Math.max(2, Math.round(2 * camera.zoom)));
        ctx.fillRect(waveX + 4, waveY + 3, Math.max(4, Math.round(7 * camera.zoom)), Math.max(1, Math.round(2 * camera.zoom)));
      }
    }
  }

  private drawConcretePadAndSeawall(
    ctx: CanvasRenderingContext2D,
    N: number,
    _rotation: Rotation
  ): void {
    // Outer seawall / quay perimeter apron (0.45 tile lip around the N x N pad)
    const lip = 0.45;
    const pTop = rotToWorld(-lip, -lip);
    const pRight = rotToWorld(N + lip, -lip);
    const pBottom = rotToWorld(N + lip, N + lip);
    const pLeft = rotToWorld(-lip, N + lip);
    const wallDepth = 22;

    // Waterline foam shadow around pier base
    ctx.beginPath();
    ctx.moveTo(pLeft.wx - 6, pLeft.wy + wallDepth + 4);
    ctx.lineTo(pBottom.wx, pBottom.wy + wallDepth + 8);
    ctx.lineTo(pRight.wx + 6, pRight.wy + wallDepth + 4);
    ctx.lineTo(pRight.wx, pRight.wy + wallDepth - 2);
    ctx.lineTo(pBottom.wx, pBottom.wy + wallDepth);
    ctx.lineTo(pLeft.wx, pLeft.wy + wallDepth - 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.fill();

    // Left seawall face (SW)
    ctx.beginPath();
    ctx.moveTo(pLeft.wx, pLeft.wy);
    ctx.lineTo(pBottom.wx, pBottom.wy);
    ctx.lineTo(pBottom.wx, pBottom.wy + wallDepth);
    ctx.lineTo(pLeft.wx, pLeft.wy + wallDepth);
    ctx.closePath();
    ctx.fillStyle = '#64748b';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Right seawall face (SE)
    ctx.beginPath();
    ctx.moveTo(pBottom.wx, pBottom.wy);
    ctx.lineTo(pRight.wx, pRight.wy);
    ctx.lineTo(pRight.wx, pRight.wy + wallDepth);
    ctx.lineTo(pBottom.wx, pBottom.wy + wallDepth);
    ctx.closePath();
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Seawall top apron deck
    ctx.beginPath();
    ctx.moveTo(pTop.wx, pTop.wy);
    ctx.lineTo(pRight.wx, pRight.wy);
    ctx.lineTo(pBottom.wx, pBottom.wy);
    ctx.lineTo(pLeft.wx, pLeft.wy);
    ctx.closePath();
    ctx.fillStyle = '#94a3b8';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw concrete pad grid tiles
    for (let rx = 0; rx < N; rx++) {
      for (let ry = 0; ry < N; ry++) {
        const { wx, wy } = rotToWorld(rx, ry);
        const variant = (rx * 7 + ry * 13) % 3;
        ctx.drawImage(this.atlas.padTiles[variant], Math.round(wx - HALF_W), Math.round(wy));
      }
    }

    // Crisp safety-yellow perimeter striping around active buildable pad
    const cTop = rotToWorld(0, 0);
    const cRight = rotToWorld(N, 0);
    const cBottom = rotToWorld(N, N);
    const cLeft = rotToWorld(0, N);

    ctx.save();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(cTop.wx, cTop.wy);
    ctx.lineTo(cRight.wx, cRight.wy);
    ctx.lineTo(cBottom.wx, cBottom.wy);
    ctx.lineTo(cLeft.wx, cLeft.wy);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  private drawFlarePierAndStack(
    ctx: CanvasRenderingContext2D,
    N: number,
    rotation: Rotation,
    isFlaring: boolean,
    timeSec: number,
    flareLabel: string
  ): void {
    const rot = footprintToRotated(-2, 0, 2, 2, N, rotation);
    const pTop = rotToWorld(rot.minRx, rot.minRy);
    const pRight = rotToWorld(rot.minRx + 2, rot.minRy);
    const pBottom = rotToWorld(rot.minRx + 2, rot.minRy + 2);
    const pLeft = rotToWorld(rot.minRx, rot.minRy + 2);
    const d = 18;

    // Pier base walls
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(pLeft.wx, pLeft.wy);
    ctx.lineTo(pBottom.wx, pBottom.wy);
    ctx.lineTo(pBottom.wx, pBottom.wy + d);
    ctx.lineTo(pLeft.wx, pLeft.wy + d);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(pBottom.wx, pBottom.wy);
    ctx.lineTo(pRight.wx, pRight.wy);
    ctx.lineTo(pRight.wx, pRight.wy + d);
    ctx.lineTo(pBottom.wx, pBottom.wy + d);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flare Stack sprite
    const sprite = this.atlas.flareStack;
    ctx.drawImage(
      sprite.canvas,
      Math.round(pTop.wx - sprite.anchorX),
      Math.round(pTop.wy - sprite.anchorY)
    );

    // Animated roaring pixel flame at flare tip when flaring
    const tip = rotToWorld(rot.minRx + 1, rot.minRy + 1);
    const tipX = Math.round(tip.wx);
    const tipY = Math.round(tip.wy - 109);

    if (isFlaring) {
      const flicker = Math.sin(timeSec * 24) * 3;
      // Outer orange glow halo
      ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.beginPath();
      ctx.arc(tipX, tipY - 8, 16 + flicker * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Pixel flame layers
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(tipX - 6, tipY - 18 - Math.round(flicker), 12, 18 + Math.round(flicker));
      ctx.fillStyle = '#f97316';
      ctx.fillRect(tipX - 4, tipY - 14 - Math.round(flicker * 0.7), 8, 14 + Math.round(flicker * 0.7));
      ctx.fillStyle = '#fde047';
      ctx.fillRect(tipX - 2, tipY - 8, 4, 8);

      // Blinking FLARE alert label
      if (Math.floor(timeSec * 3) % 2 === 0) {
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tipX - 44, tipY - 38, 88, 15);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1;
        ctx.strokeRect(tipX - 44, tipY - 38, 88, 15);
        ctx.fillStyle = '#fca5a5';
        ctx.fillText(flareLabel, tipX, tipY - 27);
      }
    } else {
      // Quiet pilot spark
      ctx.fillStyle = '#f97316';
      ctx.fillRect(tipX - 2, tipY - 4, 4, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(tipX - 1, tipY - 3, 2, 2);
    }
  }

  private drawPipeRacks(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    rotation: Rotation,
    timeSec: number,
    pipeSpeedMult = 1
  ): void {
    const N = state.gridSize;
    const rackZ = 9; // elevated silver pipe rack height

    // Draw support stanchions on unique intermediate pipe rack tiles
    const stanchionSeen = new Set<string>();
    for (const pipe of state.pipes) {
      for (let i = 1; i < pipe.tiles.length - 1; i++) {
        const t = pipe.tiles[i];
        const key = `${t.gx},${t.gy}`;
        if (stanchionSeen.has(key)) continue;
        stanchionSeen.add(key);

        const r = gridToRotated(t.gx, t.gy, N, rotation);
        const { wx, wy } = rotToWorld(r.rx + 0.5, r.ry + 0.5);
        // Steel H-frame support pillar
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx, wy - rackZ);
        ctx.stroke();

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx, wy - rackZ);
        ctx.stroke();
      }
    }

    // Draw silver elevated rack conduits + animated color-coded fluid packets
    state.pipes.forEach((pipe, idx) => {
      if (pipe.tiles.length < 2) return;
      // Subtle lane offset so shared racks show parallel lines
      const laneOffset = ((idx % 3) - 1) * 2.5;
      const pts = pipe.tiles.map((t) => {
        const r = gridToRotated(t.gx, t.gy, N, rotation);
        const { wx, wy } = rotToWorld(r.rx + 0.5, r.ry + 0.5);
        return { x: wx + laneOffset, y: wy - rackZ + laneOffset * 0.4 };
      });

      // Dark outline casing
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      // Elevated silver pipe rack jacket
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      // Commodity colored tracer line
      ctx.strokeStyle = pipe.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      // Animated pulsing fluid packets along active pipes
      if (pipe.activeFlow > 0.1) {
        let totalLen = 0;
        const segLens: number[] = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const d = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
          segLens.push(d);
          totalLen += d;
        }
        if (totalLen > 1) {
          const speed = Math.min(220, (28 + pipe.activeFlow * 1.1) * pipeSpeedMult);
          const packetSpacing = 28;
          const count = Math.max(1, Math.floor(totalLen / packetSpacing));
          for (let p = 0; p < count; p++) {
            let dist = ((timeSec * speed + p * packetSpacing) % totalLen);
            let seg = 0;
            while (seg < segLens.length - 1 && dist > segLens[seg]) {
              dist -= segLens[seg];
              seg++;
            }
            const frac = segLens[seg] > 0 ? dist / segLens[seg] : 0;
            const px = Math.round(pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac);
            const py = Math.round(pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac);

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(px - 3, py - 3, 6, 6);
            ctx.fillStyle = pipe.color;
            ctx.fillRect(px - 2, py - 2, 4, 4);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(px - 1, py - 1, 2, 2);
          }
        }
      }
    });
  }

  private drawPlacementGhost(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    type: UnitTypeId,
    gx: number,
    gy: number,
    rotation: Rotation,
    facing: Rotation = 0,
    isLockedPreview = false
  ): void {
    const fp = getUnitFootprint(type, facing);
    const check = canPlaceUnit(state, type, gx, gy, facing);
    const rot = footprintToRotated(gx, gy, fp.width, fp.height, state.gridSize, rotation);

    const p0 = rotToWorld(rot.minRx, rot.minRy);
    const p1 = rotToWorld(rot.minRx + rot.rotW, rot.minRy);
    const p2 = rotToWorld(rot.minRx + rot.rotW, rot.minRy + rot.rotH);
    const p3 = rotToWorld(rot.minRx, rot.minRy + rot.rotH);

    // Translucent isometric tile footprint (emerald = valid, red = blocked/funds)
    ctx.beginPath();
    ctx.moveTo(p0.wx, p0.wy);
    ctx.lineTo(p1.wx, p1.wy);
    ctx.lineTo(p2.wx, p2.wy);
    ctx.lineTo(p3.wx, p3.wy);
    ctx.closePath();
    ctx.fillStyle = check.ok
      ? isLockedPreview
        ? 'rgba(16, 185, 129, 0.44)'
        : 'rgba(16, 185, 129, 0.28)'
      : 'rgba(239, 68, 68, 0.44)';
    ctx.fill();
    ctx.strokeStyle = check.ok ? (isLockedPreview ? '#34d399' : '#10b981') : '#ef4444';
    ctx.lineWidth = isLockedPreview ? 2.8 : 2;
    ctx.stroke();

    // Ghosted unit sprite preview (matches equipped plant building skin)
    const activeSkin = state.activeBuildingSkin ?? 'industrial_steel';
    const sprite = this.atlas.getSkinnedUnitSprite(activeSkin, type, rot.rotW, rot.rotH, 1);
    if (sprite) {
      ctx.save();
      ctx.globalAlpha = check.ok ? (isLockedPreview ? 0.88 : 0.62) : 0.46;
      const mirrorHorizontal = rot.rotW === rot.rotH && (facing % 2 === 1);
      if (mirrorHorizontal) {
        ctx.translate(Math.round(p0.wx), 0);
        ctx.scale(-1, 1);
        ctx.translate(-Math.round(p0.wx), 0);
      }
      ctx.drawImage(
        sprite.canvas,
        Math.round(p0.wx - sprite.anchorX),
        Math.round(p0.wy - sprite.anchorY)
      );
      ctx.restore();
    }
  }

  /**
   * Draw an isometric ground-plane yellow radius circle centered on a support accessory.
   * Because isometric projection maps a Euclidean grid circle of radius R to an exact
   * axis-aligned ellipse (Rx = R * HALF_W * sqrt(2), Ry = R * HALF_H * sqrt(2)),
   * the visual coverage stays 100% consistent across all 4 camera rotations.
   */
  private drawAccessoryRadiusOverlay(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    spec: AccessoryFootprintSpec,
    rotation: Rotation,
    timeSec: number
  ): void {
    const radiusTiles = getAccessoryRadius(spec.type, spec.level ?? 1);
    if (radiusTiles <= 0) return;

    const fp = getUnitFootprint(spec.type, spec.facing ?? 0);
    const rot = footprintToRotated(spec.gx, spec.gy, fp.width, fp.height, state.gridSize, rotation);
    const center = rotToWorld(rot.minRx + rot.rotW / 2, rot.minRy + rot.rotH / 2);

    const radiusX = radiusTiles * HALF_W * Math.SQRT2;
    const radiusY = radiusTiles * HALF_H * Math.SQRT2;

    ctx.save();

    // Translucent yellow area fill
    ctx.beginPath();
    ctx.ellipse(center.wx, center.wy, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
    ctx.fill();

    // Subtle 50% inner reference ring
    ctx.beginPath();
    ctx.ellipse(center.wx, center.wy, radiusX * 0.5, radiusY * 0.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();

    // Contrast dark halo under outer dashed ring for crisp readability over sunlit concrete
    ctx.beginPath();
    ctx.ellipse(center.wx, center.wy, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Crisp yellow dashed perimeter ring with gentle animated dash drift
    ctx.beginPath();
    ctx.ellipse(center.wx, center.wy, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([9, 6]);
    ctx.lineDashOffset = -timeSec * 14;
    ctx.stroke();
    ctx.setLineDash([]);

    // Cardinal range ticks along the 4 ellipse poles
    const tickLen = 6;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    const ticks: Array<[number, number, number, number]> = [
      [center.wx - radiusX, center.wy, center.wx - radiusX + tickLen, center.wy],
      [center.wx + radiusX, center.wy, center.wx + radiusX - tickLen, center.wy],
      [center.wx, center.wy - radiusY, center.wx, center.wy - radiusY + tickLen * 0.7],
      [center.wx, center.wy + radiusY, center.wx, center.wy + radiusY - tickLen * 0.7],
    ];
    for (const [x1, y1, x2, y2] of ticks) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawUnit(
    ctx: CanvasRenderingContext2D,
    unit: PlacedUnit,
    minRx: number,
    minRy: number,
    rotW: number,
    rotH: number,
    isSelected: boolean,
    isDemolishHovered: boolean,
    timeSec: number,
    tankCapMult = 1,
    turnaroundDronesUnlocked = false,
    unitDisaster: ActiveDisaster | null = null,
    activeSkin: BuildingSkinId = 'industrial_steel',
    isRadiusAffected = false
  ): void {
    const pTop = rotToWorld(minRx, minRy);
    const pRight = rotToWorld(minRx + rotW, minRy);
    const pBottom = rotToWorld(minRx + rotW, minRy + rotH);
    const pLeft = rotToWorld(minRx, minRy + rotH);

    // Blue Affected-Unit Highlight when inside an active accessory's yellow effect radius
    if (isRadiusAffected && !isDemolishHovered) {
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 4.5);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pTop.wx, pTop.wy);
      ctx.lineTo(pRight.wx, pRight.wy);
      ctx.lineTo(pBottom.wx, pBottom.wy);
      ctx.lineTo(pLeft.wx, pLeft.wy);
      ctx.closePath();
      ctx.fillStyle = `rgba(59, 130, 246, ${0.28 + pulse * 0.14})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.strokeStyle = pulse > 0.5 ? '#60a5fa' : '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    }

    // Active Disaster Perimeter Hazard Ring under sprite
    if (unitDisaster) {
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * (unitDisaster.status === 'ACTIVE' ? 8 : 3.5));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pTop.wx, pTop.wy);
      ctx.lineTo(pRight.wx, pRight.wy);
      ctx.lineTo(pBottom.wx, pBottom.wy);
      ctx.lineTo(pLeft.wx, pLeft.wy);
      ctx.closePath();
      if (unitDisaster.status === 'ACTIVE') {
        ctx.fillStyle = `rgba(220, 38, 38, ${0.22 + pulse * 0.24})`;
        ctx.strokeStyle = pulse > 0.65 ? '#f87171' : '#dc2626';
      } else if (unitDisaster.status === 'SHUTDOWN') {
        ctx.fillStyle = `rgba(245, 158, 11, ${0.20 + pulse * 0.12})`;
        ctx.strokeStyle = '#f59e0b';
      } else {
        ctx.fillStyle = `rgba(14, 165, 233, ${0.18 + pulse * 0.16})`;
        ctx.strokeStyle = '#38bdf8';
      }
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Selection or Demolish footprint ring under sprite
    if (isSelected || isDemolishHovered) {
      ctx.beginPath();
      ctx.moveTo(pTop.wx, pTop.wy);
      ctx.lineTo(pRight.wx, pRight.wy);
      ctx.lineTo(pBottom.wx, pBottom.wy);
      ctx.lineTo(pLeft.wx, pLeft.wy);
      ctx.closePath();
      ctx.fillStyle = isDemolishHovered
        ? 'rgba(239, 68, 68, 0.36)'
        : 'rgba(234, 179, 8, 0.25)';
      ctx.fill();
      ctx.strokeStyle = isDemolishHovered ? '#ef4444' : '#eab308';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    const def = UNITS[unit.type];
    const sprite = this.atlas.getSkinnedUnitSprite(activeSkin, unit.type, rotW, rotH, unit.level || 1);
    if (sprite) {
      ctx.save();
      if (def.kind === 'process' && unit.status === 'HALTED') {
        ctx.filter = 'brightness(0.78) saturate(0.75)';
      } else if (
        def.kind === 'process' &&
        (unit.status === 'HARD_TURNAROUND' || unit.status === 'TURNAROUND_IN_PROGRESS')
      ) {
        ctx.filter = 'brightness(0.82)';
      }
      const mirrorHorizontal = rotW === rotH && ((unit.facing ?? 0) % 2 === 1);
      if (mirrorHorizontal) {
        ctx.translate(Math.round(pTop.wx), 0);
        ctx.scale(-1, 1);
        ctx.translate(-Math.round(pTop.wx), 0);
      }
      ctx.drawImage(
        sprite.canvas,
        Math.round(pTop.wx - sprite.anchorX),
        Math.round(pTop.wy - sprite.anchorY)
      );
      ctx.restore();
    }

    // Dynamic Tank Farm Pixel Level Gauge & Mode Indicator right on the sprite!
    if (unit.type === 'tank' && unit.tankCommodity) {
      const tankFront = rotToWorld(minRx + 1.28, minRy + 1.28);
      const gx = Math.round(tankFront.wx - 4);
      const gy = Math.round(tankFront.wy - 39);
      const gaugeH = 26;
      const cap = getTankCapacityForUnit(unit, tankCapMult);
      const fillRatio = Math.max(0, Math.min(1, unit.tankStored / Math.max(1, cap)));
      const fillH = Math.round(gaugeH * fillRatio);
      const col = COMMODITIES[unit.tankCommodity].color;

      // Dark gauge frame
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gx - 1, gy - 1, 9, gaugeH + 2);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gx, gy, 7, gaugeH);

      // Liquid fill bar
      if (fillH > 0) {
        ctx.fillStyle = col;
        ctx.fillRect(gx, gy + gaugeH - fillH, 7, fillH);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(gx + 1, gy + gaugeH - fillH, 2, fillH);
      }

      // Tick marks every 25%
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      for (let q = 1; q < 4; q++) {
        ctx.fillRect(gx, gy + Math.round((gaugeH * q) / 4), 7, 1);
      }

      // Tiny HOLD (amber) / RELEASE (emerald) pixel beacon on tank roof
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gx - 1, gy - 8, 9, 5);
      ctx.fillStyle = unit.tankMode === 'HOLD' ? '#f59e0b' : '#10b981';
      ctx.fillRect(gx, gy - 7, 7, 3);
    }

    // Center point for status icon overlays
    const center = rotToWorld(minRx + rotW / 2, minRy + rotH / 2);
    const cx = Math.round(center.wx);
    const cy = Math.round(center.wy - 48);

    // Status overlays apply to process plants only (support buildings & cosmetic props don't wear/halt)
    if (def.kind === 'process') {
      if (unit.status === 'HARD_TURNAROUND') {
        if (turnaroundDronesUnlocked) {
          this.drawTurnaroundDrones(ctx, center.wx, center.wy, rotW, rotH, timeSec, unit.id);
        }
        const flash = Math.floor(timeSec * 4) % 2 === 0;
        ctx.save();
        ctx.fillStyle = flash ? '#dc2626' : '#7f1d1d';
        ctx.fillRect(cx - 13, cy - 13, 26, 26);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 13, cy - 13, 26, 26);
        // Crisp pixel wrench glyph
        ctx.fillStyle = '#fef2f2';
        ctx.fillRect(cx - 7, cy - 7, 6, 3);
        ctx.fillRect(cx - 7, cy - 4, 3, 4);
        ctx.fillRect(cx - 4, cy - 2, 4, 4);
        ctx.fillRect(cx - 1, cy + 1, 4, 4);
        ctx.fillRect(cx + 2, cy + 4, 5, 4);
        ctx.restore();
      } else if (unit.status === 'TURNAROUND_IN_PROGRESS') {
        if (turnaroundDronesUnlocked) {
          this.drawTurnaroundDrones(ctx, center.wx, center.wy, rotW, rotH, timeSec, unit.id);
        }
        ctx.save();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - 18, cy - 10, 36, 18);
        ctx.strokeStyle = turnaroundDronesUnlocked ? '#38bdf8' : '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 18, cy - 10, 36, 18);
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = turnaroundDronesUnlocked ? '#7dd3fc' : '#fde047';
        ctx.fillText(`${unit.turnaroundDaysLeft}d`, cx, cy + 3);
        ctx.restore();
      } else if (unit.status === 'HALTED') {
        ctx.save();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - 11, cy - 9, 22, 18);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 11, cy - 9, 22, 18);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(cx - 5, cy - 5, 3, 10);
        ctx.fillRect(cx + 2, cy - 5, 3, 10);
        ctx.restore();
      } else if (unit.condition < 30) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - 14, cy + 6, 28, 5);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(cx - 13, cy + 7, Math.max(2, Math.round(26 * (unit.condition / 100))), 3);
      }
    }

    // Active Disaster Visual Hazard Overlay right on top of the unit
    if (unitDisaster) {
      ctx.save();
      const baseX = Math.round(center.wx);
      const baseY = Math.round(center.wy - 22);
      if (unitDisaster.status === 'ACTIVE') {
        const flicker = Math.sin(timeSec * 22) * 3;
        if (unitDisaster.kind === 'mini_fire') {
          // Glow + dual 16-bit flickering flames on the process vessel
          ctx.fillStyle = 'rgba(249, 115, 22, 0.32)';
          ctx.beginPath();
          ctx.arc(baseX, baseY - 6, 22 + flicker * 0.6, 0, Math.PI * 2);
          ctx.fill();
          for (const ox of [-9, 8]) {
            const fh = 16 + Math.round(flicker * (ox < 0 ? 1 : -0.8));
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(baseX + ox - 5, baseY - fh, 10, fh);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(baseX + ox - 3, baseY - Math.round(fh * 0.78), 6, Math.round(fh * 0.78));
            ctx.fillStyle = '#fde047';
            ctx.fillRect(baseX + ox - 1, baseY - Math.round(fh * 0.45), 3, Math.round(fh * 0.45));
          }
        } else if (unitDisaster.kind === 'pipeline_rupture') {
          // Pressurized crimson/amber vapor jet spray
          ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
          ctx.beginPath();
          ctx.arc(baseX, baseY - 4, 18 + Math.abs(flicker), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(baseX - 12, baseY - 12 - Math.round(flicker), 6, 12);
          ctx.fillRect(baseX + 6, baseY - 15 + Math.round(flicker), 6, 14);
        } else {
          // CW Pump Failure: overtemp strobe beacon
          const blink = Math.floor(timeSec * 6) % 2 === 0;
          ctx.fillStyle = blink ? 'rgba(239, 68, 68, 0.36)' : 'rgba(245, 158, 11, 0.22)';
          ctx.beginPath();
          ctx.arc(baseX, baseY - 8, 20, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // REPAIRING: cyan arc-flash beacon on the unit
        const arc = Math.floor(timeSec * 10) % 2 === 0;
        ctx.fillStyle = arc ? 'rgba(56, 189, 248, 0.42)' : 'rgba(14, 165, 233, 0.2)';
        ctx.beginPath();
        ctx.arc(baseX, baseY - 6, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Demolish hover refund tag
    if (isDemolishHovered) {
      const refund = Math.round(UNITS[unit.type].capEx * DEMOLISH_REFUND_RATIO);
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 34, cy - 26, 68, 16);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 34, cy - 26, 68, 16);
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(`+$${(refund / 1000).toFixed(1)}k`, cx, cy - 14);
    }
  }

  private drawTurnaroundDrones(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    rotW: number,
    rotH: number,
    timeSec: number,
    unitId: string
  ): void {
    // Stable phase offset derived from unit id so multiple drones don't sync identically
    let seed = 0;
    for (let i = 0; i < unitId.length; i++) seed += unitId.charCodeAt(i);
    const droneCount = rotW * rotH >= 6 ? 3 : 2;
    const rx = Math.max(24, rotW * 16);
    const ry = Math.max(12, rotH * 9);

    ctx.save();
    for (let i = 0; i < droneCount; i++) {
      const angle = timeSec * 1.65 + (i * Math.PI * 2) / droneCount + (seed % 7);
      const bob = Math.sin(timeSec * 5.2 + i * 2.1) * 3.5;
      const dx = Math.round(centerX + Math.cos(angle) * rx);
      const dy = Math.round(centerY - 46 + Math.sin(angle) * ry + bob);

      // Periodic cyan precision-welding beam down onto the servicing vessel
      const weldPulse = Math.sin(timeSec * 7.5 + i * 2.7 + seed);
      if (weldPulse > 0.2) {
        const targetX = Math.round(centerX + Math.cos(angle) * (rx * 0.42));
        const targetY = Math.round(centerY - 18 + Math.sin(angle) * (ry * 0.45));

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(dx, dy + 3);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        // Crisp white-hot weld spark at contact point
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(targetX - 2, targetY - 2, 4, 4);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(targetX - 1, targetY - 1, 2, 2);
      }

      // Quadcopter rotor blur arms (spinning pixel blades)
      const rotorToggle = Math.floor(timeSec * 24 + i) % 2 === 0;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
      ctx.fillRect(dx - 9, dy - 3, rotorToggle ? 6 : 4, 1.5);
      ctx.fillRect(dx + (rotorToggle ? 3 : 5), dy - 3, rotorToggle ? 6 : 4, 1.5);

      // Drone chassis dark outline + industrial steel/cyan hull
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(dx - 6, dy - 2, 12, 6);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(dx - 5, dy - 1, 10, 4);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(dx - 3, dy, 6, 2);

      // Blinking amber aviation beacon on top
      ctx.fillStyle = Math.floor(timeSec * 6 + i) % 2 === 0 ? '#f59e0b' : '#fde047';
      ctx.fillRect(dx - 1, dy - 2, 2, 2);
    }
    ctx.restore();
  }

  private drawDispatchingRepairDrones(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    N: number,
    rotation: Rotation,
    timeSec: number
  ): void {
    const targets = state.units.filter(
      (u) => u.status === 'TURNAROUND_IN_PROGRESS' || u.status === 'HARD_TURNAROUND'
    );
    if (targets.length === 0) return;

    const hubs = state.units.filter(
      (u) => u.type === 'workshop' || u.type === 'research_lab' || u.type === 'rd_center'
    );

    ctx.save();
    for (let idx = 0; idx < targets.length; idx++) {
      const target = targets[idx];
      const tFp = getUnitFootprint(target.type, target.facing);
      const tRot = footprintToRotated(target.gx, target.gy, tFp.width, tFp.height, N, rotation);
      const tCenter = rotToWorld(tRot.minRx + tRot.rotW / 2, tRot.minRy + tRot.rotH / 2);

      // Launch hub: nearest workshop / research lab, or pad center fallback
      let hubCenter = rotToWorld(N / 2, N / 2);
      if (hubs.length > 0) {
        const hub = hubs[idx % hubs.length];
        const hFp = getUnitFootprint(hub.type, hub.facing);
        const hRot = footprintToRotated(hub.gx, hub.gy, hFp.width, hFp.height, N, rotation);
        hubCenter = rotToWorld(hRot.minRx + hRot.rotW / 2, hRot.minRy + hRot.rotH / 2);
      }

      // Smooth ping-pong shuttle flight curve between hub and unit in turnaround
      const cycle = (timeSec * 0.42 + idx * 0.37) % 2;
      const u = cycle <= 1 ? cycle : 2 - cycle;
      const ease = u * u * (3 - 2 * u);
      const arcLift = Math.sin(ease * Math.PI) * 34;
      const groundX = hubCenter.wx + (tCenter.wx - hubCenter.wx) * ease;
      const groundY = hubCenter.wy + (tCenter.wy - hubCenter.wy) * ease;
      const dx = Math.round(groundX);
      const dy = Math.round(groundY - 42 - arcLift + Math.sin(timeSec * 6.5 + idx) * 2.5);

      // Subtle dashed flight corridor
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(hubCenter.wx, hubCenter.wy - 28);
      ctx.quadraticCurveTo(
        (hubCenter.wx + tCenter.wx) / 2,
        (hubCenter.wy + tCenter.wy) / 2 - 72,
        tCenter.wx,
        tCenter.wy - 34
      );
      ctx.stroke();
      ctx.setLineDash([]);

      // Ground shadow under flying courier drone
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.beginPath();
      ctx.ellipse(Math.round(groundX), Math.round(groundY - 4), 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing cyan rotor wash halos
      const rotorToggle = Math.floor(timeSec * 26 + idx) % 2 === 0;
      ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.fillRect(dx - 11, dy - 4, rotorToggle ? 7 : 5, 2);
      ctx.fillRect(dx + (rotorToggle ? 4 : 6), dy - 4, rotorToggle ? 7 : 5, 2);

      // Courier drone hull
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(dx - 7, dy - 2, 14, 7);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(dx - 6, dy - 1, 12, 5);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(dx - 4, dy, 8, 2);
      // Carried spare-parts pod underneath
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(dx - 2, dy + 4, 4, 3);
      // Aviation strobe
      ctx.fillStyle = Math.floor(timeSec * 8 + idx) % 2 === 0 ? '#38bdf8' : '#fde047';
      ctx.fillRect(dx - 1, dy - 3, 2, 2);
    }
    ctx.restore();
  }

  private drawWorker(
    ctx: CanvasRenderingContext2D,
    worker: PlantWorker,
    rx: number,
    ry: number,
    timeSec: number
  ): void {
    const { wx, wy } = rotToWorld(rx, ry);
    const x = Math.round(wx);
    const y = Math.round(wy);
    const walking = worker.path.length > 0;
    const stride = walking ? Math.sin(worker.walkCycle) : 0;
    const bob = walking ? Math.round(Math.abs(Math.cos(worker.walkCycle)) * 1.4) : 0;
    const leftLegY = walking ? (stride > 0 ? -1 : 0) : 0;
    const rightLegY = walking ? (stride < 0 ? -1 : 0) : 0;

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark outline behind boots & legs
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 3, y - 5 + leftLegY, 3, 6);
    ctx.fillRect(x, y - 5 + rightLegY, 3, 6);

    // Industrial dark slate work trousers
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 2, y - 4 + leftLegY, 2, 4);
    ctx.fillRect(x + 1, y - 4 + rightLegY, 2, 4);

    // Torso outline
    const torsoY = y - 11 - bob;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 4, torsoY - 1, 8, 8);

    // Coveralls / High-Vis Vest
    if (worker.role === 'technician') {
      ctx.fillStyle = '#f97316'; // hazard orange vest
      ctx.fillRect(x - 3, torsoY, 6, 6);
      // Reflective safety-yellow stripes
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 3, torsoY + 3, 6, 1);
      ctx.fillRect(x - 2, torsoY, 1, 4);
      ctx.fillRect(x + 1, torsoY, 1, 4);
    } else {
      ctx.fillStyle = '#2563eb'; // cobalt blue operator coveralls
      ctx.fillRect(x - 3, torsoY, 6, 6);
      // Reflective silver chest stripe
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x - 3, torsoY + 3, 6, 1);
    }

    // Head + skin pixels
    const headY = torsoY - 5;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 3, headY, 6, 5);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(x - 2, headY + 2, 4, 2);

    // Iconic 16-bit Hard Hat (safety yellow for operators, crisp white for technicians)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 4, headY - 1, 8, 3);
    ctx.fillStyle = worker.role === 'technician' ? '#f8fafc' : '#eab308';
    ctx.fillRect(x - 3, headY - 1, 6, 2);
    ctx.fillStyle = worker.role === 'technician' ? '#cbd5e1' : '#facc15';
    ctx.fillRect(x - 2, headY - 2, 4, 1);

    // Animated inspection tool (wrench or clipboard) when paused beside a unit
    if (worker.inspecting) {
      const armLift = Math.round(Math.sin(timeSec * 6 + worker.id) * 1);
      const side = worker.facing;
      if (worker.role === 'technician') {
        // Gleaming silver wrench raised
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + side * 4 - 1, torsoY - 1 + armLift, 4, 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(x + side * 4, torsoY + armLift, 2, 3);
      } else {
        // Inspection clipboard
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + side * 3, torsoY + 1 + armLift, 4, 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x + side * 3 + 1, torsoY + 2 + armLift, 2, 2);
      }
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, N: number, rotation: Rotation): void {
    for (const p of this.particles) {
      const r = gridToRotated(Math.floor(p.gx), Math.floor(p.gy), N, rotation);
      const fracX = p.gx - Math.floor(p.gx);
      const fracY = p.gy - Math.floor(p.gy);
      let rfx = fracX;
      let rfy = fracY;
      if (rotation === 1) {
        rfx = 1 - fracY;
        rfy = fracX;
      } else if (rotation === 2) {
        rfx = 1 - fracX;
        rfy = 1 - fracY;
      } else if (rotation === 3) {
        rfx = fracY;
        rfy = 1 - fracX;
      }
      const { wx, wy } = rotToWorld(r.rx + rfx, r.ry + rfy);
      const life = p.age / p.maxAge;
      const s = Math.max(2, Math.round(p.size * (p.kind === 'flame' ? 1 - life * 0.6 : 1 + life * 0.9)));
      const px = Math.round(wx - s / 2);
      const py = Math.round(wy - p.z - s / 2);

      ctx.save();
      if (p.kind === 'steam') {
        ctx.globalAlpha = Math.max(0, (1 - life) * 0.72);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px, py, s, s);
      } else if (p.kind === 'flame') {
        ctx.globalAlpha = Math.max(0, 1 - life);
        ctx.fillStyle = life < 0.35 ? '#fde047' : life < 0.7 ? '#f97316' : '#dc2626';
        ctx.fillRect(px, py, s, s);
      } else if (p.kind === 'spark') {
        ctx.globalAlpha = Math.max(0, 1 - life);
        ctx.fillStyle = life < 0.45 ? '#e0f2fe' : '#38bdf8';
        ctx.fillRect(px, py, s, s);
      } else {
        ctx.globalAlpha = Math.max(0, (1 - life) * 0.55);
        ctx.fillStyle = '#334155';
        ctx.fillRect(px, py, s, s);
      }
      ctx.restore();
    }
  }
}

export { TILE_H, TILE_W };
