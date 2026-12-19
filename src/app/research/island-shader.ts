export const cameraUniforms = `
uniform vec2 resolution;
uniform float time;
uniform float lens;
uniform mat3 basis;
uniform vec3 eye;
`;

export const islandVertex = `#version 300 es
precision highp float;
${cameraUniforms}
uniform sampler2D canopy;
uniform bool reflection;
out vec2 uv;
out float height;
out float footprint;
out float coverage;
out float distanceToEye;

void main() {
  // Reconstruct the same forest from a calibrated oblique depth map in both passes.
  uv = (vec2(gl_VertexID, gl_InstanceID + 240) + 0.5) / 1024.0;
  vec3 sampleData = texelFetch(canopy, ivec2(gl_VertexID, gl_InstanceID + 240), 0).rgb;
  coverage = sampleData.g;
  if (coverage < 0.03) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 1.0;
    return;
  }

  vec2 frame = (uv - 0.5) * vec2(1.17, -1.17);
  vec3 forward = normalize(vec3(sin(-0.29) * 197.0, -214.0, cos(-0.29) * 197.0));
  vec3 right = vec3(cos(-0.29), 0.0, -sin(-0.29));
  vec3 origin = vec3(0.0, 8.0, 0.0) - forward * length(vec2(197.0, 214.0));
  vec3 ray = forward + right * frame.x + cross(forward, right) * frame.y;
  height = sampleData.r * 60.0;
  vec3 world = origin + ray * (height - origin.y) / ray.y;
  float crown = textureLod(canopy,uv,3.25).r;
  float flex = smoothstep(0.07, 0.57, crown) * smoothstep(1.0, 9.5, height);
  float phase = dot(uv, vec2(14.2, 8.73));
  float gust = sin(time * 1.64 - phase) + 0.39 * sin(2.26 * time - phase * 1.31);
  float rustle = sin(4.2 * time + uv.y * 91.0 - uv.x * 50.0);
  world.xz += flex * vec2(1.23 * gust + 0.14 * rustle, 0.53 * sin(time * 1.46 - phase) + 0.32 * gust);
  if (reflection) world.y *= -1.0;
  vec3 v = (world - eye) * basis;
  distanceToEye = length(v);
  vec2 projected = v.xy * 2.0 / lens;
  footprint = mix(1.03,0.84,smoothstep(12.0,144.0,eye.y)) * resolution.y / (lens * v.z);
  gl_PointSize = max(1.3, footprint) * (reflection ? 1.5 : 1.0);
  gl_Position = vec4(projected.x * resolution.y / resolution.x, projected.y, v.z - 2.0, v.z);
}`;

export const islandFragment = `#version 300 es
precision highp float;
${cameraUniforms}
uniform sampler2D grove;
uniform bool reflection;
in vec2 uv;
in float height;
in float coverage;
in float footprint;
in float distanceToEye;
out vec4 color;

void main() {
  vec2 q = gl_PointCoord - 0.5;
  if (dot(q,q) > 0.25) discard;
  if (reflection) q.y = -q.y;
  vec2 coord = uv + q * 0.00195;
  float lod = max(0.0, log2(2.42 / footprint)) + 0.62 * (1.0-smoothstep(8.0,145.0,eye.y));
  vec3 detail = textureLod(grove, coord, lod).rgb;
  vec3 soft = textureLod(grove, coord, lod + 1.4).rgb;
  detail += (detail - soft) * 0.23;
  float level = smoothstep(12.0, 147.0, eye.y);
  float shore = smoothstep(-0.069,-0.008,detail.r-detail.b);
  float base = smoothstep(1.2, 4.1, height);
  float alpha = smoothstep(0.32,0.98,coverage) * max(base, shore);
  if(!reflection) alpha *= 1.0-smoothstep(0.159,0.263,dot(q,q));
  if (alpha < 0.09) discard;
  float mist = max(0.029, 1.0 - exp(-distanceToEye * 0.00023));
  mist += (1.0 - level) * exp(-height * 0.098) * 0.085;
  if(reflection) detail*=alpha;
  color = vec4(mix(detail, vec3(0.64,0.75,0.81), mist), alpha);
}`;
