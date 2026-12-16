"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { createLake } from "./lake";
import waves from "./waves.webp";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

async function loadTexture(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export default function LakeFlight() {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );

  return reducedMotion ? null : <Flight />;
}

function Flight() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const [lake, setLake] = useState<ReturnType<typeof createLake> | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    const gl = element?.getContext("webgl2", {
      alpha: false,
      depth: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!element || !gl) return;

    let active = true;
    let renderer: ReturnType<typeof createLake> | undefined;
    const load = async () => {
      try {
        const water = await loadTexture(waves.src);
        if (!active || gl.isContextLost()) return;
        renderer = createLake(gl, water);
        setLake(renderer);
      } catch (error) {
        console.warn("Lake animation unavailable", error);
      }
    };

    function onLoss(event: Event) {
      event.preventDefault();
      setLake(null);
    }

    void load();
    element.addEventListener("webglcontextlost", onLoss);
    element.addEventListener("webglcontextrestored", load);
    return () => {
      active = false;
      element.removeEventListener("webglcontextlost", onLoss);
      element.removeEventListener("webglcontextrestored", load);
      renderer?.dispose();
    };
  }, []);

  useLayoutEffect(() => {
    const element = canvas.current;
    if (!lake || !element) return;
    let frame = 0;
    let previous = 0;

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element;
      const scale = Math.min(
        devicePixelRatio,
        2,
        Math.sqrt(2_200_000 / (width * height)),
      );
      const w = Math.round(width * scale);
      const h = Math.round(height * scale);
      if (element.width !== w || element.height !== h) {
        element.width = w;
        element.height = h;
      }
      lake.draw(elapsed.current);
    };

    const animate = (now: number) => {
      if (previous) elapsed.current += Math.min(now - previous, 80) / 1000;
      previous = now;
      lake.draw(elapsed.current);
      frame = requestAnimationFrame(animate);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [lake, paused]);

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
        style={{ visibility: lake ? "visible" : "hidden" }}
      />
      {lake && (
        <button
          type="button"
          aria-label={paused ? "Play animation" : "Pause animation"}
          onClick={() => setPaused(!paused)}
          className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full text-white/80 transition-colors hover:bg-black/15 hover:text-white focus-visible:outline-white sm:right-5 sm:bottom-5"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d={paused ? "M4 2 14 8 4 14Z" : "M4 2h2v12H4zM10 2h2v12h-2z"}
            />
          </svg>
        </button>
      )}
    </>
  );
}
