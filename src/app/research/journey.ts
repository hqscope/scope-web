import { smooth, overTower } from "./camera";
import { createCity } from "./city";
import type { City } from "./geography";
import { prepareCity } from "./prepare-city";
import { createFocus } from "./focus";
import { createPass } from "./pass";
import { decode, sharpen, type Surface } from "./program";
import {
  campusCamera,
  launchDuration,
  type CampusCamera,
} from "./campus-camera";
import eastBayMap from "./east-bay.webp";
import ridge from "./foothills.webp";
import elevation from "./elevation.webp";
import campusMap from "./berkeley.webp";
import granite from "./granite.webp";
import grounds from "./grounds.webp";
import sunset from "./sunset.webp";
import { skyUnit } from "./daylight";
import architecture from "./architecture.webp";

async function campus(signal: AbortSignal): Promise<City> {
  const response = await fetch("/research/campus.json", {
    signal,
    credentials: "omit",
  });
  if (!response.ok) throw new Error("Campus map unavailable");
  return response.json();
}

function terrainMap(gl: WebGL2RenderingContext, image: Surface, unit: number) {
  const map = gl.createTexture();
  if (!map) throw new Error("Could not allocate a landscape texture");
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  if (unit !== skyUnit) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    sharpen(gl, gl.TEXTURE_2D);
  }
  return { dispose: () => gl.deleteTexture(map) };
}

export async function createJourney(
  gl: WebGL2RenderingContext,
  signal: AbortSignal,
  landed: Promise<void>,
) {
  const load = (asset: { src: string }) => decode(asset, signal);
  const [
    destination,
    forest,
    altitude,
    campusImage,
    eastBayImage,
    rock,
    nearby,
    materials,
    sky,
  ] = await Promise.all([
    campus(signal),
    load(ridge),
    load(elevation),
    load(campusMap),
    load(eastBayMap),
    load(granite),
    load(grounds),
    load(architecture),
    load(sunset),
  ]);
  const objects: { dispose: () => void }[] = [];
  const dispose = () => objects.splice(0).forEach((item) => item.dispose());
  async function upload<T extends { dispose: () => void }>(
    create: () => T | Promise<T>,
  ) {
    await new Promise(requestAnimationFrame);
    signal.throwIfAborted();
    const object = await create();
    if (signal.aborted) {
      object.dispose();
      signal.throwIfAborted();
    }
    objects.push(object);
    return object;
  }

  try {
    const geometry = await prepareCity(
      destination,
      campusImage,
      altitude,
      signal,
      landed,
    );
    await landed;
    signal.throwIfAborted();
    await upload(() => terrainMap(gl, sky, skyUnit));
    const focus = await upload(() => createFocus(gl, signal));
    const hills = await upload(() => createPass(gl, signal, forest, altitude));
    await upload(() => terrainMap(gl, eastBayImage, 8));
    await upload(() => terrainMap(gl, campusImage, 17));
    await upload(() => terrainMap(gl, nearby, 11));
    const berkeley = await upload(() =>
      createCity(gl, signal, geometry, rock, materials, destination.blocks),
    );
    return {
      duration: launchDuration,
      home(t: number, seconds: number) {
        const view = campusCamera(
          t,
          gl.drawingBufferWidth / gl.drawingBufferHeight,
          true,
        );
        if (t >= overTower) return view;
        const opening = berkeley.draw(view, seconds);
        if (t < 1.44)
          focus.draw(1 - smooth(0, 1.44, t), Math.max(15, opening.depth));
      },
      draw(
        t: number,
        seconds: number,
        view: CampusCamera,
        background: (
          phase: number,
          opacity: number,
          view: CampusCamera,
          mirror?: () => void,
        ) => void,
      ) {
        const cover = smooth(3.83, 4.25, t);
        const opening = cover > 0 ? berkeley.draw(view, seconds) : undefined;
        if (cover < 1)
          background(
            t,
            1 - cover,
            view,
            t > 2.4 && cover === 0 ? () => hills.draw(view, true) : undefined,
          );
        if (t > 2.4 && view.range > 448) hills.draw(view);
        if (!opening || t < 6.15) return;
        const approach = Math.min(1, (t - 6.15) / (launchDuration - 6.15));
        focus.draw(approach, opening.depth);
        return { ...opening, approach };
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  } finally {
    for (const image of [
      forest,
      altitude,
      campusImage,
      eastBayImage,
      rock,
      nearby,
      materials,
      sky,
    ])
      if ("close" in image) image.close();
  }
}
