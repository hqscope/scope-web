import { smooth, interpolate, overTower } from "./camera.ts";

export const launchDuration = 12.35;
export const lakeRange = 7150;
export type CampusCamera = {
  range: number;
  pitch: number;
  azimuth: number;
  bank: number;
  height: number;
  lens: number;
  eye: [number, number, number];
  basis: number[];
};

const course = [
  // Time, horizontal distance and elevation in meters, pitch, bearing, roll in radians.
  [2.12, lakeRange, 220, 0.868, -1.638, 0.008],
  [2.91, 6540, 244, 0.373, -1.617, 0.064],
  [3.63, 5470, 331, 0.043, -1.593, 0.015],
  [4.58, 4080, 507, 0.071, -1.689, -0.075],
  [5.49, 2940, 593, 0.183, -1.734, -0.039],
  [6.63, 1750, 473, 0.231, -1.622, -0.042],
  [7.94, 834, 253, 0.243, -1.455, -0.032],
  [8.85, 416, 157, 0.255, -1.367, 0.028],
  [9.7, 191, 107, 0.231, -1.324, 0.036],
  [10.56, 79, 80, 0.191, -1.295, 0.019],
  [11.38, 37, 70.3, 0.156, -1.321, 0.006],
  [launchDuration, 25.15, 68.6, 0.145, -1.34, 0],
];

export const lakeOnlyDuration = 3.85;
const farewell = [
  [0, ...course[course.length - 1].slice(1)],
  [0.62, 24.71, 69.37, 0.091, -1.317, -0.025],
  [1.29, 21.26, 73.95, -0.112, -1.241, -0.083],
  [1.84, 14.28, 84, -0.448, -1.156, -0.065],
  [overTower, 7.3, 97, -0.653, -1.103, 0],
];

export function campusCamera(
  t: number,
  aspect: number,
  returning = false,
): CampusCamera {
  const [range, height, pitch, azimuth, bank] = interpolate(
    returning ? farewell : course,
    t,
  );
  const stadium =
    smooth(5.31, 6.98, t) *
    (1 - smooth(7.12, 8.32, t)) *
    (1 - smooth(0.48, 1.12, aspect));
  const slide = returning ? 29.6 * smooth(0.07, overTower, t) : -59 * stadium;
  const zoom = returning
    ? 0
    : smooth(3.35, 7.94, t) * (1 - smooth(9.48, 11.68, t));
  return {
    range,
    height,
    pitch,
    azimuth,
    bank,
    eye: [
      slide * Math.cos(azimuth) - range * Math.sin(azimuth),
      -slide * Math.sin(azimuth) - range * Math.cos(azimuth),
      height,
    ],
    basis: cameraBasis(pitch, azimuth, bank),
    lens:
      (1.11 - 0.238 * smooth(0.65, 1.5, aspect)) * (1 - 0.254 * zoom) +
      0.096 * stadium,
  };
}

function cameraBasis(pitch: number, azimuth: number, bank: number) {
  const { sin, cos } = Math;
  const sa = sin(azimuth),
    ca = cos(azimuth);
  const s = sin(pitch),
    c = cos(pitch);
  const sb = sin(bank),
    cb = cos(bank);
  return [
    ca * cb + sa * s * sb,
    -sa * cb + ca * s * sb,
    c * sb,
    sa * s * cb - ca * sb,
    ca * s * cb + sa * sb,
    c * cb,
    sa * c,
    ca * c,
    -s,
  ];
}

export function belfry(view: CampusCamera, aspect: number) {
  const { basis, eye, lens } = view;
  const project = (east: number, altitude: number) => {
    const dx = east - eye[0],
      dy = -eye[1],
      dz = altitude - eye[2];
    const axis = (i: number) =>
      basis[i] * dx + basis[i + 1] * dy + basis[i + 2] * dz;
    const depth = axis(6);
    return {
      x: 0.5 + axis(0) / (aspect * depth * lens),
      y: 0.5 - axis(3) / (depth * lens),
      depth,
    };
  };
  const opening = project(5.45, 66.3);
  const bell = project(-1.7, 65.25);
  return {
    ...opening,
    x2: bell.x,
    y2: bell.y,
    depth2: bell.depth,
  };
}
