(function () {
/**
 * Main entry point — orchestrates hero ridge canvas, navigation state,
 * scroll-linked counters & dot matrices, project showcase + modal,
 * mountain climb journey, and interactive capsule physics skills chamber.
 */

const { PROFILE, PROJECTS, PROJECT_SCENES } = window.PORTFOLIO;
const initMountainClimb = window.initMountainClimb;
const initSkillsPhysics = window.initSkillsPhysics;

const $ = (s) => document.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Footer year
const yearEl = $("#year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ============================================================================
// 1. HEADER & MOBILE MENU
// ============================================================================
const header = $("#site-header");
const menuToggle = $("#menu-toggle");
const siteNav = $(".site-nav");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const open = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });

  $$(".site-nav a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });
}

// Highlight current nav item as user scrolls
const navLinks = $$(".site-nav a[href^='#']");
const trackedSections = navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && trackedSections.length) {
  const navIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = "#" + entry.target.id;
        navLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === id));
      });
    },
    { rootMargin: "-38% 0px -52% 0px" }
  );
  trackedSections.forEach((sec) => navIO.observe(sec));
}

// ============================================================================
// 2. ABOUT HIGHLIGHTS & CONTOUR RINGS
// ============================================================================
const factsStrip = $("#facts-strip");
if (factsStrip) {
  factsStrip.innerHTML = PROFILE.highlights
    .map((h) => `<div><dt>${h.label}</dt><dd>${h.value}</dd></div>`)
    .join("");
}

const rings = $("#rings");
if (rings) {
  rings.innerHTML = [20, 35, 50, 65, 80, 95]
    .map(
      (r) =>
        `<path class="draw" pathLength="1" d="M${100 + r} 100C${100 + r} ${100 + r * 0.7} ${100 + r * 0.4} ${100 + r} 100 ${100 + r * 0.85}S${100 - r} ${100 + r * 0.5} ${100 - r * 0.9} 100 ${100 - r * 0.5} ${100 - r} 100 ${100 - r * 0.9} ${100 + r} ${100 - r * 0.6} ${100 + r} 100Z"/>`
    )
    .join("");
}

// ============================================================================
// 3. PROJECTS LIST & CASE STUDY MODAL
// ============================================================================
const listEl = $("#list");
const dialog = $("#project-dialog");
const storyEl = $("#story");
const dialogMeta = $("#dialog-meta");
const prevBtn = $("#prev-project");
const nextBtn = $("#next-project");
let currentProjectIdx = 0;

function openProject(idx) {
  if (!dialog || !storyEl) return;
  $(".dialog-nav").style.display = "";
  currentProjectIdx = (idx + PROJECTS.length) % PROJECTS.length;
  const p = PROJECTS[currentProjectIdx];
  if (dialogMeta) dialogMeta.textContent = `EXPEDITION ${p.index} / 0${PROJECTS.length} · ${p.category}`;

  const techHtml = p.tech.length
    ? `<div><span class="story-label">Built with</span><div class="work-tags">${p.tech.map((t) => `<span>${t}</span>`).join("")}</div></div>`
    : "";
  const roleHtml = p.role
    ? `<div><span class="story-label">My part</span><p class="story-val">${p.role}</p></div>`
    : "";

  storyEl.innerHTML = `
    <h3 id="dialog-title">${p.name}</h3>
    <img src="${p.image}" alt="${p.name} interface preview">
    <p class="story-summary">${p.summary}</p>
    <div class="story-grid">
      ${roleHtml}
      ${techHtml}
      <div><span class="story-label">Status</span><p class="story-val">${p.status}</p></div>
    </div>
  `;

  if (!dialog.open) dialog.showModal();
}

const sceneObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    const card = e.target.closest(".work");
    if (card) card.classList.toggle("on", e.isIntersecting);
  });
});

if (listEl) {
  PROJECTS.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "work";
    btn.dataset.s = "";
    btn.innerHTML = `
      <div class="work-media">
        <img src="${p.image}" alt="${p.name} screenshot">
        <span class="work-index-badge mono">${p.index}</span>
      </div>
      <div class="work-body">
        <span class="work-cat mono">${p.category}</span>
        <h3>${p.name}</h3>
        <div class="work-scene-wrap">
          <svg class="scene" viewBox="0 0 300 170" role="img" aria-label="How ${p.name} works">${PROJECT_SCENES[i]}</svg>
        </div>
        <p class="work-status">${p.status}</p>
        ${p.tech.length ? `<div class="work-tags">${p.tech.slice(0, 5).map((t) => `<span>${t}</span>`).join("")}${p.tech.length > 5 ? `<span>+${p.tech.length - 5}</span>` : ""}</div>` : ""}
        <span class="work-cta">Read the story <span aria-hidden="true">→</span></span>
      </div>
    `;
    btn.addEventListener("click", () => openProject(i));
    listEl.appendChild(btn);
    sceneObserver.observe(btn.querySelector(".scene"));
  });
}

if (prevBtn) prevBtn.addEventListener("click", () => openProject(currentProjectIdx - 1));
if (nextBtn) nextBtn.addEventListener("click", () => openProject(currentProjectIdx + 1));
if (dialog) {
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}

// ============================================================================
// 4. INTERACTIVE SKILLS MOTION PHYSICS
// ============================================================================
const usedText = $("#used");
const usedLabel = $("#used-label");
const usedProjects = $("#used-projects");

function projectsUsingSkill(skillName) {
  return PROJECTS.filter((p) => p.tech.includes(skillName));
}

function getRelatedSkills(skillName) {
  const related = new Set();
  projectsUsingSkill(skillName).forEach((p) => {
    p.tech.forEach((t) => {
      if (t !== skillName) related.add(t);
    });
  });
  return [...related];
}

const physics = initSkillsPhysics({
  arena: $("#skills-arena"),
  statusEl: $("#arena-status"),
  reducedMotion,
  getRelatedSkills,
  onSelect: (skillName) => {
    if (!usedText || !usedLabel || !usedProjects) return;
    if (!skillName) {
      usedLabel.textContent = "Selected skill";
      usedText.textContent = "Click a skill chip to illuminate where it appears across my projects.";
      usedProjects.innerHTML = "";
      return;
    }

    const matches = projectsUsingSkill(skillName);
    usedLabel.textContent = skillName;
    if (matches.length) {
      usedText.textContent = `${skillName} powers ${matches.map((p) => p.name).join(" and ")}. Related stack chips are highlighted above.`;
      usedProjects.innerHTML = matches
        .map((p) => `<button type="button" class="readout-chip" data-open="${PROJECTS.indexOf(p)}">Open ${p.name} ↗</button>`)
        .join("");
      $$(".readout-chip", usedProjects).forEach((chip) => {
        chip.addEventListener("click", () => openProject(Number(chip.dataset.open)));
      });
    } else {
      usedText.textContent = `${skillName} is part of my engineering toolkit.`;
      usedProjects.innerHTML = "";
    }
  },
});

// Physics toolbar buttons
$$(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.mode;
    $$(".mode-btn").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    if (physics) physics.setMode(mode);
  });
});

const shakeBtn = $("#btn-shake");
const dropBtn = $("#btn-drop");
if (shakeBtn) shakeBtn.addEventListener("click", () => physics && physics.shake());
if (dropBtn) dropBtn.addEventListener("click", () => physics && physics.reset());

// ============================================================================
// 5. CONTACT LINKS
// ============================================================================
const { email, linkedin, instagram, github } = PROFILE.links;
const cta = $("#cta");
if (cta) cta.href = email ? `mailto:${email}` : github;

const linksEl = $("#links");
if (linksEl) {
  linksEl.innerHTML = [
    ["GitHub", github],
    ["LinkedIn", linkedin],
    ["Instagram", instagram],
    ["Email", email && `mailto:${email}`],
  ]
    .filter((entry) => entry[1])
    .map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`)
    .join("");
}

// ============================================================================
// 6. HERO ALPENGLOW RIDGES CANVAS + SCROLL DOT MATRICES
// ============================================================================
const land = $("#land");
const trail = $("#trail");
let mouseX = 0;
const t0 = performance.now();

function fitCanvas(c) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = c.clientWidth;
  const h = c.clientHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  const ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [ctx, w, h];
}

function drawHills(now) {
  if (!land) return;
  const [ctx, w, h] = fitCanvas(land);
  ctx.clearRect(0, 0, w, h);
  const k = reducedMotion ? 1 : Math.min(1, (now - t0) / 1600);
  const y0 = window.scrollY;
  const lines = w < 700 ? 10 : 18;

  for (let i = 0; i < lines; i++) {
    ctx.beginPath();
    const base = h * (0.48 + i * 0.036) - y0 * i * 0.012;
    for (let u = 0; u <= w * k + 10; u += 8) {
      const s = (u + mouseX * i * 0.7) / Math.max(1, w);
      const ridgeY = base - Math.max(0, Math.sin(s * 7 + i * 0.35) + 0.5 * Math.sin(s * 17 + i)) * h * 0.095;
      if (u === 0) ctx.moveTo(u, ridgeY);
      else ctx.lineTo(u, ridgeY);
    }
    if (i === 9) {
      const g = ctx.createLinearGradient(0, 0, ctx.canvas.clientWidth, 0);
      g.addColorStop(0, "#F06D2F"); g.addColorStop(0.5, "#E8B17A"); g.addColorStop(1, "#5b9bd5");
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.6;
    } else if (i === 6) {
      ctx.strokeStyle = "rgba(232, 177, 122, 0.28)";
      ctx.lineWidth = 1;
    } else {
      ctx.strokeStyle = "rgba(244, 239, 230, 0.11)";
      ctx.lineWidth = 0.9;
    }
    ctx.stroke();
  }

  if (k < 1) requestAnimationFrame(drawHills);
}

function drawDots(c, p) {
  const [ctx, w, h] = fitCanvas(c);
  ctx.clearRect(0, 0, w, h);
  const T = Number(c.dataset.t);
  const K = Number(c.dataset.k);
  const cols = Math.ceil(Math.sqrt((T * w) / Math.max(1, h)));
  const g = w / cols;
  const size = Math.max(1.5, g * 0.56);

  for (let i = 0; i < T; i++) {
    const isHighlight = (i * 37) % T < K;
    if (isHighlight && p > 0.35) {
      ctx.fillStyle = "#F06D2F";
    } else {
      const alpha = isHighlight ? 0.65 : Math.max(0.10, 0.52 - 0.38 * p);
      ctx.fillStyle = `rgba(244, 239, 230, ${alpha.toFixed(2)})`;
    }
    const x = (i % cols) * g;
    const y = Math.floor(i / cols) * g + (1 - p) * (i % 7) * 5;
    ctx.fillRect(x, y, size, size);
  }
}

function onScroll() {
  const H = window.innerHeight;
  const maxScroll = Math.max(1, document.body.scrollHeight - H);
  if (trail) trail.style.setProperty("--p", reducedMotion ? 1 : window.scrollY / maxScroll);
  if (header) header.classList.toggle("is-scrolled", window.scrollY > 36);

  $$("[data-s]").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > H || r.bottom < 0) return;
    const p = reducedMotion ? 1 : Math.min(1, Math.max(0, (H - r.top) / (H * 0.82)));
    el.style.setProperty("--p", p);
    el.querySelectorAll("[data-n]").forEach((n) => {
      n.textContent = Math.round(Number(n.dataset.n) * p);
    });
    const c = el.querySelector(".dots");
    if (c) drawDots(c, p);
  });

  if (window.scrollY < H) drawHills(t0 + 2000);
}

let scrollQueued = 0;
const tick = () => {
  if (!scrollQueued) {
    scrollQueued = requestAnimationFrame(() => {
      scrollQueued = 0;
      onScroll();
    });
  }
};

if (!reducedMotion) {
  $$("[data-s]").forEach((el) => { const r = el.getBoundingClientRect(); el.style.setProperty("--p", r.top < window.innerHeight ? 1 : 0); });
  window.addEventListener("scroll", tick, { passive: true });
  if (window.matchMedia("(pointer: fine)").matches) {
    const hero = $("#top");
    if (hero) {
      hero.addEventListener("mousemove", (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 34;
        drawHills(t0 + 2000);
      });
    }
  }
}

window.addEventListener("resize", () => {
  onScroll();
  $$(".dots").forEach((c) => drawDots(c, 1));
});

if (reducedMotion) {
  $$(".dots").forEach((c) => drawDots(c, 1));
  drawHills(0);
} else {
  onScroll();
  requestAnimationFrame(drawHills);
}

// Events timeline: one card per event
const eventsEl = $("#events-list");
if (eventsEl) {
  const all = window.PORTFOLIO.EVENTS;
  const photosOf = (e) => (e.tall ? [e.tall, ...e.photos] : e.photos);
  eventsEl.innerHTML = all.map((e, i) => `
    <article class="ev">
      <span class="ev-num mono">${String(all.length - i).padStart(2, "0")}</span>
      <div class="ev-card">
        <p class="ev-tag mono">${e.tag || "Event"}</p>
        <p class="ev-date mono">📅 ${e.when}</p>
        <h3>${e.name}</h3>
        <p class="ev-sum">${e.summary || ""}</p>
        <p class="ev-place">📍 ${e.city}</p>
        <p class="ev-count mono">Event gallery · ${photosOf(e).length} photos</p>
        <div class="ev-grid">${photosOf(e).map((p, n) => `<button type="button" data-src="${p}" aria-label="Enlarge photo ${n + 1} from ${e.name}"><img src="${p}" alt="" loading="lazy"></button>`).join("")}</div>
        ${e.story ? `<button type="button" class="work-cta event-cta">Read the story <span aria-hidden="true">→</span></button>` : ""}
      </div>
    </article>`).join("");

  const open = (meta, html) => {
    dialogMeta.textContent = meta;
    storyEl.innerHTML = html;
    $(".dialog-nav").style.display = "none";
    dialog.showModal();
  };
  $$(".ev", eventsEl).forEach((card, i) => {
    const e = all[i];
    card.addEventListener("click", (ev) => {
      const thumb = ev.target.closest("[data-src]");
      if (thumb) {
        open(`PHOTO · ${e.when}`, `<h3 id="dialog-title">${e.name}</h3><img src="${thumb.dataset.src}" alt="Photo from ${e.name}" style="display:block;width:100%;height:auto;aspect-ratio:auto">`);
      } else if (ev.target.closest(".event-cta")) {
        open(`EVENT · ${e.when} · ${e.city}`, `<h3 id="dialog-title">${e.name}</h3><div class="event-story">${e.story.map((t) => `<p>${t}</p>`).join("")}</div>`);
      }
    });
  });
}

// Certificates
const certsEl = $("#certs-list");
if (certsEl) {
  window.PORTFOLIO.CERTIFICATES.forEach((c) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "cert";
    card.innerHTML = `<img src="${c.image}" alt="${c.name} certificate" loading="lazy"><strong>${c.name}</strong><span>${c.issuer}</span><span>${c.when}</span>`;
    card.addEventListener("click", () => {
      dialogMeta.textContent = `CERTIFICATE · ${c.when}`;
      storyEl.innerHTML = `<h3 id="dialog-title">${c.name}</h3><img src="${c.image}" alt="${c.name} certificate" style="width:100%;height:auto;aspect-ratio:auto">`;
      $(".dialog-nav").style.display = "none";
      dialog.showModal();
    });
    certsEl.appendChild(card);
  });
}

// Initialize procedural mountain climb
// The climb only moves when the visitor scrolls, so it runs even with reduced motion on
initMountainClimb(false);
window.addEventListener("load", onScroll);

})();

// Arrange event photos into full-width rows: wider rows on laptop, narrower on phone
const phone = window.matchMedia("(max-width: 720px)");
document.querySelectorAll(".event-photos").forEach((box) => {
  const imgs = [...box.querySelectorAll("img")];
  const layout = () => {
    const target = phone.matches ? 1.5 : 3.4; // sum of width/height ratios per row
    const r = imgs.map((im) => im.naturalWidth / im.naturalHeight || 1);
    const best = [{ cost: 0, rows: [] }];
    for (let end = 1; end <= imgs.length; end++) {
      for (let start = 0; start < end; start++) {
        const sum = r.slice(start, end).reduce((a, b) => a + b, 0);
        const cost = best[start].cost + (sum - target) ** 2;
        if (!best[end] || cost < best[end].cost) best[end] = { cost, rows: [...best[start].rows, [start, end]] };
      }
    }
    box.replaceChildren(...best[imgs.length].rows.map(([a, b]) => {
      const row = document.createElement("div");
      row.className = "photo-row";
      imgs.slice(a, b).forEach((im, i) => {
        im.style.setProperty("--r", r[a + i].toFixed(3));
        row.appendChild(im);
      });
      return row;
    }));
  };
  Promise.all(imgs.map((im) => {
    im.loading = "eager";
    return im.decode().catch(() => {});
  })).then(layout);
  phone.addEventListener("change", layout);
});
