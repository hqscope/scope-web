export function smooth(start: number, end: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function camera(
  time: number,
  progress: number,
  aspect: number,
  launch = 0,
) {
  const { sin, cos } = Math;
  const lift = smooth(1.05, 2.65, launch);
  const wide = smooth(0.8, 1.35, aspect);
  const approach = smooth(0, 0.94, progress);
  const climb = smooth(0.18, 0.93, progress);
  const settle = smooth(0.55, 1, progress);
  const turn = Math.sin(Math.PI * smooth(0.06, 0.88, progress));
  const drift = sin(time * 0.095);
  const takeoff = Math.exp(-time * 0.23);
  const lens = 0.94 + 0.24 * (1 - wide) + 0.065 * turn - 0.065 * settle;
  const range =
    (621 + 175 * (1 - wide) + 18 * drift) * (1 - approach) +
    (133 + 22 * (1 - wide) + 17 * sin(time * 0.11)) * approach;
  const height =
    (5.5 + 1.7 * takeoff + 0.24 * sin(time * 0.39)) * (1 - climb) +
    (185 + 6 * cos(time * 0.09)) * climb -
    9 * settle;
  const yaw =
    -0.48 -
    0.29 * turn +
    (0.71 * wide - 0.07) * settle +
    (0.018 + 0.24 * settle) * drift;
  const bank =
    0.115 * turn * cos(4.5 * progress - 0.73) +
    0.025 * drift * settle +
    0.17 * sin(Math.PI * lift);
  const pitch =
    (Math.atan2(height - 10, range) -
      (0.038 - 0.03 * takeoff + 0.006 * sin(time * 0.26)) * (1 - approach)) *
      (1 - lift) -
    0.58 * lift;
  const offset =
    (2 * drift + 6) * (1 - approach) -
    19 * turn +
    (Math.min(0.192 * aspect, 0.43) * Math.hypot(height, range) * lens * wide +
      8 * drift) *
      settle;

  const x = cos(yaw),
    z = sin(yaw);
  const up = cos(pitch),
    down = sin(pitch);
  const c = cos(bank),
    s = sin(bank);
  return {
    eye: [offset * x - range * z, height + 170 * lift, -offset * z - range * x],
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
