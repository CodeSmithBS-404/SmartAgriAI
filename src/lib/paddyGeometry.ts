export interface Pt {
  x: number;
  y: number;
}

export interface PaddyStalkSpec {
  id: string;
  stem: [Pt, Pt, Pt, Pt];
  rachis: [Pt, Pt, Pt, Pt];
  secondaryTs?: number[];
  grainScale?: number;
  tone?: "primary" | "secondary";
  leafOffsets?: Array<{
    t: number;
    dx: number;
    dy: number;
    ctrlDx: number;
    ctrlDy: number;
  }>;
}

export interface PaddyGrainGlyph {
  x: number;
  y: number;
  angleDeg: number;
  rx: number;
  ry: number;
  depth: "highlight" | "mid" | "shadow";
}

export interface PaddyStalkGeometry {
  id: string;
  stemD: string;
  rachisD: string;
  branchDs: string[];
  leafDs: string[];
  grains: PaddyGrainGlyph[];
  tone: "primary" | "secondary";
}

function evalCubic(c: [Pt, Pt, Pt, Pt], t: number): Pt {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x:
      uuu * c[0].x +
      3 * uu * t * c[1].x +
      3 * u * tt * c[2].x +
      ttt * c[3].x,
    y:
      uuu * c[0].y +
      3 * uu * t * c[1].y +
      3 * u * tt * c[2].y +
      ttt * c[3].y,
  };
}

function evalCubicTangentDeg(c: [Pt, Pt, Pt, Pt], t: number): number {
  const u = 1 - t;
  const dx =
    3 * u * u * (c[1].x - c[0].x) +
    6 * u * t * (c[2].x - c[1].x) +
    3 * t * t * (c[3].x - c[2].x);
  const dy =
    3 * u * u * (c[1].y - c[0].y) +
    6 * u * t * (c[2].y - c[1].y) +
    3 * t * t * (c[3].y - c[2].y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

function cubicPath(c: [Pt, Pt, Pt, Pt]): string {
  return `M ${c[0].x.toFixed(1)} ${c[0].y.toFixed(1)} C ${c[1].x.toFixed(
    1
  )} ${c[1].y.toFixed(1)}, ${c[2].x.toFixed(1)} ${c[2].y.toFixed(
    1
  )}, ${c[3].x.toFixed(1)} ${c[3].y.toFixed(1)}`;
}

export function buildPaddyStalkGeometry(
  spec: PaddyStalkSpec
): PaddyStalkGeometry {
  const scale = spec.grainScale ?? 1;
  const stemD = cubicPath(spec.stem);
  const rachisD = cubicPath(spec.rachis);

  const leafDs: string[] = (spec.leafOffsets ?? []).map((leaf) => {
    const base = evalCubic(spec.stem, leaf.t);
    const tip = { x: base.x + leaf.dx, y: base.y + leaf.dy };
    const c1 = { x: base.x + leaf.ctrlDx, y: base.y + leaf.ctrlDy };
    const c2 = {
      x: base.x + leaf.ctrlDx * 0.72 + (leaf.dx >= 0 ? -4 : 4),
      y: base.y + leaf.ctrlDy * 0.72 + 12,
    };
    return `M ${base.x.toFixed(1)} ${base.y.toFixed(1)} Q ${c1.x.toFixed(
      1
    )} ${c1.y.toFixed(1)}, ${tip.x.toFixed(1)} ${tip.y.toFixed(
      1
    )} Q ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${(base.x + 1.5).toFixed(
      1
    )} ${(base.y + 6).toFixed(1)} Z`;
  });

  const grains: PaddyGrainGlyph[] = [];
  const primaryTs = [0.09, 0.2, 0.31, 0.43, 0.55, 0.67, 0.79, 0.9, 1.0];

  primaryTs.forEach((t, idx) => {
    const pt = evalCubic(spec.rachis, t);
    const tangent = evalCubicTangentDeg(spec.rachis, t);
    const side = idx % 2 === 0 ? -1 : 1;
    const taper = 1 - t * 0.24;
    // Rotate teardrop (points along +Y in local space) to hug branch tangent + alternating tilt
    const angleDeg = tangent - 90 + side * (idx === primaryTs.length - 1 ? 4 : 24);
    grains.push({
      x: Number(pt.x.toFixed(1)),
      y: Number(pt.y.toFixed(1)),
      angleDeg: Number(angleDeg.toFixed(1)),
      rx: Number((3.15 * scale * taper).toFixed(2)),
      ry: Number((7.1 * scale * taper).toFixed(2)),
      depth: idx % 3 === 0 ? "highlight" : idx % 3 === 1 ? "mid" : "shadow",
    });
  });

  const branchDs: string[] = [];
  for (const bt of spec.secondaryTs ?? [0.24, 0.48]) {
    const start = evalCubic(spec.rachis, bt);
    const branch: [Pt, Pt, Pt, Pt] = [
      start,
      { x: start.x + 12 * scale, y: start.y + 12 * scale },
      { x: start.x + 20 * scale, y: start.y + 28 * scale },
      { x: start.x + 22 * scale, y: start.y + 42 * scale },
    ];
    branchDs.push(cubicPath(branch));

    [0.36, 0.7, 1.0].forEach((lt, lIdx) => {
      const bpt = evalCubic(branch, lt);
      const btan = evalCubicTangentDeg(branch, lt);
      const side = lIdx % 2 === 0 ? 1 : -1;
      const taper = 0.86 - lt * 0.18;
      grains.push({
        x: Number(bpt.x.toFixed(1)),
        y: Number(bpt.y.toFixed(1)),
        angleDeg: Number((btan - 90 + side * 20).toFixed(1)),
        rx: Number((2.75 * scale * taper).toFixed(2)),
        ry: Number((6.2 * scale * taper).toFixed(2)),
        depth: lIdx === 0 ? "highlight" : lIdx === 1 ? "mid" : "shadow",
      });
    });
  }

  return {
    id: spec.id,
    stemD,
    rachisD,
    branchDs,
    leafDs,
    grains,
    tone: spec.tone ?? "primary",
  };
}

export function grainTeardropPath(rx: number, ry: number): string {
  return `M 0 0 C ${(-rx).toFixed(2)} ${(ry * 0.28).toFixed(2)}, ${(
    -rx * 0.88
  ).toFixed(2)} ${(ry * 0.78).toFixed(2)}, 0 ${ry.toFixed(2)} C ${(
    rx * 0.88
  ).toFixed(2)} ${(ry * 0.78).toFixed(2)}, ${rx.toFixed(2)} ${(
    ry * 0.28
  ).toFixed(2)}, 0 0 Z`;
}
