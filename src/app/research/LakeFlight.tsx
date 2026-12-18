"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import Application from "./Application";
import { drawGlider } from "./glider";
import { createLake, loadTextures } from "./lake";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function LakeFlight() {
  const [sent, setSent] = useState<DOMRect | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );

  useEffect(() => {
    function leave(event: KeyboardEvent) {
      if (event.key === "Escape" && location.hash === "#join")
        location.hash = "main";
    }
    function reset() {
      if (location.hash !== "#join") setSent(null);
    }
    document.addEventListener("keydown", leave);
    window.addEventListener("hashchange", reset);
    return () => {
      document.removeEventListener("keydown", leave);
      window.removeEventListener("hashchange", reset);
    };
  }, []);

  return (
    <>
      {!reducedMotion && <Flight origin={sent} />}
      {sent ? (
        <div role="status" className="neuro-confirmation">
          <div>
            <h2>Application received.</h2>
            <p>Thanks for your interest in Scope Neuro.</p>
          </div>
        </div>
      ) : (
        <div className="neuro-application">
          <Application onSent={setSent} />
        </div>
      )}
    </>
  );
}

function Flight({ origin }: { origin: DOMRect | null }) {
  const glider = useRef<HTMLCanvasElement>(null);
  const launch = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const progress = useRef(0);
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
        const textures = await loadTextures();
        if (!active || gl.isContextLost()) return;
        renderer = createLake(gl, textures);
        progress.current = location.hash === "#join" ? 1 : 0;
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
    let destination = 0;
    const paper = glider.current?.getContext("2d");
    if (!origin) launch.current = 0;
    const draw = () => {
      lake.draw(elapsed.current, progress.current, launch.current);
      if (origin && paper) drawGlider(paper, launch.current, origin);
      element.toggleAttribute("data-arrived", launch.current >= 5.45);
      element.toggleAttribute("data-flying", progress.current < 0.745);
      element.toggleAttribute(
        "data-sky",
        progress.current < 0.59 ||
          (launch.current > 1.47 && launch.current < 2.57),
      );
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      const scale = Math.min(
        Math.max(1.4, devicePixelRatio),
        2,
        Math.sqrt(3_600_000 / (width * height)),
      );
      const w = Math.round(width * scale);
      const h = Math.round(height * scale);
      if (element.width !== w || element.height !== h) {
        element.width = w;
        element.height = h;
      }
      if (paper) {
        paper.canvas.width = w;
        paper.canvas.height = h;
        paper.setTransform(scale, 0, 0, scale, 0, 0);
      }
      draw();
    };

    const animate = (now: number) => {
      const dt = previous ? (now - previous) / 1000 : 0;
      elapsed.current += dt;
      progress.current =
        destination === 1
          ? Math.min(1, progress.current + dt / 3.45)
          : Math.max(0, progress.current - dt / 2.35);
      previous = now;
      if (origin) launch.current += dt;
      draw();
      if (launch.current < 5.45) frame = requestAnimationFrame(animate);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      destination = location.hash === "#join" ? 1 : 0;
      previous = 0;
      if (paused) {
        progress.current = destination;
        if (origin) launch.current = 5.5;
        draw();
      }
      if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(element);
    window.addEventListener("hashchange", update);
    document.addEventListener("visibilitychange", update);
    resize();
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("hashchange", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [lake, paused, origin]);

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="neuro-canvas"
        hidden={!lake}
        data-playing={!!lake && !paused}
      />
      {origin && (
        <canvas className="neuro-glider" ref={glider} aria-hidden="true" />
      )}
      {lake && (
        <button
          type="button"
          aria-label={paused ? "Play animation" : "Pause animation"}
          onClick={() => setPaused(!paused)}
          className="neuro-pause"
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
