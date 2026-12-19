import { smooth, interpolate } from "./camera";

export const launchDuration = 12.35;
export const lakeRange = 7150;
export type CampusCamera = {
  range: number;
  pitch: number;
  azimuth: number;
  bank: number;
  height: number;
  lens: number;
  focusX: number;
  focusY: number;
};

const course=[
  // Time, horizontal distance and elevation in meters, pitch, bearing, roll in radians.
  [2.12,lakeRange,220,.868,-1.638,.008],
  [2.9,6670,239,.388,-1.641,.068],
  [3.65,5130,385,.048,-1.652,.032],
  [4.56,4040,565,.094,-1.669,-.048],
  [5.42,2930,641,.229,-1.633,-.074],
  [6.65,1660,499,.285,-1.553,-.051],
  [7.95,762,262,.265,-1.437,-.043],
  [8.85,368,152,.257,-1.376,.033],
  [9.7,161,100,.234,-1.313,.048],
  [10.55,69,78,.209,-1.30,.024],
  [11.3,36,70,.147,-1.323,.008],
  [launchDuration,25.15,68.6,.145,-1.34,0],
];

export function campusCamera(t:number,aspect:number):CampusCamera{
  const [range,height,pitch,azimuth,bank]=interpolate(course,t);
  return {range,height,pitch,azimuth,bank,focusX:0,focusY:0,lens:1.11-.238*smooth(.65,1.5,aspect)};
}
