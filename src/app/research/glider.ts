import { smooth } from "./camera";

type Point = [number, number, number];

export function drawGlider(
  ctx: CanvasRenderingContext2D,
  t: number,
  origin: DOMRect,
) {
  const { PI, sin, cos, min } = Math;
  const width = ctx.canvas.clientWidth;
  const height = ctx.canvas.clientHeight;
  ctx.clearRect(0, 0, width, height);
  if (t > 5.45) return;

  const gather = smooth(0, 0.75, t);
  const fold = smooth(0.23, 0.96, t);
  const keel = smooth(0.67, 1.19, t);
  const fly = smooth(1.02, 2.07, t);
  const soar = smooth(3.45, 5.26, t);
  const turn = sin((t - 1.38) * 2.56) * fly * (1 - soar);
  const cx =
    (origin.left + origin.width / 2) * (1 - gather) +
    width * gather * (0.5 - turn * 0.105 + soar * 0.15);
  const cy =
    (origin.top + origin.height / 2) * (1 - gather) +
    height * gather * (0.5 + 0.08 * sin((t - 1.1) * 2.35) * fly - 0.37 * soar);
  const size = min(width, height);
  const scale =
    (origin.width / 0.74) * (1 - gather) +
    size *
      gather *
      (0.45 - 0.17 * fly - 0.075 * smooth(2.0, 3.9, t)) *
      (1 - soar);
  const tilt = 0.18 * fold + 0.86 * fly + 0.16 * turn - 0.5 * soar;
  const bank = 0.23 * fold + 0.77 * turn;
  const yaw = -0.28 * sin(t * 2.0) * fold + 0.38 * turn + 0.48 * soar;

  function project([x, y, z]: Point): Point {
    const x1 = x * cos(bank) - z * sin(bank);
    const z1 = x * sin(bank) + z * cos(bank);
    const y1 = y * cos(tilt) - z1 * sin(tilt);
    const depth = z1 * cos(tilt) + y * sin(tilt);
    const zoom = scale / (1 - depth * 0.49);
    return [
      cx + zoom * (x1 * cos(yaw) - y1 * sin(yaw)),
      cy + zoom * (y1 * cos(yaw) + x1 * sin(yaw)),
      depth,
    ];
  }

  const faces: { corners: Point[]; brightness: number; depth: number }[] = [];
  function face(brightness: number, ...vertices: Point[]) {
    const corners = vertices.map(project);
    const depth = corners.reduce((sum, p) => sum + p[2], 0) / corners.length;
    faces.push({ corners, brightness, depth });
  }

  const nose: Point = [0, -0.5, 0];
  const spine: Point = [0, 0.5, -0.19 * keel];
  const wings: Point[] = [];
  for (const side of [-1, 1]) {
    const crease: Point = [side * (0.11 - 0.072 * keel), 0.5 - 0.16 * keel, 0];
    const tip: Point = [side * 0.37, 0.5, 0.042 * keel];
    const angle = PI * fold;
    const edge: Point = [
      side * (0.37 - 0.22 * (1 - cos(angle))),
      -0.13 + 0.081 * (1 - cos(angle)),
      -0.232 * sin(angle),
    ];
    const corner = PI * smooth(0.02, 0.51, t);
    const flap: Point = [
      side * (0.185 + 0.185 * cos(corner)),
      -0.315 - 0.185 * cos(corner),
      -0.262 * sin(corner),
    ];
    const light = 224 - side * 24 * sin(bank * 1.4 + 0.42);
    face(216 - 80 * keel + 21 * side * keel, nose, spine, crease);
    face(light, nose, crease, tip);
    if (fold < 0.99) face(222 - 58 * sin(angle), nose, tip, edge);
    if (corner < PI) face(227 - 60 * sin(corner), nose, edge, flap);
    wings.push(project(tip));
  }

  ctx.save();
  for (const [x, y] of wings) {
    const trail = height * (0.11 + 0.37 * soar);
    const glow = ctx.createLinearGradient(x, y, x, y + trail);
    glow.addColorStop(0, `rgba(240,251,255,${0.71 * fly * (1 - soar)})`);
    glow.addColorStop(1, "rgba(226,244,255,0)");
    ctx.strokeStyle = glow;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + trail * turn * 0.6,
      y + trail * 0.55,
      x - trail * soar * 0.55,
      y + trail,
    );
    ctx.stroke();
  }
  for (const { corners, brightness } of faces.sort(
    (a, b) => a.depth - b.depth,
  )) {
    const [start, end] = corners;
    const paper = ctx.createLinearGradient(start[0], start[1], end[0], end[1]);
    paper.addColorStop(
      0,
      `rgb(${brightness + 27} ${brightness + 29} ${brightness + 25})`,
    );
    paper.addColorStop(
      1,
      `rgb(${brightness - 20} ${brightness - 9} ${brightness + 2})`,
    );
    ctx.fillStyle = paper;
    ctx.beginPath();
    for (const [x, y] of corners) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 0.75;
    ctx.stroke();
  }
  if (soar > 0.75) {
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 23);
    glow.addColorStop(0, "white");
    glow.addColorStop(0.1, "#cce8ffbb");
    glow.addColorStop(1, "#cce8ff00");
    ctx.globalAlpha = smooth(0.75, 1, soar) * (1 - smooth(5.04, 5.45, t));
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 23, cy - 23, 46, 46);
  }
  ctx.restore();
}
