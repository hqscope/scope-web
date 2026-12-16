export const vertex = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.0 * corner - 1.0, 0.0, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;

uniform vec2 resolution;
uniform float time;
uniform sampler2D waves;
out vec4 color;

const vec3 horizon = vec3(0.939, 0.943, 0.938);

float vapor(vec2 uv) {
  return textureLod(waves, uv, 0.0).b - 0.5;
}

vec3 sky(vec3 ray) {
  vec3 direction = normalize(ray);
  float elevation = max(0.0, direction.y);
  float diffuse = exp(-2.6 * elevation);
  float glow = max(0.0, dot(direction, normalize(vec3(0.46, 0.12, 1.0))));
  vec3 overcast = mix(vec3(0.58, 0.67, 0.729), horizon, diffuse);
  return overcast + vec3(0.10, 0.087, 0.065) * pow(glow, 14.0);
}

float mist(vec2 ray, float height) {
  float wind = time * 0.002;
  vec2 uv = ray * vec2(0.28, 0.84) - vec2(wind, 0.0);
  float drift = vapor(uv.yx * vec2(0.48, 0.31) + vec2(0.32, 0.41));
  uv.y += 0.068 * drift + 0.003 * height;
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

vec3 lake(vec3 ray, vec3 eye) {
  float depth = eye.y / max(0.001, -ray.y);
  vec2 point = eye.xz + ray.xz * depth;
  float footprint = depth * depth / (resolution.y * eye.y);
  float pixel = length(vec2(footprint, 0.009)) * 0.78;
  float roughness = smoothstep(0.015, 0.34, footprint);
  float breeze = 0.93 + 0.60 * vapor(point * 0.005 - vec2(0.001, -0.003) * time);
  vec3 swell = band(point, 42.0, vec2(0.89, 2.27), pixel) * 0.18;
  vec3 chop = band(point, 15.0, vec2(-0.48, -1.4), pixel) * 0.142;
  point -= ray.xz * (swell.z + chop.z) * depth / eye.y;
  point += 0.24 * swell.xy + 0.18 * chop.xy;
  vec3 wave = swell + chop;
  wave += band(point, 4.8, vec2(0.33, -0.75), pixel) * 0.157;
  wave += band(point, 1.65, vec2(-0.21, -0.42), pixel) * 0.155;
  wave += band(point, 0.58, vec2(0.08, -0.27), pixel) * 0.120;
  wave += band(point, 0.235, vec2(0.07, -0.16), pixel) * 0.09;
  wave.xy *= breeze * (1.0 - 0.20 * roughness);
  vec3 normal = normalize(vec3(-wave.x, 1.0, -wave.y));
  vec3 reflected = reflect(ray, normal);
  vec3 mirrored = sky(reflected);
  float facing = clamp(dot(-normalize(ray), normal), 0.0, 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
  vec3 scatter = vec3(0.062, 0.162, 0.205);
  vec3 water = sqrt(mix(scatter * scatter, mirrored * mirrored, fresnel));
  float sheen = max(0.0, dot(normalize(reflected), normalize(vec3(0.26, 0.15, 1.0))));
  return water + vec3(0.24, 0.229, 0.203) * pow(sheen, 246.0);
}

void main() {
  vec2 screen = (gl_FragCoord.xy - resolution * 0.5) / resolution.y;
  vec2 axis = screen * 0.945;
  float takeoff = exp(-time * 0.23);
  float pitch = 0.042 - 0.036 * takeoff + 0.006 * sin(time * 0.26);
  float yaw = 0.014 * sin(time * 0.154);
  vec3 ray = vec3(axis.x + yaw, axis.y + pitch, 1.0 - axis.y * pitch - axis.x * yaw);
  ray /= ray.z;

  float travel = time * 2.85 + 7.0 * (1.0 - takeoff);
  float altitude = 2.56 + 1.78 * takeoff + 0.24 * sin(time * 0.39);
  vec3 eye = vec3(1.8 * sin(time * 0.136), altitude, travel);
  float fog = mist(ray.xy, altitude);
  vec3 light = sky(ray);
  vec3 air = mix(horizon, light, 0.38);
  if (ray.y < 0.0) {
    float distance = altitude * length(ray) / max(0.001, -ray.y);
    float density = max(0.005, 0.013 + 0.018 * fog);
    float visibility = exp(-distance * density);
    light = mix(air, lake(ray, eye), visibility);
  } else {
    light = mix(air, light, smoothstep(0.0, 0.38, ray.y) * 0.76);
  }
  light += fog * 0.055;
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.005837))));
  color = vec4(light + (grain - 0.5) * 0.022, 1.0);
}`;
