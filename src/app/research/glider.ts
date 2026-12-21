import { smooth, interpolate } from "./camera";

import {
  launchDuration,
  type belfry,
  type CampusCamera,
} from "./campus-camera";
import { sunlight } from "./daylight";
export const sheetWidth = 0.74;

export type Sheet = { bounds: DOMRect; print: HTMLCanvasElement };

type Opening = ReturnType<typeof belfry> & { approach: number };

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

// Camera-relative center, length, pitch, yaw and roll. The glider leads the camera into each turn.
const sweep = [
  [2.15, 0, 0.5, 1, 0.76, 0, -0.06],
  [2.78, -0.06, 0.431, 0.679, 1.083, -0.213, 0.301],
  [3.61, -0.132, 0.49, 0.424, 1.182, 0.012, -0.137],
  [4.82, 0.018, 0.585, 0.367, 1.228, 0.26, -0.44],
  [5.68, 0.153, 0.541, 0.403, 1.094, 0.04, 0.048],
  [6.78, 0.083, 0.471, 0.354, 1.204, -0.301, 0.501],
  [8.11, -0.189, 0.594, 0.337, 1.081, -0.105, 0.082],
  [8.98, -0.219, 0.544, 0.386, 1.161, 0.184, -0.379],
  [10.06, -0.143, 0.463, 0.379, 1.233, 0.196, -0.16],
  [11.18, -0.051, 0.483, 0.283, 1.155, 0.067, 0.115],
  [launchDuration, 0, 0.5, 0.239, 1.35, 0, 0.018],
];

function foldPaper(t: number, pitch: number, yaw: number, roll: number) {
  const shut = smooth(1.46, 1.99, t);
  const open = smooth(1.87, 2.43, t);
  const lift = smooth(2.18, 3.45, t);
  const spine = 1.45 * shut - 0.025 * open;
  const wing =
    (1.354 + (0.031 * sin(t * 5.41) + 0.012 * sin(t * 12.35)) * lift) * open +
    0.083 * sin(PI * open);
  const bank =
    0.19 * sin(t * 3.5) * (1 - shut) + 0.64 * shut + (roll - 0.64) * open;
  const angle = 0.23 * smooth(0, 1, t) + (pitch - 0.23) * shut;
  const heading = (-0.16 * sin(t * 2.3) + 0.14 * shut) * (1 - open);
  function orient([x, y, z]: Point) {
    const across = x * cos(bank) - z * sin(bank);
    const depth = z * cos(bank) + x * sin(bank);
    const down = (y - 0.5) * cos(angle) - depth * sin(angle);
    const back = (y - 0.5) * sin(angle) + depth * cos(angle);
    const right = across * cos(yaw) - back * sin(yaw);
    return [
      right * cos(heading) - down * sin(heading),
      down * cos(heading) + right * sin(heading),
      back * cos(yaw) + across * sin(yaw),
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
    if (a > keel + 1e-6) {
      const flex = side * lift * (0.015 * sin(t * 8.1) + 0.024 * roll);
      p = hinge(p, keel, -wing - flex);
    }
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
uniform float perspective;
out vec3 position;
out vec2 sheet;
void main() {
  position = points[gl_VertexID];
  sheet = paper[gl_VertexID];
  float w = 1.0 - position.z * perspective;
  float z = -position.z * 0.54;
  if (distanceToEye > 0.0) {
    z = w - 4.0 / distanceToEye;
  }
  gl_Position = vec4(framing.xy * w + position.xy * framing.zw, z, w);
}`;

export const paperFragment = `#version 300 es
precision highp float;
uniform vec3 points[${count}];
${sunlight}
uniform mat3 flight;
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
  float airborne = smoothstep(2.22,3.15,ascent);
  vec3 lamp=normalize(vec3(-.63,-.71,.94));
  vec3 skyward=normalize(mix(vec3(0.,-1.,0.),(vec3(0.,0.,1.)*flight)*vec3(1.,-1.,-1.),airborne));
  vec3 solar=normalize((sun*flight)*vec3(1.,-1.,-1.));
  vec3 light=normalize(mix(lamp,solar,airborne));
  float curvature=sin(sheet.y*7.86)*.072;
  n=normalize(n+vec3(position.x*.277,position.y*.19+curvature,.0));
  float direct=max(0.,dot(n,light));
  float shadow=occlusion(light);
  float facing=clamp(.5+.5*dot(n,skyward),0.,1.);
  vec3 ambient=mix(vec3(.235,.296,.362),vec3(.707,.793,.881),facing);
  float rimlight=pow(1.-abs(dot(n,light)),3.);
  float back=max(-dot(n,light),0.);
  float diffuse=(.477*direct+.175*back)*(1.-.88*shadow);
  vec3 bounce=mix(vec3(.124,.094,.074),vec3(.241,.116,.037),airborne);
  vec3 rgb=ambient+diffuse*mix(vec3(.924,.847,.722),amber,airborne);
  rgb+=bounce*(.31+.53*rimlight+.21*position.x);
  rgb-=.051*position.y+.022*position.x;
  float valley=exp(-abs(position.x)*13.)*smoothstep(1.66,2.1,ascent);
  rgb*=1.-.155*airborne*smoothstep(.02,.37,-n.x)-.117*valley;
  float fabric=smoothstep(.78,1.71,ascent);
  rgb*=1.+fabric*(.074*sheet.x-.063*sheet.y);
  rgb+=vec3(.076,.036,.007)*airborne*smoothstep(.01,.32,position.x);
  rgb*=1.-.33*smoothstep(${launchDuration}-.75,${launchDuration}-.2,ascent);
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
  const perspective = gl.getUniformLocation(program, "perspective");
  const distance = gl.getUniformLocation(program, "distanceToEye");
  const ascent = gl.getUniformLocation(program, "ascent");
  const flight = gl.getUniformLocation(program, "flight");

  gl.uniform1i(gl.getUniformLocation(program, "printMap"), unit);
  let print: WebGLTexture | null = null;
  return {
    clear() {
      if (print) gl.deleteTexture(print);
      print = null;
    },
    draw(
      t: number,
      sheet: Sheet,
      width: number,
      height: number,
      duration: number,
      view?: CampusCamera,
      target?: Opening,
    ) {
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
      const [dx, dy, scale, pitch, yaw, roll] = interpolate(sweep, t);
      const breeze = smooth(2.34, 3.16, t) * (1 - smooth(9.4, 11.01, t));
      const lift = 0.009 * sin(t * 3.86) + 0.006 * sin(t * 5.67);
      const span = Math.min(width * 0.86, height);
      const escape = duration < launchDuration ? smooth(2.37, duration, t) : 0;
      let x =
        (origin.left + origin.width / 2) * (1 - gather) +
        gather * (width / 2 + span * (dx + 0.24 * escape));
      let y =
        (origin.top + origin.height / 2) * (1 - gather) +
        gather * height * (dy + breeze * lift - 0.47 * escape);
      let size =
        (origin.width / sheetWidth) * (1 - gather) +
        gather * Math.min(width * 0.88, height * 0.54) * scale * (1 - escape);
      let depth = 0;
      if (target && view) {
        const a = target.approach;
        const align = smooth(0.6, 0.943, a);
        const inside = smooth(0.915, 1, a);
        const aimX = target.x + (target.x2 - target.x) * inside;
        const aimY = target.y + (target.y2 - target.y) * inside;
        x += (width * aimX - x) * align;
        y += (height * aimY - y) * align;
        const focal = height / view.lens;
        const follow = focal / size;
        const arrive = smooth(0.705, 0.913, a) ** 2;
        depth =
          follow +
          (target.depth - follow) * arrive +
          inside * (target.depth2 - target.depth);
        size = focal / depth;
      }
      gl.useProgram(program);
      gl.uniform1f(distance, depth);
      const parallax = depth
        ? 1 / depth
        : (size * (1.11 - 0.238 * smooth(0.65, 1.5, width / height))) / height;
      gl.uniform1f(
        perspective,
        0.57 + (parallax - 0.57) * smooth(1.97, 3.1, t),
      );
      gl.uniform1f(ascent, t);
      gl.uniformMatrix3fv(
        flight,
        false,
        view?.basis ?? [1, 0, 0, 0, 0, 1, 0, 1, 0],
      );
      gl.uniform3fv(
        points,
        foldPaper(
          t,
          pitch + breeze * 0.026 * cos(3.86 * t),
          yaw,
          roll + breeze * 0.034 * sin(t * 6.211),
        ),
      );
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
