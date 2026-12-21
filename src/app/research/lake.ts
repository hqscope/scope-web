import { skyUnit } from "./daylight";
import { link, decode } from "./program";
import {
  campusCamera,
  lakeOnlyDuration,
  lakeRange,
  type CampusCamera,
} from "./campus-camera";
import type { createJourney } from "./journey";
import { camera, smooth } from "./camera";
import { createPaper, paperVertex, paperFragment, type Sheet } from "./glider";
import { islandFragment, islandVertex } from "./island-shader";
import { fragment, vertex } from "./lake-shader";
import skyMap from "./sky.webp";
import waves from "./waves.webp";
import grove from "./grove.webp";
import canopy from "./canopy.webp";

const textures = {
  waves,
  skyMap,
  grove,
  canopy,
};

export async function loadTextures() {
  return Promise.all(
    Object.entries(textures).map(async ([name, asset]) => ({
      name,
      image: await decode(asset),
    })),
  );
}

function compile(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const program = link(gl, vert, frag);
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  Object.keys(textures).forEach((name, index) =>
    gl.uniform1i(uniform(name), index),
  );
  gl.uniform1i(uniform("landscape"), Object.keys(textures).length);
  const resolution = uniform("resolution");
  const eye = uniform("eye");
  const basis = uniform("basis");
  const lens = uniform("lens");
  const overpass = uniform("overpass");
  const heading = uniform("azimuth");
  const distance = uniform("lakeRange");
  const environment = uniform("environment");
  const time = uniform("time");
  return {
    reflection: uniform("reflection"),
    use(
      seconds: number,
      shot: ReturnType<typeof camera>,
      clearing = 0,
      view?: CampusCamera,
    ) {
      gl.useProgram(program);
      gl.uniform2f(resolution, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform3fv(eye, shot.eye);
      gl.uniformMatrix3fv(basis, false, shot.basis);
      gl.uniform1f(lens, shot.lens);
      gl.uniform1f(time, seconds);
      gl.uniform1f(overpass, clearing);
      gl.uniform1f(heading, view?.azimuth ?? 0);
      gl.uniform1f(distance, view?.range ?? 0);
      gl.uniform1i(environment, clearing > 0 ? skyUnit : 1);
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
  const paper = link(gl, paperVertex, paperFragment);
  const glider = createPaper(gl, paper, assets.length + 1);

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
    if ("close" in image) image.close();
    return texture;
  });

  function drawIsland(reflect: boolean) {
    gl.uniform1i(land.reflection, reflect ? 1 : 0);
    gl.enable(gl.DEPTH_TEST);
    gl.drawArraysInstanced(gl.POINTS, 0, 1024, 624);
    gl.disable(gl.DEPTH_TEST);
  }

  // Mirror the same point cloud in the water before applying the wave normals.
  const target = gl.createFramebuffer();
  const depth = gl.createRenderbuffer();
  const landscape = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + maps.length);
  gl.bindTexture(gl.TEXTURE_2D, landscape);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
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
  let reflectedWidth = 0;
  let reflectedHeight = 0;
  let journey: Awaited<ReturnType<typeof createJourney>> | undefined;
  let loading: AbortController | undefined;
  let atIsland: (() => void) | undefined;
  let routeActive = false;
  return {
    prepare() {
      if (loading || gl.isContextLost()) return;
      loading = new AbortController();
      const { signal } = loading;
      const landed = new Promise<void>((resolve) => {
        atIsland = resolve;
      });
      void import("./journey")
        .then(({ createJourney }) => createJourney(gl, signal, landed))
        .then((scene) => {
          if (signal.aborted) scene.dispose();
          else journey = scene;
        })
        .catch((error) => {
          if (!signal.aborted) {
            loading = undefined;
            console.warn("Berkeley flight unavailable", error);
          }
        });
    },
    release() {
      loading?.abort();
      atIsland?.();
      atIsland = undefined;
      loading = undefined;
      journey?.dispose();
      journey = undefined;
      routeActive = false;
    },
    begin() {
      routeActive = !!journey;
      return journey;
    },
    draw(
      seconds: number,
      progress: number,
      launch = 0,
      sheet?: Sheet | null,
      home = 0,
    ) {
      if (atIsland && (progress === 1 || sheet)) {
        atIsland();
        atIsland = undefined;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      if (
        width !== gl.drawingBufferWidth ||
        height !== gl.drawingBufferHeight
      ) {
        width = gl.drawingBufferWidth;
        height = gl.drawingBufferHeight;
        reflectedWidth = Math.ceil(width / 2);
        reflectedHeight = Math.ceil(height / 2);
        gl.viewport(0, 0, width, height);
        gl.activeTexture(gl.TEXTURE0 + maps.length);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          reflectedWidth,
          reflectedHeight,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
        gl.renderbufferStorage(
          gl.RENDERBUFFER,
          gl.DEPTH_COMPONENT24,
          reflectedWidth,
          reflectedHeight,
        );
      }
      const background = (
        phase: number,
        opacity = 1,
        view?: CampusCamera,
        mirror?: () => void,
      ) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
        const lift = smooth(2.12, 2.4, phase);
        const shot = camera(
          seconds,
          progress,
          width / height,
          lift,
          view,
          view && !home ? lakeRange - view.range : 0,
          home,
        );
        gl.viewport(0, 0, reflectedWidth, reflectedHeight);
        if (mirror) {
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          mirror();
        } else if (shot.eye[1] < 135 && phase < 3.16) {
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          land.use(seconds, shot);
          drawIsland(true);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, width, height);
        const overpass = home
          ? 1 - smooth(2.32, 3.13, home)
          : view
            ? smooth(2.22, 2.69, phase)
            : 0;
        water.use(seconds, shot, overpass, view);
        if (opacity < 1) {
          gl.enable(gl.BLEND);
          gl.blendColor(0, 0, 0, opacity);
          gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.BLEND);
        if (phase < 2.89 && opacity === 1) {
          land.use(seconds, shot);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          drawIsland(false);
          gl.disable(gl.BLEND);
        }
      };
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const flight = routeActive ? journey : null;
      if (flight && home > 0) {
        const view = flight.home(home, seconds);
        if (view) background(0, 1, view);
        glider.clear();
        return;
      }
      if (flight && launch > 2.4 && launch <= 3.83)
        gl.clear(gl.DEPTH_BUFFER_BIT);
      const view =
        flight && launch > 0 ? campusCamera(launch, width / height) : undefined;
      const opening =
        flight && view
          ? flight.draw(launch, seconds, view, background)
          : undefined;
      if (!flight || launch <= 0) background(0);
      const duration = flight?.duration ?? lakeOnlyDuration;
      if (
        sheet &&
        launch < duration &&
        gl.canvas instanceof HTMLCanvasElement
      ) {
        glider.draw(
          launch,
          sheet,
          gl.canvas.clientWidth,
          gl.canvas.clientHeight,
          duration,
          view,
          opening,
        );
      } else glider.clear();
    },
    dispose() {
      this.release();
      gl.deleteFramebuffer(target);
      gl.deleteRenderbuffer(depth);
      gl.deleteTexture(landscape);
      maps.forEach((texture) => gl.deleteTexture(texture));
      gl.useProgram(null);
      glider.clear();
      gl.deleteProgram(paper);
      water.dispose();
      land.dispose();
    },
  };
}
