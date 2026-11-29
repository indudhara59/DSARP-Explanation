// Small helpers to route edges between boxes.

export function center(n) {
  return [n.x + n.w / 2, n.y + n.h / 2];
}

// Point where the ray from the box centre towards (tx, ty) leaves the box.
export function clipToBox(n, tx, ty, gap = 4) {
  const [cx, cy] = center(n);
  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return [cx, cy];
  const hw = n.w / 2 + gap;
  const hh = n.h / 2 + gap;
  const sx = dx !== 0 ? hw / Math.abs(dx) : Infinity;
  const sy = dy !== 0 ? hh / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);
  return [cx + dx * s, cy + dy * s];
}

export function edgePoints(edge, byId) {
  if (edge.pts) return edge.pts;
  const a = byId[edge.from];
  const b = byId[edge.to];
  const [ax, ay] = center(a);
  const [bx, by] = center(b);
  return [clipToBox(a, bx, by), clipToBox(b, ax, ay)];
}

export function pathD(points) {
  return points.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
}

export function labelPos(edge, points) {
  if (edge.lx !== undefined) return [edge.lx, edge.ly];
  if (points.length === 2) {
    return [(points[0][0] + points[1][0]) / 2, (points[0][1] + points[1][1]) / 2];
  }
  const mid = Math.floor(points.length / 2);
  return [(points[mid - 1][0] + points[mid][0]) / 2, (points[mid - 1][1] + points[mid][1]) / 2];
}
