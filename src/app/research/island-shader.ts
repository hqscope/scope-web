export const cameraUniforms = `
uniform vec2 resolution;
uniform float time;
uniform float lens;
uniform mat3 basis;
uniform vec3 eye;
uniform sampler2D island;
const float span = 256.0;

vec3 sunProjection(vec3 p) {
  return vec3((p.xz + p.y * vec2(1.52, -0.58)) / 420.0 + 0.5, 0.94 - p.y / 80.0);
}
`;

export const shadow = `
uniform highp sampler2DShadow shade;
float sunlight(vec3 position) {
  vec3 uv = sunProjection(position);
  if (max(abs(uv.x - 0.5), abs(uv.y - 0.5)) > 0.499) return 1.0;
  uv.z -= 0.0035;
  return 0.25 * (texture(shade, uv + vec3(0.00024,0.00012,0.0))
    + texture(shade, uv + vec3(-0.00024,-0.00012,0.0))
    + texture(shade, uv + vec3(-0.00012,0.00024,0.0))
    + texture(shade, uv + vec3(0.00012,-0.00024,0.0)));
}
`;

export const islandVertex = `#version 300 es
precision highp float;
${cameraUniforms}
uniform sampler2D relief;
uniform bool forest;
uniform bool shadowPass;
out vec2 uv;
out vec3 world;
out vec3 tint;
flat out int material;

vec3 randomSeed(float id) {
  vec3 p = fract(id * vec3(0.1031, 0.11369, 0.13787));
  p += dot(p, p.yzx + 19.19);
  return fract((p.xxy + p.yzz) * p.zyx);
}

void conifer(vec3 seed, float height) {
  int limb = gl_VertexID / 6;
  int i = gl_VertexID % 6;
  vec2 corner = vec2(i == 1 || i == 4 || i == 5, i == 2 || i == 3 || i == 5);
  float n = float(limb);
  vec3 variation = randomSeed(137.0 * seed.x + n * 1.7);
  float angle = seed.y * 6.28 + n * 2.39996 + variation.z * 0.82;
  vec2 radial = vec2(cos(angle), sin(angle));
  vec2 side = vec2(radial.y, -radial.x);

  if (limb < 2) {
    material = 1;
    world.xz += radial * (corner.x - 0.5) * height * mix(0.039, 0.002, corner.y);
    world.y += corner.y * height - 0.25;
    tint = vec3(0.22, 0.15, 0.092) * (0.82 + 0.23 * seed.x);
    return;
  }

  material = 2;
  float t = (n - 2.0 + variation.x) / 72.0;
  float h = mix(0.08 + 0.21 * seed.y, 1.0, t);
  float length = height * (0.146 + 0.093 * seed.x) * (0.70 + 0.52 * variation.y)
      * (0.067 + pow(1.0 - t, 0.66) * smoothstep(-0.25, 0.10, t));
  float across = (corner.y - 0.5) * length * 0.85;
  float outward = corner.x * length;
  world.xz += radial * outward + side * across * 0.89;
  world.y += h * height - outward * (0.15 + 0.53 * variation.x)
          + across * (variation.z - 0.5) * 1.64;
  int index = limb % 4;
  uv = (vec2(index % 2, index / 2) + corner) * 0.5;

  float shade = 0.68 + 0.32 * h + 0.21 * corner.x + 0.13 * variation.y;
  tint = mix(vec3(0.60, 0.83, 0.81), vec3(1.02, 1.0, 0.85), seed.x) * shade;
}

void main() {
  vec3 seed = randomSeed(float(gl_InstanceID));
  vec2 grid = forest
    ? (vec2(gl_InstanceID % 43, gl_InstanceID / 43) + seed.xy) / 43.0
    : vec2(gl_VertexID / 2, gl_InstanceID + gl_VertexID % 2) / span;
  vec3 terrain = textureLod(relief, grid, 2.0).rgb;
  world = vec3(grid.x - 0.5, 0.0, 0.5 - grid.y) * span;
  float hill = exp(-dot(world.xz, world.xz) * 0.00022);
  world.y = terrain.r * 4.2 + terrain.b * 1.3 + hill * 13.0 * textureLod(relief, grid, 4.0).r - 0.86;
  uv = grid;
  material = 0;
  tint = vec3(1.0);
  if (forest) {
    if (terrain.g < 0.17 + seed.z * 0.32) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    float cluster = 0.67 + 0.28 * hill + 0.21 * cos(17.0 * grid.x) + 0.15 * sin(28.0 * grid.y);
    float size = (12.0 + 25.0 * seed.z * seed.z) * (0.45 + terrain.g * 0.58) * cluster;
    conifer(seed, size);
  }
  if (shadowPass) {
    gl_Position = vec4(sunProjection(world) * 2.0 - 1.0, 1.0);
  } else {
    vec3 view = (world - eye) * basis;
    vec2 projected = 2.0 * view.xy / lens;
    projected.x *= resolution.y / resolution.x;
    gl_Position = vec4(projected, view.z - 2.0, view.z);
  }
}`;

export const islandFragment = `#version 300 es
precision highp float;
${cameraUniforms}
${shadow}
uniform sampler2D branches;
uniform sampler2D relief;
uniform bool shadowPass;
in vec2 uv;
in vec3 tint;
in vec3 world;
flat in int material;
out vec4 color;

void main() {
  vec3 rgb = tint;
  if (material == 2) {
    vec3 leaf = texture(branches, uv, -0.74).rgb;
    if (leaf.b > 0.67) discard;
    rgb *= max((leaf - leaf.b * 0.91) / max(0.4, 1.0 - leaf.b), vec3(0.052, 0.10, 0.045));
  } else if (material == 0) {
    vec3 info = texture(relief, uv).rgb;
    if (world.y < 0.0) discard;
    vec3 ground = texture(island, uv, -0.4).rgb;
    rgb = mix(ground, vec3(0.15, 0.19, 0.10), 0.72 * info.g);
  }
  if (shadowPass) return;
  vec3 ambient = vec3(0.34,0.47,0.58);
  vec3 sun = vec3(1.06, 0.73, 0.43);
  float direct = sunlight(world);
  if (material == 2) {
    vec3 spruce = mix(vec3(dot(rgb, vec3(0.24,0.64,0.12))), rgb, 0.54);
    rgb = spruce * mix(vec3(0.62, 0.77, 0.95), vec3(0.91,0.97,0.85), direct);
  }
  rgb *= ambient + sun * direct;
  rgb += vec3(0.007,0.013,0.021) * (1.0 - direct);
  color = vec4(rgb, length(world - eye) / 1200.0);
}`;
