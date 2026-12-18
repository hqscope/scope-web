import { cameraUniforms, shadow } from "./island-shader";

export const vertex = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.0 * corner - 1.0, 0.0, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;
${cameraUniforms}
${shadow}
uniform sampler2D waves;
uniform sampler2D skyMap;
uniform sampler2D landscape;
uniform sampler2D cloudscape;
uniform sampler2D orbit;
uniform float ascent;
out vec4 color;

const vec3 horizon = vec3(0.909, 0.925, 0.934);

float vapor(vec2 uv) {
  return textureLod(waves, uv, 0.0).b - 0.5;
}

vec3 sky(vec3 direction, float blur) {
  vec2 ahead = normalize(basis[2].xz);
  vec2 right = vec2(ahead.y, -ahead.x);
  float depth = max(0.01, dot(direction.xz, ahead));
  vec2 projected = vec2(dot(direction.xz, right), direction.y) / depth;
  float zoom = min(0.59, 0.92 * resolution.y / (resolution.x * lens));
  float pan = (ahead.x + 0.462) * 0.18;
  vec2 uv = vec2(0.5 + pan, 0.858) + projected * vec2(zoom, -min(zoom * 2.6, 1.44));
  vec3 clouds = textureLod(skyMap, uv, blur).rgb;
  return mix(clouds, vec3(0.62, 0.73, 0.83), smoothstep(0.44, 0.94, direction.y));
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
  float travel = time * 2.85 + 7.0 * (1.0 - exp(-time * 0.23));
  vec2 point = surface + travel * vec2(-0.46, 0.89);
  float footprint = distanceToWater * distanceToWater / (resolution.y * eye.y);
  float pixel = length(vec2(footprint, 0.009)) * 0.78;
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
  vec3 normal = normalize(vec3(-wave.x, 1.0, -wave.y));
  vec3 reflected = reflect(ray, normal);
  float waterline = smoothstep(0.008, 0.10, -ray.y);
  vec3 mirrored = mix(sky(ray, 0.0), sky(reflected, 2.6 + roughness * 0.5), waterline);
  float path = max(1.0, dot(-eye.xz, reflected.xz));
  vec3 view = (reflected - vec3(0.0, 2.0 * eye.y / path, 0.0)) * basis;
  if (view.z > 0.0 && reflected.y > 0.0) {
    vec2 uv = 0.5 + view.xy * resolution.y / (resolution * view.z * lens);
    vec4 reflection = textureLod(landscape, uv, 0.0);
    if (all(lessThan(abs(uv - 0.5), vec2(0.5))) && reflection.a > 0.0 && reflection.a * 1200.0 > distanceToWater) {
      mirrored = mix(mirrored, reflection.rgb, 0.77 * exp(-path * 0.0006));
    }
  }
  float facing = clamp(dot(-ray, normal), 0.0, 1.0);
  float fresnel = 0.018 + 0.982 * pow(1.0 - facing, 5.0);
  vec3 scatter = vec3(0.035, 0.153, 0.176);
  vec2 coast = (surface + wave.xy * 3.0) * vec2(1.0, -1.0) / span + 0.5;
  float edge = max(abs(coast.x - 0.5), abs(coast.y - 0.5));
  if (edge < 0.5 && footprint < 1.8) {
    vec3 bottom = textureLod(island, coast, max(0.0, log2(footprint * 4.9))).rgb;
    scatter = mix(scatter, bottom * 0.92, smoothstep(0.024, 0.12, bottom.r - bottom.b + 0.19) * (1.0 - smoothstep(0.45, 0.5, edge)) * (1.0 - smoothstep(0.7, 1.8, footprint)));
  }
  scatter += 0.05 * vapor(point * 0.003) + wave.y * 0.22;
  vec3 water = sqrt(mix(scatter * scatter, mirrored * mirrored, fresnel));
  float sheen = max(0.0, dot(reflected, normalize(vec3(-0.86, 0.15, 0.51))));
  vec2 shadowPoint = surface + wave.xy * 13.0;
  float sun = mix(1.0, sunlight(vec3(shadowPoint.x, 0.0, shadowPoint.y)), smoothstep(0.045, 0.23, -ray.y));
  return (water + vec3(0.28, 0.25, 0.19) * pow(sheen, 230.0)) * mix(0.85, 1.0, sun);
}

vec3 climb(vec2 screen, vec3 lakeColor) {
  float above = smoothstep(1.85, 2.62, ascent);
  float escape = smoothstep(3.16, 4.43, ascent);
  float roll = 0.12 * sin((ascent - 2.44) * 3.34) * (1.0 - escape);
  vec2 view = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * screen;
  float aspect = resolution.x / resolution.y;
  vec2 cloudUV = vec2(0.5, 0.61 - 0.2 * smoothstep(2.0, 3.8, ascent));
  cloudUV += view * vec2(0.5, -1.0) * min(1.0, 2.0 / aspect) * (0.87 - 0.14 * (ascent - 2.0));
  vec3 light = mix(lakeColor, textureLod(cloudscape, cloudUV, 0.0).rgb, above);
  vec2 spaceUV = vec2(0.5, 0.53) + screen * vec2(0.5625, -1.0) *
    min(1.0, 1.778 / aspect) * (0.93 + 0.24 * (1.0 - escape));
  vec3 space = textureLod(orbit, spaceUV, 0.0).rgb;
  vec2 star = screen * 93.0;
  float sparkle = fract(sin(dot(floor(star), vec2(12.23, 59.16))) * 2147.47);
  float radius = length(fract(star) - 0.5);
  space += 0.61 * smoothstep(0.961, 1.0, sparkle) * exp(-radius*radius*139.0) * smoothstep(0.0, 0.21, screen.y);
  light = mix(light, space, smoothstep(0.0, 1.0, escape + 0.24 * view.y));
  float through = exp(-pow(abs(ascent - 2.23) * 3.2, 2.0))
    + 0.68 * exp(-pow(abs(ascent - 3.72) * 3.65, 2.0));
  if (through > 0.001) {
    vec3 ray = normalize(vec3(view, 0.98));
    float density = 0.0;
    for (int i = 0; i < 5; i++) {
      vec3 p = ray * (0.25 + float(i) * 0.235);
      float n = mist(p.xy * 0.61 + vec2(0.16 * p.z, ascent * 0.53 - p.z));
      density += max(0.0, 0.17 + n);
    }
    light = mix(light, vec3(0.95, 0.97, 1.0), 1.0 - exp(-through * density * 1.8));
  }
  return light;
}

void main() {
  vec2 screen = (gl_FragCoord.xy - resolution * 0.5) / resolution.y;
  if (ascent >= 2.62) {
    color = vec4(climb(screen, vec3(0.0)), 1.0);
    return;
  }
  vec3 ray = normalize(basis * vec3(screen * lens, 1.0));
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  vec4 land = texelFetch(landscape, pixel, 0);
  if (land.a > 0.0) {
    vec4 adjacent = texelFetch(landscape,pixel + ivec2(0,1),0) + texelFetch(landscape,pixel - ivec2(0,1),0)
      + texelFetch(landscape,pixel + ivec2(1,0),0) + texelFetch(landscape,pixel - ivec2(1,0),0);
    land.rgb = mix(land.rgb, adjacent.rgb * 0.25, 0.42);
  }
  vec3 light;
  float distanceToSurface;
  if (land.a > 0.0) {
    light = land.rgb;
    distanceToSurface = land.a * 1200.0;
  } else if (ray.y < 0.0) {
    distanceToSurface = eye.y / max(0.0001, -ray.y);
    light = lake(ray, distanceToSurface);
  } else {
    distanceToSurface = 2000.0;
    light = sky(ray, 0.0);
  }

  float airborne = smoothstep(8.0, 180.0, eye.y);
  float haze = 1.0 - exp(-distanceToSurface * 0.00026);
  if (land.a == 0.0) haze = 0.0;
  light = mix(light, vec3(0.62, 0.74, 0.81), haze);
  vec2 aerialUV = (eye.xz + ray.xz * 140.0) * 0.0029;
  float vaporTrail = mist(aerialUV + vec2(0.59, time * 0.001));
  float hazeHeight = ray.y - 0.018 + vapor(ray.xz * 0.5) * 0.035;
  float ground = exp(-18.0 * abs(hazeHeight)) * smoothstep(30.0, 300.0, distanceToSurface);
  float veil = 0.12 + smoothstep(-0.035, 0.60, vaporTrail) * 0.25;
  light = mix(light, horizon, veil * mix(ground, 0.46, airborne));
  if (ascent > 1.38) light = climb(screen, light);
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.005837))));
  color = vec4(light + (grain - 0.5) * 0.017, 1.0);
}`;
