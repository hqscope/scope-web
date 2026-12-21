import type { CampusCamera } from "./campus-camera";

export const overTower = 2.25;
export const glideHomeDuration = 4.3;

export function smooth(start: number, end: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Cubic interpolation with monotone tangents keeps the camera outside the terrain at crests.
export function interpolate(keys: number[][], t: number) {
  const last = keys.length - 1;
  let i = 0;
  while (i < last - 1 && t > keys[i + 1][0]) i++;
  const a = keys[i],
    b = keys[i + 1],
    dt = b[0] - a[0];
  const p = Math.max(0, Math.min((t - a[0]) / dt, 1));
  return a.slice(1).map((value, index) => {
    const k = index + 1;
    const slope = (j: number) => {
      if (j === 0 || j === last) return 0;
      const u = keys[j - 1],
        v = keys[j],
        w = keys[j + 1];
      const left = (v[k] - u[k]) / (v[0] - u[0]),
        right = (w[k] - v[k]) / (w[0] - v[0]);
      return left * right > 0 ? (2 * left * right) / (left + right) : 0;
    };
    return (
      value +
      (b[k] - value) * p * p * (3 - 2 * p) +
      dt * p * (1 - p) * ((1 - p) * slope(i) - p * slope(i + 1))
    );
  });
}

export function camera(
  time: number,
  progress: number,
  aspect: number,
  lift = 0,
  flight?: CampusCamera,
  advance = 0,
  home = 0,
) {
  const { sin, cos } = Math;
  const sky = home > 0 ? 1 - smooth(overTower, glideHomeDuration, home) : 0;
  const match = (lake: number, ridge = lake) =>
    lake + (ridge - lake) * (home ? sky : lift);
  const wide = smooth(0.8, 1.35, aspect);
  const approach = smooth(0, 0.86, progress);
  const climb = smooth(0.18, 0.812, progress);
  const settle = smooth(0.55, 1, progress);
  const turn = Math.sin(Math.PI * smooth(0.06, 0.88, progress));
  const drift = sin(time * 0.095);
  const takeoff = Math.exp(-time * 0.23);
  const lens = match(
    0.94 + 0.24 * (1 - wide) + 0.065 * turn - 0.065 * settle,
    flight?.lens,
  );
  const range =
    (621 + 175 * (1 - wide) + 18 * drift) * (1 - approach) +
    (177 + 20 * (1 - wide) + 4 * sin(time * 0.11)) * approach;
  const height =
    (5.5 + 1.7 * takeoff + 0.24 * sin(time * 0.39)) * (1 - climb) +
    (228 + 4 * cos(time * 0.09)) * climb -
    9 * settle;
  const bank =
    match(
      0.115 * turn * cos(4.5 * progress - 0.73) + 0.025 * drift * settle,
      flight?.bank,
    ) +
    0.043 * Math.sin(Math.PI * sky);
  const pitch = match(
    Math.atan2(height - 10, range) -
      (0.038 - 0.03 * takeoff + 0.006 * sin(time * 0.26)) * (1 - approach),
    flight?.pitch,
  );
  const offset =
    (2 * drift + 6) * (1 - approach) -
    19 * turn +
    (Math.min(0.152 * aspect, 0.35) * Math.hypot(height, range) * lens * wide +
      3 * drift) *
      settle;
  advance -= 122 * sky;
  const yaw = -0.29 + Math.atan2(offset, range) + 0.022 * drift - 0.066 * turn;
  const x = cos(yaw),
    z = sin(yaw);
  const up = cos(pitch),
    down = sin(pitch);
  const c = cos(bank),
    s = sin(bank);
  return {
    eye: [
      offset * x - (range - advance) * z,
      home ? height + 13 * sky : match(height, flight?.height),
      -offset * z - (range - advance) * x,
    ],
    // Columns are the camera's right, up and forward axes in world space.
    basis: [
      x * c + z * down * s,
      up * s,
      -z * c + x * down * s,
      z * down * c - x * s,
      up * c,
      x * down * c + z * s,
      z * up,
      -down,
      x * up,
    ],
    lens,
  };
}
