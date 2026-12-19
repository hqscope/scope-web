import { neighborhood } from "./neighborhood";
import type { CityGeometry } from "./city-mesh";
import type { CampusCamera } from "./campus-camera";
import { cityFragment, cityVertex } from "./city-shader";
import { link, type Surface } from "./program";

// Layers 0–1 and 3–7 use ambientCG CC0 Facade018A–019A and 021A–025A, with gloss in alpha.
// Layer 2 contains four branch clusters, packed as tangent normal, occlusion and coverage.
function acquireMaterials(gl: WebGL2RenderingContext, image: Surface) {
  const texture = gl.createTexture();
  if (!texture) throw new Error("Could not allocate architectural materials");
  const target = gl.TEXTURE_2D_ARRAY;
  const size = image.width;
  const layers = image.height / size;
  gl.bindTexture(target, texture);
  gl.texStorage3D(
    target,
    1 + Math.floor(Math.log2(size)),
    gl.RGBA8,
    size,
    size,
    layers,
  );
  gl.texSubImage3D(
    target,
    0,
    0,
    0,
    0,
    size,
    size,
    layers,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    image,
  );
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(target);
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  if (anisotropy)
    gl.texParameterf(
      target,
      anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(4, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
    );
  return texture;
}

export function createCity(
  gl: WebGL2RenderingContext,
  geometry: CityGeometry,
  rock: Surface,
  detail: Surface,
  materials: Surface,
  blocks: number[],
) {
  const program = link(gl, cityVertex, cityFragment);
  const streets=neighborhood(gl,blocks);
  const { mesh } = geometry;
  const vao = gl.createVertexArray(),
    buffer = gl.createBuffer(),
    elements = gl.createBuffer();
  const map = gl.createTexture(),
    shadow = gl.createTexture(),
    light = gl.createFramebuffer();
  const location = (name: string) => gl.getUniformLocation(program, name);
  const pass = location("pass"),
    eye = location("eye"),
    optics = location("lens"),
    camera = location("camera"),
    resolution = location("resolution"),
    clock = location("clock");
  const groundUnit = gl.TEXTURE0 + 11,
    shadowUnit = gl.TEXTURE0 + 12;
  const granite = gl.createTexture();
  if (!granite || !map || !shadow || !light || !vao || !buffer || !elements)
    throw new Error("Could not allocate campus geometry");
  const stoneUnit = gl.TEXTURE0 + 13;
  const shadowSize = 2048;

  const prevVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING),
    prevBuffer = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
  const prevTarget = gl.getParameter(gl.FRAMEBUFFER_BINDING),
    prevViewport = gl.getParameter(gl.VIEWPORT);
  const prevProgram = gl.getParameter(gl.CURRENT_PROGRAM),
    prevTexture = gl.getParameter(gl.ACTIVE_TEXTURE);
  const depth = gl.isEnabled(gl.DEPTH_TEST);

  gl.useProgram(program);
  const surfaceUnit = gl.TEXTURE0 + 7;
  gl.activeTexture(surfaceUnit);
  let oldMaterials = gl.getParameter(gl.TEXTURE_BINDING_2D_ARRAY);
  const tiles = acquireMaterials(gl, materials);
  gl.uniform1i(location("tiles"), 7);
  gl.uniform1i(location("localMap"), 8);
  gl.uniform1i(location("heightMap"),10);
  gl.uniform1i(location("map"), 11);
  gl.uniform1i(location("skyMap"), 1);
  gl.uniform1i(location("shade"), 12);
  gl.uniform1i(location("graniteMap"), 13);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);

  gl.activeTexture(stoneUnit);
  let oldStone = gl.getParameter(gl.TEXTURE_BINDING_2D);

  gl.bindTexture(gl.TEXTURE_2D, granite);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rock);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(groundUnit);
  let oldMap = gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, detail);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(shadowUnit);
  let oldShadow = gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D, shadow);
  gl.texStorage2D(
    gl.TEXTURE_2D,
    1,
    gl.DEPTH_COMPONENT24,
    shadowSize,
    shadowSize,
  );
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_COMPARE_MODE,
    gl.COMPARE_REF_TO_TEXTURE,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, light);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.TEXTURE_2D,
    shadow,
    0,
  );
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.viewport(0, 0, shadowSize, shadowSize);
  const triangles = mesh.indices.length,
    foliage = mesh.foliage,
    leaves = mesh.vertices.length / 5 - foliage;
  function drawModels() {
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, triangles, gl.UNSIGNED_INT, 0);
    gl.drawArrays(gl.POINTS, foliage, leaves);
  }
  gl.uniform1i(pass, 0);
  drawModels();
  gl.bindFramebuffer(gl.FRAMEBUFFER, prevTarget);
  gl.deleteFramebuffer(light);
  gl.viewport(
    prevViewport[0],
    prevViewport[1],
    prevViewport[2],
    prevViewport[3],
  );
  gl.bindBuffer(gl.ARRAY_BUFFER, prevBuffer);

  function restore(
    lastProgram: WebGLProgram | null,
    lastVao: WebGLVertexArrayObject | null,
    lastActive: number,
    hadDepth: boolean,
  ) {
    gl.activeTexture(groundUnit);
    gl.bindTexture(gl.TEXTURE_2D, oldMap);
    gl.activeTexture(shadowUnit);
    gl.bindTexture(gl.TEXTURE_2D, oldShadow);

    gl.activeTexture(stoneUnit);
    gl.bindTexture(gl.TEXTURE_2D, oldStone);

    gl.activeTexture(surfaceUnit);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, oldMaterials);
    gl.activeTexture(lastActive);
    gl.bindVertexArray(lastVao);
    gl.useProgram(lastProgram);
    if (!hadDepth) gl.disable(gl.DEPTH_TEST);
  }
  restore(prevProgram, prevVao, prevTexture, depth);

  return {
    tiles,
    draw(view: CampusCamera, seconds: number) {
      const lastProgram = gl.getParameter(gl.CURRENT_PROGRAM),
        lastVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
      const lastActive = gl.getParameter(gl.ACTIVE_TEXTURE),
        hadDepth = gl.isEnabled(gl.DEPTH_TEST);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.activeTexture(surfaceUnit);
      oldMaterials = gl.getParameter(gl.TEXTURE_BINDING_2D_ARRAY);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tiles);
      gl.activeTexture(groundUnit);
      oldMap = gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.bindTexture(gl.TEXTURE_2D, map);

      gl.activeTexture(stoneUnit);
      oldStone = gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.bindTexture(gl.TEXTURE_2D, granite);
      gl.activeTexture(shadowUnit);
      oldShadow = gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.bindTexture(gl.TEXTURE_2D, shadow);
      const { sin, cos } = Math;
      const { range, height, pitch, azimuth, bank } = view;
      const sa = sin(azimuth),
        ca = cos(azimuth),
        c = cos(pitch),
        s = sin(pitch),
        cb = cos(bank),
        sb = sin(bank);
      const ex = view.focusX - range * sa;
      const ey = view.focusY - range * ca;
      const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
      const lens = view.lens;
      gl.uniform1f(optics, lens);
      gl.uniform3f(eye, ex, ey, height);
      gl.uniformMatrix3fv(camera, false, [
        ca * cb + sa * s * sb,
        -sa * cb + ca * s * sb,
        c * sb,
        sa * s * cb - ca * sb,
        ca * s * cb + sa * sb,
        c * cb,
        sa * c,
        ca * c,
        -s,
      ]);
      gl.uniform1f(clock, seconds);
      gl.uniform2f(resolution, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform1i(pass, 2);
      gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.uniform1i(pass, 1);
      drawModels();
      gl.uniform1i(pass,3);
      gl.bindVertexArray(null);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,1026,512);
      streets.draw(pass);
      restore(lastProgram, lastVao, lastActive, hadDepth);

      const project = (east: number, north: number, altitude: number) => {
        const dx = east - ex,
          dy = north - ey,
          dz = altitude - height;
        const lateral = dx * ca - dy * sa,
          forward = dx * sa + dy * ca;
        const depth = forward * c - dz * s;
        const up = forward * s + dz * c;
        return {
          x: 0.5 + (lateral * cb + up * sb) / (aspect * depth * lens),
          y: 0.5 - (up * cb - lateral * sb) / (depth * lens),
          depth,
        };
      };
      const opening = project(5.45, 0, 66.3);
      const bell = project(-1.7, 0, 65.25);
      return {
        ...opening,
        size: 11.7 / (aspect * opening.depth * lens),
        x2: bell.x,
        y2: bell.y,
        depth2: bell.depth,
      };
    },
    dispose() {
      streets.dispose();
      gl.deleteTexture(tiles);
      gl.deleteTexture(map);
      gl.deleteTexture(shadow);
      gl.deleteTexture(granite);
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(elements);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
