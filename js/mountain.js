(function () {
/**
 * Procedural Alpenglow Mountain Climb Visualization.
 * Scroll-linked ascent from Base Camp (2025) to the 2029 summit,
 * re-shaded in warm basalt rock, amber-rose alpenglow snow, and copper route lighting.
 */

window.initMountainClimb = function initMountainClimb(reducedMotion) {
  const m = document.querySelector("#mt");
  const sec = document.querySelector("#climb");
  const trail = document.querySelector("#trail");
  const hudAlt = document.querySelector("#hud-alt");
  const hudFill = document.querySelector("#hud-fill");
  const notes = [...document.querySelectorAll(".notes div")];
  const view = document.querySelector(".view");

  if (!m || !sec) return;

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const ridge = (pts, jitter) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = pts[i - 1];
      const [c, e] = pts[i];
      for (let k = 1; k <= 9; k++) {
        out.push([
          a + ((c - a) * k) / 9,
          b + ((e - b) * k) / 9 + (k < 9 ? (rnd() - 0.5) * jitter : 0),
        ]);
      }
    }
    return out;
  };

  const line = (p) => "M" + p.map((q) => `${q[0].toFixed(0)} ${q[1].toFixed(0)}`).join("L");
  const fill = (p) => `${line(p)}L1900 2000L-900 2000Z`;

  const far = ridge(
    [[-900, 1100], [-350, 700], [50, 1000], [300, 720], [640, 1050], [950, 620], [1300, 950], [1900, 700]],
    60
  );
  const mid = ridge(
    [[-900, 1350], [-250, 1050], [150, 1250], [420, 940], [800, 1280], [1100, 960], [1900, 1300]],
    55
  );
  const peak = ridge(
    [[-500, 1700], [-60, 1250], [140, 1040], [260, 760], [390, 520], [500, 130], [590, 390], [700, 600], [760, 880], [960, 1150], [1500, 1700]],
    46
  );
  const front = ridge(
    [[-900, 1600], [-200, 1520], [200, 1640], [650, 1560], [1100, 1650], [1900, 1520]],
    40
  );

  const hash = (i, j) => {
    let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };

  const nz = (x, y) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    let u = x - i;
    let v = y - j;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    const a = hash(i, j);
    const b = hash(i + 1, j);
    const c = hash(i, j + 1);
    const e = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a + (a - b - c + e) * u) * v;
  };

  const rg = (x, y) => {
    let s = 0;
    let a = 0.55;
    for (let o = 0; o < 5; o++) {
      const n = 1 - Math.abs(2 * nz(x, y) - 1);
      s += a * n * n;
      x *= 2.1;
      y *= 2.1;
      a *= 0.5;
    }
    return s;
  };

  const cl01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * t;

  const topAt = (p, x) => {
    let i = 1;
    while (i < p.length - 1 && p[i][0] < x) i++;
    const [a, b] = p[i - 1];
    const [c, e] = p[i];
    return b + (e - b) * cl01((x - a) / (c - a || 1)) + (rg(x / 70, 3) - 0.5) * 34;
  };

  const fb = (x, y) => {
    let s = 0;
    let a = 0.5;
    for (let o = 0; o < 5; o++) {
      s += a * nz(x, y);
      const t = x;
      x = 1.7 * t + 1.1 * y + 9;
      y = 1.7 * y - 1.1 * t + 4;
      a *= 0.5;
    }
    return s;
  };

  const nap = () => new Promise((r) => setTimeout(r));

  async function renderRock(pts, s, sx, snow, haze) {
    const y0 = Math.min(...pts.map((p) => p[1])) - 30;
    const W = (2800 * s) | 0;
    const H = ((2000 - y0) * s) | 0;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    const im = ctx.createImageData(W, H);
    const o = im.data;
    const f = new Float32Array(W * H);
    const top = [];

    for (let i = 0; i < W; i++) top[i] = topAt(pts, -900 + i / s);

    for (let j = 0; j < H; j++) {
      if (j % 16 === 0) await nap();
      for (let i = 0; i < W; i++) {
        const X = -900 + i / s;
        const Y = y0 + j / s;
        if (Y < top[i] - 8) continue;
        const u = ((X - sx) / (Y - y0 + 240)) * 520;
        const q = fb(X / 90, Y / 90);
        f[j * W + i] = rg(u / 120 + q * 1.6, Y / 300 + q * 1.2) + fb(X / 22, Y / 30) * 0.45;
      }
    }

    // Alpenglow palette: warm basalt shadow, amber-lit granite, warm cream snow
    const R = [15, 13, 14];      // deep basalt shadow
    const L = [126, 98, 86];     // sunlit warm rock
    const S = [92, 82, 86];      // shaded snow (dusty slate-rose)
    const T = [250, 224, 198];   // alpenglow sunlit snow peak
    const Z = [36, 30, 32];      // atmospheric warm-obsidian haze

    for (let j = 0; j < H; j++) {
      if (j % 16 === 0) await nap();
      for (let i = 0; i < W; i++) {
        const k = j * W + i;
        const X = -900 + i / s;
        const Y = y0 + j / s;
        const d = (Y - top[i]) * s;
        if (d < 0) continue;

        const dx = (f[k + 1] || f[k]) - (f[k - 1] || f[k]);
        const dy = (f[k + W] || f[k]) - (f[k - W] || f[k]);
        const g = fb(X / 11, Y / 16);
        const face = cl01((X - sx - (fb(X / 80, Y / 80) - 0.47) * 420) / 90 + 0.5);
        const l = cl01(0.16 + face * 0.36 + (dy * 0.5 - dx) * s * 6 + (g - 0.5) * 0.7);
        const sn =
          cl01((fb(X / 55, Y / 120) - 0.5 + (0.95 - f[k]) * 0.35 + cl01((snow - Y) / 380) * 0.62 - 0.42) * 9 + (g - 0.5) * 3) *
          cl01((snow + 200 - Y) / 200);
        const hz = cl01(haze + (Y - 1150) / 900);
        const lit = cl01((l - 0.12) * 1.7);

        for (let n = 0; n < 3; n++) {
          o[k * 4 + n] = mix(mix(mix(R[n], L[n], l), mix(S[n], T[n], lit), sn), Z[n], hz);
        }
        o[k * 4 + 3] = 255 * cl01(d);
      }
    }

    ctx.putImageData(im, 0, 0);
    return `<image href="${c.toDataURL()}" x="-900" y="${y0}" width="2800" height="${2000 - y0}" preserveAspectRatio="none"/>`;
  }

  function makeCloudPuff() {
    const c = document.createElement("canvas");
    c.width = 400;
    c.height = 150;
    const ctx = c.getContext("2d");
    const im = ctx.createImageData(400, 150);
    for (let j = 0; j < 150; j++) {
      for (let i = 0; i < 400; i++) {
        const k = (j * 400 + i) * 4;
        const r = Math.hypot((i - 200) / 200, (j - 75) / 75);
        const n = fb(i / 55, j / 28);
        im.data.set([236, 206, 184, 255 * cl01((1 - r) * 2.2) * cl01((n - 0.3) * 2.6)], k);
      }
    }
    ctx.putImageData(im, 0, 0);
    return c.toDataURL();
  }

  const route = "M230 1510L520 1400 300 1270 560 1150 350 1020 590 900 400 780 540 660";
  const topRoute = "M540 660L430 540 525 420 470 290 500 140";
  const cloud = (x, y, r, o, d) =>
    `<image class="cloud puff" style="animation-delay:-${d}s" x="${x - r}" y="${y - r * 0.4}" width="${r * 2}" height="${r * 0.8}" opacity="${o}" preserveAspectRatio="none"/>`;

  m.innerHTML = `
    <defs>
      <radialGradient id="dawnGlow" cx="52%" cy="16%" r="55%">
        <stop offset="0%" stop-color="#F06D2F" stop-opacity="0.34"/>
        <stop offset="45%" stop-color="#E8B17A" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#0A0B0D" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="fd" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="520" y2="760">
        <stop stop-color="#666"/>
        <stop offset="1" stop-color="#fff"/>
      </linearGradient>
      <mask id="done" maskUnits="userSpaceOnUse" x="-900" y="0" width="2800" height="2000">
        <rect x="-900" width="2800" height="2000" fill="url(#fd)"/>
      </mask>
    </defs>
    <rect x="-900" y="0" width="2800" height="1600" fill="url(#dawnGlow)"/>
    <g id="f"></g>
    <g id="n"></g>
    <g mask="url(#done)" id="pk"></g>
    <path d="${line(peak.map(([x]) => [x, topAt(peak, x)]))}" fill="none" stroke="#E8B17A" stroke-opacity=".26" stroke-width="2" stroke-dasharray="7 9"/>
    <path d="${topRoute}" fill="none" stroke="#F4EFE6" stroke-opacity=".55" stroke-width="3" stroke-dasharray="3 14"/>
    <path d="${route}" fill="none" stroke="#F4EFE6" stroke-opacity=".18" stroke-width="4"/>
    <path d="${route}" fill="none" stroke="#0A0B0D" stroke-opacity=".75" stroke-width="11"/>
    <path id="rt" d="${route}" fill="none" stroke="#F06D2F" stroke-width="5.5" stroke-linecap="round"/>
    <g id="camps"></g>
    <g id="man" stroke="#FF8749" stroke-width="6" stroke-linecap="round" fill="none">
      <path id="legs"/>
      <path d="M0-18L3-36"/>
      <rect x="-11" y="-36" width="9" height="17" rx="3" fill="#F06D2F" stroke="none"/>
      <circle cx="5" cy="-47" r="8" fill="#F4EFE6" stroke="none"/>
      <path d="M3-32L14-22 17 0" stroke="#E8B17A" stroke-width="3"/>
    </g>
    <path d="M500 140v-55l48 15-48 15" fill="#F06D2F" fill-opacity="0.85" stroke="#F4EFE6" stroke-width="2.5"/>
    <text x="562" y="106" fill="#E8B17A">2029</text>
    ${cloud(470, 210, 220, 0.72, 0) + cloud(610, 270, 180, 0.48, 5) + cloud(330, 300, 200, 0.36, 9) + cloud(850, 480, 240, 0.16, 3) + cloud(80, 620, 260, 0.12, 7)}
    <path d="${fill(front)}" fill="#0A0B0D"/>
  `;

  // Instant silhouette fallback while procedural textures paint asynchronously
  [
    ["#f", far, "#1A1617"],
    ["#n", mid, "#131011"],
    ["#pk", peak, "#1E1A19"],
  ].forEach(([id, p, c]) => {
    m.querySelector(id).innerHTML = `<path d="${fill(p)}" fill="${c}"/>`;
  });

  const paint = async () => {
    const sm = window.innerWidth < 700;
    const u = makeCloudPuff();
    m.querySelectorAll(".puff").forEach((el) => el.setAttribute("href", u));
    for (const [id, ...args] of [
      ["#pk", peak, sm ? 0.3 : 0.48, 500, 900, 0],
      ["#n", mid, sm ? 0.14 : 0.22, 420, 1000, 0.32],
      ["#f", far, sm ? 0.12 : 0.18, 300, 900, 0.66],
    ]) {
      m.querySelector(id).innerHTML = await renderRock(...args);
    }
  };
  setTimeout(paint, reducedMotion ? 0 : 750);

  const rt = m.querySelector("#rt");
  const L = rt.getTotalLength();
  const at = [0, 0.34, 0.67, 1];

  m.querySelector("#camps").innerHTML = ["2025", "Projects", "AWS group", "Now"]
    .map((name, i) => {
      const p = rt.getPointAtLength(L * at[i]);
      const left = p.x > 450;
      return `<g transform="translate(${p.x + (left ? 32 : -32)} ${p.y})">
        <g class="tent">
          <path d="M-30 0L0-34 30 0Z" fill="#F4EFE6"/>
          <path d="M-9 0L0-22 9 0Z" fill="#F06D2F"/>
          <text x="0" y="28" text-anchor="middle">${name}</text>
        </g>
      </g>`;
    })
    .join("");

  const tents = [...m.querySelectorAll(".tent")];

  function draw() {
    const r = sec.getBoundingClientRect();
    if (trail) {
      trail.style.opacity = r.top < window.innerHeight / 2 && r.bottom > window.innerHeight / 2 ? 0 : 1;
    }
    if (!reducedMotion && (r.top > window.innerHeight || r.bottom < 0)) return;

    const t = reducedMotion ? 0.8 : Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
    const w = Math.min(1, t / 0.8);
    const e = Math.max(0, (t - 0.82) / 0.18);
    const d = L * w;
    const p = rt.getPointAtLength(d);
    const stepSwing = Math.sin(d / 14) * 9;

    rt.style.strokeDasharray = `${d} ${L}`;
    rt.style.opacity = w ? 1 : 0;
    m.querySelector("#man").setAttribute("transform", `translate(${p.x} ${p.y})`);
    m.querySelector("#legs").setAttribute("d", `M${-7 - stepSwing} 0L0-18 ${7 + stepSwing} 0`);
    tents.forEach((g, i) => (g.style.opacity = w >= at[i] - 0.01 ? 1 : 0));

    const activeIdx = e > 0.25 ? 4 : at.reduce((c, v, k) => (w >= v - 0.04 ? k : c), 0);
    if (view) view.classList.toggle("top", activeIdx === 4);
    notes.forEach((n, k) => n.classList.toggle("on", k === activeIdx));

    if (hudAlt) {
      const year = Math.round(2025 + t * 4);
      const meters = Math.round(2025 + t * 2840);
      hudAlt.textContent = e > 0.25 ? `HORIZON ${year}` : `ALT ${meters.toLocaleString()}M`;
    }
    if (hudFill) hudFill.style.transform = `scaleX(${t.toFixed(3)})`;

    if (reducedMotion) {
      m.setAttribute("viewBox", "0 0 1000 1700");
      return;
    }

    const a = m.clientWidth / Math.max(1, m.clientHeight);
    const vh = (a < 0.8 ? 850 : 720) * (1 + 0.35 * e);
    const vw = vh * a;
    const cx = p.x + (500 - p.x) * (a > 1 ? 0.6 : e);
    const cy = p.y - vh * 0.08 + (300 - p.y + vh * 0.08) * e;
    m.setAttribute("viewBox", `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`);
    m.querySelector("#f").setAttribute("transform", `translate(0 ${(cy - 1100) * 0.45})`);
    m.querySelector("#n").setAttribute("transform", `translate(0 ${(cy - 1300) * 0.2})`);
  }

  let queued = 0;
  window.addEventListener(
    "scroll",
    () => {
      if (!queued) {
        queued = requestAnimationFrame(() => {
          queued = 0;
          draw();
        });
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", draw);
  draw();
}

})();
