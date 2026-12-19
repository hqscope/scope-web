import { buildCity, type CityGeometry } from "./city-mesh";
import type { City } from "./geography";
import type { MapRequest } from "./city.worker";

export async function prepareCity(
  city: City,
  atlas: HTMLImageElement | ImageBitmap,
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  if (
    typeof Worker === "undefined" ||
    typeof OffscreenCanvas === "undefined" ||
    typeof createImageBitmap === "undefined"
  )
    return buildCity(city, atlas);
  const image = await createImageBitmap(atlas);
  signal.throwIfAborted();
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
      const request: MapRequest = { city, image };
      worker.postMessage(request, [image]);
    });
  } catch (error) {
    signal.throwIfAborted();
    console.warn("Preparing terrain on this device", error);
    return buildCity(city, atlas);
  } finally {
    signal.removeEventListener("abort", cancel);
    worker.terminate();
  }
}
