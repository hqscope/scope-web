import { smooth, interpolate } from "./camera";

export const launchDuration = 12.35;
export const lakeRange = 7150;
export type CampusCamera = {
  range: number;
  pitch: number;
  azimuth: number;
  bank: number;
  height: number;
  lens: number;
  focusX: number;
  focusY: number;
};

const course = [
  // Time, horizontal distance and elevation in meters, pitch, bearing, roll in radians.
  [2.12, lakeRange, 220, 0.868, -1.638, 0.008],
  [2.9, 6670, 239, 0.388, -1.641, 0.068],
  [3.65, 5130, 385, 0.048, -1.652, 0.032],
  [4.56, 4040, 565, 0.094, -1.669, -0.048],
  [5.42, 2930, 641, 0.229, -1.633, -0.074],
  [6.65, 1660, 499, 0.285, -1.553, -0.051],
  [7.95, 762, 262, 0.265, -1.437, -0.043],
  [8.85, 368, 152, 0.257, -1.376, 0.033],
  [9.7, 161, 100, 0.234, -1.313, 0.048],
  [10.55, 69, 78, 0.209, -1.3, 0.024],
  [11.3, 36, 70, 0.147, -1.323, 0.008],
  [launchDuration, 25.15, 68.6, 0.145, -1.34, 0],
];

export const lakeOnlyDuration = 3.85;
const farewell = [
  [0, 25.15, 68.6, 0.145, -1.34, 0],
  [0.81, 25.65, 69.3, -0.028, -1.172, -0.022],
  [1.57, 25.94, 72.2, -0.499, -0.954, -0.069],
  [2.32, 24.39, 78.4, -1.115, -0.914, -0.038],
  [2.63, 23.7, 81, -1.16, -0.9, -0.03],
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
  return {
    range,
    height,
    pitch,
    azimuth,
    bank,
    focusX: 0,
    focusY: 0,
    lens: 1.11 - 0.238 * smooth(0.65, 1.5, aspect),
  };
}
