import { stadiumField } from "./stadium";
import { neighborhood } from "./neighborhood";
import type { CityGeometry } from "./city-mesh";
import type { CampusCamera } from "./campus-camera";
import { cityFragment, cityVertex } from "./city-shader";
import { link, shadowMap, sharpen, type Surface } from "./program";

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
  sharpen(gl, target);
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
  const streets = neighborhood(gl, blocks);
  const { mesh } = geometry;
  const vao = gl.createVertexArray(),
    buffer = gl.createBuffer(),
    elements = gl.createBuffer();
  const map = gl.createTexture(),
    granite = gl.createTexture(),
    field = gl.createTexture();
  if (!granite || !field || !map || !vao || !buffer || !elements)
    throw new Error("Could not allocate campus geometry");
  const location = (name: string) => gl.getUniformLocation(program, name);
  const pass = location("pass"),
    eye = location("eye"),
    optics = location("lens"),
    camera = location("camera"),
    resolution = location("resolution"),
    clock = location("clock");
  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0 + 15);
  gl.bindTexture(gl.TEXTURE_2D, field);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    stadiumField(),
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(location("turf"), 15);
  gl.activeTexture(gl.TEXTURE0 + 7);
  const tiles = acquireMaterials(gl, materials);
  gl.uniform1i(location("tiles"), 7);
  gl.uniform1i(location("localMap"), 8);
  gl.uniform1i(location("heightMap"), 10);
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

  gl.activeTexture(gl.TEXTURE0 + 13);
  gl.bindTexture(gl.TEXTURE_2D, granite);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rock);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE0 + 11);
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
  sharpen(gl, gl.TEXTURE_2D);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  const triangles = mesh.indices.length,
    foliage = mesh.foliage,
    leaves = mesh.vertices.length / 5 - foliage;
  function drawModels() {
    gl.bindVertexArray(vao);
    gl.drawElements(gl.TRIANGLES, triangles, gl.UNSIGNED_INT, 0);
    gl.drawArrays(gl.POINTS, foliage, leaves);
  }
  gl.uniform1i(pass, 0);
  const shadow = shadowMap(gl, 12, 2048, drawModels);
  gl.bindVertexArray(null);

  return {
    draw(view: CampusCamera, seconds: number) {
      gl.useProgram(program);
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
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(pass, 1);
      drawModels();
      gl.uniform1i(pass, 3);
      gl.bindVertexArray(null);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 1026, 512);
      streets.draw(pass);
      gl.disable(gl.DEPTH_TEST);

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
      gl.deleteTexture(field);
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
