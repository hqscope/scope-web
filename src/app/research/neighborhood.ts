export function neighborhood(gl: WebGL2RenderingContext, blocks: number[]) {
  const vao = gl.createVertexArray(),
    footprints = gl.createBuffer(),
    walls = gl.createBuffer();
  if (!vao || !footprints || !walls)
    throw new Error("Could not allocate the neighborhood");
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, footprints);
  gl.bufferData(gl.ARRAY_BUFFER, new Int16Array(blocks), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.SHORT, false, 12, 0);
  gl.vertexAttribDivisor(2, 1);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 2, gl.SHORT, false, 12, 8);
  gl.vertexAttribDivisor(3, 1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, walls);
  const indices = new Uint8Array([
    0, 1, 4, 1, 5, 4, 1, 2, 5, 2, 6, 5, 2, 3, 6, 3, 7, 6, 3, 0, 7, 0, 4, 7, 4,
    5, 8, 5, 9, 8, 8, 9, 7, 9, 6, 7, 4, 8, 7, 5, 6, 9,
  ]);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  const count = blocks.length / 6;
  return {
    draw(pass: WebGLUniformLocation | null) {
      gl.bindVertexArray(vao);
      gl.uniform1i(pass, 4);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        indices.length,
        gl.UNSIGNED_BYTE,
        0,
        count,
      );
      gl.uniform1i(pass, 5);
      gl.drawArraysInstanced(gl.POINTS, 0, 3, count);
      gl.bindVertexArray(null);
    },
    dispose() {
      gl.deleteBuffer(footprints);
      gl.deleteBuffer(walls);
      gl.deleteVertexArray(vao);
    },
  };
}
