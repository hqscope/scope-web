import { smooth } from "./camera";

import { launchDuration } from "./campus-camera";
export const sheetWidth = 0.74;

export type Sheet = { bounds: DOMRect; print: HTMLCanvasElement };

export type Opening = {
  x: number;
  y: number;
  size: number;
  depth: number;
  x2:number;
  y2:number;
  depth2:number;
  approach: number;
};

type Point = [number, number, number];

const { PI, cos, sin } = Math;
const keel = 0.107;
const half = sheetWidth / 2;

// Every crease starts at the nose. Unfold the wing hinge through both
// diagonal folds to find all of its intersections with the sheet's rim.
const angles = [
  0,
  keel,
  Math.atan(half),
  PI / 8,
  PI / 4 - keel,
  PI / 4,
  PI / 4 + keel,
  (3 * PI) / 8,
  PI / 2 - keel,
  PI / 2,
];
const rim = [
  ...angles
    .slice(1)
    .reverse()
    .map((a) => -a),
  ...angles,
].map((angle) => {
  const radius =
    1 / Math.max(Math.cos(angle), Math.abs(Math.sin(angle)) / half);
  return {
    angle: Math.abs(angle),
    x: radius * Math.sin(angle),
    y: radius * Math.cos(angle),
  };
});
const count = rim.length + 1;
const uv = [0, 0, ...rim.flatMap(({ x, y }) => [x, y])];

function hinge([x, y, z]: Point, axis: number, radians: number): Point {
  const a = cos(axis),
    b = sin(axis);
  const distance = x * a - y * b;
  const delta = distance * (cos(radians) - 1) - z * sin(radians);
  return [
    x + a * delta,
    y - b * delta,
    distance * sin(radians) + z * cos(radians),
  ];
}

export function foldPaper(t: number, duration = launchDuration) {
  const shut = smooth(1.46, 1.99, t);
  const open = smooth(1.87, 2.43, t);
  const lift = smooth(2.18, 3.45, t);
  const escape = smooth(duration-1.63, duration-0.09, t);
  const turn = (sin((t-3.22)*1.7)*0.74+sin((t-3.22)*2.9)*0.26) * lift * (1 - escape);
  const settle = sin(PI * open);
  const spine = 1.45 * shut - 0.025 * open;
  const wing = (1.355 + 0.018 * sin(t * 6) * lift) * open + 0.083 * settle;

  const bank =
    0.19 * sin(t * 3.5) * (1 - shut) + 0.64 * shut - 0.7 * open - 0.48 * turn;
  const pitch =
    0.23 * smooth(0, 1, t) +
    0.53 * shut +
    0.27 * lift +
    0.16 * escape +
    0.08 * turn;
  const steering = -cos((t - 3.22) * 1.7) * 0.33 * lift;
  const heading =
    (-0.18 * sin(t * 2.3) + 0.21 * shut - 0.27 * open + steering) *
      (1 - escape);

  function orient([x, y, z]: Point) {
    const across = x * cos(bank) - z * sin(bank);
    const depth = z * cos(bank) + x * sin(bank);
    const down = (y - 0.5) * cos(pitch) - depth * sin(pitch);
    return [
      across * cos(heading) - down * sin(heading),
      down * cos(heading) + across * sin(heading),
      (y - 0.5) * sin(pitch) + depth * cos(pitch),
    ];
  }

  const points = orient([0, 0, 0]);
  for (const { x, y, angle } of rim) {
    const side = x < 0 ? -1 : 1;
    const delay = side < 0 ? 0 : 0.13;
    let p: Point = [Math.abs(x), y, 0];
    let a = angle;
    if (a > PI / 4) {
      p = hinge(p, PI / 4, (PI - 0.009) * smooth(0.12, 0.69, t - delay));
      a = PI / 2 - a;
    }
    if (a > PI / 8) {
      p = hinge(p, PI / 8, (PI - 0.022) * smooth(0.79, 1.38, t - delay));
      a = PI / 4 - a;
    }
    if (a > keel + 1e-6) p = hinge(p, keel, -wing);
    const [u, v, w] = hinge(p, 0, spine);
    points.push(...orient([side * u, v, w]));
  }
  return points;
}

export const paperVertex = `#version 300 es
precision highp float;
uniform vec3 points[${count}];
uniform vec2 paper[${count}];
uniform vec4 framing;
uniform float distanceToEye;
out vec3 position;
out vec2 sheet;
void main() {
  position = points[gl_VertexID];
  sheet = paper[gl_VertexID];
  float w = 1.0 - position.z * 0.57;
  float z = -position.z * 0.54;
  if (distanceToEye > 0.0) {
    w = 1.0 - position.z / distanceToEye;
    z = w - 4.0 / distanceToEye;
  }
  gl_Position = vec4(framing.xy * w + position.xy * framing.zw, z, w);
}`;

export const paperFragment = `#version 300 es
precision highp float;
uniform vec3 points[${count}];
uniform float ascent;
uniform sampler2D printMap;
in vec3 position;
in vec2 sheet;
out vec4 color;

// All facets share the nose. Project a ray from the paper toward the sun
// and soften the occluder's edge in proportion to the gap between layers.
float occlusion(vec3 light) {
  vec3 origin = position - points[0];
  float shadow = 0.0;
  for (int i = 1; i < ${count - 1}; ++i) {
    vec3 a = points[i] - points[0], b = points[i+1] - points[0];
    vec3 n = normalize(cross(a,b));
    float facing = dot(n,light);
    if (abs(facing) < 0.001) continue;
    float gap = -dot(n,origin) / facing;
    if (gap < 0.0001) continue;
    vec3 p = origin + light * gap;
    vec3 edge = vec3(dot(n,cross(normalize(a), p)), dot(n,cross(p,normalize(b))), dot(n,cross(normalize(b-a),p-a)));
    float width = 0.0026 + gap * 0.23;
    vec3 coverage = smoothstep(vec3(-width),vec3(width),edge);
    shadow += coverage.x * coverage.y * coverage.z * smoothstep(0.0001,0.0015,gap);
  }
  return min(shadow,1.0);
}

float random(vec2 p) {
  vec3 v = fract(p.xyx * vec3(0.1031,0.1030,0.0973));
  v += dot(v,v.yzx + 33.33);
  return fract((v.x + v.y) * v.z);
}

void main() {
  vec3 n = normalize(cross(dFdx(position),dFdy(position)));
  if (n.z < 0.0) n *= -1.0;
  float airborne = smoothstep(2.47,3.42,ascent);
  float space = smoothstep(4.62,5.72,ascent);
  vec3 light = normalize(mix(vec3(-0.77,-0.65,0.84),vec3(-0.89,-0.19,-0.64+space*0.43),airborne));
  float curvature = sin(sheet.y * 7.86) * 0.085;
  n = normalize(n + vec3(position.x * 0.34, position.y*0.32+curvature,0.0));
  float direct = max(0.0, dot(n,light));
  float shadow = occlusion(light);
  vec3 ambient = mix(vec3(0.33,0.38,0.42),vec3(0.63,0.725,0.83),0.5 - n.y*0.44);
  ambient *= 1.0 - 0.18*airborne + 0.095*space;
  vec3 sun = vec3(0.63,0.53,0.39);
  vec3 rgb = ambient + sun * (0.11 + 0.85 * direct) * (1.0 - 0.90 * shadow);
  rgb += vec3(0.44,0.27,0.14) * max(0.0,-dot(n,light)) * (1.0-shadow);
  rgb -= 0.055 * position.y + 0.058 * position.x;
  rgb = min(rgb, 0.88 + 0.12 * (1.0-exp(-max(vec3(0.0),rgb-0.88)*8.33)));
  float grain = random(floor(sheet * vec2(1230.0,2050.0))) - 0.5;
  vec2 q = vec2(abs(sheet.x),sheet.y);
  float crease = min(q.x,abs(q.x - q.y*0.1074)) * smoothstep(1.45,2.2,ascent)
    + (1.0 - smoothstep(1.45,2.2,ascent));
  crease = min(crease,abs(q.x-q.y)*0.707 + 1.0-smoothstep(0.19,0.67,ascent));
  crease = min(crease,abs(q.x-q.y*0.4142) + 1.0-smoothstep(0.9,1.35,ascent));
  float ridge = 0.085*exp(-crease*470.0) - 0.07*exp(-crease*84.0);
  float rim = min(0.37-q.x, min(q.y,1.0-q.y));
  rgb += ridge + grain * 0.027 + 0.095 * exp(-rim * 960.0);
  float spine = exp(-q.x*19.0) * smoothstep(1.5,1.95,ascent);
  rgb *= 1.0 - 0.23*spine - 0.068*shadow;
  float ink = texture(printMap,vec2(sheet.x / ${sheetWidth} + 0.5,sheet.y)).a;
  vec3 page = mix(vec3(0.902,0.922,0.929),rgb,smoothstep(0.0,0.20,ascent));
  color = vec4(mix(page,vec3(0.094,0.161,0.188),ink * (gl_FrontFacing ? 1.0 : 0.043)),1.0);
}`;

export function createPaper(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  unit: number,
) {
  gl.useProgram(program);
  gl.uniform2fv(gl.getUniformLocation(program, "paper"), uv);
  const points = gl.getUniformLocation(program, "points");
  const framing = gl.getUniformLocation(program, "framing");
  const distance = gl.getUniformLocation(program, "distanceToEye");
  const ascent = gl.getUniformLocation(program, "ascent");

  gl.uniform1i(gl.getUniformLocation(program, "printMap"), unit);
  let print: WebGLTexture | null = null;
  return {
    clear() {
      if (print) gl.deleteTexture(print);
      print = null;
    },
    draw(t: number, sheet: Sheet, width: number, height: number, duration: number, target?: Opening) {
      const origin = sheet.bounds;
      if (!print) {
        print = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, print);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(
          gl.TEXTURE_2D,
          gl.TEXTURE_MIN_FILTER,
          gl.LINEAR_MIPMAP_LINEAR,
        );
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          sheet.print,
        );
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      const gather = smooth(0, 0.84, t);
      const lift = smooth(2.17, 3.52, t);
      const cruise = smooth(3.22, 5.66, t);
      const escape = target ? 0 : smooth(duration-1.63, duration-0.09, t);
      const turn = (sin((t-3.22)*1.7)*0.74+sin((t-3.22)*2.9)*0.26) * lift * (1 - escape);
      const span = Math.min(width * 0.86, height);
      let x =
        (origin.left + origin.width / 2) * (1 - gather) +
        gather * (width / 2 + span * (0.135 * escape - 0.11 * turn));
      let y =
        (origin.top + origin.height / 2) * (1 - gather) +
        gather * height * (0.5 - 0.056 * turn - 0.31 * escape);
      let size =
        (origin.width / sheetWidth) * (1 - gather) +
        gather *
          Math.min(width * 0.88, height * 0.54) *
          (1 - 0.385 * lift - 0.235 * cruise) *
          (1 - escape);

      let depth = 0;
      if (target) {
        const a = target.approach;
        const align = smooth(0.22,0.909,a);
        const inside = smooth(.934,1,a);
        const aimX=target.x+(target.x2-target.x)*inside;
        const aimY=target.y+(target.y2-target.y)*inside;
        x += (width*aimX-x)*align;
        y += (height*aimY-y)*align + sin(PI*a)*height*0.115*(1-align);
        const focalLength = target.size * width * target.depth / 11.7;
        const follow = focalLength/size;
        const departure = smooth(0.715,0.942,a)**2;
        depth = follow + (Math.min(23,target.depth)-follow)*departure + inside*(target.depth2-target.depth);
        size = focalLength/depth;
      }
      gl.useProgram(program);
      gl.uniform1f(distance,depth);
      gl.uniform1f(ascent, t);
      gl.uniform3fv(points, foldPaper(t,duration));
      gl.uniform4f(
        framing,
        (2 * x) / width - 1,
        1 - (2 * y) / height,
        (2 * size) / width,
        (-2 * size) / height,
      );
      gl.enable(gl.DEPTH_TEST);
      if (!target) gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_FAN, 0, count);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
