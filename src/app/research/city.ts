import { skyUnit } from "./daylight";
import { stadiumField } from "./stadium";
import { neighborhood } from "./neighborhood";
import type { CityGeometry } from "./city-mesh";
import { belfry, type CampusCamera } from "./campus-camera";
import { cityFragment, cityVertex } from "./city-shader";
import { linkInBackground, shadowMap, sharpen, type Surface } from "./program";

// Highest roof or branch in each half-meter cell. The coarser levels measure
// how much sky reaches the street as the sampling radius increases.
function canopyHeight(gl: WebGL2RenderingContext, draw: () => void) {
  const texture = gl.createTexture();
  const target = gl.createFramebuffer();
  if (!texture || !target)
    throw new Error("Could not allocate the height field");
  gl.activeTexture(gl.TEXTURE0 + 18);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 12, gl.R8, 2048, 2048);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  );
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.viewport(0, 0, 2048, 2048);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendEquation(gl.MAX);
  draw();
  gl.blendEquation(gl.FUNC_ADD);
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(target);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.generateMipmap(gl.TEXTURE_2D);
  return texture;
}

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

export async function createCity(
  gl: WebGL2RenderingContext,
  signal: AbortSignal,
  geometry: CityGeometry,
  rock: Surface,
  materials: Surface,
  blocks: number[],
) {
  const program = await linkInBackground(gl, cityVertex, cityFragment, signal);
  const streets = neighborhood(gl, blocks);
  const { mesh } = geometry;
  const vao = gl.createVertexArray(),
    buffer = gl.createBuffer(),
    elements = gl.createBuffer();
  const granite = gl.createTexture(),
    field = gl.createTexture();
  if (!granite || !field || !vao || !buffer || !elements)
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
  gl.uniform1i(location("regionalMap"), 8);
  gl.uniform1i(location("localMap"), 17);
  gl.uniform1i(location("heightMap"), 10);
  gl.uniform1i(location("map"), 11);
  gl.uniform1i(location("environment"), skyUnit);
  gl.uniform1i(location("shade"), 12);
  gl.uniform1i(location("heights"), 18);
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
  gl.uniform1i(pass, 6);
  const heightField = canopyHeight(gl, drawModels);
  gl.bindVertexArray(null);

  return {
    draw(view: CampusCamera, seconds: number) {
      gl.useProgram(program);
      const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
      gl.uniform1f(optics, view.lens);
      gl.uniform3fv(eye, view.eye);
      gl.uniformMatrix3fv(camera, false, view.basis);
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

      return belfry(view, aspect);
    },
    dispose() {
      streets.dispose();
      gl.deleteTexture(field);
      gl.deleteTexture(tiles);
      gl.deleteTexture(shadow);
      gl.deleteTexture(heightField);
      gl.deleteTexture(granite);
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(elements);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
