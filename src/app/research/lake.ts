import { camera } from "./camera";
import { islandFragment, islandVertex } from "./island-shader";
import { fragment, vertex } from "./lake-shader";
import island from "./island.webp";
import relief from "./relief.webp";
import skyMap from "./sky.webp";
import branches from "./branches.webp";
import cloudscape from "./clouds.webp";
import orbit from "./orbit.webp";
import waves from "./waves.webp";

const textures = { waves, skyMap, island, relief, branches, cloudscape, orbit };

export async function loadTextures() {
  return Promise.all(
    Object.entries(textures).map(async ([name, asset]) => {
      const image = new Image();
      image.src = asset.src;
      await image.decode();
      return { name, image };
    }),
  );
}

function compile(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const program = gl.createProgram();
  function attach(type: number, source: string) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Could not allocate a scene shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vert);
  attach(gl.FRAGMENT_SHADER, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Scene shader failed to link: ${message}`);
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  Object.keys(textures).forEach((name, index) =>
    gl.uniform1i(uniform(name), index),
  );
  gl.uniform1i(uniform("landscape"), Object.keys(textures).length);
  gl.uniform1i(uniform("shade"), Object.keys(textures).length + 1);
  const resolution = uniform("resolution");
  const eye = uniform("eye");
  const basis = uniform("basis");
  const lens = uniform("lens");
  const ascent = uniform("ascent");
  const time = uniform("time");
  return {
    forest: uniform("forest"),
    shadowPass: uniform("shadowPass"),
    use(seconds: number, shot: ReturnType<typeof camera>, launch = 0) {
      gl.useProgram(program);
      gl.uniform2f(resolution, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform3fv(eye, shot.eye);
      gl.uniformMatrix3fv(basis, false, shot.basis);
      gl.uniform1f(lens, shot.lens);
      gl.uniform1f(time, seconds);
      gl.uniform1f(ascent, launch);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}

export function createLake(
  gl: WebGL2RenderingContext,
  assets: Awaited<ReturnType<typeof loadTextures>>,
) {
  const land = compile(gl, islandVertex, islandFragment);
  const water = compile(gl, vertex, fragment);

  const maps = assets.map(({ name, image }, index) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const wrap =
      name === "waves"
        ? gl.REPEAT
        : name === "skyMap"
          ? gl.MIRRORED_REPEAT
          : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_WRAP_T,
      name === "waves" ? gl.REPEAT : gl.CLAMP_TO_EDGE,
    );
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  });

  function drawIsland() {
    gl.uniform1i(land.forest, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 514, 256);
    gl.uniform1i(land.forest, 1);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 74 * 6, 43 * 43);
  }

  const shadow = gl.createTexture();
  const sun = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0 + maps.length + 1);
  gl.bindTexture(gl.TEXTURE_2D, shadow);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_COMPARE_MODE,
    gl.COMPARE_REF_TO_TEXTURE,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sun);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.TEXTURE_2D,
    shadow,
    0,
  );
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.viewport(0, 0, 2048, 2048);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  land.use(0, camera(0, 0, 1));
  gl.uniform1i(land.shadowPass, 1);
  drawIsland();
  gl.uniform1i(land.shadowPass, 0);
  gl.deleteFramebuffer(sun);
  gl.bindTexture(gl.TEXTURE_2D, shadow);

  // The first pass stores the island and its distance from the camera.
  // The water pass also samples it along reflected rays.
  const target = gl.createFramebuffer();
  const depth = gl.createRenderbuffer();
  const landscape = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + maps.length);
  gl.bindTexture(gl.TEXTURE_2D, landscape);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    landscape,
    0,
  );
  gl.framebufferRenderbuffer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.RENDERBUFFER,
    depth,
  );
  let width = 0;
  let height = 0;

  return {
    draw(seconds: number, progress: number, launch = 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      if (
        width !== gl.drawingBufferWidth ||
        height !== gl.drawingBufferHeight
      ) {
        width = gl.drawingBufferWidth;
        height = gl.drawingBufferHeight;
        gl.viewport(0, 0, width, height);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          width,
          height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
        gl.renderbufferStorage(
          gl.RENDERBUFFER,
          gl.DEPTH_COMPONENT24,
          width,
          height,
        );
      }
      const shot = camera(seconds, progress, width / height, launch);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      land.use(seconds, shot);
      if (launch < 2.2) drawIsland();
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      water.use(seconds, shot, launch);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteFramebuffer(target);
      gl.deleteRenderbuffer(depth);
      gl.deleteTexture(landscape);
      gl.deleteTexture(shadow);
      maps.forEach((texture) => gl.deleteTexture(texture));
      gl.useProgram(null);
      water.dispose();
      land.dispose();
    },
  };
}
