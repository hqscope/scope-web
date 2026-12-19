export function link(gl: WebGL2RenderingContext, vert: string, frag: string) {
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
  return program;
}

export type Surface=HTMLImageElement | ImageBitmap;

export async function decode(asset:{src:string},signal?:AbortSignal):Promise<Surface> {
  if(typeof createImageBitmap!=="undefined") {
    const source=await fetch(asset.src,{signal, credentials:"omit"});
    if (!source.ok) throw new Error("Image unavailable");
    return createImageBitmap(await source.blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"});
  }
  const image=new Image();
  image.src=asset.src;
  await image.decode();
  return image;
}
