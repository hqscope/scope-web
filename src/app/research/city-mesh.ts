import earcut from "earcut";
import type { City } from "./geography";
import type { Surface } from "./program";

// The Gardner Stacks footprint in the map is underneath Memorial Glade.
function underground({ height, rings }: City["buildings"][number]) {
  return height === 11 && rings[0][0] === -122 && rings[0][1] === 55;
}

// getContext on an HTMLCanvasElement | OffscreenCanvas union can't resolve the
// "2d" overload, so name the 2D context type explicitly.
type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function groundMap(city: City, atlas: Surface) {
  const size = atlas.width;
  const canvas =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(size, size)
      : document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  }) as Context2D | null;
  if (!context) throw new Error("Could not draw the terrain");
  const east = (city.lon + 122.2579) * 87875;
  const north = (city.lat - 37.872) * 111319;
  context.drawImage(atlas, (-east * size) / 4000, (north * size) / 4000);
  const meters = 4000;
  context.translate(size / 2, size / 2);
  context.scale(size / meters, -size / meters);
  const paths = (lines: number[][], color: string, width = 0) => {
    context.strokeStyle = context.fillStyle = color;
    context.lineWidth = width;
    context.beginPath();
    for (const points of lines) {
      context.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2)
        context.lineTo(points[i], points[i + 1]);
    }
    if (width) context.stroke();
    else context.fill();
  };
  paths(city.water, "rgba(34,80,99,.72)");
  paths(city.roads, "rgba(68,69,70,.59)", 4);
  const exclusion = city.buildings
    .filter((b) => !underground(b))
    .map(({ rings }) => rings[0]);
  paths(exclusion, "#a69f92");
  paths(exclusion, "#a69f92", 6);
  return canvas;
}

function cityMesh(
  city: City,
  ground: HTMLCanvasElement | OffscreenCanvas,
  span: number,
) {
  const vertices: number[] = [],
    indices: number[] = [];
  function section(
    points: number[],
    z: number,
    material: number,
    seed: number,
  ) {
    const first = vertices.length / 5;
    for (let i = 0; i < points.length; i += 2)
      vertices.push(points[i], points[i + 1], z, material, seed);
    return first;
  }
  function walls(start: number, end: number, count: number) {
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      indices.push(start + i, start + j, end + j, start + i, end + j, end + i);
    }
  }
  function polygon(
    rings: number[][],
    height: number,
    base: number,
    seed: number,
  ) {
    const facade = 1 + Math.min(0.999, height / 500);
    const coords: number[] = [],
      holes: number[] = [];
    for (const ring of rings) {
      if (ring.length < 8) continue;
      if (coords.length) holes.push(coords.length / 2);
      const strip = ring.slice(0, -2);
      const a = section(strip, base, facade, seed),
        b = section(strip, height, facade, seed);
      walls(a, b, strip.length / 2);
      coords.push(...strip);
    }
    if (!coords.length) return;

    const start = section(coords, height, 2, seed);
    const triangles = earcut(coords, holes);
    for (const index of triangles) indices.push(index + start);
    if (
      height < 13 ||
      Math.hypot(coords[0], coords[1]) > 820 ||
      coords.length > 260
    )
      return;
    if (height > 20 && seed > 0.26) {
      let radius = 0,
        cx = 0,
        cy = 0;
      for (let i = 0; i < triangles.length; i += 3) {
        const a = triangles[i] * 2,
          b = triangles[i + 1] * 2,
          c = triangles[i + 2] * 2;
        const ax = coords[a],
          ay = coords[a + 1],
          bx = coords[b],
          by = coords[b + 1],
          dx = coords[c],
          dy = coords[c + 1];
        const d1 = Math.hypot(bx - dx, by - dy),
          d2 = Math.hypot(ax - dx, ay - dy),
          d3 = Math.hypot(bx - ax, by - ay);
        const perimeter = d1 + d2 + d3;
        const r =
          Math.abs((bx - ax) * (dy - ay) - (by - ay) * (dx - ax)) / perimeter;
        if (r > radius) {
          radius = r;
          cx = (ax * d1 + bx * d2 + dx * d3) / perimeter;
          cy = (ay * d1 + by * d2 + dy * d3) / perimeter;
        }
      }
      if (radius > 3.95) {
        const size = Math.min(13, radius),
          cap = height + size * (0.16 + 0.28 * seed);
        tier(height, cap, size, size, 15, cx, cy);
        tier(cap, cap + 0.2, size * 1.07, size * 1.07, 2, cx, cy);
        if (height > 78 && seed > 0.72)
          tier(cap, cap + size * 0.78, 0.23, 0.085, 5, cx, cy);
      }
    }
    const outline = rings[0];
    for (let i = 0; i < outline.length - 2; i += 2) {
      const x = outline[i],
        y = outline[i + 1],
        nextX = outline[i + 2],
        nextY = outline[i + 3];
      const length = Math.hypot(nextX - x, nextY - y);
      if (length < 5) continue;
      const u = (nextX - x) / length,
        v = (nextY - y) / length;
      const edge = [
        x + 0.14 * v,
        y - 0.14 * u,
        x - 0.14 * v,
        y + 0.14 * u,
        nextX - 0.14 * v,
        nextY + 0.14 * u,
        nextX + 0.14 * v,
        nextY - 0.14 * u,
      ];
      const a = section(edge, height, 2, seed),
        b = section(edge, height + 0.67, 2, seed);
      walls(a, b, 4);
      indices.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }
  for (const building of city.buildings) {
    if (underground(building)) continue;
    const { rings, height, base } = building;
    if (!rings[0]?.length || height <= base) continue;
    const [x, y] = rings[0];
    const distance = Math.hypot(x, y);
    if (
      distance > Math.min(span * 0.64, 1380) ||
      (distance < 25 && height > 45)
    )
      continue;
    const seed = Math.abs(Math.sin(x * 29.36 + y * 18.57) * 12927.37) % 1;

    polygon(rings, height, base, seed);
  }

  function tier(
    bottom: number,
    top: number,
    width: number,
    cap = width,
    material = 3,
    x = 0,
    y = 0,
  ) {
    const square = (r: number) => [
      x - r,
      y - r,
      x + r,
      y - r,
      x + r,
      y + r,
      x - r,
      y + r,
    ];
    const low = section(square(width / 2), bottom, material, 0);
    const high = section(square(cap / 2), top, material, 0);
    walls(low, high, 4);
    indices.push(
      low,
      low + 2,
      low + 1,
      low,
      low + 3,
      low + 2,
      high,
      high + 1,
      high + 2,
      high,
      high + 2,
      high + 3,
    );
  }
  function lathe(
    x: number,
    y: number,
    profile: number[],
    material: number,
    sides = 12,
  ) {
    let previous = 0;
    for (let i = 0; i < profile.length; i += 2) {
      const ring: number[] = [];
      for (let j = 0; j < sides; j++) {
        const a = (j * Math.PI * 2) / sides;
        ring.push(
          x + profile[i + 1] * Math.cos(a),
          y + profile[i + 1] * Math.sin(a),
        );
      }
      const first = section(ring, profile[i], material, 0);
      if (i) walls(previous, first, sides);
      previous = first;
    }
  }

  function waterfront() {
    // East and north offsets relative to Sather Tower, in meters.
    function span(
      cx: number,
      cy: number,
      dx: number,
      dy: number,
      top: number,
      material: number,
    ) {
      const at = (t: number) => [cx + t * dx, cy + t * dy];
      for (const t of [-1, 1]) {
        const [x, y] = at(t);
        tier(0, top, 28, 17, material, x, y);
      }
      const deck = section([...at(-1.64), ...at(1.64)], 59, material, 0);
      const road = section([...at(-1.64), ...at(1.64)], 75, material, 0);
      indices.push(deck, deck + 1, road, road, deck + 1, road + 1);
      let previous = 0;
      for (let i = -32; i <= 32; i++) {
        const t = i / 20;
        const z =
          Math.abs(t) < 1
            ? 82 + (top - 82) * t * t
            : top - ((top - 76) * (Math.abs(t) - 1)) / 0.6;
        const step = section(at(t), z, material, 0);
        section(at(t), z + 5, material, 0);
        if (previous)
          indices.push(
            previous,
            previous + 1,
            step,
            step,
            step + 1,
            previous + 1,
          );
        previous = step;
      }
    }
    // Golden Gate and the paired western spans of the Bay Bridge.
    span(-19385, -5760, -52, 638, 227, 22);
    span(-10140, -7370, 239, 254, 160, 23);
    span(-10870, -8140, 239, 254, 160, 23);
    lathe(-12220, -9146, [0, 42, 228, 40, 304, 27, 326, 13], 23);
    tier(0, 260, 76, 3, 23, -12736, -8547);
    tier(0, 237, 70, 70, 23, -12260, -9410);
    for (let i = 0; i < 91; i++) {
      const x = -12560 + 474 * Math.sin(i * 22.17);
      const y = -9060 + 814 * Math.cos(i * 9.88);
      const h = 35 + 127 * Math.abs(Math.sin(i * 42.3));
      tier(0, h, 68, 57, 23, x, y);
    }
  }
  waterfront();

  function landmarks() {
    const corner = (
      x: number,
      y: number,
      u: number,
      v: number,
    ): [number, number] => [
      x + 0.96152 * u - 0.27473 * v,
      y + 0.27473 * u + 0.96152 * v,
    ];
    function rectangle(
      x: number,
      y: number,
      w: number,
      d: number,
      z: number,
      material: number,
    ) {
      return section(
        [
          ...corner(x, y, -w, -d),
          ...corner(x, y, -w, d),
          ...corner(x, y, w, d),
          ...corner(x, y, w, -d),
        ],
        z,
        material,
        0,
      );
    }
    function pavilion(
      x: number,
      y: number,
      w: number,
      d: number,
      z: number,
      cap: number,
      material: number,
      topWidth = w,
      topDepth = d,
    ) {
      const start = rectangle(x, y, w, d, z, material);
      const end = rectangle(x, y, topWidth, topDepth, cap, material);
      walls(start, end, 4);
      indices.push(end, end + 1, end + 2, end, end + 2, end + 3);
    }
    // The two libraries and Wheeler Hall share the grid along Campanile Way.
    for (const [cx, cy, w, d, h] of [
      [-91.6, 20.5, 20.8, 27.6, 19.7],
      [-146, 12.9, 31.5, 36.9, 20.1],
      [-117.5, -84, 32.8, 28.4, 15.7],
    ]) {
      const wheeler = cy < 0;
      const hip = wheeler ? 3.2 : 4.4;
      for (const side of [-1, 1]) {
        const [x, y] = corner(cx, cy, side * (w - 4.8), 0);
        const [a, b] = corner(cx, cy, 0, side * (d - 4.8));
        pavilion(x, y, 4.84, d, 0, h, 18);
        pavilion(a, b, w - 9.55, 4.84, 0, h, 18);
        pavilion(x, y, 5.29, d + 0.48, h - 0.67, h, 3);
        pavilion(a, b, w - 9.45, 5.29, h - 0.67, h, 3);
        for (let index = -4; index <= 4; index++) {
          const [sx, sy] = corner(cx, cy, w - 1.4, (index * (d - 3)) / 4.5);
          pavilion(sx, sy, 1.7, 0.698, h + 0.7, h + 2.7, 16, 1.23, 0.594);
          pavilion(sx, sy, 1.3, 0.747, h + 2.7, h + 2.86, 19);
          const [px, py] = corner(
            cx,
            cy,
            (index * (w - 2.1)) / 4.6,
            side * (d - 1.4),
          );
          pavilion(px, py, 0.675, 1.5, h + 0.7, h + 2.62, 16, 0.6, 1.04);
          pavilion(px, py, 0.708, 1.16, h + 2.62, h + 2.78, 19);
        }
      }
      const eave = rectangle(cx, cy, w + 0.3, d + 0.3, h, 13);
      const peak = rectangle(cx, cy, w - hip, d - hip, h + 3.85, 13);
      const inset = rectangle(cx, cy, w - 9.3, d - 9.3, h + 3.82, 2);
      walls(eave, peak, 4);
      walls(peak, inset, 4);
      walls(inset, rectangle(cx, cy, w - 9.3, d - 9.3, h, 18), 4);
      if (wheeler) continue;
      pavilion(cx, cy, w * 0.505, d * 0.644, h, h + 4.5, 18);
      pavilion(
        cx,
        cy,
        w * 0.538,
        d * 0.67,
        h + 4.5,
        h + 7.3,
        13,
        w * 0.363,
        d * 0.446,
      );
      pavilion(
        cx,
        cy,
        w * 0.379,
        d * 0.446,
        h + 7.3,
        h + 10.7,
        14,
        w * 0.065,
        d * 0.308,
      );
      for (let j = 0; j <= 10; j++) {
        const [x, y] = corner(cx, cy, w + 0.049, (j - 5) * (d - 2) * 0.191);
        lathe(
          x,
          y,
          [
            0.85,
            0.89,
            2.5,
            0.89,
            2.52,
            0.63,
            h - 1.67,
            0.581,
            h - 1.46,
            0.91,
            h - 0.45,
            0.92,
          ],
          3,
          10,
        );
      }
    }
    // South Hall, its slate mansard, stepped entrance and roof dormers.
    pavilion(-61.5, -80, 8.75, 23.22, 0, 15.63, 1.032);
    pavilion(-61.5, -80, 9.04, 23.38, 15.63, 19.3, 19, 7.16, 21.11);
    pavilion(-61.5, -80, 7.24, 21.11, 19.3, 19.71, 2);
    for (const i of [-1, 0, 1]) {
      const [x, y] = corner(-61.5, -80, 0, i * 18.04);
      pavilion(x, y, 9.97, 3.87, 0, 16.53, 1.034);
      pavilion(x, y, 10.34, 4.19, 16.53, 21.03, 19, 8.37, 2.19);
      for (const a of [-1, 1]) {
        const [u, v] = corner(x, y, 7 * a, 2.4);
        pavilion(u, v, 0.65, 0.56, 17.5, 22.72, 1.044);
      }
    }
    // Campanile Esplanade and paths around Memorial Glade.
    for (const points of city.green) {
      if (Math.hypot(points[0], points[1]) > 352 || points.length < 8) continue;
      const ring = points.slice(0, -2);
      const above = section(ring, 0.086, 21, 0);
      for (const index of earcut(ring)) indices.push(above + index);
    }
    for (const path of city.roads) {
      for (let i = 0; i < path.length - 2; i += 2) {
        const x = path[i],
          y = path[i + 1],
          dx = path[i + 2] - x,
          dy = path[i + 3] - y;
        const distance = Math.hypot(x, y);
        if (distance > 459) continue;
        const scale =
          (distance < 160 ? 1.49 : 2.54) / Math.max(0.001, Math.hypot(dx, dy));
        const u = -dy * scale,
          v = dx * scale;
        const base = section(
          [
            x - u,
            y - v,
            x + u,
            y + v,
            x + dx + u,
            y + dy + v,
            x + dx - u,
            y + dy - v,
          ],
          0.149,
          20,
          0,
        );
        indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    pavilion(-159, -45.5, 155, 4.65, 0.112, 0.181, 20);
    pavilion(-5, 0, 20.65, 19.5, 0.06, 0.245, 20);
    for (let i = 0; i < 5; i++)
      pavilion(
        0,
        0,
        9.97 - 0.63 * i,
        9.97 - 0.63 * i,
        0.23 + i * 0.183,
        0.418 + i * 0.183,
        3,
      );
    for (let k = 0; k < 4; k++) {
      const [x, y] = corner(-146, 76, (k - 1.5) * 23.2, 0);
      pavilion(x, y, 5.58, 5.69, 0.08, 0.81, 14, 4.69, 4.62);
    }
    for (let i = 0; i < 16; i++) {
      const x = -34 - 17.7 * i;
      for (const side of [-1, 1]) {
        const y = x * 0.286 + 5.51 * side;
        lathe(
          x,
          y,
          [0, 0.272, 0.67, 0.216, 0.78, 0.116, 4.81, 0.076, 4.85, 0.342],
          16,
          7,
        );
        lathe(x, y, [4.855, 0.259, 5.32, 0.336, 5.51, 0.008], 6, 7);
      }
    }
    // Sather Tower. Dimensions and the flight target share the map's meter scale.
    tier(0, 4.8, 13.8, 11.4);
    tier(4.8, 57.35, 11.4, 10.84, 4);
    tier(57.35, 57.5, 10.9, 11.06);
    tier(57.5, 57.61, 11.18);
    tier(58.46, 58.56, 11.15);
    tier(57.6, 58.53, 11.06, 11.06, 10);
    tier(58.53, 58.92, 11.1, 11.85);
    tier(58.92, 59.26, 11.85);
    tier(59.26, 59.44, 11.85, 10.96);
    tier(59.44, 59.68, 10.96);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        tier(59.68, 70.48, 1.94, 1.94, 3, a * 4.45, b * 4.45);
        tier(61, 61.23, 2.15, 2.15, 3, a * 4.45, b * 4.45);
        tier(69.6, 69.83, 2.03, 2.03, 3, a * 4.45, b * 4.45);
      }
    for (let side = 0; side < 4; side++) {
      const angle = side * Math.PI * 0.5;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      function xy(depth: number, across: number): [number, number] {
        return [c * depth - s * across, s * depth + c * across];
      }
      function slab(
        back: number,
        front: number,
        u: number,
        v: number,
        z: number,
        cap: number,
        material: number,
      ) {
        const corners = [
          ...xy(back, u),
          ...xy(front, u),
          ...xy(front, v),
          ...xy(back, v),
        ];
        const a = section(corners, z, material, 0),
          b = section(corners, cap, material, 0);
        walls(a, b, 4);
        indices.push(
          a,
          a + 1,
          a + 2,
          a,
          a + 2,
          a + 3,
          b,
          b + 1,
          b + 2,
          b,
          b + 2,
          b + 3,
        );
      }

      function marker(
        theta: number,
        u: number,
        v: number,
        w: number,
        h: number,
        depth: number,
        material = 5,
        shear = 0,
      ) {
        const first = vertices.length / 5;
        const a = Math.sin(theta),
          b = Math.cos(theta);
        for (const [i, j] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          const dx = u + w * i + shear * j,
            dy = v + h * j;
          vertices.push(
            ...xy(depth, dx * b + dy * a),
            52.36 + dy * b - dx * a,
            material,
            0,
          );
        }
        indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
      }
      const numerals = [
        "XII",
        "I",
        "II",
        "III",
        "IV",
        "V",
        "VI",
        "VII",
        "VIII",
        "IX",
        "X",
        "XI",
      ];
      numerals.forEach((text, hour) => {
        const theta = (hour * Math.PI) / 6;
        for (let i = 0; i < text.length; i++) {
          const glyph = text[i],
            across = (i - (text.length - 1) / 2) * 0.241;
          for (const slope of glyph === "I" ? [0] : [-1, 1]) {
            const center = across + (glyph === "V" ? slope * 0.055 : 0);
            const slant = slope * (glyph === "V" ? 0.052 : 0.088);
            marker(theta, center, 2.35, 0.025, 0.266, 5.481, 5, slant);
            for (const j of [-1, 1])
              marker(
                theta,
                center + j * slant,
                2.35 + j * 0.254,
                0.054,
                0.014,
                5.486,
              );
          }
        }
        for (let i = 0; i < 5; i++)
          marker(
            theta + (i * Math.PI) / 30,
            0,
            2.76,
            0.017,
            i ? 0.034 : 0.064,
            5.48,
          );
      });
      for (const [theta, length, thickness] of [
        [-1.02, 1.72, 0.086],
        [0.8378, 2.13, 0.046],
      ]) {
        marker(
          theta,
          0,
          (length - 0.39) / 2,
          thickness,
          (length + 0.39) / 2,
          5.585,
        );
        marker(theta, 0, length - 0.21, thickness * 1.51, 0.121, 5.59);
      }
      marker(0.7854, 0, 0, 0.151, 0.151, 5.62, 7);
      marker(0, 0, 0, 0.057, 0.057, 5.631, 5);
      for (const i of [-1, 1]) {
        const u = i * 3.79;
        slab(5.35, 5.55, u - 0.095, u + 0.095, 5.2, 57.35, 3);
        slab(4.68, 5.48, i * 1.2 - 0.24, i * 1.2 + 0.24, 59.68, 61.28, 3);
      }
      slab(4.81, 5.52, -3.6, 3.6, 59.68, 59.96, 3);
      slab(4.73, 5.52, -3.59, 3.59, 60.94, 61.19, 3);
      slab(4.86, 5.62, -5.56, 5.56, 61.08, 61.17, 3);
      slab(4.86, 5.57, -5.56, 5.56, 61.23, 61.27, 3);
      slab(4.84, 5.48, -3.59, 3.59, 61.19, 61.29, 3);
      slab(4.67, 5.42, -3.58, 3.58, 69.63, 70.59, 3);
      slab(5.36, 5.48, -3.69, 3.69, 69.8, 69.938, 3);
      for (const i of [-1, 1]) {
        const u = i * 3.745;
        slab(5.36, 5.51, u - 0.105, u + 0.105, 61.22, 69.938, 3);
        slab(5.32, 5.49, i * 5.184 - 0.095, i * 5.184 + 0.095, 61.22, 70.41, 3);
        slab(5.36, 5.57, i * 4.46 - 0.975, i * 4.46 + 0.975, 69.879, 70.158, 3);
        slab(5.36, 5.61, i * 4.46 - 1.044, i * 4.46 + 1.044, 70.158, 70.26, 3);
        slab(5.33, 5.62, i * 4.46 - 0.961, i * 4.46 + 0.961, 72.51, 74.62, 3);
        slab(5.62, 5.71, i * 4.46 - 0.939, i * 4.46 + 0.939, 74.42, 74.65, 3);
        slab(5.57, 5.68, i * 4.46 - 0.848, i * 4.46 + 0.848, 72.61, 72.72, 3);
      }
      for (let column = -3; column <= 3; column += 2) {
        const u = 1.2 * column;
        slab(5.33, 5.555, u - 0.248, u + 0.248, 72.58, 74.71, 3);
        slab(5.36, 5.64, u - 0.321, u + 0.321, 74.35, 74.54, 3);
        slab(5.36, 5.641, u - 0.279, u + 0.279, 72.69, 72.78, 3);
        if (Math.abs(column) === 1)
          slab(4.67, 5.374, u - 0.175, u + 0.175, 68.43, 69.64, 3);
        for (const depth of [4.84, 5.25]) {
          const [x, y] = xy(depth, u);
          lathe(
            x,
            y,
            [
              61.29, 0.267, 61.46, 0.267, 61.51, 0.211, 61.6, 0.259, 61.68,
              0.223, 67.71, 0.199, 67.77, 0.242, 67.85, 0.209, 68.23, 0.286,
              68.32, 0.303,
            ],
            3,
          );
          if (depth > 5) {
            for (let i = 0; i < 8; i++) {
              const a = Math.PI * i * 0.25;
              lathe(
                x + 0.233 * Math.cos(a),
                y + 0.233 * Math.sin(a),
                [67.88, 0.024, 68.14, 0.092, 68.22, 0.108, 68.282, 0.045],
                3,
                7,
              );
            }
          }
        }
        slab(4.59, 5.59, u - 0.335, u + 0.335, 68.28, 68.4, 3);
        slab(4.63, 5.552, u - 0.306, u + 0.306, 68.4, 68.52, 3);
      }
      for (const mid of [-2.4, 0, 2.4]) {
        const center = 68.43;
        slab(5.32, 5.52, mid - 0.118, mid + 0.118, 69.434, 69.752, 3);
        // Each arch has a curved soffit and two projecting stone mouldings.
        for (const [inside, outside, depth] of [
          [0.99, 1.2, 5.4],
          [0.975, 1.015, 5.465],
          [1.13, 1.18, 5.44],
        ]) {
          let previous = 0;
          for (let i = 0; i <= 22; i++) {
            const theta = (Math.PI * i) / 22;
            const cos = Math.cos(theta),
              sin = Math.sin(theta);
            const u = mid + inside * cos;
            const v = mid + outside * cos;
            const top = outside === 1.2 ? 69.64 : center + outside * sin;
            const a = section(
              [...xy(4.68, u), ...xy(depth, u)],
              center + inside * sin,
              3,
              0,
            );
            section([...xy(depth, v), ...xy(4.68, v)], top, 3, 0);
            if (i) walls(previous, a, 4);
            previous = a;
          }
        }
        for (let j = -2; j <= 2; j++) {
          const [x, y] = xy(5.2, mid + j * 0.376);
          lathe(
            x,
            y,
            [
              59.96, 0.15, 60.07, 0.15, 60.08, 0.09, 60.22, 0.168, 60.32, 0.152,
              60.45, 0.081, 60.57, 0.126, 60.66, 0.164, 60.75, 0.134, 60.84,
              0.082, 60.87, 0.147, 60.94, 0.147,
            ],
            3,
            10,
          );
        }
        for (let j = -4; j <= 4; j++) {
          const u = j * 0.201;
          slab(
            4.846,
            4.87,
            mid + u - 0.013,
            mid + u + 0.013,
            mid === 0 && side === 0 ? 67.94 : 61.29,
            68.4 + Math.sqrt(0.98 - u * u),
            16,
          );
        }
        for (const z of [62.5, 64.3, 66.1, 67.92, 68.45]) {
          if (mid === 0 && side === 0 && z < 67.9) continue;
          slab(4.84, 4.875, mid - 1, mid + 1, z, z + 0.028, 16);
        }
      }
      slab(2.29, 2.47, -2.5, 2.5, 68.83, 69.24, 5);
      if (side !== 0) {
        slab(2.26, 2.56, -2.5, 2.5, 65.68, 65.76, 5);
        slab(2.34, 2.49, -2.5, 2.5, 65.76, 65.92, 5);
      }
      for (const u of [-2.36, 2.36])
        slab(2.3, 2.46, u - 0.08, u + 0.08, 59.7, 70.5, 5);
      for (const u of [-2.19, 2.19]) {
        if (side === 0) slab(2.26, 2.65, u - 0.56, u + 0.56, 65.68, 65.92, 5);
        const [x, y] = xy(0.85, u);
        lathe(
          x,
          y,
          [
            66.75, 0.01, 66.85, 0.095, 67.02, 0.05, 67.02, 0.75, 67.11, 0.74,
            67.16, 0.679, 67.21, 0.72, 67.25, 0.638, 67.44, 0.506, 68.47, 0.385,
            68.57, 0.341, 68.69, 0.084, 68.95, 0.074,
          ],
          9,
          22,
        );
        const [sx, sy] = xy(2.51, u);
        lathe(
          sx,
          sy,
          [
            64.46, 0.015, 64.55, 0.05, 64.65, 0.02, 64.65, 0.455, 64.72, 0.47,
            64.94, 0.284, 65.47, 0.222, 65.52, 0.07, 65.73, 0.073,
          ],
          9,
          18,
        );
      }
    }

    lathe(
      0,
      0,
      [
        63.3, 0.008, 63.52, 0.147, 63.58, 0.047, 64.11, 0.047, 64.14, 1.38,
        64.28, 1.41, 64.33, 1.37, 64.44, 1.23, 64.65, 1.061, 64.96, 0.91, 65.51,
        0.75, 66.14, 0.71, 66.2, 0.743, 66.26, 0.721, 66.4, 0.61, 66.54, 0.12,
        69.15, 0.11,
      ],
      9,
      36,
    );
    tier(70.5, 70.64, 10.94, 11.16);
    tier(70.64, 70.735, 11.23);
    tier(71.399, 71.542, 11.29);
    tier(70.73, 71.48, 11.16, 11.16, 10);
    tier(71.48, 71.97, 11.22, 12.36);
    tier(71.97, 72.19, 12.36);
    tier(72.19, 72.48, 12.36, 10.9);
    tier(72.48, 74.6, 10.94, 10.94, 10);
    tier(72.53, 72.66, 11.33);
    tier(74.6, 74.82, 11.15);
    tier(74.82, 76.65, 8.66, 8.66, 6);
    tier(76.65, 77.1, 8.66, 9.2, 6);
    tier(77.1, 90.96, 9.2, 1.36, 6);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const x = a * 4.73,
          y = b * 4.73;
        tier(74.66, 75.01, 1.53, 1.69, 3, x, y);
        tier(75.01, 78.68, 1.45, 0.64, 3, x, y);
        lathe(
          x,
          y,
          [78.68, 0.33, 78.79, 0.38, 78.91, 0.19, 79.3, 0.23, 79.85, 0.034],
          7,
        );
      }
    tier(90.96, 91.36, 1.53, 1.14, 3);
    tier(91.36, 91.66, 1.14, 1.33, 7);
    tier(91.66, 92.78, 0.93, 0.81, 16);
    tier(92.78, 93.31, 1.37, 0.26, 7);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        tier(91.63, 92.83, 0.116, 0.093, 7, a * 0.52, b * 0.52);
        tier(92.83, 93.62, 0.105, 0.001, 7, a * 0.52, b * 0.52);
      }
    lathe(0, 0, [93.3, 0.131, 93.46, 0.177, 93.52, 0.084, 94.04, 0.019], 7);
  }
  landmarks();
  const crownsBuffer: number[] = [];
  const size = ground.width;
  const texture = ground.getContext("2d") as Context2D | null;
  if (!texture) throw new Error("Could not sample the vegetation");
  const pixels = texture.getImageData(0, 0, size, size).data;

  function plant(
    x: number,
    y: number,
    h: number,
    variation: number,
    conifer: boolean,
  ) {
    const distance = Math.hypot(x, y);
    const near = distance < 365;
    const stems = near ? (conifer ? 11 : 7) : distance < 690 ? 7 : 4;
    const angle = variation * 27.7;
    const bend = h * (conifer ? 0.024 : 0.066);
    const dx = bend * Math.sin(angle),
      dy = bend * Math.cos(angle);
    if (distance < 650) {
      const radius = h * (conifer ? 0.012 : 0.019);
      const root = section(
        [
          x - radius,
          y - radius,
          x + radius,
          y - radius,
          x + radius,
          y + radius,
          x - radius,
          y + radius,
        ],
        0,
        17,
        variation,
      );
      const crown = section(
        [
          x + dx - radius * 0.27,
          y + dy - radius * 0.27,
          x + dx + radius * 0.27,
          y + dy - radius * 0.27,
          x + dx + radius * 0.27,
          y + dy + radius * 0.27,
          x + dx - radius * 0.27,
          y + dy + radius * 0.27,
        ],
        h * 0.79,
        17,
        variation,
      );
      walls(root, crown, 4);
    }
    for (let k = 0; k < stems; k++) {
      const phase = k * 2.39996 + angle;
      const ratio = (k + 0.5) / stems;
      const extension = conifer
        ? 0.035 + 0.156 * ratio
        : 0.294 * Math.sqrt(ratio);
      const spread = h * extension * (1 + 0.207 * Math.sin(phase * 4.7));
      const az = Math.cos(phase),
        el = Math.sin(phase);
      const z =
        h *
        (1 - (conifer ? 0.79 : 0.501) * ratio + 0.07 * Math.sin(phase * 3.735));
      const cx = x + (dx * z) / h + az * spread,
        cy = y + (dy * z) / h + el * spread;
      if (near && !conifer && k > 0) {
        const r = h * 0.0095;
        const tx = x + dx * 0.45,
          ty = y + dy * 0.45;
        const branch = section(
          [tx - r, ty - r, tx + r, ty - r, tx, ty + r],
          0.32 * h,
          17,
          variation,
        );
        const tip = section(
          [cx - 0.025, cy - 0.025, cx + 0.025, cy - 0.025, cx, cy + 0.025],
          z,
          17,
          variation,
        );
        walls(branch, tip, 3);
      }
      const sub = near ? (conifer ? 3 : 4) : 1;
      const radius =
        h * (near ? (conifer ? 0.366 : 0.451) : stems === 4 ? 0.671 : 0.586);
      for (let m = 0; m < sub; m++) {
        const theta = phase + 2.19 * m;
        const jitter =
          m === 0
            ? 0
            : radius * (0.25 + 0.206 * Math.abs(Math.cos(theta * 3.01)));
        const diameter =
          radius *
          (conifer ? 0.318 + 0.861 * ratio : 1) *
          (0.889 + 0.371 * Math.cos(theta * 3.17));
        const tint = variation * 0.741 + 0.17 * Math.abs(Math.cos(theta));
        crownsBuffer.push(
          cx + Math.cos(theta) * jitter,
          cy + Math.sin(theta) * jitter,
          z + jitter * 0.62 * Math.sin(theta * 5.17),
          8 + Math.min(19, diameter) * 0.05,
          tint + (conifer ? 1 : 0),
        );
      }
    }
  }
  // Use the aerial color to distribute foliage, keeping roads, lawns and stonework clear.
  const extent = Math.min(2420, city.span * 0.96);
  for (let i = 1; i < 78500; i++) {
    const x = (((i * 0.754877666) % 1) - 0.5) * extent;
    const y = (((i * 0.569840296) % 1) - 0.5) * extent;
    const offset =
      4 *
      (Math.floor((0.5 + x / span) * size) +
        size * Math.floor((0.5 - y / span) * size));
    const r = pixels[offset],
      g = pixels[offset + 1],
      b = pixels[offset + 2];
    if (
      g < r + 2 ||
      g < b + 10 ||
      g < 29 ||
      g > 117 ||
      r < b - 2 ||
      (g > 91 && b > 64)
    )
      continue;
    if (Math.hypot(x, y) < 15) continue;
    const variant = Math.abs(Math.sin(i * 95.83) * 352.2) % 1;
    const tall = variant < 0.225;
    const growth = Math.abs(Math.sin(i * 41.11) * 99.32) % 1;
    const falloff = 1 - Math.max(0, (Math.hypot(x, y) - 920) / 648);
    if (falloff < 0.2 || growth < 1 - falloff) continue;
    plant(x, y, (tall ? 14 : 6.6) + growth * (tall ? 13 : 10.4), variant, tall);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 21; i++) {
      const x = -52 - 13.3 * i;
      const y = x * 0.286 + side * 7.2;
      plant(
        x,
        y,
        10 + 2.5 * Math.sin(i * 3.37 + side),
        0.5 + 0.37 * Math.cos(i * 1.171),
        false,
      );
    }
  }
  const foliage = vertices.length / 5;
  const packed = new Float32Array(vertices.length + crownsBuffer.length);
  packed.set(vertices);
  packed.set(crownsBuffer, vertices.length);
  return {
    vertices: packed,
    indices: new Uint32Array(indices),
    foliage,
  };
}

export function buildCity(city: City, atlas: Surface) {
  const canvas = groundMap(city, atlas);
  const span = 4000;
  const mesh = cityMesh(city, canvas, span);
  return { mesh };
}

export type CityGeometry = ReturnType<typeof buildCity>;
