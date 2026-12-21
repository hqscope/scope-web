function start(gl: WebGL2RenderingContext, vert: string, frag: string) {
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
  return program;
}

function check(gl: WebGL2RenderingContext, program: WebGLProgram) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Scene shader failed to link: ${message}`);
  }
  return program;
}

export function link(gl: WebGL2RenderingContext, vert: string, frag: string) {
  return check(gl, start(gl, vert, frag));
}

export async function linkInBackground(
  gl: WebGL2RenderingContext,
  vert: string,
  frag: string,
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = start(gl, vert, frag);
  // The driver can still query a pending link after the flight is cancelled.
  while (
    parallel &&
    !gl.isContextLost() &&
    !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
  )
    await new Promise(requestAnimationFrame);
  if (signal.aborted) {
    gl.deleteProgram(program);
    signal.throwIfAborted();
  }
  return check(gl, program);
}

export type Surface = HTMLImageElement | ImageBitmap;

export async function decode(
  asset: { src: string },
  signal?: AbortSignal,
): Promise<Surface> {
  if (typeof createImageBitmap !== "undefined") {
    const source = await fetch(asset.src, { signal, credentials: "omit" });
    if (!source.ok) throw new Error("Image unavailable");
    return createImageBitmap(await source.blob(), {
      premultiplyAlpha: "none",
      colorSpaceConversion: "none",
    });
  }
  const image = new Image();
  image.src = asset.src;
  await image.decode();
  return image;
}

const filtering = new WeakMap<EXT_texture_filter_anisotropic, number>();

export function sharpen(gl: WebGL2RenderingContext, target: number) {
  const ext = gl.getExtension("EXT_texture_filter_anisotropic");
  if (!ext) return;
  let amount = filtering.get(ext);
  if (amount === undefined) {
    amount = Math.min(4, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
    filtering.set(ext, amount);
  }
  gl.texParameterf(target, ext.TEXTURE_MAX_ANISOTROPY_EXT, amount);
}

export function shadowMap(
  gl: WebGL2RenderingContext,
  unit: number,
  size: number,
  draw: () => void,
) {
  const depth = gl.createTexture(),
    light = gl.createFramebuffer();
  if (!light || !depth) throw new Error("Could not allocate the shadow map");
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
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
    depth,
    0,
  );
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.viewport(0, 0, size, size);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  draw();
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(light);
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  return depth;
}
