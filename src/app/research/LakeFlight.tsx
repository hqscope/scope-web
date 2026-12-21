"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import Application from "./Application";
import type { Sheet } from "./glider";
import { lakeOnlyDuration } from "./campus-camera";
import { glideHomeDuration, overTower } from "./camera";
import { createLake, loadTextures } from "./lake";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function LakeFlight() {
  const [receipt, setReceipt] = useState<Sheet | "done" | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );
  const complete = receipt === "done";
  const sheet = complete ? null : receipt;

  const finish = useCallback(() => {
    if (location.hash === "#join")
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
    setReceipt("done");
  }, []);

  useEffect(() => {
    function leave(event: KeyboardEvent) {
      if (event.key === "Escape" && location.hash === "#join")
        location.hash = "main";
    }
    function checkMotion() {
      if (sheet && window.matchMedia(motionQuery).matches) finish();
    }
    const motion = window.matchMedia(motionQuery);
    document.addEventListener("keydown", leave);
    motion.addEventListener("change", checkMotion);
    return () => {
      document.removeEventListener("keydown", leave);
      motion.removeEventListener("change", checkMotion);
    };
  }, [sheet, finish]);

  function submitted(page: Sheet | null) {
    if (
      page &&
      location.hash === "#join" &&
      !window.matchMedia(motionQuery).matches &&
      document.querySelector('.neuro-canvas[data-playing="true"]')
    )
      setReceipt(page);
    else finish();
  }

  return (
    <>
      {!reducedMotion && (
        <Flight sheet={sheet} complete={complete} onFinish={finish} />
      )}
      {receipt ? (
        <div
          key="receipt"
          role="status"
          className="neuro-confirmation"
          data-complete={complete}
        >
          <h2>Application submitted.</h2>
          <p>Thank you for sharing your work with us.</p>
        </div>
      ) : (
        <div className="neuro-application">
          <Application onSent={submitted} />
        </div>
      )}
    </>
  );
}

function Flight({
  sheet,
  complete,
  onFinish,
}: {
  sheet: Sheet | null;
  complete: boolean;
  onFinish: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const progress = useRef(0);
  const [lake, setLake] = useState<ReturnType<typeof createLake> | null>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const element = canvas.current;
    const gl = element?.getContext("webgl2", {
      alpha: false,
      depth: true,
      antialias: true,
      powerPreference: "low-power",
    });
    if (!element || !gl) return;

    let active = true;
    let renderer: ReturnType<typeof createLake> | undefined;
    const load = async () => {
      try {
        const textures = await loadTextures();
        if (!active || gl.isContextLost()) {
          for (const { image } of textures) if ("close" in image) image.close();
          return;
        }
        renderer = createLake(gl, textures);
        progress.current = location.hash === "#join" ? 1 : 0;
        setLake(renderer);
      } catch (error) {
        console.warn("Lake animation unavailable", error);
      }
    };

    function onLoss(event: Event) {
      event.preventDefault();
      renderer?.dispose();
      renderer = undefined;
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
    if (complete) {
      progress.current = 0;
      lake.release();
    }
    const lost = () => {
      if (sheet) onFinish();
    };
    element.addEventListener("webglcontextlost", lost);
    let frame = 0;
    let previous = 0;
    let destination = 0;
    let journey = sheet ? lake.begin() : undefined;
    let returnTime = 0;
    let launch = 0;

    const draw = () => {
      lake.draw(
        elapsed.current,
        progress.current,
        launch,
        returnTime ? null : sheet,
        journey ? returnTime : 0,
      );
      element.toggleAttribute(
        "data-arrived",
        !!sheet && launch >= (journey?.duration ?? lakeOnlyDuration) - 0.07,
      );
      element.toggleAttribute(
        "data-city",
        !!journey && launch > 5.65 && returnTime < 1.56,
      );
      element.toggleAttribute("data-route", !!journey);
      element.toggleAttribute(
        "data-home",
        !!journey && returnTime >= overTower,
      );
      element.toggleAttribute("data-flying", progress.current < 0.745);
      element.toggleAttribute(
        "data-sky",
        progress.current < 0.59 || (launch > 3.18 && launch < 6.9),
      );
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      const scale = Math.min(
        Math.max(1.25, devicePixelRatio),
        2.25,
        Math.sqrt(4_150_000 / (width * height)),
      );
      const w = Math.round(width * scale);
      const h = Math.round(height * scale);
      if (element.width !== w || element.height !== h) {
        element.width = w;
        element.height = h;
      }
      draw();
    };

    const animate = (now: number) => {
      const dt = previous ? Math.min((now - previous) / 1000, 0.1) : 0;
      previous = now;
      elapsed.current += dt;
      if (sheet) {
        if (!destination) {
          onFinish();
          return;
        }
        if (!journey && launch < 2.12) journey = lake.begin();
        launch += dt;
        const duration = journey?.duration ?? lakeOnlyDuration;
        returnTime = Math.max(0, launch - duration - (journey ? 1.23 : 0));
        if (journey)
          progress.current = returnTime
            ? 0
            : Math.min(1, progress.current + dt / 3.85);
        else if (returnTime)
          progress.current = Math.max(0, progress.current - dt / 2.72);
      } else {
        progress.current =
          destination === 1
            ? Math.min(1, progress.current + dt / 3.85)
            : Math.max(0, progress.current - dt / 2.72);
      }
      draw();
      if (returnTime >= (journey ? glideHomeDuration : 2.72)) {
        onFinish();
        return;
      }
      frame = requestAnimationFrame(animate);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      destination = !complete && location.hash === "#join" ? 1 : 0;
      if (destination && !sheet && !paused) lake.prepare();
      if (!destination && !sheet && !complete) lake.release();
      previous = 0;
      if (paused) {
        progress.current = destination;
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
      element.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("hashchange", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [lake, paused, sheet, complete, onFinish]);

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="neuro-canvas"
        hidden={!lake}
        data-playing={!!lake && !paused}
      />
      {sheet && (
        <aside className="neuro-place">
          <span>UC Berkeley</span>
          <small>
            <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">
              OpenFreeMap
            </a>
            {" · "}
            <a
              href="https://openmaptiles.org/"
              target="_blank"
              rel="noreferrer"
            >
              © OpenMapTiles
            </a>
            {" · "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              © OpenStreetMap
            </a>
            <br />
            USGS The National Map / USDA
          </small>
        </aside>
      )}
      {lake && (
        <button
          type="button"
          aria-label={
            sheet
              ? "Skip animation"
              : paused
                ? "Play animation"
                : "Pause animation"
          }
          onClick={sheet ? onFinish : () => setPaused(!paused)}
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
              d={
                sheet
                  ? "M2 3 10 8 2 13Z M11 3h2v10h-2z"
                  : paused
                    ? "M4 2 14 8 4 14Z"
                    : "M4 2h2v12H4zM10 2h2v12h-2z"
              }
            />
          </svg>
        </button>
      )}
    </>
  );
}
