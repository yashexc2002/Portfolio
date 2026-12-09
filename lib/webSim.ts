export interface WebNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  restX: number;
  restY: number;
  pinned: boolean;
  isDew: boolean;
  anchorDist: number; // 0 at anchor -> 1 at outer reach
}

export interface WebStrand {
  a: number;
  b: number;
  restLen: number;
  kind: "radial" | "spiral" | "sag";
  stiffness: number;
}

export interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface WebSimulation {
  width: number;
  height: number;
  nodes: WebNode[];
  strands: WebStrand[];
  ripples: RippleRing[];
  nodeCountTarget: number;
  step: (dtScale: number) => void;
  pluck: (x: number, y: number, vx: number, vy: number, radius: number) => void;
  stretchPull: (x: number, y: number, radius: number, strength: number) => void;
  tremble: () => void;
  spawnRipple: (x: number, y: number) => void;
  halveNodes: () => void;
  isActive: () => boolean;
}

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface HubSpec {
  ax: number;
  ay: number;
  angles: number[];
  reachScale: number;
}

function buildGraph(width: number, height: number, targetNodes: number) {
  const rng = createRng(20261209);
  const nodes: WebNode[] = [];
  const strands: WebStrand[] = [];

  const diag = Math.hypot(width, height);
  const isCompact = width < 768;

  // 3 asymmetric organic hubs (two upper corners + off-center top)
  const hubs: HubSpec[] = [
    {
      // Top-right dominant hub
      ax: width * 1.015,
      ay: -height * 0.02,
      angles: isCompact
        ? [1.74, 1.98, 2.22, 2.48, 2.74, 3.0]
        : [1.68, 1.88, 2.09, 2.31, 2.52, 2.74, 2.94, 3.1],
      reachScale: isCompact ? 0.62 : 0.64,
    },
    {
      // Top-center-left hub
      ax: width * 0.41,
      ay: -height * 0.02,
      angles: isCompact
        ? [0.68, 1.02, 1.38, 1.76, 2.15]
        : [0.52, 0.84, 1.15, 1.48, 1.82, 2.16, 2.48],
      reachScale: isCompact ? 0.5 : 0.52,
    },
    {
      // Top-left corner hub
      ax: -width * 0.015,
      ay: height * 0.04,
      angles: isCompact
        ? [0.18, 0.52, 0.88, 1.24]
        : [0.12, 0.4, 0.69, 0.98, 1.28],
      reachScale: isCompact ? 0.44 : 0.46,
    },
  ];

  // Determine spoke segments dynamically so total node count lands cleanly near targetNodes
  const totalSpokes = hubs.reduce((acc, hub) => acc + hub.angles.length, 0);
  const estimatedSpiralNodes = Math.round(targetNodes * 0.16);
  const segsPerSpoke = Math.max(
    8,
    Math.min(30, Math.round((targetNodes - estimatedSpiralNodes) / totalSpokes)),
  );

  const addNode = (
    x: number,
    y: number,
    pinned: boolean,
    isDew: boolean,
    anchorDist: number,
  ): number => {
    const idx = nodes.length;
    nodes.push({
      x,
      y,
      oldX: x,
      oldY: y,
      restX: x,
      restY: y,
      pinned,
      isDew,
      anchorDist,
    });
    return idx;
  };

  for (const hub of hubs) {
    const spokeRings: number[][] = [];
    const maxReach = diag * hub.reachScale;

    hub.angles.forEach((baseAngle, spokeIdx) => {
      const jitterAngle = baseAngle + (rng() - 0.5) * 0.08;
      const spokeLen = maxReach * (0.72 + rng() * 0.34);
      const spokeNodes: number[] = [];

      const anchorIdx = addNode(hub.ax, hub.ay, true, false, 0);
      spokeNodes.push(anchorIdx);

      // Slight organic curvature across each radial spoke
      const curveOffset = (rng() - 0.5) * 0.08;

      for (let s = 1; s <= segsPerSpoke; s++) {
        const t = s / segsPerSpoke;
        const angle = jitterAngle + Math.sin(t * Math.PI) * curveOffset;
        const r = spokeLen * t;
        const nx = hub.ax + Math.cos(angle) * r;
        const ny = hub.ay + Math.sin(angle) * r;

        // Pin outermost anchor tip lightly if it reaches screen edge, otherwise keep loose/anchored
        const nearBorder =
          s === segsPerSpoke &&
          (nx <= 4 || nx >= width - 4 || ny >= height - 6);
        const isLast = s === segsPerSpoke;
        const pinOuter = nearBorder || (isLast && spokeIdx % 2 === 0);

        const idx = addNode(
          nx,
          ny,
          pinOuter,
          false,
          t,
        );
        const prevIdx = spokeNodes[spokeNodes.length - 1];
        const prevNode = nodes[prevIdx];
        strands.push({
          a: prevIdx,
          b: idx,
          restLen: Math.hypot(nx - prevNode.x, ny - prevNode.y),
          kind: "radial",
          stiffness: 0.92,
        });
        spokeNodes.push(idx);
      }

      spokeRings.push(spokeNodes);
    });

    // Connect uneven spiral threads across adjacent spokes
    const ringCount = Math.max(4, Math.floor(segsPerSpoke * 0.48));
    for (let ring = 1; ring <= ringCount; ring++) {
      const baseSeg = Math.max(
        1,
        Math.min(
          segsPerSpoke - 1,
          Math.round((ring / (ringCount + 1)) * segsPerSpoke),
        ),
      );

      for (let s = 0; s < spokeRings.length - 1; s++) {
        // Leave occasional organic gaps (~14%) so the web feels irregular & broken in places
        if (rng() < 0.14) continue;

        const segA = Math.max(
          1,
          Math.min(segsPerSpoke - 1, baseSeg + (rng() > 0.72 ? 1 : 0)),
        );
        const segB = Math.max(
          1,
          Math.min(segsPerSpoke - 1, baseSeg + (rng() > 0.76 ? -1 : 0)),
        );

        const idxA = spokeRings[s][segA];
        const idxB = spokeRings[s + 1][segB];
        const nA = nodes[idxA];
        const nB = nodes[idxB];
        const dist = Math.hypot(nB.x - nA.x, nB.y - nA.y);

        // Add subtle catenary midpoint node for organic sag on wider spans
        if (dist > 44 && nodes.length < targetNodes + 40) {
          const sagAmount = 5 + rng() * 11;
          const midX = (nA.x + nB.x) * 0.5 + (rng() - 0.5) * 4;
          const midY = (nA.y + nB.y) * 0.5 + sagAmount;
          const midIdx = addNode(
            midX,
            midY,
            false,
            rng() < 0.36,
            (nA.anchorDist + nB.anchorDist) * 0.5,
          );
          strands.push({
            a: idxA,
            b: midIdx,
            restLen: Math.hypot(midX - nA.x, midY - nA.y) * 1.03,
            kind: "spiral",
            stiffness: 0.78,
          });
          strands.push({
            a: midIdx,
            b: idxB,
            restLen: Math.hypot(nB.x - midX, nB.y - midY) * 1.03,
            kind: "spiral",
            stiffness: 0.78,
          });
        } else {
          if (rng() < 0.28) nA.isDew = true;
          strands.push({
            a: idxA,
            b: idxB,
            restLen: dist * 1.04,
            kind: "spiral",
            stiffness: 0.76,
          });
        }
      }
    }

    // Add a few sagging / broken dangling strands
    const brokenSpoke = spokeRings[Math.floor(rng() * spokeRings.length)];
    if (brokenSpoke && brokenSpoke.length > 5) {
      const startNodeIdx = brokenSpoke[Math.floor(brokenSpoke.length * 0.45)];
      let prev = startNodeIdx;
      const tailCount = 3;
      for (let k = 1; k <= tailCount; k++) {
        const p = nodes[prev];
        const dx = (rng() - 0.5) * 14;
        const dy = 18 + rng() * 14;
        const tailIdx = addNode(
          p.x + dx,
          p.y + dy,
          false,
          k === tailCount && rng() < 0.65,
          Math.min(1, p.anchorDist + 0.08 * k),
        );
        strands.push({
          a: prev,
          b: tailIdx,
          restLen: Math.hypot(dx, dy) * 1.05,
          kind: "sag",
          stiffness: 0.65,
        });
        prev = tailIdx;
      }
    }
  }

  // Add 2 cross-web bridge strands tying the hubs together organically
  if (nodes.length > 24) {
    const leftPick = Math.min(nodes.length - 1, Math.floor(nodes.length * 0.72));
    const midPick = Math.min(nodes.length - 1, Math.floor(nodes.length * 0.42));
    const rightPick = Math.min(nodes.length - 1, Math.floor(nodes.length * 0.14));

    const pairs: [number, number][] = [
      [rightPick, midPick],
      [midPick, leftPick],
    ];
    for (const [a, b] of pairs) {
      if (a === b) continue;
      const na = nodes[a];
      const nb = nodes[b];
      const d = Math.hypot(nb.x - na.x, nb.y - na.y);
      if (d > 40 && d < width * 0.55) {
        strands.push({
          a,
          b,
          restLen: d * 1.06,
          kind: "sag",
          stiffness: 0.68,
        });
      }
    }
  }

  return { nodes, strands };
}

export function createWebSimulation(
  width: number,
  height: number,
  targetNodes: number,
): WebSimulation {
  let currentTarget = targetNodes;
  let graph = buildGraph(width, height, currentTarget);
  const ripples: RippleRing[] = [];
  let constraintIterations = 3;
  let settledFrames = 0;

  const step = (dtScale: number) => {
    if (settledFrames > 24 && ripples.length === 0) return;

    const clampedScale = Math.min(1.6, Math.max(0.4, dtScale));
    const damping = 0.945;
    const restoreSpring = 0.014 * clampedScale;
    const gravity = 0.022 * clampedScale;

    const nodes = graph.nodes;
    const strands = graph.strands;
    let maxDeltaSq = 0;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.pinned) continue;

      const prevX = n.x;
      const prevY = n.y;
      const vx = (prevX - n.oldX) * damping;
      const vy = (prevY - n.oldY) * damping;

      n.oldX = prevX;
      n.oldY = prevY;

      // Subtle anchor memory so stretched fabric always snaps & settles cleanly back
      const pullX = (n.restX - prevX) * restoreSpring;
      const pullY = (n.restY - prevY) * restoreSpring;

      const stepX = vx + pullX;
      const stepY = vy + pullY + gravity;
      n.x = prevX + stepX;
      n.y = prevY + stepY;

      const d2 = stepX * stepX + stepY * stepY;
      if (d2 > maxDeltaSq) maxDeltaSq = d2;
    }

    const passes = maxDeltaSq < 0.0009 ? 1 : constraintIterations;
    if (maxDeltaSq < 0.0004) {
      settledFrames += 1;
    } else {
      settledFrames = 0;
    }

    for (let iter = 0; iter < passes; iter++) {
      for (let i = 0; i < strands.length; i++) {
        const s = strands[i];
        const na = nodes[s.a];
        const nb = nodes[s.b];

        const dx = nb.x - na.x;
        const dy = nb.y - na.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        const diff = ((dist - s.restLen) / dist) * s.stiffness;

        if (na.pinned && nb.pinned) continue;

        if (na.pinned) {
          nb.x -= dx * diff;
          nb.y -= dy * diff;
        } else if (nb.pinned) {
          na.x += dx * diff;
          na.y += dy * diff;
        } else {
          const half = diff * 0.5;
          na.x += dx * half;
          na.y += dy * half;
          nb.x -= dx * half;
          nb.y -= dy * half;
        }
      }
    }

    // Update accent snap ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.radius += 7.5 * clampedScale;
      r.alpha *= Math.pow(0.935, clampedScale);
      if (r.radius >= r.maxRadius || r.alpha < 0.012) {
        ripples.splice(i, 1);
      }
    }
  };

  const pluck = (x: number, y: number, vx: number, vy: number, radius: number) => {
    const r2 = radius * radius;
    const speedSq = vx * vx + vy * vy;
    if (speedSq < 0.16) return;

    settledFrames = 0;
    const nodes = graph.nodes;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.pinned) continue;
      const dx = n.x - x;
      const dy = n.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;

      const falloff = 1 - Math.sqrt(d2) / radius;
      const impulse = falloff * falloff * 0.34;
      n.oldX -= vx * impulse;
      n.oldY -= vy * impulse;
    }
  };

  const stretchPull = (
    x: number,
    y: number,
    radius: number,
    strength: number,
  ) => {
    settledFrames = 0;
    const r2 = radius * radius;
    const nodes = graph.nodes;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.pinned) continue;
      const dx = x - n.x;
      const dy = y - n.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;

      const falloff = 1 - Math.sqrt(d2) / radius;
      const pull = falloff * falloff * strength;
      n.x += dx * pull;
      n.y += dy * pull;
    }
  };

  const spawnRipple = (x: number, y: number) => {
    settledFrames = 0;
    if (ripples.length >= 3) {
      ripples.shift();
    }
    ripples.push({
      x,
      y,
      radius: 10,
      maxRadius: 340,
      alpha: 0.44,
    });
  };

  const tremble = () => {
    settledFrames = 0;
    const nodes = graph.nodes;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.pinned) continue;
      n.oldX -= (Math.random() - 0.5) * 16;
      n.oldY -= (Math.random() - 0.5) * 16;
    }
    spawnRipple(width * 0.5, height * 0.42);
  };

  const halveNodes = () => {
    settledFrames = 0;
    const nextTarget = Math.max(150, Math.floor(currentTarget * 0.5));
    if (nextTarget >= currentTarget) return;
    currentTarget = nextTarget;
    constraintIterations = 2;
    graph = buildGraph(width, height, currentTarget);
    sim.nodes = graph.nodes;
    sim.strands = graph.strands;
    sim.nodeCountTarget = currentTarget;
  };

  const isActive = () => settledFrames <= 24 || ripples.length > 0;

  const sim: WebSimulation = {
    width,
    height,
    nodes: graph.nodes,
    strands: graph.strands,
    ripples,
    nodeCountTarget: currentTarget,
    step,
    pluck,
    stretchPull,
    tremble,
    spawnRipple,
    halveNodes,
    isActive,
  };

  return sim;
}
