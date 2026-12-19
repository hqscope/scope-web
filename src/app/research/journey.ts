import { smooth } from "./camera";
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
import architecture from "./architecture.webp";

async function campus(signal: AbortSignal): Promise<City> {
  const response = await fetch("/research/campus.json", {
    signal,
    credentials: "omit",
  });
  if (!response.ok) throw new Error("Campus map unavailable");
  return response.json();
}

function createDistrict(
  gl: WebGL2RenderingContext,
  regional: Surface,
  local: Surface,
) {
  const map = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + 8);
  const array = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(array, map);
  const size = regional.width;
  gl.texStorage3D(
    array,
    1 + Math.floor(Math.log2(size)),
    gl.RGBA8,
    size,
    size,
    2,
  );
  [regional, local].forEach((source, layer) =>
    gl.texSubImage3D(
      array,
      0,
      0,
      0,
      layer,
      size,
      size,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      source,
    ),
  );
  gl.generateMipmap(array);
  sharpen(gl, array);
  return {
    dispose() {
      gl.deleteTexture(map);
    },
  };
}

export async function createJourney(
  gl: WebGL2RenderingContext,
  signal: AbortSignal,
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
  ] = await Promise.all([
    campus(signal),
    load(ridge),
    load(elevation),
    load(campusMap),
    load(eastBayMap),
    load(granite),
    load(grounds),
    load(architecture),
  ]);
  const objects: { dispose: () => void }[] = [];
  const dispose = () => objects.splice(0).forEach((item) => item.dispose());
  async function upload<T extends { dispose: () => void }>(create: () => T) {
    await new Promise(requestAnimationFrame);
    signal.throwIfAborted();
    const object = create();
    objects.push(object);
    return object;
  }

  try {
    const geometry = await prepareCity(destination, campusImage, signal);
    const focus = await upload(() => createFocus(gl));
    const hills = await upload(() => createPass(gl, forest, altitude));
    await upload(() => createDistrict(gl, eastBayImage, campusImage));
    const berkeley = await upload(() =>
      createCity(gl, geometry, rock, nearby, materials, destination.blocks),
    );
    return {
      duration: launchDuration,
      home(t: number, seconds: number) {
        const lake = smooth(2.15, 2.47, t);
        if (lake < 1) {
          const view = campusCamera(
            t,
            gl.drawingBufferWidth / gl.drawingBufferHeight,
            true,
          );
          const opening = berkeley.draw(view, seconds);
          if (t < 1.85)
            focus.draw(1 - smooth(0.12, 1.85, t), Math.max(15, opening.depth));
        }
        return lake;
      },
      draw(
        t: number,
        seconds: number,
        background: (
          phase: number,
          opacity: number,
          view: CampusCamera,
          mirror?: () => void,
        ) => void,
      ) {
        const view = campusCamera(
          t,
          gl.drawingBufferWidth / gl.drawingBufferHeight,
        );
        const cover = smooth(3.35, 4.08, t);
        const opening = cover > 0 ? berkeley.draw(view, seconds) : undefined;
        if (cover < 1)
          background(
            t,
            1 - cover,
            view,
            t > 2.4 && t < 3.9 ? () => hills.draw(view, true) : undefined,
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
    ])
      if ("close" in image) image.close();
  }
}
