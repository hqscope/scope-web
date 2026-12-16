export const vertex = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.0 * corner - 1.0, 0.0, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;

uniform vec2 resolution;
uniform float time;
uniform sampler2D ranges;
uniform sampler2D waves;
out vec4 color;

const vec2 sun = vec2(0.0, 0.061);
const vec3 sunlight = vec3(1.0, 0.70, 0.43);
float square(float x) { return x * x; }

vec3 ridge(vec3 background, vec2 ray, vec3 eye, float depth, float row, float blur) {
  vec2 position = (eye.xy + ray * (depth - eye.z)) / depth;
  vec2 uv = vec2(0.5 + position.x / 2.4, row - (max(position.y, 0.001) + 0.016) / 1.2);
  vec4 layer = textureLod(ranges, uv, blur);
  float cover = smoothstep(-0.003, 0.012, position.y) * (1.0 - smoothstep(0.25, 0.28, position.y));
  return background * (1.0 - layer.a * cover) + layer.rgb * cover;
}

vec3 landscape(vec2 ray, vec3 eye, float blur) {
  vec2 uv = vec2(0.5 + ray.x / 2.4, 0.5 - (max(0.001, ray.y) + 0.012) / 1.2);
  vec3 sky = textureLod(ranges, uv, blur).rgb;
  sky += vec3(0.025, 0.030, 0.041) * smoothstep(0.1, 0.28, ray.y);
  vec3 hills = ridge(sky, ray, eye, 970.0, 0.75, blur);
  return ridge(hills, ray, eye, 272.0, 1.0, blur);
}

float vapor(vec2 uv) {
  return textureLod(waves, uv, 0.0).b - 0.5;
}

vec3 mist(vec3 light, vec2 ray, vec3 eye) {
  if (abs(ray.y) > 0.17) return light;
  vec2 uv = vec2(ray.x * 0.46, ray.y * 1.6);
  float wind = time * 0.002;
  uv.x -= wind;
  uv += vec2(eye.x * 0.002, eye.y * 0.003) - uv * (eye.z * 0.002);
  float gust = vapor(uv.yx * vec2(0.83, 0.37) + vec2(0.82, 0.31));
  uv.y += 0.07 * gust;
  float cloud = vapor(uv + vec2(0.42, 0.1)) + 0.68 * vapor(uv.yx * 2.4 + wind);
  cloud += 0.30 * vapor(uv * 5.5 + vec2(wind, 0.14)) + 0.16 * vapor(uv.yx * 11.0);
  float thickness = 0.72 + 0.68 * cloud + 0.88 * gust;
  float haze = exp(-square((ray.y - 0.03 * gust + 0.008) * 19.0)) * thickness;
  vec3 tint = mix(vec3(0.74, 0.81, 0.845), vec3(1.0, 0.882, 0.715), exp(-square(ray.x * 3.8)));
  return mix(light, tint, clamp(haze, 0.0, 0.93));
}

// RG stores the two surface slopes, B the corresponding height.
// Each band travels at its own deep-water phase velocity.
vec3 band(vec2 point, float span, vec2 velocity, float footprint) {
  float lod = max(0.0, log2(512.0 * footprint / span));
  vec3 wave = textureLod(waves, (point - velocity * time) / span, lod).rgb - 0.5;
  return wave * vec3(0.535, 1.0, span * 0.0144);
}

vec3 lake(vec3 ray, vec3 eye, float travel) {
  float depth = eye.y / max(0.001, -ray.y);
  vec2 point = eye.xz + vec2(0.0, travel - eye.z) + ray.xz * depth;
  float footprint = depth * depth / (resolution.y * eye.y);
  float pixel = max(footprint, 0.005);
  float roughness = smoothstep(0.015, 0.34, footprint);
  float breeze = 0.93 + 0.46 * vapor(point * 0.005 - vec2(0.001, -0.003) * time);
  vec3 swell = band(point, 42.0, vec2(1.04, 2.17), pixel) * 0.130;
  vec3 chop = band(point, 15.0, vec2(-0.48, -1.4), pixel) * 0.111;
  point -= ray.xz * (swell.z + chop.z) * depth / eye.y;
  point += 0.24 * swell.xy + 0.18 * chop.xy;
  vec3 wave = swell + chop;
  wave += band(point, 4.8, vec2(0.33, -0.75), pixel) * 0.112;
  wave += band(point, 1.65, vec2(-0.21, -0.42), pixel) * 0.106;
  wave += band(point, 0.58, vec2(0.08, -0.27), pixel) * 0.078;
  wave += band(point, 0.235, vec2(0.07, -0.16), pixel) * 0.065;
  wave.xy *= breeze * (1.0 - 0.20 * roughness);
  vec3 normal = normalize(vec3(-wave.x, 1.0, -wave.y));
  vec3 reflected = reflect(ray, normal);
  vec2 direction = reflected.xy / reflected.z;
  direction.y = abs(direction.y);

  float blur = 4.6 + roughness * 1.15;
  vec3 mirrored = landscape(direction, vec3(eye.x, -eye.y, eye.z), blur);
  float glow = exp(-square(direction.x * 3.7));
  vec3 haze = mix(vec3(0.62, 0.71, 0.76), vec3(1.0, 0.84, 0.655), glow);
  float fog = (0.60 + 0.27 * roughness) * exp(-square(direction.y * 6.5));
  mirrored = mix(mirrored, haze, fog);
  mirrored += vec3(0.085, 0.082, 0.07) * exp(-square(direction.y * 3.9));
  float facing = clamp(dot(-normalize(ray), normal), 0.0, 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
  vec3 scatter = vec3(0.087, 0.246, 0.319);
  vec3 water = sqrt(mix(scatter * scatter, mirrored * mirrored, fresnel));

  vec2 delta = direction - sun;
  float spread = 0.010 + 0.004 * roughness;
  delta.y *= 0.158;
  float sparkle = 1.95 / square(1.0 + dot(delta, delta) / square(spread));
  sparkle *= 1.0 - 0.94 * smoothstep(0.04, 1.40, footprint);
  float path = 0.086 * exp(-square(delta.x * 18.0) - square(delta.y * 22.0));
  return water + (sparkle + path) * vec3(1.0, 0.845, 0.66);
}

void main() {
  float aspect = resolution.x / resolution.y;
  vec2 screen = (gl_FragCoord.xy - resolution * 0.5) / resolution.y;
  vec2 axis = screen * min(0.945, 2.19 / aspect);
  float takeoff = exp(-time * 0.23);
  float pitch = 0.027 - 0.024 * takeoff + 0.008 * sin(time * 0.26);
  float yaw = 0.014 * sin(time * 0.154);
  vec3 ray = vec3(axis.x + yaw, axis.y + pitch, 1.0 - axis.y * pitch - axis.x * yaw);
  ray /= ray.z;

  float travel = time * 3.15;
  vec3 eye = vec3(2.5 * sin(time * 0.135), 2.50 + 1.95 * takeoff + 0.28 * sin(time * 0.4), travel / (1.0 + travel / 168.0));
  float lod = max(0.0, log2(1550.0 / resolution.y));
  vec3 radiance;
  if (ray.y < 0.0) {
    vec3 surface = lake(ray, eye, travel);
    vec3 bank = ridge(surface, ray.xy, eye, 970.0, 0.75, lod);
    radiance = ridge(bank, ray.xy, eye, 272.0, 1.0, lod);
  } else {
    radiance = landscape(ray.xy, eye, lod);
  }
  radiance = mist(radiance, ray.xy, eye);

  float radius = length(ray.xy - sun);
  float bloom = 0.15 * exp(-radius * 7.0) + 0.27 * exp(-radius * 33.0);
  float disk = 1.0 - smoothstep(0.0108, 0.012, radius);
  radiance += sunlight * bloom;
  vec3 excess = max(radiance - 0.87, vec3(0.0));
  radiance = min(radiance, vec3(0.87)) + 0.13 * (1.0 - exp(-excess * 8.0));
  radiance = mix(radiance, vec3(1.0, 1.0, 0.98), disk);
  radiance = (radiance - 0.5) * vec3(1.047, 1.04, 1.01) + vec3(0.485, 0.49, 0.514);
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.005837))));
  color = vec4(radiance + (grain - 0.5) * 0.011, 1.0);
}`;
