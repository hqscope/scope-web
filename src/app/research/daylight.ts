export const skyUnit = 16;

export const sunlight = `
const float bearing = -1.137;
const vec3 sun = vec3(sin(bearing)*.9943, cos(bearing)*.9943, .1068);
const vec3 amber = vec3(1.,.677,.371);

vec3 lightSpace(vec3 p){
  vec3 across=vec3(cos(bearing),-sin(bearing),0.);
  return vec3(dot(across,p),dot(cross(across,sun),p),-dot(sun,p));
}

vec3 airLight(vec3 ray){
  float alignment = max(dot(sun,ray),0.);
  float glow = pow(alignment,6.);
  vec3 air = mix(vec3(.442,.555,.661),vec3(1.,.681,.409),glow);
  return air + amber*(.258*pow(alignment,43.)+.47*pow(alignment,263.));
}
`;

// Upper hemisphere of Poly Haven's Qwantani Sunset (Pure Sky), stored as log2 radiance.
export const skyLight = `
${sunlight}
uniform sampler2D environment;
vec3 daylight(float azimuth, float altitude, float lod){
  vec2 uv=vec2(.6+(azimuth-bearing)*.159155,1.-.63662*asin(clamp(altitude,0.,1.)));
  vec3 radiance=exp2(textureLod(environment,uv,lod).rgb*10.-5.);
  vec3 sky=pow(1.-exp(-radiance*vec3(.658,.498,.422)),vec3(.46));
  return sky;
}

vec3 horizon(vec3 ray){
  return daylight(atan(ray.x,ray.y),ray.z,0.);
}
`;

export const valleyAir = `
vec3 aerial(vec3 rgb, vec3 ray, vec3 world, float dist) {
  float lake=smoothstep(2450.,3400.,world.x)*(1.-smoothstep(5850.,7040.,world.x));
  float low=exp(-max(0.,world.z)*.009)*lake;
  vec2 uv=world.xy*.00074;
  float layers=textureLod(waves,uv,1.5).b+.48*textureLod(waves,uv*2.73,2.).b-.74;
  float fog=exp(-abs(world.z-47.-82.*layers)*.013)*(.71+.57*layers);
  float path=dist*(.00017+.000116*fog+.000096*lake)+.183*low*(.78+fog);
  vec3 air=mix(airLight(ray),vec3(.683,.761,.812),.39*low);
  float beam=pow(max(0.,dot(ray,sun)),24.);
  float high=smoothstep(0.,300.,world.z);
  rgb+=amber*beam*(.094+.31*high)*(1.-exp(-dist*.00171));
  return mix(rgb,air,1.-exp(-path));
}
`;
