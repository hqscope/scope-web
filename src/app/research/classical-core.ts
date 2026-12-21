import type { City } from "./geography";

type Section = (
  points: number[],
  z: number,
  material: number,
  seed: number,
) => number;
type Walls = (start: number, end: number, count: number) => void;
type Lathe = (
  x: number,
  y: number,
  profile: number[],
  material: number,
  sides?: number,
) => void;

// The map uses east and north in meters. The classical core follows Campanile Way.
export function site(u: number, v: number): [number, number] {
  return [0.96152 * u - 0.27473 * v, 0.27473 * u + 0.96152 * v];
}

// Match the surveyed footprints replaced by individual models, including the
// underground Gardner Stacks. Some buildings share a corner or have two parts.
const modeled = new Set([
  "-4,1",
  "1,6",
  "6,-4",
  "-79,54",
  "-122,55",
  "-88,58",
  "-96,-48",
  "-134,-82",
  "-60,-56",
  "-203,-47",
  "65,36",
  "63,74",
  "47,116",
  "105,130",
  "-15,153",
  "278,195",
  "288,188",
  "316,148",
  "314,157",
  "330,143",
  "-209,-120",
  "-243,86",
  "-436,-60",
  "-209,-104",
  "-253,169",
  "-304,209",
  "15,283",
  "136,126",
  "143,128",
  "142,146",
  "143,154",
  "195,87",
  "62,87",
  "561,-184",
  "603,-218",
]);

export function hasModel({ rings }: City["buildings"][number]) {
  const ring = rings[0];
  return ring && modeled.has(`${ring[0]},${ring[1]}`);
}

export function classicalCore(
  section: Section,
  walls: Walls,
  lathe: Lathe,
  indices: number[],
) {
  function ring(
    u: number,
    v: number,
    w: number,
    d: number,
    z: number,
    mat: number,
  ) {
    return section(
      [
        ...site(u - w, v - d),
        ...site(u + w, v - d),
        ...site(u + w, v + d),
        ...site(u - w, v + d),
      ],
      z,
      mat,
      0,
    );
  }
  function slab(
    u: number,
    v: number,
    w: number,
    d: number,
    z: number,
    h: number,
    mat: number,
    topW = w,
    topD = d,
  ) {
    const base = ring(u, v, w, d, z, mat),
      top = ring(u, v, topW, topD, h, mat);
    walls(base, top, 4);
    indices.push(top, top + 1, top + 2, top, top + 2, top + 3);
  }
  function cornice(u: number, v: number, w: number, d: number, h: number) {
    slab(u, v, w + 0.12, d + 0.12, h - 1.05, h - 0.67, 33);
    slab(u, v, w + 0.1, d + 0.1, h - 0.49, h - 0.22, 33, w + 0.64, d + 0.64);
    slab(u, v, w + 0.68, d + 0.68, h - 0.22, h, 33);
  }
  function hall(
    u: number,
    v: number,
    w: number,
    d: number,
    h: number,
    finish = 18,
  ) {
    slab(u, v, w + 0.51, d + 0.51, 0, 1.36, 33);
    slab(u, v, w, d, 1.36, h, finish);
    slab(u, v, w + 0.175, d + 0.175, 4.92, 5.29, 33);
    cornice(u, v, w, d, h);
  }
  function tiles(
    u: number,
    v: number,
    w: number,
    d: number,
    h: number,
    inset: number,
    rise: number,
  ) {
    slab(u, v, w + 0.48, d + 0.48, h, h + rise, 13, w - inset, d - inset);
    slab(
      u,
      v,
      w - inset + 0.11,
      d - inset + 0.11,
      h + rise,
      h + rise + 0.16,
      35,
    );
  }
  function skylight(u: number, v: number, w: number, d: number, h: number) {
    slab(u, v, w + 0.4, d + 0.4, h, h + 0.54, 33);
    const x = w > d ? w - d : 0.04,
      y = d > w ? d - w : 0.04;
    slab(u, v, w, d, h + 0.54, h + 0.54 + Math.min(w, d) * 0.44, 14, x, y);
  }
  function columns(
    u: number,
    v: number,
    length: number,
    h: number,
    n: number,
    alongV = false,
  ) {
    for (let i = 0; i < n; i++) {
      const t = length * (i / (n - 1) - 0.5);
      const [x, y] = site(u + (alongV ? 0 : t), v + (alongV ? t : 0));
      lathe(
        x,
        y,
        [
          0.7,
          0.85,
          1.36,
          0.85,
          1.54,
          0.62,
          h - 1.77,
          0.49,
          h - 1.41,
          0.76,
          h - 0.49,
          0.79,
        ],
        33,
        10,
      );
    }
    slab(
      u,
      v,
      alongV ? 1.34 : length * 0.5 + 1.1,
      alongV ? length * 0.5 + 1.1 : 1.34,
      h - 1.25,
      h,
      33,
    );
  }
  function dormers(
    u: number,
    v: number,
    length: number,
    z: number,
    n: number,
    side: number,
    alongV = false,
  ) {
    for (let i = 0; i < n; i++) {
      const t = length * ((i + 0.5) / n - 0.5);
      const a = u + (alongV ? 0 : t),
        b = v + (alongV ? t : 0);
      const x = alongV ? 1.34 : 0.745,
        y = alongV ? 0.745 : 1.34;
      slab(a, b, x, y, z + 0.17, z + 1.87, 32);
      slab(
        a,
        b,
        x + 0.145,
        y + 0.145,
        z + 1.87,
        z + 2.64,
        19,
        alongV ? x : 0.023,
        alongV ? 0.023 : y,
      );
      slab(
        a + (alongV ? x * side : 0),
        b + (alongV ? 0 : y * side),
        alongV ? 0.05 : 0.428,
        alongV ? 0.428 : 0.05,
        z + 0.51,
        z + 1.59,
        16,
      );
    }
  }
  function mechanical(u: number, v: number, z: number, n: number) {
    for (let i = 0; i < n; i++) {
      const x = u + i * 3.17;
      slab(x, v, 1.22, 1.65, z, z + 1.42, 15);
      slab(x, v, 1.28, 1.71, z + 1.42, z + 1.53, 33);
      const [e, north] = site(x, v);
      lathe(e, north, [z + 1.53, 0.78, z + 1.73, 0.78, z + 1.73, 0.01], 16, 10);
    }
  }

  // Doe Library, the north portico and the reading room's pyramidal skylight.
  hall(-136, 43, 31.9, 30.3, 19.42);
  tiles(-136, 43, 31.9, 30.3, 19.42, 7.05, 4.62);
  hall(-136, 83, 35, 10.85, 21.35, 32);
  columns(-136, 94.52, 62.4, 21.35, 14);
  tiles(-136, 83, 35, 10.85, 21.35, 9.97, 5.29);
  slab(-136, 41, 18.8, 19.7, 23.88, 27, 32);
  cornice(-136, 41, 18.8, 19.7, 27);
  slab(-136, 41, 19, 19.9, 27, 30.57, 13, 8.04, 8.95);
  skylight(-136, 41, 8.03, 8.93, 30.57);
  for (const side of [-1, 1]) {
    dormers(-136 + 30.54 * side, 43, 52, 19.42, 10, side, true);
    skylight(-136 + 15.71 * side, 83, 11.73, 2.58, 26.44);
    mechanical(-146, 41 + 21.45 * side, 24.22, 3);
  }
  dormers(-136, 14, 55, 19.42, 11, -1);
  for (const v of [18, 68]) {
    slab(-135, v, 11.5, 2.5, 22.5, 24.76, 33);
    slab(-135, v, 11.55, 2.55, 24.76, 25.05, 35);
  }

  // Bancroft has a low, hipped roof with a recessed service court.
  hall(-82, 46, 21.3, 27.91, 16.12);
  slab(-82, 46, 21.17, 27.78, 16.12, 18.86, 34);
  cornice(-82, 46, 21.34, 27.95, 19.2);
  tiles(-82, 46, 21.31, 27.91, 19.2, 8.64, 4.01);
  mechanical(-90, 60, 23.37, 4);
  slab(-83, 36, 5.6, 6.9, 23.31, 25.78, 32);
  tiles(-83, 36, 5.6, 6.9, 25.78, 5.36, 1.7);
  for (const v of [28, 46, 64]) slab(-60.36, v, 0.59, 2.02, 0, 15.29, 33);

  // Wheeler Hall and California Hall on the two sides of the glade.
  hall(-136, -48.5, 31.04, 27.95, 15.88);
  tiles(-136, -48.5, 31.04, 27.95, 15.88, 5.63, 3.44);
  columns(-136, -77.47, 40, 15.88, 10);
  slab(-136, -78.23, 22.6, 1.79, 15.88, 19.55, 33, 0.02, 1.79);
  slab(-136, -48, 12.17, 14.62, 19.28, 20.23, 33);
  skylight(-136, -48, 10.8, 13.62, 20.23);
  for (const side of [-1, 1]) {
    mechanical(-150, -48 + side * 17.9, 19.43, 6);
    dormers(-136 + side * 29.71, -48, 46, 15.88, 8, side, true);
  }
  hall(-220, 42, 11.85, 31.46, 14.02);
  tiles(-220, 42, 11.85, 31.46, 14.02, 11.62, 6.28);
  dormers(-209.6, 42, 53.3, 14.02, 10, 1, true);
  columns(-207.65, 42, 18, 14.02, 6, true);

  // The Victorian mansard, bays and chimneys of South Hall.
  hall(-82, -60, 8.78, 23.22, 14.64, 39);
  slab(-82, -60, 9.14, 23.46, 14.64, 18.59, 19, 7.3, 21.66);
  slab(-82, -60, 7.36, 21.68, 18.59, 19.17, 35);
  for (const side of [-1, 1])
    dormers(-82 + 7.71 * side, -60, 34, 14.64, 8, side, true);
  for (const i of [-1, 0, 1]) {
    const v = -60 + i * 18.44;
    hall(-82, v, 10, 3.84, 15.67, 39);
    slab(-82, v, 10.41, 4.12, 15.67, 20.25, 19, 8.29, 2.53);
    for (const side of [-1, 1]) {
      slab(-82 + 7.41 * side, v + 2.11, 0.73, 0.64, 17, 22.09, 39);
      slab(-82 + 7.41 * side, v + 2.11, 0.81, 0.74, 22.09, 22.43, 33);
    }
  }

  // Dwinelle's two courts and the stepped east entrance of Valley Life Sciences.
  for (const [u, v, w, d, h] of [
    [-286.5, -26.6, 32, 8.4, 17],
    [-286.5, -68, 31.9, 8.75, 16.5],
    [-309, -47, 9.43, 12.29, 16.8],
    [-265.3, -47, 9.26, 12.48, 16.8],
    [-248.2, -66.7, 13.6, 9.44, 15],
    [-285.9, -98.5, 8.16, 22.27, 16],
    [-264, -98.5, 8.24, 22.27, 16],
    [-272.7, -128.58, 33.4, 8.15, 16],
  ]) {
    hall(u, v, w, d, h);
    tiles(u, v, w, d, h, Math.min(w, d) - 1.32, 3.48);
  }
  columns(-235, -66.7, 13.35, 15, 5, true);
  hall(-219.3, -30, 10.3, 12.62, 10);
  tiles(-219.3, -30, 10.3, 12.62, 10, 9.63, 4.8);
  for (const v of [12.21, 69.57]) {
    hall(-382.2, v, 53.38, 8.71, 22);
    slab(-382.2, v, 52.9, 8.5, 22, 22.26, 35);
    for (const delta of [-41, 0, 41]) {
      skylight(-382 + delta, v, 6.88, 3.14, 22.2);
    }
  }
  for (const x of [-434, -383, -330]) {
    hall(x, 41, 14.9, 23, 23.76, 32);
    slab(x, 41, 14.6, 22.42, 23.76, 24, 35);
    hall(x, 41, 8.92, 15.38, 26, 15);
    mechanical(x - 6.36, 41, 26, 5);
  }
  hall(-311, 41, 4.4, 16.83, 22);
  columns(-306.32, 41, 29.34, 22, 10, true);
  for (let i = 0; i < 7; i++)
    slab(-301.64 - i * 0.34, 41, 0.47, 16, 0.05, 0.23 + i * 0.148, 33);

  // Moffitt and the East Asian Library on either side of Memorial Glade.
  hall(-241, 125, 30, 23.52, 16.1, 34);
  for (const u of [-29.8, 29.8]) {
    for (let i = 0; i < 7; i++)
      slab(-241 + u, 104.4 + i * 6.8, 0.64, 0.94, 0, 16.3, 33);
  }
  slab(-241, 125, 28.95, 22.56, 16.06, 16.35, 35);
  slab(-245, 125, 10.5, 11.2, 16.31, 18.66, 15);
  mechanical(-259, 139, 16.28, 7);
  hall(-167.1, 219.3, 29.5, 13.24, 15.24);
  tiles(-167.1, 219.3, 29.5, 13.24, 15.24, 10.84, 4.45);
  hall(-223, 257, 11.2, 26, 12.59, 32);
  tiles(-223, 257, 11.2, 26, 12.59, 10, 4.16);

  // Hearst Memorial Mining, the circular pool, Latimer and Pimentel.
  hall(119, 242, 27.22, 34.68, 16.55, 39);
  tiles(119, 242, 27.22, 34.68, 16.55, 10.12, 4.4);
  hall(119, 258.61, 21, 13.2, 20, 39);
  tiles(119, 258.61, 21, 13.2, 20, 11.24, 5);
  columns(119, 206.4, 23.73, 16.55, 8);
  for (const delta of [-15, 15]) {
    skylight(119 + delta, 235, 3.25, 7.98, 21);
    dormers(119 + delta, 209, 17.55, 16.55, 4, -1);
  }
  const pool = site(119, 159.15);
  lathe(...pool, [0.14, 15.8, 0.49, 15.6, 0.71, 14.21, 0.4, 13.32], 33, 54);
  lathe(...pool, [0.46, 13.94, 0.45, 0], 42, 54);
  hall(194, 67, 29.54, 16.59, 29.73, 34);
  mechanical(174, 74, 29.73, 9);
  mechanical(192, 63, 29.73, 7);
  hall(194.5, 5.6, 17.52, 24.29, 16.78, 34);
  skylight(194.5, 5.6, 8.66, 15.62, 16.78);
  const round = site(193.1, 102);
  lathe(
    ...round,
    [0, 12.25, 5.71, 13.18, 6.06, 16.44, 7.32, 16.56, 8.41, 12.43, 9.68, 0],
    33,
    38,
  );
  for (let i = 0; i < 22; i++) {
    const a = (i * Math.PI) / 11;
    lathe(
      round[0] + 14.7 * Math.cos(a),
      round[1] + 14.7 * Math.sin(a),
      [0, 0.33, 6.5, 0.33],
      32,
      6,
    );
  }

  // The physics buildings, Gilman and Evans sit under the inbound flight.
  for (const [u, v, w, d, z] of [
    [54, 58.5, 12.41, 28.32, 15.32],
    [95.5, 24.3, 14.36, 29.3, 17],
    [149, 79, 12.8, 20.65, 18.6],
  ]) {
    hall(u, v, w, d, z);
    tiles(u, v, w, d, z, Math.min(w, d) - 3.44, 4.78);
    dormers(u + w - 1.37, v, 1.67 * d, z, 8, 1, true);
    for (const i of [-1, 1])
      skylight(u, v + i * d * 0.46, 2.32, d * 0.21, z + 4.96);
  }
  hall(73.8, 44.5, 7.6, 9.34, 10.2);
  tiles(73.8, 44.5, 7.6, 9.34, 10.2, 7.11, 2.99);
  hall(53.5, 2, 18.12, 14.86, 21.6, 34);
  slab(53.5, 2, 17.87, 14.63, 21.6, 21.8, 35);
  hall(91.4, 80.5, 14.25, 18.4, 24, 34);
  mechanical(44, 7, 21.8, 6);
  mechanical(43, -3.28, 21.8, 3);
  mechanical(86, 86, 24, 4);
  const [east, north] = site(90, 74);
  lathe(
    east,
    north,
    [24, 4.13, 25.75, 4.13, 26.65, 4.03, 27.88, 3.45, 29.1, 2.08, 29.52, 0.01],
    33,
    32,
  );
  slab(46.6, 167.5, 18.9, 28, 0, 40.8, 37);
  slab(46.6, 167.5, 19.12, 28.24, 40.8, 41.36, 33);
  for (let k = 0; k < 9; k++)
    for (const side of [-1, 1]) {
      slab(46.6 + side * 19.06, 141.5 + k * 6.5, 1.04, 0.735, 0, 41.36, 33);
      slab(29.1 + 4.38 * k, 167.5 + side * 28.17, 0.89, 0.95, 0, 41.36, 33);
    }
  mechanical(37, 181, 41.36, 5);
  mechanical(41, 156, 41.36, 4);

  // Campanile Esplanade, with its cross paths and hedged lawn panels.
  slab(-165.3, 0, 155, 4.65, 0.112, 0.181, 20);
  for (let i = 0; i < 5; i++) {
    const w = 9.97 - 0.63 * i;
    slab(0, 0, w, w, 0.31 + i * 0.183, 0.493 + i * 0.183, 3);
  }
  for (let k = 0; k < 4; k++)
    slab(
      -119.52 + (k - 1.5) * 23.2,
      113.18,
      5.58,
      5.69,
      0.08,
      0.81,
      14,
      4.69,
      4.62,
    );
  slab(0, 34, 24, 56, 0.18, 0.26, 36);
  for (const x of [-13.34, 13.34]) {
    for (const y of [21, 46, 71]) {
      slab(x, y, 7.5, 10.34, 0.25, 0.39, 21);
      for (const side of [-1, 1]) {
        slab(x + side * 7.56, y, 0.53, 10.5, 0.25, 1.17, 38);
        slab(x, y + side * 10.5, 7.97, 0.43, 0.25, 1.17, 38);
      }
    }
  }
  slab(-2.5, 0, 20, 13, 0.23, 0.31, 20);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const [x, y] = site(-5.6 + i * 3.74, side * 11.32);
      lathe(x, y, [0.26, 0.55, 0.92, 0.42, 1.09, 0.52, 1.09, 0], 33, 8);
    }
  }
  greekTheatre(section, walls, lathe, indices);
}

function greekTheatre(
  section: Section,
  walls: Walls,
  lathe: Lathe,
  indices: number[],
) {
  // The stage faces northeast. Rows rise into the hillside behind the orchestra.
  function point(u: number, v: number): [number, number] {
    return [308.8 + 0.626 * u + 0.78 * v, 176.7 - 0.78 * u + 0.626 * v];
  }
  function stage(
    u: number,
    v: number,
    w: number,
    d: number,
    z: number,
    h: number,
    m: number,
  ) {
    const plan = [
      ...point(u - w, v - d),
      ...point(u + w, v - d),
      ...point(u + w, v + d),
      ...point(u - w, v + d),
    ];
    const base = section(plan, z, m, 0),
      top = section(plan, h, m, 0);
    walls(base, top, 4);
    indices.push(top, top + 1, top + 2, top, top + 2, top + 3);
  }
  function row(r: number, z: number, m: number) {
    const points: number[] = [];
    for (let i = 0; i <= 64; i++) {
      const angle = (Math.PI * i) / 64;
      points.push(...point(r * Math.cos(angle), r * Math.sin(angle)));
    }
    return section(points, z, m, 0);
  }
  function join(a: number, b: number) {
    for (let i = 0; i < 64; i++)
      indices.push(a + i, b + i, b + i + 1, a + i, b + i + 1, a + i + 1);
  }
  stage(0, -8, 22.8, 8.4, 0, 1.22, 33);
  stage(0, -13.52, 21.57, 2.48, 1.22, 10.63, 43);
  stage(0, -11.79, 22.11, 4.53, 10.56, 12.16, 33);
  for (let i = 0; i < 15; i++)
    lathe(
      ...point((i - 7) * 2.98, -8.95),
      [1.2, 0.87, 1.91, 0.72, 9.94, 0.57, 10.61, 0.89],
      33,
      9,
    );
  for (const side of [-1, 1])
    stage(side * 20, -8.6, 2.43, 5.8, 1.22, 12.86, 33);
  join(row(0.01, 1.16, 33), row(11.7, 1.16, 33));
  let r = 11.7,
    z = 1.16;
  for (let i = 0; i < 31; i++) {
    const aisle = i === 8 || i === 22;
    const radius = r + (aisle ? 1.8 : 0.89);
    join(row(r, z, 43), row(r, z + 0.417, 43));
    z += 0.417;
    join(row(r, z, aisle ? 33 : 28), row(radius, z, aisle ? 33 : 28));
    r = radius;
  }
  join(row(r, z, 33), row(r, 0.04, 33));
  for (let i = 0; i <= 10; i++) {
    const theta = (i * Math.PI) / 10;
    const at = (d: number, offset: number) =>
      point(
        d * Math.cos(theta) - offset * Math.sin(theta),
        d * Math.sin(theta) + offset * Math.cos(theta),
      );
    const a = section([...at(11.5, -0.49), ...at(11.5, 0.49)], 1.56, 33, 0);
    const b = section([...at(r, -0.69), ...at(r, 0.69)], z + 0.33, 33, 0);
    indices.push(a, b, b + 1, a, b + 1, a + 1);
  }
}
