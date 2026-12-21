import { buildCity, type CityGeometry } from "./city-mesh";
import type { Surface } from "./program";
import type { City } from "./geography";
import type { MapRequest } from "./city.worker";

export async function prepareCity(
  city: City,
  atlas: Surface,
  heights: Surface,
  signal: AbortSignal,
  landed: Promise<void>,
) {
  async function onMainThread() {
    await landed;
    signal.throwIfAborted();
    return buildCity(city, atlas, heights);
  }
  signal.throwIfAborted();
  if (
    typeof Worker === "undefined" ||
    typeof OffscreenCanvas === "undefined" ||
    typeof createImageBitmap === "undefined"
  )
    return onMainThread();
  const [image, terrain] = await Promise.all([
    createImageBitmap(atlas),
    createImageBitmap(heights),
  ]);
  if (signal.aborted) {
    image.close();
    terrain.close();
    signal.throwIfAborted();
  }
  const worker = new Worker(new URL("./city.worker.ts", import.meta.url), {
    type: "module",
  });
  let cancel: () => void = () => worker.terminate();
  try {
    return await new Promise<CityGeometry>((resolve, reject) => {
      worker.onmessage = ({ data }: MessageEvent<CityGeometry>) =>
        resolve(data);
      worker.onerror = (event) => reject(new Error(event.message));
      cancel = () => reject(signal.reason);
      signal.addEventListener("abort", cancel, { once: true });
      const request: MapRequest = { city, image, terrain };
      worker.postMessage(request, [image, terrain]);
    });
  } catch (error) {
    signal.throwIfAborted();
    console.warn("Preparing terrain on this device", error);
    return onMainThread();
  } finally {
    signal.removeEventListener("abort", cancel);
    worker.terminate();
  }
}
