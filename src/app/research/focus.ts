import { smooth } from "./camera";
import { linkInBackground } from "./program";

const vertex = `#version 300 es
uniform float plane;
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.0*corner-1.0,1.-4./plane,1.0);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D scene;
uniform vec2 resolution;
uniform float aperture;
uniform float weight;
out vec4 color;
void main() {
  vec2 uv=gl_FragCoord.xy/resolution;
  vec3 source=texture(scene,uv).rgb;
  vec3 light=source;
  if (aperture>0.) {
    vec2 tap=vec2(.955,.296);
    vec3 sum=source*source;
    float total=1.;
    for(int i=1;i<=12;++i) {
      tap=mat2(-.73737,.67549,-.67549,-.73737)*tap;
      vec2 offset=tap*sqrt(float(i)/12.)*aperture;
      vec3 s=texture(scene,uv+offset/resolution).rgb;
      float strength=1.+3.2*smoothstep(.69,.95,max(s.r,s.b));
      sum+=s*s*strength;
      total+=strength;
    }
    light=sqrt(sum/total);
  }
  vec2 edge=uv-.5;
  float luminance=dot(light,vec3(.22,.71,.07));
  light=mix(vec3(luminance),light,.915);
  light=light*light*(3.-2.*light)*.39 + .61*light;
  light=vec3(.013,.022,.036)+light*vec3(.985,.965,.924);
  light*=1.-.45*dot(edge,edge);
  color=vec4(mix(source,light,weight),1.);
}`;

// Draw both sides of the focus plane against the preserved campus depth.
export async function createFocus(
  gl: WebGL2RenderingContext,
  signal: AbortSignal,
) {
  const program = await linkInBackground(gl, vertex, fragment, signal);
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const unit = 14;
  const map = gl.createTexture();
  let width = 0,
    height = 0;
  gl.uniform1i(uniform("scene"), unit);
  const plane = uniform("plane"),
    resolution = uniform("resolution"),
    aperture = uniform("aperture"),
    weight = uniform("weight");
  return {
    draw(t: number, depth: number) {
      if (t <= 0.06) return;
      const { drawingBufferWidth: w, drawingBufferHeight: h } = gl;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, map);
      if (w !== width || h !== height) {
        width = w;
        height = h;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, w, h, 0);
      } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
      gl.useProgram(program);
      gl.uniform1f(plane, depth + 18);
      gl.uniform2f(resolution, w, h);
      gl.uniform1f(weight, smooth(0.06, 0.52, t));
      const blur = (0.094 * h) / depth;
      if (blur > 0.58) {
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(false);
        gl.depthFunc(gl.GEQUAL);
      }
      gl.uniform1f(aperture, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (blur <= 0.58) return;
      gl.depthFunc(gl.LESS);
      gl.uniform1f(aperture, blur * smooth(0.58, 1.3, blur));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST);
    },
    dispose() {
      gl.deleteTexture(map);
      gl.deleteProgram(program);
    },
  };
}
