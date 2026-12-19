export type City = {
  name: string;
  lat: number;
  lon: number;
  span: number;
  // Paths alternate east and north offsets in meters from the center.
  buildings: { height: number; base: number; rings: number[][] }[];
  roads: number[][];
  water: number[][];
  green: number[][];
  // Distant footprints are packed as east, north, width, depth, heading and height.
  blocks: number[];
};

