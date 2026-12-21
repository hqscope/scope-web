import { skyLight, valleyAir } from "./daylight";
import { cameraUniforms } from "./island-shader";

export const vertex = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.0 * corner - 1.0, 0.0, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;
${cameraUniforms}
uniform sampler2D waves;
uniform sampler2D skyMap;
uniform sampler2D landscape;

${skyLight}
${valleyAir}
uniform float lakeRange;
uniform float overpass;
uniform float azimuth;
out vec4 color;

const vec3 mistColor = vec3(0.909, 0.925, 0.934);

float vapor(vec2 uv) {
  return textureLod(waves, uv, 0.0).b - 0.5;
}

vec3 sky(vec3 direction, float blur) {
  vec2 ahead = normalize(basis[2].xz);
  vec2 right = vec2(ahead.y, -ahead.x);
  float angle = atan(dot(direction.xz,right),dot(direction.xz,ahead)) + azimuth;
  if(overpass>=1.)return daylight(angle,direction.y,blur);
  float depth = max(0.01, dot(direction.xz, ahead));
  vec2 projected = vec2(dot(direction.xz, right), direction.y) / depth;
  float zoom = min(0.59, 0.92 * resolution.y / (resolution.x * lens));
  float pan = (ahead.x + 0.462) * 0.18;
  vec2 uv = vec2(0.5 + pan, 0.858) + projected * vec2(zoom, -min(zoom * 2.6, 1.44));
  vec3 clouds = textureLod(skyMap, uv, blur).rgb;
  float high=1.-smoothstep(-.12,.18,uv.y);
  vec3 zenith=mix(vec3(.612,.726,.862),vec3(.589,.73,.846),smoothstep(.53,1.,direction.y));
  vec3 natural=mix(clouds,zenith,max(high,smoothstep(.47,.92,direction.y)));
  if(overpass<=0.)return natural;
  return mix(natural,daylight(angle,direction.y,blur),overpass);
}

float mist(vec2 uv) {
  float wind = time * 0.002;
  uv.x -= wind;
  float drift = vapor(uv.yx * vec2(0.48, 0.31) + vec2(0.32, 0.41));
  uv.y += 0.068 * drift;
  float cloud = vapor(uv + vec2(0.42, 0.1)) + 0.62 * vapor(uv.yx * 2.4 + wind);
  cloud += 0.33 * vapor(uv * 5.5 + vec2(wind, 0.14)) + 0.17 * vapor(uv.yx * 11.0);
  return 0.7 * cloud + drift;
}

// RG stores the two surface slopes, B the corresponding height.
// Each band travels at its own deep-water phase velocity.
vec3 band(vec2 point, float span, vec2 velocity, float footprint) {
  float lod = max(0.0, log2(512.0 * footprint / span));
  vec3 wave = textureLod(waves, (point - velocity * time) / span, lod).rgb - 0.5;
  return wave * vec3(0.535, 1.0, span * 0.0144);
}

vec3 lake(vec3 ray, float distanceToWater) {
  vec2 surface = eye.xz + ray.xz * distanceToWater;
  float overhead = smoothstep(14.0, 155.0, eye.y);
  float travel = time * 2.85 + 7.0 * (1.0 - exp(-time * 0.23));
  vec2 point = surface + travel * vec2(-0.46, 0.89);
  float footprint = distanceToWater * distanceToWater / (resolution.y * eye.y);
  float pixel = length(vec2(footprint, 0.009)) * mix(0.78, 0.47, overhead);
  float roughness = smoothstep(0.015, 0.34, footprint);
  float breeze = 0.93 + 0.60 * vapor(point * 0.005 - vec2(0.001, -0.003) * time);
  vec3 swell = band(point, 42.0, vec2(0.89, 2.27), pixel) * 0.18;
  vec3 chop = band(point, 15.0, vec2(-0.48, -1.4), pixel) * 0.142;
  point -= ray.xz * (swell.z + chop.z) * distanceToWater / eye.y;
  point += 0.24 * swell.xy + 0.18 * chop.xy;
  vec3 wave = swell + chop;
  wave += band(point, 4.8, vec2(0.33, -0.75), pixel) * 0.157;
  wave += band(point, 1.65, vec2(-0.21, -0.42), pixel) * 0.155;
  wave += band(point, 0.58, vec2(0.08, -0.27), pixel) * 0.120;
  wave += band(point, 0.235, vec2(0.07, -0.16), pixel) * 0.09;
  wave.xy *= breeze * (0.86 - 0.10 * roughness);
  vec3 ripples = band(point + 0.27 * swell.xy, 29.6, vec2(0.74, -1.19), pixel);
  wave.xy += ripples.xy * 0.225 * overhead;
  vec3 normal = normalize(vec3(-wave.x, 1.0, -wave.y));
  vec3 reflected = reflect(ray, normal);
  float waterline = smoothstep(0.008, 0.10, -ray.y);
  vec3 mirrored = mix(sky(ray, 0.0), sky(reflected, 2.6 + roughness * 0.5), waterline);
  float damping = mix(0.76,0.36,smoothstep(.035,.3,-ray.y));
  vec3 ripple = reflect(ray,normalize(vec3(normal.x*damping,normal.y,normal.z*damping)));
  vec3 view = vec3(ripple.x, -ripple.y, ripple.z) * basis;
  if (view.z > 0.0 && ripple.y > 0.0 && (eye.y < 135.0||overpass>.45)) {
    vec2 uv = 0.5 + view.xy * resolution.y / (resolution * view.z * lens);
    if (all(lessThan(abs(uv - 0.5), vec2(0.5)))) {
      vec2 tap = vec2(.00135*resolution.y/resolution.x,.0021);
      vec4 reflection = textureLod(landscape,uv,0.0)*.36;
      reflection += .16*(textureLod(landscape,uv+tap,0.0)+textureLod(landscape,uv-tap,0.0));
      tap.y = -tap.y;
      reflection += .16*(textureLod(landscape,uv+tap,0.0)+textureLod(landscape,uv-tap,0.0));
      float reach = mix(.88*(1.-smoothstep(26.,122.,eye.y)),.83,overpass);
      mirrored = mix(mirrored,reflection.rgb/max(.15,reflection.a),reflection.a*reach);
    }
  }
  float facing = clamp(dot(-ray, normal), 0.0, 1.0);
  float fresnel = 0.018 + 0.982 * pow(1.0 - facing, 5.0);
  vec3 scatter = vec3(0.035, 0.153, 0.176);
  scatter += 0.05 * vapor(point * 0.003) + wave.y * 0.22;
  vec3 water = sqrt(mix(scatter * scatter, mirrored * mirrored, fresnel));
  float slope = dot(wave.xy, vec2(-0.55,0.84));
  float glint = pow(smoothstep(0.018,0.142,slope),3.0);
  float light = 0.45 + 0.51 * vapor(surface * 0.009 + vec2(time * 0.006,0.0));
  water += overhead * light * (vec3(0.60,0.70,0.76) * slope + vec3(0.24,0.22,0.18) * glint);
  float sheen = max(0.0, dot(reflected, normalize(vec3(-0.86, 0.15, 0.51))));
  water+=vec3(0.28,0.25,0.19)*pow(sheen,230.);
  if(overpass>0.&&lakeRange>100.) {
    vec2 ahead=normalize(basis[2].xz);
    vec2 heading=vec2(sin(azimuth),cos(azimuth));
    vec2 across=vec2(heading.y,-heading.x);
    vec2 forward=heading*dot(ray.xz,ahead)+across*dot(ray.xz,vec2(ahead.y,-ahead.x));
    vec3 pointOnLake=vec3(forward*distanceToWater-heading*lakeRange,0.);
    vec3 bearing=vec3(forward,ray.y);
    float glare=pow(max(0.,dot(bearing*vec3(1.,1.,-1.),sun)),76.);
    water+=amber*(.39+.4*glint)*glare;
    vec3 bay=aerial(water,bearing,pointOnLake,distanceToWater);
    float skyline=1.-smoothstep(0.,.086,-ray.y);
    water=mix(water,mix(bay,horizon(bearing),skyline),overpass);
  }
  return water;
}


void main() {
  vec2 screen = (gl_FragCoord.xy - resolution * 0.5) / resolution.y;
  vec3 ray = normalize(basis * vec3(screen * lens, 1.0));
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.005837))));
  float distanceToSurface = ray.y < 0.0 ? eye.y / max(0.0001, -ray.y) : 2000.0;
  vec3 light = ray.y < 0.0 ? lake(ray, distanceToSurface) : sky(ray, 0.0);
  float airborne = smoothstep(8.0, 180.0, eye.y);
  vec2 aerialUV = (eye.xz + ray.xz * 140.0) * 0.0029;
  float vaporTrail = mist(aerialUV + vec2(0.59, time * 0.001));
  vaporTrail*=1.-overpass;
  float hazeHeight = ray.y - 0.018 + vapor(ray.xz * 0.5) * 0.035;
  float ground = exp(-18.0 * abs(hazeHeight)) * smoothstep(30.0, 300.0, distanceToSurface);
  float veil = 0.12 + smoothstep(-0.035, 0.60, vaporTrail) * 0.25;
  light = mix(light, mistColor, (1.-overpass) * veil * mix(ground, 0.46, airborne));
  color = vec4(light + (grain - 0.5) * 0.017, 1.0);
}`;
