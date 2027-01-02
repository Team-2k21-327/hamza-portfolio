import { atmosphere } from "./atmosphere.js";
import { createForest } from "./forest.js";
import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export default function Sky({ light }) {
  const effects = useRef(null),
    ref = useRef(null),
    clock = useRef(0),
    daylight = useRef(Number(light)),
    target = useRef(Number(light)),
    wake = useRef(null),
    renderer = useRef(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(
    () =>
      localStorage.getItem("sky") === "paused" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () =>
      setPaused(motion.matches || localStorage.getItem("sky") === "paused");
    motion.addEventListener("change", change);
    return () => motion.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    target.current = Number(light);
    wake.current?.();
  }, [light]);
  useEffect(() => {
    pausedRef.current = paused;
    wake.current?.();
  }, [paused]);
  useEffect(() => {
    const canvas = ref.current;
    const scene = (renderer.current ??= createForest(canvas));
    if (!scene) return;
    const sky = atmosphere(effects.current);
    let frame,
      last = 0,
      visible = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function paint() {
      const x = daylight.current;
      const mix = x * x * (3 - 2 * x);
      scene.draw(clock.current, mix);
      sky.draw(clock.current, mix);
    }
    function resize() {
      scene.resize();
      sky.resize();
      paint();
    }
    function draw(now) {
      const dt = now - last;
      if (dt >= (canvas.clientWidth <= 850 ? 31 : 15)) {
        last = now;
        if (!pausedRef.current) clock.current += Math.min(dt, 100) / 1000;
        const delta = target.current - daylight.current;
        const step = dt / 2450;
        daylight.current =
          reduced.matches || Math.abs(delta) <= step
            ? target.current
            : daylight.current + Math.sign(delta) * step;
        paint();
      }
      if (!pausedRef.current || daylight.current !== target.current)
        frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (reduced.matches) daylight.current = target.current;
      if (pausedRef.current && daylight.current === target.current) {
        paint();
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
    wake.current = () => {
      if (!visible || document.hidden) daylight.current = target.current;
      else sync();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const sizes = new ResizeObserver(resize);
    let disposed = false;
    const restore = () => {
      scene.restore();
      resize();
    };
    const lost = (e) => e.preventDefault();
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restore);
    scene.ready
      .then(() => {
        if (!disposed) resize();
      })
      .catch((err) => {
        console.error(err);
        canvas.hidden = true;
      });
    resize();
    sizes.observe(canvas);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      wake.current = null;
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restore);
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const label = paused
    ? "Play background animation"
    : "Pause background animation";
  return (
    <>
      <canvas
        ref={ref}
        data-paused={paused}
        aria-hidden="true"
        className="sky"
      />
      <canvas ref={effects} aria-hidden="true" className="sky" />
      <button
        className="motion"
        aria-label={label}
        title={label}
        onClick={() => {
          localStorage.setItem("sky", paused ? "playing" : "paused");
          setPaused(!paused);
        }}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </>
  );
}
