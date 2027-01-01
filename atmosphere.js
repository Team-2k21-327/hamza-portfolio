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
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const moon = document.createElement("canvas");
  moon.width = moon.height = 192;
  const m = moon.getContext("2d");
  m.beginPath();
  m.arc(96, 96, 95, 0, PI * 2);
  m.clip();
  m.fillStyle = "#fff8e9";
  m.fillRect(0, 0, 192, 192);
  for (let i = 0; i < 1400; i++) {
    m.beginPath();
    m.arc(rand() * 192, rand() * 192, 1 + rand() ** 6 * 17, 0, PI * 2);
    m.fillStyle = i % 3 ? "#776ea012" : "#ffffff50";
    m.fill();
  }
  const shade = m.createRadialGradient(60, 64, 42, 80, 90, 114);
  shade.addColorStop(0, "#fff9ee22");
  shade.addColorStop(1, "#625b9877");
  m.fillStyle = shade;
  m.fillRect(0, 0, 192, 192);
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    phone = w <= 600;
    const d = Math.min(devicePixelRatio, 1.5, 1500 / w);
    canvas.width = w * d;
    canvas.height = h * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  }
  function draw(t) {
    c.clearRect(0, 0, w, h);
    const mx = w * ((phone ? 0.78 : 0.622) + 0.014 * sin(t * 0.104)),
      my = h * ((phone ? 0.201 : 0.235) + 0.018 * cos(t * 0.14));
    const r = Math.min(w * 0.046, h * 0.036);
    const night = 0.5 + 0.5 * sin(0.154 * t + 0.3);
    c.globalAlpha = 0.17 + 0.35 * night;
    const blue = c.createLinearGradient(0, 0, 0, h);
    blue.addColorStop(0, "#030d39");
    blue.addColorStop(0.67, "#111750");
    blue.addColorStop(1, "#05112a28");
    c.fillStyle = blue;
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "lighter";
    halo(mx, my, r * 6, "#86b6ff30");
    halo(mx, my, r * 2.2, "#e2ebff5c");
    for (let i = 0; i < (phone ? 95 : 240); i++) {
      const [u, v, s, a] = points[i];
      const x = u * w,
        y = v * h * (phone ? 0.45 : 0.376);
      if (Math.hypot(mx - x, my - y) < r * 1.2) continue;
      c.globalAlpha =
        (0.52 + 0.46 * sin(a + t * (1 + s * 1.5))) * (0.9 - 0.58 * v);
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
      c.globalAlpha = Math.sin(PI * age);
      c.strokeStyle = trail;
      c.lineWidth = 1.55;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + length, y - dy);
      c.stroke();
      halo(x, y, 9, "#faf4ff");
    }
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 0.96;
    c.drawImage(moon, mx - r, my - r, r * 2, r * 2);
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = 0.14 + 0.23 * night;
    halo(mx, h * (phone ? 0.67 : 0.58), w * 0.27, "#728aea68");
    for (let i = 240; i < (phone ? 266 : 310); i++) {
      const [u, v, s, a] = points[i];
      const x =
        ((u * w + 12 * sin(t * 0.53 + a) + t * (6 + 12 * s) + w + 15) %
          (w + 30)) -
        15;
      const y = h + 12 - ((v * h + t * (7 + 11 * s)) % (h * 0.8 + 24));
      c.globalAlpha =
        (0.54 + 0.4 * sin(t * (0.76 + s) + a)) *
        Math.min(1, (h - y) / 42, (y - h * 0.2) / 54);
      if (y <= h * 0.2 || y >= h) continue;
      halo(x, y, 6 + 7 * s, i % 3 ? "#ffae503d" : "#9cafff50");
      c.fillStyle = i % 3 ? "#ffe0a1" : "#e1e6ff";
      c.beginPath();
      c.arc(x, y, 0.48 + s * 1.35, 0, PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
  return { draw, resize };
}
