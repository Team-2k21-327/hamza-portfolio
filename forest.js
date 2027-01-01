// A perspective forest corridor. Distances are in metres, with the camera
// travelling along +z. Distant ridges and sky use separate depth planes.
const { sin, cos, PI } = Math;
function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function surface(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d");
}
function gradient(c, x, y, X, Y, colors) {
  const g = c.createLinearGradient(x, y, X, Y);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  return g;
}
function glow(c, x, y, w, h, color) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
function pine(seed) {
  const r = random(seed),
    c = surface(480, 1200);
  c.fillStyle = "#080e20";
  c.beginPath();
  c.moveTo(239, 6);
  c.lineTo(226, 1200);
  c.lineTo(254, 1200);
  c.lineTo(241, 6);
  c.fill();
  c.strokeStyle = "#080e20";
  function twig(x, y, length, angle, side, depth) {
    const dx = side * length * cos(angle),
      dy = length * sin(angle);
    c.moveTo(x, y);
    c.lineTo(x + dx, y + dy);
    if (depth === 0) return;
    const n = depth === 2 ? 17 : 8;
    for (let j = 0; j < n; j++) {
      const p = (j + r()) / n;
      twig(
        x + p * dx,
        y + p * dy,
        length * (0.09 + 0.32 * r()) * (1 - 0.61 * p),
        angle + (j % 2 ? 1 : -1) * (0.45 + r() * 0.9),
        side,
        depth - 1,
      );
    }
  }
  for (let k = 0; k < 90; k++) {
    const y = 10 + k * 11 + r() * 10,
      side = k % 2 ? -1 : 1;
    const len = (12 + 195 * Math.pow(y / 1000, 0.7)) * (0.45 + r() * 0.6);
    c.beginPath();
    twig(240, y, len, 0.2 + r() * 0.6, side, 2);
    c.lineWidth = 1.15 + y / 730;
    c.stroke();
  }
  return c.canvas;
}
function ridge(seed, color) {
  const c = surface(2400, 600),
    r = random(seed);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, 600);
  let value = 0;
  for (let x = 0; x < 2400; x++) {
    value = value * 0.985 + r() * 5 - 2.5;
    c.lineTo(
      x,
      214 +
        65 * sin(x * 0.009 + seed) +
        31 * sin(x * 0.023 + seed) +
        value -
        r() * 9,
    );
  }
  c.lineTo(2400, 600);
  c.fill();
  return c.canvas;
}
function cloud(seed) {
  const c = surface(860, 170),
    r = random(seed);
  for (let i = 0; i < 80; i++) {
    const x = r() * 680 + 90;
    glow(
      c,
      x,
      85 + 22 * sin(x / 100) + r() * 24 - 12,
      30 + 60 * r(),
      10 + 38 * r(),
      "#ddd6ff21",
    );
  }
  return c.canvas;
}
// The stride drives the shoulder turn, arm swing and vertical head movement.
function walker(c, x, y, s, phase) {
  c.save();
  c.translate(x + s * 4 * sin(phase), y + s * 3 * cos(phase * 2));
  c.scale(s, s);
  const shape = (path, color) => {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  };
  const coat = gradient(c, -100, 0, 100, 0, [
    "#806097",
    "#262139",
    "#111326",
    "#080c1a",
    "#191936",
    "#514060",
  ]);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 75, 125);
    c.scale(side, 1 + side * 0.075 * sin(phase));
    c.rotate(side * 0.065 * cos(phase));
    shape(
      "M-26 2 Q22 -14 30 30 L42 106 39 114 48 139 46 240 10 248 -10 154Z",
      gradient(c, 0, 0, 48, 0, [
        "#0a0c1d",
        "#17162f",
        side < 0 ? "#795785" : "#393055",
      ]),
    );
    shape("M12 91 L42 106 38 113 23 108 41 122 46 144 15 132Z", "#0b0c1c");
    c.restore();
  }
  c.rotate(0.032 * sin(phase));
  shape(
    "M-25 65 L-30 94 Q-57 100 -92 127 L-82 201 -74 260 -81 309 81 309 77 239 92 127 Q69 110 30 94 L24 65Z",
    coat,
  );
  shape(
    "M-86 131 Q-29 142 -12 168 L-51 158 -72 165 -79 243 Z M85 133 L59 222 80 199Z",
    "#101226",
  );
  shape(
    "M-33 83 Q-57 84 -68 111 L-61 147 Q-26 171 9 178 L59 152 65 114 40 87 Z",
    "#090b18",
  );
  shape(
    "M-32 83 Q-57 84 -67 109 L-52 138 11 169 52 146 64 111 Q41 76 -32 83",
    gradient(c, -68, 90, 44, 158, ["#aa79a4", "#332947", "#19182d", "#101124"]),
  );
  shape("M-59 107 Q-10 122 34 151 L-31 127 12 151 -48 134Z", "#111123");
  c.translate(0, 4);
  c.rotate(-0.05 * sin(phase + 0.6));
  shape(
    "M-27 90 L-30 57 -36 44 -33 23 -12 7 21 9 34 36 27 86 19 101 -10 98Z",
    "#1a1220",
  );
  const hair = gradient(c, -40, 8, 30, 69, [
    "#df9fab",
    "#483359",
    "#191629",
    "#090a16",
    "#0e1021",
  ]);
  shape(
    "M-24 89 L-29 74 -36 66 -32 66 -41 52 -37 53 -40 33 -46 36 -37 19 -41 18 -24 9 -28 5 -11 6 3 -2 1 3 23 0 18 6 Q35 7 39 25 L44 21 41 41 45 40 39 60 41 61 32 71 30 83 25 79 17 92 11 87 -5 95 -4 89 -17 94 -16 86Z",
    hair,
  );
  shape("M-41 44 Q-46 -4 -3 -1 Q46 -6 40 45 L32 64 -32 67Z", hair);
  const rand = random(72);
  for (let i = 0; i < 95; i++) {
    const a = rand() * PI,
      px = cos(a) * 39,
      py = 39 - sin(a) * 37;
    const tipX = px + 7 + rand() * 6 + sin(phase * 1.5 + i) * 2,
      tipY = py - 3 - rand() * 6;
    c.fillStyle = i % 6 ? "#181429" : "#e5a0ab75";
    c.beginPath();
    c.moveTo(px * 0.77, py + 10);
    c.quadraticCurveTo(px, py - 8, tipX, tipY);
    c.quadraticCurveTo(px + 4, py - 4, px * 0.96, py + 12);
    c.fill();
  }
  c.restore();
}
export function createForest(canvas) {
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) return null;
  const r = random(384),
    trees = Array.from({ length: 4 }, (_, i) => pine(i + 9));
  // Smaller, prefiltered trees keep the distant canopy inexpensive.
  const distant = trees.map((tree) => {
    const small = surface(96, 240);
    small.imageSmoothingQuality = "high";
    small.drawImage(tree, 0, 0, 96, 240);
    return small.canvas;
  });
  const ridges = ["#8869a1", "#554d87", "#343664", "#222b54"].map((v, i) =>
    ridge(i * 9, v),
  );
  const fog = cloud(13);
  const stars = Array.from({ length: 460 }, () => [r(), r(), r(), r() * 6]);
  const trunks = Array.from({ length: 200 }, (_, i) => ({
    x: (i % 2 ? -1 : 1) * (4.2 + r() ** 2 * 18),

    h: 6 + r() * 13,
    tree: trees[i % 4],
  }));
  let w, h, mobile;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    mobile = w <= 600;
    const scale = Math.min(devicePixelRatio, 1.5, 1600 / w, 1250 / h);
    canvas.width = w * scale;
    canvas.height = h * scale;
    c.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function draw(t) {
    const phase = t * 4.25,
      center = (mobile ? 0.61 : 0.732) * w,
      unit = mobile ? w * 0.78 : h;
    const horizon =
      h * (mobile ? 0.74 : 0.59) +
      unit * (0.003 * cos(phase * 2) + 0.012 * sin(t * 0.54));
    const yaw = unit * (0.035 * sin(t * 0.42) + 0.006 * sin(phase));
    const focus = center + yaw,
      travel = t * 1.42;
    c.fillStyle = gradient(c, 0, 0, 0, horizon, [
      "#050a20",
      "#17275b",
      "#59488d",
      "#be73ad",
      "#ffb08d",
    ]);
    c.fillRect(0, 0, w, h);
    glow(
      c,
      focus - unit * 0.14,
      horizon - unit * 0.11,
      unit * 0.62,
      unit * 0.36,
      "#ff936ea1",
    );
    for (const [u, v, size, a] of stars) {
      c.globalAlpha = 0.5 + 0.32 * sin(t * 1.4 + a);
      c.fillStyle = "#fff4ee";
      c.fillRect(
        u * (w + 140) - 70 + yaw,
        v * horizon * 0.79,
        size * 1.9 + 0.25,
        size * 1.9 + 0.25,
      );
    }
    c.globalAlpha = 1;
    const mx = focus - unit * 0.115,
      my = horizon - unit * 0.314;
    glow(c, mx, my, unit * 0.16, unit * 0.16, "#ffdec57a");
    c.fillStyle = "#fff4de";
    c.beginPath();
    c.arc(mx, my, unit * 0.033, 0, PI * 2);
    c.fill();
    function mist(i, y, alpha) {
      const width = unit * (1.25 + i * 0.12);
      c.globalAlpha = alpha;
      for (let j = -1; j < Math.ceil(w / width) + 1; j++) {
        const x =
          width * j + ((t * unit * (0.021 + i * 0.007) + i * 340) % width);
        c.drawImage(fog, x - width * 0.15, y, width * 1.3, width * 0.19);
      }
      c.globalAlpha = 1;
    }
    mist(0, horizon - unit * 0.415, 0.47);
    for (let i = 0; i < 4; i++) {
      const width = Math.max(w * 1.55, unit * 2.75);
      c.drawImage(
        ridges[i],
        (w - width) / 2 +
          yaw * (1 + i * 0.22) +
          unit * 0.049 * sin(t * 0.27 + i),
        horizon - unit * (0.32 - i * 0.06),
        width,
        unit * 0.53,
      );
      mist(i, horizon - unit * (0.245 - i * 0.064), 0.52);
    }
    c.fillStyle = gradient(c, 0, horizon, 0, h, [
      "#494167",
      "#18192e",
      "#060918",
    ]);
    c.fillRect(0, horizon, w, h - horizon);
    // Camera-facing trees are projected far to near using focal length / z.
    const start = Math.floor(travel / 0.43);
    for (let j = 199; j >= 1; j--) {
      const index = (start + j) % 200,
        node = trunks[index],
        z = (start + j) * 0.43 - travel;
      const scale = (unit * 0.78) / z;
      const x =
        focus + (node.x - 0.28 * sin(t * 0.48) - 0.06 * sin(phase)) * scale;
      const height = node.h * scale,
        width = height * 0.4;
      if (z < 0.5 || x + width * 0.6 < 0 || x - width * 0.6 > w) continue;
      const foot = horizon + scale * 1.74;
      c.globalAlpha = Math.max(0.018, Math.exp(-z * 0.059));
      c.save();
      c.translate(x, foot);
      glow(c, 0, 0, scale * 2, scale * 0.34, "#070d21e0");
      c.transform(
        1,
        0,
        0.012 * sin(t * 1.15 + index) + 0.004 * cos(t * 2.2),
        1,
        0,
        0,
      );
      c.drawImage(
        height < 330 ? distant[index % 4] : node.tree,
        -width / 2,
        -height,
        width,
        height,
      );
      c.restore();
    }
    c.globalAlpha = 1;
    glow(c, focus, horizon, unit * 0.32, unit * 0.13, "#e4acff55");
    mist(3, horizon - unit * 0.135, 0.48);
    mist(2, horizon + unit * 0.01, 0.26);
    walker(
      c,
      center + yaw * 0.32,
      horizon - unit * (mobile ? 0.205 : 0.184),
      unit * (mobile ? 0.0023 : 0.00204),
      phase,
    );
    for (let i = 0; i < 52; i++) {
      const [u, v, size, a] = stars[i];
      const x = (u * w + t * (4 + size * 8) + sin(a + t) * 10 + w) % w,
        y = (v * h - ((t * (4 + size * 6)) % h) + h) % h;
      c.globalAlpha = 0.5 + 0.38 * sin(a + t * 1.5);
      glow(c, x, y, 9 * size, 9 * size, "#ffb86499");
      c.fillStyle = "#ffe4ac";
      c.beginPath();
      c.arc(x, y, 1.7 * size, 0, PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  return { resize, draw };
}
