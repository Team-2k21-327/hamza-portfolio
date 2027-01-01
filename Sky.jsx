import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export default function Sky() {
  const ref = useRef(null);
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
    if (paused) return;
    const canvas = ref.current,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w,
      h,
      frame,
      last = 0,
      time = 0,
      visible = false;
    const particles = Array.from({ length: 180 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
      Math.random() * 6.28,
    ]);
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5, 1920 / w);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function glow(x, y, r, color) {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "transparent");
      ctx.fillStyle = gradient;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function draw(now) {
      frame = requestAnimationFrame(draw);
      if (now - last < 32) return;
      time += Math.min(now - last, 75) / 1000;
      last = now;
      const t = time,
        phone = w <= 600;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.11 + 0.05 * Math.sin(t * 0.85);
      glow(
        w * (0.62 + 0.055 * Math.sin(t * 0.47)),
        h * (phone ? 0.68 : 0.48),
        w * 0.26,
        "#ff93bd",
      );
      for (let i = 0; i < (phone ? 76 : 180); i++) {
        const [u, v, s, a] = particles[i],
          star = i % 2 === 0;
        const x = star
          ? u * w
          : ((u * w + t * (8 + 16 * s) + 22 * Math.sin(t * 0.6 + a) + w + 25) %
              (w + 50)) -
            25;
        const y = star
          ? v * h * (phone ? 0.55 : 0.38)
          : h - ((v * h + t * (5 + s * 14)) % (h * 0.85));
        const r = star ? 0.45 + s : 1 + s * 1.5;
        ctx.globalAlpha =
          (0.52 + 0.38 * Math.sin(t * (1 + s) + a)) * (x < w * 0.46 ? 0.48 : 1);
        if (!star) glow(x, y, r * 6, i % 3 ? "#9074ff" : "#ffb169");
        ctx.fillStyle = star ? "#e7ebff" : i % 3 ? "#aebaff" : "#ffdb94";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Each meteor follows its own diagonal path and fades at both ends.
      const phase = ((t + 0.3) % 5.6) / 1.65;
      if (phase < 1) {
        const cycle = Math.floor((t + 0.3) / 5.6);
        const x = w * (0.95 - 0.115 * (cycle % 3) - phase * 0.32),
          y = h * ((phone ? 0.34 : 0.07) + phase * 0.25);
        const length = Math.min(160, w * 0.21);
        ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.88;
        const tail = ctx.createLinearGradient(
          x,
          y,
          x + length,
          y - length * 0.59,
        );
        tail.addColorStop(0, "white");
        tail.addColorStop(0.3, "#987affaa");
        tail.addColorStop(1, "transparent");
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + length, y - length * 0.59);
        ctx.stroke();
        glow(x, y, 9, "#d9bdff");
      }
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const sizes = new ResizeObserver(resize);
    resize();
    sizes.observe(canvas);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused]);
  const label = paused
    ? "Play background animation"
    : "Pause background animation";
  return (
    <>
      <canvas ref={ref} hidden={paused} aria-hidden="true" className="sky" />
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
