// SVG path data → absolute moves, lines, cubic and quadratic curves (arcs
// become cubic curves), the commands a SwiftUI Path understands.

const NUMBER = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/y;
const SPACE = /[\s,]*/y;

/** Reads the numbers and arc flags of a path string. */
class Reader {
  constructor(d) {
    this.d = d;
    this.i = 0;
  }
  skip() {
    SPACE.lastIndex = this.i;
    SPACE.exec(this.d);
    this.i = SPACE.lastIndex;
  }
  done() {
    this.skip();
    return this.i >= this.d.length;
  }
  command() {
    this.skip();
    const c = this.d[this.i];
    if (c && /[a-zA-Z]/.test(c)) {
      this.i++;
      return c;
    }
    return null;
  }
  hasNumber() {
    this.skip();
    NUMBER.lastIndex = this.i;
    return NUMBER.test(this.d);
  }
  number() {
    this.skip();
    NUMBER.lastIndex = this.i;
    const m = NUMBER.exec(this.d);
    if (!m) throw new Error(`Number expected at ${this.i} in "${this.d}"`);
    this.i = NUMBER.lastIndex;
    return Number(m[0]);
  }
  /** Arc flags are one digit and may be written without separators ("a1 1 0 011 1"). */
  flag() {
    this.skip();
    const c = this.d[this.i];
    if (c !== "0" && c !== "1") throw new Error(`Flag expected at ${this.i} in "${this.d}"`);
    this.i++;
    return c === "1";
  }
}

/** One elliptical arc as cubic curves (SVG spec, appendix B.2.4). */
export function arcToCubics(x1, y1, rx, ry, angle, large, sweep, x2, y2) {
  if (x1 === x2 && y1 === y2) return [];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  if (rx === 0 || ry === 0) return [{ op: "L", x: x2, y: y2 }];
  const phi = (angle * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy;
  const y1p = -sin * dx + cos * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  let coef = Math.sqrt(Math.max(0, num / den));
  if (large === sweep) coef = -coef;
  const cxp = (coef * rx * y1p) / ry;
  const cyp = (-coef * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const angleOf = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;
  const start = angleOf(1, 0, ux, uy);
  let sweepAngle = angleOf(ux, uy, vx, vy);
  if (!sweep && sweepAngle > 0) sweepAngle -= 2 * Math.PI;
  else if (sweep && sweepAngle < 0) sweepAngle += 2 * Math.PI;

  const segments = Math.max(1, Math.ceil(Math.abs(sweepAngle) / (Math.PI / 2) - 1e-9));
  const delta = sweepAngle / segments;
  const k = (4 / 3) * Math.tan(delta / 4);
  const map = (x, y) => [cx + rx * x * cos - ry * y * sin, cy + rx * x * sin + ry * y * cos];
  const curves = [];
  let theta = start;
  for (let s = 0; s < segments; s++) {
    const c1 = Math.cos(theta);
    const s1 = Math.sin(theta);
    const c2 = Math.cos(theta + delta);
    const s2 = Math.sin(theta + delta);
    const [ax, ay] = map(c1 - k * s1, s1 + k * c1);
    const [bx, by] = map(c2 + k * s2, s2 - k * c2);
    const [ex, ey] = s === segments - 1 ? [x2, y2] : map(c2, s2);
    curves.push({ op: "C", x1: ax, y1: ay, x2: bx, y2: by, x: ex, y: ey });
    theta += delta;
  }
  return curves;
}

/** Parses SVG path data into absolute M, L, C, Q and Z operations. */
export function parsePath(d) {
  const r = new Reader(d);
  const ops = [];
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let lastCubic = null; // second control point of the previous C/S
  let lastQuad = null; // control point of the previous Q/T
  let cmd = null;

  while (!r.done()) {
    const next = r.command();
    if (next) cmd = next;
    else if (!cmd) throw new Error(`Command expected in "${d}"`);
    else if (cmd === "M") cmd = "L";
    else if (cmd === "m") cmd = "l";
    const rel = cmd === cmd.toLowerCase();
    const X = () => r.number() + (rel ? x : 0);
    const Y = () => r.number() + (rel ? y : 0);
    let cubic = null;
    let quad = null;

    switch (cmd.toUpperCase()) {
      case "M":
        x = X();
        y = Y();
        startX = x;
        startY = y;
        ops.push({ op: "M", x, y });
        break;
      case "L":
        x = X();
        y = Y();
        ops.push({ op: "L", x, y });
        break;
      case "H":
        x = r.number() + (rel ? x : 0);
        ops.push({ op: "L", x, y });
        break;
      case "V":
        y = r.number() + (rel ? y : 0);
        ops.push({ op: "L", x, y });
        break;
      case "C": {
        const x1 = X(), y1 = Y(), x2 = X(), y2 = Y(), ex = X(), ey = Y();
        ops.push({ op: "C", x1, y1, x2, y2, x: ex, y: ey });
        cubic = [x2, y2];
        x = ex;
        y = ey;
        break;
      }
      case "S": {
        const [x1, y1] = lastCubic ? [2 * x - lastCubic[0], 2 * y - lastCubic[1]] : [x, y];
        const x2 = X(), y2 = Y(), ex = X(), ey = Y();
        ops.push({ op: "C", x1, y1, x2, y2, x: ex, y: ey });
        cubic = [x2, y2];
        x = ex;
        y = ey;
        break;
      }
      case "Q": {
        const x1 = X(), y1 = Y(), ex = X(), ey = Y();
        ops.push({ op: "Q", x1, y1, x: ex, y: ey });
        quad = [x1, y1];
        x = ex;
        y = ey;
        break;
      }
      case "T": {
        const [x1, y1] = lastQuad ? [2 * x - lastQuad[0], 2 * y - lastQuad[1]] : [x, y];
        const ex = X(), ey = Y();
        ops.push({ op: "Q", x1, y1, x: ex, y: ey });
        quad = [x1, y1];
        x = ex;
        y = ey;
        break;
      }
      case "A": {
        const rx = r.number(), ry = r.number(), angle = r.number();
        const large = r.flag(), sweep = r.flag();
        const ex = X(), ey = Y();
        ops.push(...arcToCubics(x, y, rx, ry, angle, large, sweep, ex, ey));
        x = ex;
        y = ey;
        break;
      }
      case "Z":
        ops.push({ op: "Z" });
        x = startX;
        y = startY;
        break;
      default:
        throw new Error(`Unknown command ${cmd} in "${d}"`);
    }
    lastCubic = cubic;
    lastQuad = quad;
    if (cmd.toUpperCase() === "Z" && r.hasNumber()) throw new Error(`Numbers after Z in "${d}"`);
  }
  return ops;
}

/** The operations back as absolute SVG path data (to check the conversion). */
export function toPathData(ops) {
  const f = (v) => String(Number(v.toFixed(3)));
  return ops
    .map((o) => {
      switch (o.op) {
        case "M":
        case "L":
          return `${o.op}${f(o.x)} ${f(o.y)}`;
        case "C":
          return `C${f(o.x1)} ${f(o.y1)} ${f(o.x2)} ${f(o.y2)} ${f(o.x)} ${f(o.y)}`;
        case "Q":
          return `Q${f(o.x1)} ${f(o.y1)} ${f(o.x)} ${f(o.y)}`;
        default:
          return "Z";
      }
    })
    .join(" ");
}
