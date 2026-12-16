import { COMMODITIES, CommodityId, getUnitFootprint, PipeSegment, PlacedUnit, UNITS } from './types';

interface UnitConnection {
  from: PlacedUnit;
  to: PlacedUnit;
  commodity: CommodityId;
}

/**
 * Data-driven producer -> consumer pipe connection solver across all 26 process/utility units.
 * Automatically ignores Support Buildings and Decorative Site Props.
 */
function findCompatibleConnections(units: PlacedUnit[]): UnitConnection[] {
  const processUnits = units.filter((u) => UNITS[u.type].kind === 'process');
  if (processUnits.length < 2) return [];

  const links: UnitConnection[] = [];

  const intakes = processUnits.filter((u) => u.type === 'intake');
  const tanks = processUnits.filter((u) => u.type === 'tank');
  const exports = processUnits.filter((u) => (UNITS[u.type].exportCapacity ?? 0) > 0);

  const nearest = (src: PlacedUnit, candidates: PlacedUnit[]): PlacedUnit | null => {
    if (candidates.length === 0) return null;
    const sfp = getUnitFootprint(src.type, src.facing);
    const sx = src.gx + sfp.width / 2;
    const sy = src.gy + sfp.height / 2;
    let best = candidates[0];
    let bestD = Infinity;
    for (const c of candidates) {
      if (c.id === src.id) continue;
      const cfp = getUnitFootprint(c.type, c.facing);
      const cx = c.gx + cfp.width / 2;
      const cy = c.gy + cfp.height / 2;
      const d = Math.abs(sx - cx) + Math.abs(sy - cy);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return bestD < Infinity ? best : null;
  };

  const producersOf = (commodity: CommodityId): PlacedUnit[] =>
    processUnits.filter(
      (u) => u.type !== 'intake' && UNITS[u.type].outputs.some((o) => o.commodity === commodity)
    );

  const consumersOf = (commodity: CommodityId): PlacedUnit[] =>
    processUnits.filter((u) => UNITS[u.type].inputs.some((i) => i.commodity === commodity));

  // 1. Connect each process/utility unit's inputs to its nearest upstream producer or Intake
  for (const dst of processUnits) {
    const def = UNITS[dst.type];
    for (const inp of def.inputs) {
      if (inp.commodity === 'crude_oil' || inp.commodity === 'natural_gas') {
        const src = nearest(dst, intakes);
        if (src) links.push({ from: src, to: dst, commodity: inp.commodity });
      } else if (inp.commodity === 'fuel_gas') {
        const fuelProds = producersOf('fuel_gas');
        const src = nearest(dst, fuelProds.length > 0 ? fuelProds : intakes);
        if (src) {
          links.push({
            from: src,
            to: dst,
            commodity: fuelProds.length > 0 ? 'fuel_gas' : 'natural_gas',
          });
        }
      } else {
        const prods = producersOf(inp.commodity);
        const src = nearest(dst, prods);
        if (src) links.push({ from: src, to: dst, commodity: inp.commodity });
      }
    }
  }

  // 2. Connect Tank Farms to matching producers and nearest Export Terminal
  for (const tank of tanks) {
    const prods = producersOf(tank.tankCommodity);
    const src = nearest(tank, prods);
    if (src) {
      links.push({ from: src, to: tank, commodity: tank.tankCommodity });
    }
    const exp = nearest(tank, exports);
    if (exp) {
      links.push({ from: tank, to: exp, commodity: tank.tankCommodity });
    }
  }

  // 3. Connect sellable outputs (final products or unconsumed intermediates) to nearest Export Terminal
  if (exports.length > 0) {
    for (const src of processUnits) {
      if (src.type === 'intake') continue;
      const def = UNITS[src.type];
      for (const out of def.outputs) {
        if (out.commodity === 'fuel_gas') continue; // fuel gas typically feeds utilities
        const downstreamConsumers = consumersOf(out.commodity).filter((c) => c.id !== src.id);
        // Always link final products (or intermediates that have no downstream consumer yet)
        if (downstreamConsumers.length === 0 || out.commodity === 'diesel' || out.commodity === 'urea') {
          const exp = nearest(src, exports);
          if (exp) links.push({ from: src, to: exp, commodity: out.commodity });
        }
      }
    }
  }

  // Deduplicate exact (from, to, commodity)
  const seen = new Set<string>();
  return links.filter((l) => {
    const key = `${l.from.id}->${l.to.id}:${l.commodity}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getBorderTiles(unit: PlacedUnit, gridSize: number): Array<{ gx: number; gy: number }> {
  const fp = getUnitFootprint(unit.type, unit.facing);
  const borders: Array<{ gx: number; gy: number }> = [];
  for (let x = unit.gx - 1; x <= unit.gx + fp.width; x++) {
    for (let y = unit.gy - 1; y <= unit.gy + fp.height; y++) {
      const inside =
        x >= unit.gx && x < unit.gx + fp.width && y >= unit.gy && y < unit.gy + fp.height;
      const isCorner =
        (x === unit.gx - 1 || x === unit.gx + fp.width) &&
        (y === unit.gy - 1 || y === unit.gy + fp.height);
      if (!inside && !isCorner && x >= 0 && y >= 0 && x < gridSize && y < gridSize) {
        borders.push({ gx: x, gy: y });
      }
    }
  }
  return borders;
}

function routeManhattanPath(
  from: PlacedUnit,
  to: PlacedUnit,
  blocked: Uint8Array,
  pipeUsage: Uint8Array,
  gridSize: number
): Array<{ gx: number; gy: number }> {
  const fromFp = getUnitFootprint(from.type, from.facing);
  const toFp = getUnitFootprint(to.type, to.facing);
  const fromCenter = {
    gx: from.gx + Math.floor(fromFp.width / 2),
    gy: from.gy + Math.floor(fromFp.height / 2),
  };
  const toCenter = {
    gx: to.gx + Math.floor(toFp.width / 2),
    gy: to.gy + Math.floor(toFp.height / 2),
  };

  const starts = getBorderTiles(from, gridSize).filter(
    (t) => blocked[t.gy * gridSize + t.gx] === 0
  );
  const goals = getBorderTiles(to, gridSize).filter(
    (t) => blocked[t.gy * gridSize + t.gx] === 0
  );

  if (starts.length === 0 || goals.length === 0) {
    return [fromCenter, { gx: toCenter.gx, gy: fromCenter.gy }, toCenter];
  }

  let bestStart = starts[0];
  let bestGoal = goals[0];
  let minPairDist = Infinity;
  for (const s of starts) {
    for (const g of goals) {
      const d = Math.abs(s.gx - g.gx) + Math.abs(s.gy - g.gy);
      if (d < minPairDist) {
        minPairDist = d;
        bestStart = s;
        bestGoal = g;
      }
    }
  }

  const total = gridSize * gridSize;
  const gScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);

  const startIdx = bestStart.gy * gridSize + bestStart.gx;
  const goalIdx = bestGoal.gy * gridSize + bestGoal.gx;
  gScore[startIdx] = 0;

  const open: Array<{ idx: number; f: number; dir: number }> = [
    { idx: startIdx, f: minPairDist, dir: -1 },
  ];

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let found = false;
  let expansions = 0;
  const maxExpansions = total * 2;

  while (open.length > 0 && expansions < maxExpansions) {
    expansions++;
    let bestPos = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestPos].f) bestPos = i;
    }
    const curr = open.splice(bestPos, 1)[0];
    if (curr.idx === goalIdx) {
      found = true;
      break;
    }
    if (closed[curr.idx]) continue;
    closed[curr.idx] = 1;

    const cx = curr.idx % gridSize;
    const cy = Math.floor(curr.idx / gridSize);

    for (let d = 0; d < 4; d++) {
      const nx = cx + dirs[d][0];
      const ny = cy + dirs[d][1];
      if (nx < 0 || ny < 0 || nx >= gridSize || ny >= gridSize) continue;
      const nIdx = ny * gridSize + nx;
      if (closed[nIdx]) continue;
      if (blocked[nIdx] === 1 && nIdx !== goalIdx) continue;

      const turnPenalty = curr.dir !== -1 && curr.dir !== d ? 0.35 : 0;
      const rackBonus = pipeUsage[nIdx] > 0 ? -0.15 : 0;
      const stepCost = Math.max(0.5, 1 + turnPenalty + rackBonus);
      const tentativeG = gScore[curr.idx] + stepCost;

      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = curr.idx;
        gScore[nIdx] = tentativeG;
        const h = Math.abs(nx - bestGoal.gx) + Math.abs(ny - bestGoal.gy);
        open.push({ idx: nIdx, f: tentativeG + h, dir: d });
      }
    }
  }

  if (!found) {
    const path: Array<{ gx: number; gy: number }> = [];
    let x = bestStart.gx;
    let y = bestStart.gy;
    path.push({ gx: x, gy: y });
    while (x !== bestGoal.gx) {
      x += x < bestGoal.gx ? 1 : -1;
      path.push({ gx: x, gy: y });
    }
    while (y !== bestGoal.gy) {
      y += y < bestGoal.gy ? 1 : -1;
      path.push({ gx: x, gy: y });
    }
    return [fromCenter, ...path, toCenter];
  }

  const tiles: Array<{ gx: number; gy: number }> = [];
  let trace = goalIdx;
  while (trace !== -1) {
    const tx = trace % gridSize;
    const ty = Math.floor(trace / gridSize);
    tiles.push({ gx: tx, gy: ty });
    pipeUsage[trace] = Math.min(255, pipeUsage[trace] + 1);
    trace = cameFrom[trace];
  }
  tiles.reverse();
  return [fromCenter, ...tiles, toCenter];
}

export function computeAutoPipes(units: PlacedUnit[], gridSize: number): PipeSegment[] {
  if (units.length < 2) return [];

  const blocked = new Uint8Array(gridSize * gridSize);
  for (const u of units) {
    // Allow elevated pipe racks to bridge cleanly over roads and pipe arches
    if (u.type === 'asphalt_road' || u.type === 'pipe_arch') continue;
    const fp = getUnitFootprint(u.type, u.facing);
    for (let dx = 0; dx < fp.width; dx++) {
      for (let dy = 0; dy < fp.height; dy++) {
        const gx = u.gx + dx;
        const gy = u.gy + dy;
        if (gx >= 0 && gy >= 0 && gx < gridSize && gy < gridSize) {
          blocked[gy * gridSize + gx] = 1;
        }
      }
    }
  }

  const pipeUsage = new Uint8Array(gridSize * gridSize);
  const connections = findCompatibleConnections(units);
  const segments: PipeSegment[] = [];

  for (const conn of connections) {
    const tiles = routeManhattanPath(conn.from, conn.to, blocked, pipeUsage, gridSize);
    segments.push({
      fromUnitId: conn.from.id,
      toUnitId: conn.to.id,
      commodity: conn.commodity,
      color: COMMODITIES[conn.commodity].pipeColor,
      tiles,
      activeFlow: 0,
    });
  }

  return segments;
}
