import assert from "node:assert/strict";
import test from "node:test";

import {
  camera,
  glideHomeDuration,
  overTower,
} from "../src/app/research/camera.ts";
import {
  belfry,
  campusCamera,
  launchDuration,
} from "../src/app/research/campus-camera.ts";

function near(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);
}

for (const aspect of [390 / 844, 16 / 9, 2.4]) {
  test(`the approach stays on the belfry at aspect ${aspect}`, () => {
    let lastDepth = Infinity;
    for (let step = 0; step <= 240; step++) {
      const time = 6.15 + ((launchDuration - 6.15) * step) / 240;
      const view = campusCamera(time, aspect);
      const { x, y, x2, y2, depth, depth2 } = belfry(view, aspect);
      assert.ok(depth > 0 && depth < lastDepth);
      assert.ok(depth2 > depth);
      for (const coordinate of [x, y, x2, y2]) {
        assert.ok(Math.abs(coordinate - 0.5) < 0.15);
      }
      lastDepth = depth;
    }
  });

  test(`the return matches the tower, sky and lake views at aspect ${aspect}`, () => {
    const arrival = campusCamera(launchDuration, aspect);
    const departure = campusCamera(0, aspect, true);
    near(departure.lens, arrival.lens);
    departure.eye.forEach((value, i) => near(value, arrival.eye[i]));
    departure.basis.forEach((value, i) => near(value, arrival.basis[i]));

    const skyline = campusCamera(overTower, aspect, true);
    const sky = camera(30, 0, aspect, 0, skyline, 0, overTower);
    near(sky.lens, skyline.lens);
    // Berkeley uses east, north, up. The lake uses Y for altitude.
    for (const axis of [0, 3, 6]) {
      near(sky.basis[axis + 1], skyline.basis[axis + 2]);
    }

    const end = camera(30, 0, aspect, 0, skyline, 0, glideHomeDuration);
    const home = camera(30, 0, aspect);
    near(end.lens, home.lens);
    end.eye.forEach((value, i) => near(value, home.eye[i]));
    end.basis.forEach((value, i) => near(value, home.basis[i]));
  });
}
