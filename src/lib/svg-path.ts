export type Point = [x: number, y: number];

/**
 * Flattens an SVG path (M, L, H, V, C, Z — absolute or relative) into closed polygons.
 * Enough for the logo silhouette; avoids pulling in three's much larger SVGLoader.
 */
export function pathToPolygons(d: string, segmentsPerCurve = 4): Point[][] {
  const tokens = d.match(/[MLHVCZ]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? [];
  const polygons: Point[][] = [];
  let current: Point[] = [];
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let cmd = "";
  let i = 0;

  const num = () => parseFloat(tokens[i++]);
  const close = () => {
    const first = current[0];
    const last = current[current.length - 1];
    if (first && last && current.length > 1 && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-6) {
      current.pop();
    }
    if (current.length > 2) polygons.push(current);
    current = [];
  };

  while (i < tokens.length) {
    if (/^[MLHVCZ]$/i.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;

    switch (cmd.toUpperCase()) {
      case "M":
        close();
        x = ox + num();
        y = oy + num();
        startX = x;
        startY = y;
        current.push([x, y]);
        cmd = rel ? "l" : "L"; // extra coordinate pairs after M are line-tos
        break;
      case "L":
        x = ox + num();
        y = oy + num();
        current.push([x, y]);
        break;
      case "H":
        x = ox + num();
        current.push([x, y]);
        break;
      case "V":
        y = oy + num();
        current.push([x, y]);
        break;
      case "C": {
        const x1 = ox + num(), y1 = oy + num();
        const x2 = ox + num(), y2 = oy + num();
        const x3 = ox + num(), y3 = oy + num();
        for (let s = 1; s <= segmentsPerCurve; s++) {
          const t = s / segmentsPerCurve;
          const u = 1 - t;
          const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
          current.push([a * x + b * x1 + c * x2 + e * x3, a * y + b * y1 + c * y2 + e * y3]);
        }
        x = x3;
        y = y3;
        break;
      }
      case "Z":
        close();
        x = startX;
        y = startY;
        cmd = "";
        break;
      default:
        i++; // unsupported token: skip it
    }
  }
  close();
  return polygons;
}

export function pointInPolygon([px, py]: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
