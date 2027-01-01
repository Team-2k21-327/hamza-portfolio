import { atmosphere } from "./atmosphere.js";
import { createForest } from "./forest.js";
import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export default function Sky({ light }) {
  const effects = useRef(null),
    ref = useRef(null),
    clock = useRef(0),
    renderer = useRef(null);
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
    const canvas = ref.current;
    const scene = (renderer.current ??= createForest(canvas));
    if (!scene) return;
    const sky = atmosphere(effects.current);
    let frame,
      last = 0,
      visible = false;
    function resize() {
      scene.resize();
      sky.resize();
      scene.draw(clock.current, light);
      sky.draw(clock.current, light);
    }
    function draw(now) {
      frame = requestAnimationFrame(draw);
      if (now - last < (canvas.clientWidth <= 600 ? 31 : 15)) return;
      clock.current += Math.min(now - last, 100) / 1000;
      last = now;
      scene.draw(clock.current, light);
      sky.draw(clock.current, light);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!paused && visible && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }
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
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restore);
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused, light]);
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
