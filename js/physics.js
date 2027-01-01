(function () {
/**
 * Custom 2D Capsule Rigid-Body Physics Engine for the Skills Chamber.
 * Zero external dependencies — true segment-to-segment capsule collisions,
 * rotational torque, wall bounces, pointer grab & throw momentum,
 * and three interactive physics modes (Gravity, Zero-G, Cluster).
 */

const { SKILLS, SKILL_CATEGORIES } = window.PORTFOLIO;

const MODE_LABELS = {
  gravity: "GRAVITY · DRAG, FLING OR CLICK",
  zerog: "ZERO-G · WEIGHTLESS DRIFT",
  magnet: "CLUSTER · GROUPED BY DOMAIN",
};

const CLUSTER_ANCHORS = {
  lang:    { x: 0.20, y: 0.34 },
  ai:      { x: 0.50, y: 0.26 },
  web:     { x: 0.80, y: 0.34 },
  backend: { x: 0.34, y: 0.72 },
  tools:   { x: 0.70, y: 0.72 },
};

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

/**
 * Closest points between two 2D line segments AB and CD.
 * Returns { p1x, p1y, p2x, p2y, dx, dy, distSq }.
 */
function closestPointsSegments(ax, ay, bx, by, cx, cy, dx, dy) {
  const ux = bx - ax;
  const uy = by - ay;
  const vx = dx - cx;
  const vy = dy - cy;
  const wx = ax - cx;
  const wy = ay - cy;

  const a = ux * ux + uy * uy;
  const b = ux * vx + uy * vy;
  const c = vx * vx + vy * vy;
  const d = ux * wx + uy * wy;
  const e = vx * wx + vy * wy;
  const denom = a * c - b * b;

  let sN, sD = denom;
  let tN, tD = denom;

  if (denom < 1e-6) {
    sN = 0.0;
    sD = 1.0;
    tN = e;
    tD = c;
  } else {
    sN = b * e - c * d;
    tN = a * e - b * d;
    if (sN < 0.0) {
      sN = 0.0;
      tN = e;
      tD = c;
    } else if (sN > sD) {
      sN = sD;
      tN = e + b;
      tD = c;
    }
  }

  if (tN < 0.0) {
    tN = 0.0;
    if (-d < 0.0) sN = 0.0;
    else if (-d > a) sN = sD;
    else { sN = -d; sD = a; }
  } else if (tN > tD) {
    tN = tD;
    if (-d + b < 0.0) sN = 0.0;
    else if (-d + b > a) sN = sD;
    else { sN = -d + b; sD = a; }
  }

  const sc = Math.abs(sN) < 1e-6 ? 0.0 : sN / sD;
  const tc = Math.abs(tN) < 1e-6 ? 0.0 : tN / tD;

  const p1x = ax + sc * ux;
  const p1y = ay + sc * uy;
  const p2x = cx + tc * vx;
  const p2y = cy + tc * vy;
  const rx = p1x - p2x;
  const ry = p1y - p2y;

  return { p1x, p1y, p2x, p2y, dx: rx, dy: ry, distSq: rx * rx + ry * ry };
}

window.initSkillsPhysics = function initSkillsPhysics({ arena, statusEl, onSelect, getRelatedSkills, reducedMotion }) {
  if (!arena) return null;

  let mode = "gravity";
  let selectedName = null;
  let hasDropped = false;
  let isVisible = false;
  let rafId = 0;
  let lastTime = 0;
  let arenaW = arena.clientWidth || 800;
  let arenaH = arena.clientHeight || 460;
  let timeAcc = 0;

  const bodies = [];
  let dragState = null;

  // Build DOM elements for every skill
  SKILLS.forEach((skill, idx) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "skill-body";
    el.dataset.skill = skill.name;
    el.dataset.cat = skill.category;
    el.setAttribute("aria-pressed", "false");
    el.setAttribute(
      "title",
      `${skill.name} (${SKILL_CATEGORIES[skill.category].label}) — drag, throw, or click`
    );
    el.textContent = skill.name;
    arena.appendChild(el);

    bodies.push({
      id: idx,
      name: skill.name,
      category: skill.category,
      el,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      vAngle: 0,
      width: 120,
      height: 50,
      radius: 25,
      segHalf: 35,
      mass: skill.weight || 1,
      invMass: 1 / (skill.weight || 1),
      inertia: 1000,
      invInertia: 1 / 1000,
      seed: idx * 1.73 + 0.5,
      dropDelay: idx * 0.032,
      active: true,
    });
  });

  function updateStatus() {
    if (!statusEl) return;
    statusEl.textContent = `${bodies.length} BODIES · ${MODE_LABELS[mode]}`;
  }

  function measureBodies() {
    arenaW = arena.clientWidth || 800;
    arenaH = arena.clientHeight || 460;
    for (const b of bodies) {
      const w = b.el.offsetWidth || 120;
      const h = b.el.offsetHeight || 50;
      b.width = w;
      b.height = h;
      b.radius = h * 0.5;
      b.segHalf = Math.max(0, w * 0.5 - b.radius);
      // Capsule-like moment of inertia approximation
      const L = w;
      b.inertia = (b.mass * (L * L + h * h)) / 10;
      b.invInertia = 1 / Math.max(100, b.inertia);
    }
  }

  function getEndpoints(b) {
    const c = Math.cos(b.angle);
    const s = Math.sin(b.angle);
    return {
      ax: b.x - c * b.segHalf,
      ay: b.y - s * b.segHalf,
      bx: b.x + c * b.segHalf,
      by: b.y + s * b.segHalf,
    };
  }

  function renderBody(b) {
    b.el.style.transform = `translate3d(${(b.x - b.width * 0.5).toFixed(2)}px, ${(b.y - b.height * 0.5).toFixed(2)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
  }

  function placeInitial(cascade = true) {
    measureBodies();
    const padX = 28;
    const cols = Math.max(2, Math.floor((arenaW - padX * 2) / 165));

    bodies.forEach((b, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellW = (arenaW - padX * 2) / cols;
      const jitterX = (Math.random() - 0.5) * Math.min(36, cellW * 0.25);

      b.x = clamp(padX + cellW * (col + 0.5) + jitterX, b.width * 0.5 + 8, arenaW - b.width * 0.5 - 8);
      if (cascade) {
        b.y = -60 - row * 72 - Math.random() * 48;
        b.vx = (Math.random() - 0.5) * 90;
        b.vy = 20 + Math.random() * 60;
        b.angle = (Math.random() - 0.5) * 0.48;
        b.vAngle = (Math.random() - 0.5) * 2.1;
      } else {
        b.y = clamp(70 + row * 74, b.radius + 10, arenaH - b.radius - 10);
        b.vx = (Math.random() - 0.5) * 40;
        b.vy = (Math.random() - 0.5) * 40;
        b.angle = (Math.random() - 0.5) * 0.16;
        b.vAngle = 0;
      }
      renderBody(b);
    });
  }

  function applySelectionVisuals(name) {
    selectedName = name;
    const related = name ? new Set(getRelatedSkills ? getRelatedSkills(name) : []) : new Set();

    bodies.forEach((b) => {
      const isSelected = b.name === name;
      const isRelated = !isSelected && related.has(b.name);
      b.el.setAttribute("aria-pressed", isSelected ? "true" : "false");
      b.el.classList.toggle("is-selected", isSelected);
      b.el.classList.toggle("is-related", isRelated);
      b.el.classList.toggle("is-dimmed", Boolean(name) && !isSelected && !isRelated);
    });

    // Subtle physical pop when a skill is chosen
    if (name && !reducedMotion) {
      bodies.forEach((b) => {
        if (b.name === name) {
          b.vy -= 210;
          b.vAngle += (Math.random() - 0.5) * 2.6;
        } else if (related.has(b.name)) {
          b.vy -= 130;
        }
      });
      ensureLoop();
    }

    if (onSelect) onSelect(name);
  }

  // Handle reduced motion gracefully
  if (reducedMotion) {
    arena.classList.add("is-static");
    bodies.forEach((b) => {
      b.el.addEventListener("click", () => {
        const next = selectedName === b.name ? null : b.name;
        applySelectionVisuals(next);
      });
    });
    updateStatus();
    return {
      setMode() {},
      shake() {},
      reset() {},
      select: applySelectionVisuals,
    };
  }

  // Physics step (sub-stepped for rock-solid stacking)
  function step(dt) {
    timeAcc += dt;
    const subSteps = 3;
    const sdt = dt / subSteps;
    const wallRestitution = mode === "zerog" ? 0.88 : 0.42;
    const bodyRestitution = mode === "zerog" ? 0.82 : 0.34;
    const linearDrag = mode === "gravity" ? 0.996 : mode === "zerog" ? 0.995 : 0.965;
    const angularDrag = mode === "gravity" ? 0.965 : 0.955;

    for (let s = 0; s < subSteps; s++) {
      // 1. Apply forces & integrate
      for (const b of bodies) {
        if (dragState && dragState.body === b) {
          // Spring-coupled drag tracking for buttery velocity momentum
          const k = 220;
          const damp = 18;
          const fx = (dragState.targetX - b.x) * k - b.vx * damp;
          const fy = (dragState.targetY - b.y) * k - b.vy * damp;
          b.vx += fx * sdt;
          b.vy += fy * sdt;
          b.vAngle *= 0.9;
        } else {
          if (mode === "gravity") {
            b.vy += 1260 * sdt;
            // Normalize angle into (-PI, PI] so pills never settle upside-down
            while (b.angle > Math.PI) b.angle -= Math.PI * 2;
            while (b.angle < -Math.PI) b.angle += Math.PI * 2;
            // Gentle upright self-righting torque as pills settle
            if (Math.abs(b.vy) < 120 && Math.abs(b.vx) < 90 && b.y > arenaH - 180) {
              b.vAngle += (-b.angle * 7.5 - b.vAngle * 2.2) * sdt;
            }
          } else if (mode === "zerog") {
            // Subtle alpine thermal drift
            b.vx += Math.sin(timeAcc * 0.75 + b.seed) * 42 * sdt;
            b.vy += Math.cos(timeAcc * 0.62 + b.seed * 1.3) * 34 * sdt;
            b.vAngle += Math.sin(timeAcc * 0.5 + b.seed) * 0.25 * sdt;
          } else if (mode === "magnet") {
            const anchor = CLUSTER_ANCHORS[b.category] || { x: 0.5, y: 0.5 };
            const tx = anchor.x * arenaW;
            const ty = anchor.y * arenaH;
            b.vx += (tx - b.x) * 6.5 * sdt;
            b.vy += (ty - b.y) * 6.5 * sdt;
            // Gently level pills inside cluster mode
            b.vAngle -= b.angle * 5.0 * sdt;
          }
        }

        // Clamp absurd speeds to prevent tunneling
        b.vx = clamp(b.vx, -1900, 1900);
        b.vy = clamp(b.vy, -1900, 1900);
        b.vAngle = clamp(b.vAngle, -11, 11);

        b.x += b.vx * sdt;
        b.y += b.vy * sdt;
        b.angle += b.vAngle * sdt;

        b.vx *= linearDrag;
        b.vy *= linearDrag;
        b.vAngle *= angularDrag;
      }

      // 2. Capsule-to-capsule collisions
      for (let i = 0; i < bodies.length; i++) {
        const A = bodies[i];
        const eA = getEndpoints(A);

        for (let j = i + 1; j < bodies.length; j++) {
          const B = bodies[j];
          const eB = getEndpoints(B);

          const cp = closestPointsSegments(
            eA.ax, eA.ay, eA.bx, eA.by,
            eB.ax, eB.ay, eB.bx, eB.by
          );

          const minDist = A.radius + B.radius;
          if (cp.distSq >= minDist * minDist) continue;

          const dist = Math.sqrt(cp.distSq);
          let nx, ny;
          if (dist < 1e-4) {
            const ang = (i * 2.39996 + j * 1.1) % (Math.PI * 2);
            nx = Math.cos(ang);
            ny = Math.sin(ang);
          } else {
            nx = cp.dx / dist;
            ny = cp.dy / dist;
          }

          const overlap = minDist - dist;
          const totalInvMass = A.invMass + B.invMass;

          // Positional correction (with gentle slop to avoid jitter)
          const corr = Math.max(overlap - 0.15, 0) * 0.72 / totalInvMass;
          if (!(dragState && dragState.body === A)) {
            A.x += nx * corr * A.invMass;
            A.y += ny * corr * A.invMass;
          }
          if (!(dragState && dragState.body === B)) {
            B.x -= nx * corr * B.invMass;
            B.y -= ny * corr * B.invMass;
          }

          // Contact points & lever arms
          const rAx = cp.p1x - A.x;
          const rAy = cp.p1y - A.y;
          const rBx = cp.p2x - B.x;
          const rBy = cp.p2y - B.y;

          // Velocity at contact point
          const vAx = A.vx - A.vAngle * rAy;
          const vAy = A.vy + A.vAngle * rAx;
          const vBx = B.vx - B.vAngle * rBy;
          const vBy = B.vy + B.vAngle * rBx;

          const rvx = vAx - vBx;
          const rvy = vAy - vBy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal > 0) continue;

          const rACrossN = rAx * ny - rAy * nx;
          const rBCrossN = rBx * ny - rBy * nx;
          const invMassSum =
            totalInvMass +
            rACrossN * rACrossN * A.invInertia +
            rBCrossN * rBCrossN * B.invInertia;

          const e = Math.abs(velAlongNormal) < 55 ? 0.05 : bodyRestitution;
          const impulse = (-(1 + e) * velAlongNormal) / invMassSum;

          const ix = impulse * nx;
          const iy = impulse * ny;

          if (!(dragState && dragState.body === A)) {
            A.vx += ix * A.invMass;
            A.vy += iy * A.invMass;
            A.vAngle += (rAx * iy - rAy * ix) * A.invInertia;
          }
          if (!(dragState && dragState.body === B)) {
            B.vx -= ix * B.invMass;
            B.vy -= iy * B.invMass;
            B.vAngle -= (rBx * iy - rBy * ix) * B.invInertia;
          }

          // Tangential friction
          const tx = -ny;
          const ty = nx;
          const vt = rvx * tx + rvy * ty;
          const frictionMu = mode === "gravity" ? 0.28 : 0.06;
          const jt = clamp(-vt / invMassSum, -impulse * frictionMu, impulse * frictionMu);

          if (!(dragState && dragState.body === A)) {
            A.vx += jt * tx * A.invMass;
            A.vy += jt * ty * A.invMass;
            A.vAngle += (rAx * jt * ty - rAy * jt * tx) * A.invInertia;
          }
          if (!(dragState && dragState.body === B)) {
            B.vx -= jt * tx * B.invMass;
            B.vy -= jt * ty * B.invMass;
            B.vAngle -= (rBx * jt * ty - rBy * jt * tx) * B.invInertia;
          }
        }
      }

      // 3. Capsule-to-wall collisions
      for (const b of bodies) {
        const e = getEndpoints(b);
        const pts = [
          { px: e.ax, py: e.ay },
          { px: e.bx, py: e.by },
        ];

        for (const pt of pts) {
          const rx = pt.px - b.x;
          const ry = pt.py - b.y;

          // Left wall
          if (pt.px - b.radius < 0) {
            const pen = b.radius - pt.px;
            b.x += pen;
            const vpx = b.vx - b.vAngle * ry;
            if (vpx < 0) {
              const rCross = ry;
              const j = (-(1 + wallRestitution) * vpx) / (b.invMass + rCross * rCross * b.invInertia);
              b.vx += j * b.invMass;
              b.vAngle += -ry * j * b.invInertia * 0.65;
            }
          }
          // Right wall
          if (pt.px + b.radius > arenaW) {
            const pen = pt.px + b.radius - arenaW;
            b.x -= pen;
            const vpx = b.vx - b.vAngle * ry;
            if (vpx > 0) {
              const rCross = ry;
              const j = (-(1 + wallRestitution) * vpx) / (b.invMass + rCross * rCross * b.invInertia);
              b.vx += j * b.invMass;
              b.vAngle += -ry * j * b.invInertia * 0.65;
            }
          }
          // Floor
          if (pt.py + b.radius > arenaH) {
            const pen = pt.py + b.radius - arenaH;
            b.y -= pen;
            const vpy = b.vy + b.vAngle * rx;
            if (vpy > 0) {
              const rCross = rx;
              const rest = Math.abs(vpy) < 65 ? 0 : wallRestitution;
              const j = (-(1 + rest) * vpy) / (b.invMass + rCross * rCross * b.invInertia);
              b.vy += j * b.invMass;
              b.vAngle += rx * j * b.invInertia * 0.8;
              // Ground friction
              b.vx *= mode === "gravity" ? 0.90 : 0.985;
            }
          }
          // Ceiling (only clamp after initial cascade finishes entering)
          if (pt.py - b.radius < 0 && hasDropped && b.y > -10 && mode !== "gravity") {
            const pen = b.radius - pt.py;
            b.y += pen;
            const vpy = b.vy + b.vAngle * rx;
            if (vpy < 0) {
              b.vy = -vpy * wallRestitution;
            }
          } else if (pt.py - b.radius < 0 && hasDropped && b.vy < -180 && b.y > 0) {
            b.y += b.radius - pt.py;
            b.vy = -b.vy * wallRestitution;
          }
        }
      }
    }

    for (const b of bodies) {
      renderBody(b);
    }
  }

  function loop(now) {
    if (!isVisible && !dragState) {
      rafId = 0;
      return;
    }
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = clamp(rawDt, 0.004, 0.032);
    step(dt);
    rafId = requestAnimationFrame(loop);
  }

  function ensureLoop() {
    if (rafId) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  // Pointer drag, throw & click distinction
  function getLocalPoint(e) {
    const rect = arena.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  bodies.forEach((b) => {
    b.el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      const pt = getLocalPoint(e);
      dragState = {
        body: b,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        targetX: pt.x,
        targetY: pt.y,
        moved: false,
      };
      b.el.classList.add("is-dragged");
      arena.classList.add("is-dragging");
      b.el.setPointerCapture?.(e.pointerId);
      ensureLoop();
    });

    b.el.addEventListener("pointermove", (e) => {
      if (!dragState || dragState.body !== b || dragState.pointerId !== e.pointerId) return;
      const pt = getLocalPoint(e);
      dragState.targetX = clamp(pt.x, b.radius, arenaW - b.radius);
      dragState.targetY = clamp(pt.y, b.radius, arenaH - b.radius);
      if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 7) {
        dragState.moved = true;
      }
    });

    const endPointer = (e) => {
      if (!dragState || dragState.body !== b || dragState.pointerId !== e.pointerId) return;
      const wasClick = !dragState.moved;
      b.el.classList.remove("is-dragged");
      arena.classList.remove("is-dragging");
      b.el.releasePointerCapture?.(e.pointerId);
      dragState = null;

      if (wasClick) {
        const next = selectedName === b.name ? null : b.name;
        applySelectionVisuals(next);
      }
    };

    b.el.addEventListener("pointerup", endPointer);
    b.el.addEventListener("pointercancel", endPointer);

    // Keyboard activation support (Enter / Space)
    b.el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const next = selectedName === b.name ? null : b.name;
        applySelectionVisuals(next);
      }
    });
  });

  // Public API controls
  function setMode(nextMode) {
    if (!MODE_LABELS[nextMode]) return;
    mode = nextMode;
    updateStatus();

    if (nextMode === "zerog") {
      bodies.forEach((b) => {
        b.vy -= 140 + Math.random() * 180;
        b.vx += (Math.random() - 0.5) * 160;
        b.vAngle += (Math.random() - 0.5) * 2.2;
      });
    } else if (nextMode === "gravity") {
      bodies.forEach((b) => {
        b.vAngle += (Math.random() - 0.5) * 1.2;
      });
    }
    ensureLoop();
  }

  function shake() {
    bodies.forEach((b) => {
      b.vx += (Math.random() - 0.5) * 680;
      b.vy -= 520 + Math.random() * 440;
      b.vAngle += (Math.random() - 0.5) * 8.5;
    });
    ensureLoop();
  }

  function reset() {
    hasDropped = true;
    placeInitial(true);
    ensureLoop();
  }

  // Initial layout (hidden slightly above until scrolled into view, then dramatic drop!)
  placeInitial(false);
  updateStatus();

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (!hasDropped) {
            hasDropped = true;
            placeInitial(true);
          }
          ensureLoop();
        }
      });
    },
    { threshold: 0.12 }
  );
  io.observe(arena);
  const checkVis = () => {
    const rect = arena.getBoundingClientRect();
    const visibleNow = rect.top < window.innerHeight + 60 && rect.bottom > -60;
    if (visibleNow) {
      isVisible = true;
      if (!hasDropped) {
        hasDropped = true;
        placeInitial(true);
      }
      ensureLoop();
    }
  };
  window.addEventListener("scroll", checkVis, { passive: true });
  setTimeout(checkVis, 120);

  // Resize handling keeps pills cleanly inside container
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      measureBodies();
      bodies.forEach((b) => {
        b.x = clamp(b.x, b.radius + 4, arenaW - b.radius - 4);
        b.y = clamp(b.y, b.radius + 4, arenaH - b.radius - 4);
        renderBody(b);
      });
    }, 120);
  });

  return {
    setMode,
    shake,
    reset,
    select: applySelectionVisuals,
  };
}

})();
