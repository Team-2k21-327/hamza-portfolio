import { drift } from "./wind.js";
// All effects are deterministic functions of scene time, including on resume.
export function atmosphere(canvas) {
  const c = canvas.getContext("2d");
  let seed = 4892,
    w,
    h,
    phone;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const points = Array.from({ length: 310 }, () => [
    rand(),
    rand(),
    rand(),
    rand() * 6.283,
  ]);
  const { sin, cos, PI } = Math;
  function halo(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(
      1,
      color.startsWith("#") ? color.slice(0, 7) + "00" : "rgba(255,203,154,0)",
    );
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // Bake translucent banks once, then advect them at different speeds.
  const fog = document.createElement("canvas");
  fog.width = 768;
  fog.height = 160;
  const f = fog.getContext("2d");
  for (let i = 0; i < 150; i++) {
    const x = 88 + rand() * 592,
      y = 80 + sin(x * 0.018) * 19 + rand() * 26 - 13;
    const g = f.createRadialGradient(x, y, 0, x, y, 45);
    g.addColorStop(0, "#ecdfff2b");
    g.addColorStop(1, "#ecdfff00");
    f.fillStyle = g;
    f.fillRect(x - 45, y - 45, 90, 90);
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    phone = w <= 600;
    const d = Math.min(devicePixelRatio, w <= 850 ? 1.15 : 1.5, 1500 / Math.max(w,1), 1200 / Math.max(h,1));
    const width = Math.max(1, Math.round(w * d)), height = Math.max(1, Math.round(h * d));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    c.setTransform(d, 0, 0, d, 0, 0);
  }
  function draw(t, light) {
    c.clearRect(0, 0, w, h);
    const breeze = drift(t);
    const horizon = phone ? 0.72 : 0.61;
    for (let k = 0; k < 3; k++) {
      const span = Math.max(w * 0.72, 440) + k * 85;
      const offset = (breeze * (0.56 + k * 0.42) + k * 215) % span;
      const y = h * (horizon + k * 0.071) + 6 * sin(0.51 * t + k);
      c.globalAlpha = 0.16 + 0.06 * sin(t * 0.42 + k);
      for (let x = offset - span * 1.5; x < w; x += span) {
        c.drawImage(fog, x, y - span * 0.062, span * 1.28, span * 0.132);
      }
    }
    c.globalCompositeOperation = "lighter";
    if (light < 1) {
      for (let i = 0; i < (phone ? 95 : 240); i++) {
        const [u, v, s, a] = points[i];
        const x = (u * w + t * (0.85 + s * 0.75)) % w,
          y = v * h * (phone ? 0.45 : 0.376);

        c.globalAlpha =
          (1 - light) *
          (0.52 + 0.46 * sin(a + t * (1 + s * 1.5))) *
          (0.9 - 0.58 * v);
        if (s > 0.86) halo(x, y, 4, "#becfff77");
        c.fillStyle = "#e4eeff";
        c.beginPath();
        c.arc(x, y, 0.3 + 0.9 * s, 0, 2 * PI);
        c.fill();
      }
      const age = ((t + 0.3) % 6.4) / 1.53;
      if (age < 1) {
        const n = Math.floor((t + 0.3) / 6.4) % 3;
        const x = w * (0.93 - 0.09 * n - 0.37 * age),
          y = h * (0.056 + 0.025 * n + 0.246 * age);
        const length = Math.min(w * 0.23, 175),
          dy = length * 0.56;
        const trail = c.createLinearGradient(x, y, x + length, y - dy);
        trail.addColorStop(0, "#fff9ed");
        trail.addColorStop(0.28, "#bbd7ffb2");
        trail.addColorStop(1, "#9774fb00");
        c.globalAlpha = (1 - light) * Math.sin(PI * age);
        c.strokeStyle = trail;
        c.lineWidth = 1.55;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + length, y - dy);
        c.stroke();
        halo(x, y, 9, "#faf4ff");
      }
    }
    c.globalAlpha = 0.22 + 0.11 * sin(0.57 * t);
    halo(
      w * (phone ? 0.45 : 0.61),
      h * (phone ? 0.63 : 0.49),
      Math.min(w, h) * 0.28,
      `rgba(255,${153 + 91 * light},${95 + 109 * light},.4)`,
    );
    for (let i = 240; i < (phone ? 266 : 310); i++) {
      const [u, v, s, a] = points[i];
      const x =
        ((u * w +
          12 * sin(t * 0.53 + a) +
          breeze * (0.65 + 1.23 * s) +
          w +
          15) %
          (w + 30)) -
        15;
      const y =
        h +
        12 +
        8 * sin(a + t * 1.4) -
        ((v * h + t * (7 + 11 * s)) % (h * 0.8 + 24));
      c.globalAlpha =
        (0.54 + 0.4 * sin(t * (0.76 + s) + a)) *
        Math.min(1, (h - y) / 42, (y - h * 0.2) / 54);
      if (y <= h * 0.2 || y >= h) continue;
      halo(x, y, 6 + 7 * s, i % 3 ? "#ffae503d" : "#9cafff50");
      c.fillStyle = i % 3 ? "#ffe7b0" : "#eeeaff";
      c.beginPath();
      c.arc(x, y, 0.48 + s * 1.35, 0, PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
  return { draw, resize };
}
