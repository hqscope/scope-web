import { buildCity } from "./city-mesh";
import type { City } from "./geography";

export type MapRequest = { city: City; image: ImageBitmap };

self.onmessage = ({ data: { city, image } }: MessageEvent<MapRequest>) => {
  const geometry = buildCity(city, image);
  image.close();
  const { mesh } = geometry;
  self.postMessage(geometry, {
    transfer: [mesh.indices.buffer, mesh.vertices.buffer],
  });
};
