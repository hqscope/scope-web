import { buildCity } from "./city-mesh";
import type { City } from "./geography";

export type MapRequest = {
  city: City;
  image: ImageBitmap;
  terrain: ImageBitmap;
};

self.onmessage = ({
  data: { city, image, terrain },
}: MessageEvent<MapRequest>) => {
  const geometry = buildCity(city, image, terrain);
  terrain.close();
  image.close();
  self.postMessage(geometry, {
    transfer: [geometry.indices.buffer, geometry.vertices.buffer],
  });
};
