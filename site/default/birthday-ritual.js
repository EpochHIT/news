/**
 * Secret Escalating N-Click Birthday Ritual for EpochHIT/news
 * - Zero visual presence & zero PII exposed on page load.
 * - Active ONLY on days when data/pulse-trigger.json reports { active: true, steps: N }.
 * - Each consecutive non-link click escalates through distinct visual/audio dimensions:
 *   halos -> stars -> aurora -> petals -> fireworks -> neon supercar -> birthday cake ->
 *   evolving Web Audio symphony & floating notes -> Japanese Manga halftone/speed-lines ->
 *   Marvel Spider-Verse RGB pop-art -> 3D extruded perspective -> swelling overdrive ->
 *   supernova expansion explosion -> iconic Red-Gold Reveal Card linking to the birthday page!
 */
(async () => {
  "use strict";

  let trigger = { active: false, steps: 0 };
  try {
    const res = await fetch("data/pulse-trigger.json", { cache: "no-store" });
    if (res.ok) trigger = await res.json();
  } catch {
    return;
  }

  if (!trigger?.active || !trigger.steps) return;

  const REQUIRED = Math.max(5, Number(trigger.steps) || 21);
  const IDLE_RESET_MS = 14000;

  // Create transparent FX overlay layers ONLY when today has an active trigger
  const canvas = document.createElement("canvas");
  canvas.id = "ritual-fx-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const dimOverlay = document.createElement("div");
  dimOverlay.className = "ritual-dimension-overlay";
  dimOverlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(dimOverlay);

  const flashEl = document.createElement("div");
  flashEl.className = "ritual-flash";
  flashEl.setAttribute("aria-hidden", "true");
  document.body.appendChild(flashEl);

  const comboHud = document.createElement("div");
  comboHud.className = "ritual-combo-hud";
  comboHud.innerHTML = `
    <span class="ritual-combo-count" id="rc-count">00 / ${REQUIRED}</span>
    <span class="ritual-combo-bar"><i id="rc-bar"></i></span>
    <span class="ritual-combo-tag" id="rc-tag">星火觉醒</span>
  `;
  document.body.appendChild(comboHud);

  const ctx = canvas.getContext("2d");
  let w = window.innerWidth;
  let h = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  /* =========================================================================
   * Procedural Web Audio Symphony (Builds note-by-note & launches BGM loop!)
   * ========================================================================= */
  const AudioSynth = (() => {
    let ac = null;
    let musicTimer = null;
    let musicStep = 0;

    // Warm celebratory Birthday-inspired pentatonic & major-9 arpeggio sequence
    const MELODY = [
      392.0, 392.0, 440.0, 392.0, 523.25, 493.88,
      392.0, 392.0, 440.0, 392.0, 587.33, 523.25,
      392.0, 392.0, 783.99, 659.25, 523.25, 493.88, 440.0,
      698.46, 698.46, 659.25, 523.25, 587.33, 523.25
    ];
    const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0];

    function ctxReady() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
      }
      if (ac.state === "suspended") ac.resume().catch(() => {});
      return ac;
    }

    function tone(freq, dur = 0.55, vol = 0.06, type = "sine", delay = 0) {
      const a = ctxReady();
      if (!a) return;
      const now = a.currentTime + delay;
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(a.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    function engineWhoosh() {
      const a = ctxReady();
      if (!a) return;
      const now = a.currentTime;
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.72);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
      osc.connect(gain);
      gain.connect(a.destination);
      osc.start(now);
      osc.stop(now + 0.78);
    }

    function startSymphony(tempoMs = 340) {
      if (musicTimer) clearInterval(musicTimer);
      musicTimer = setInterval(() => {
        const freq = MELODY[musicStep % MELODY.length];
        tone(freq, 0.55, 0.045, "triangle", 0);
        tone(freq * 0.5, 0.65, 0.025, "sine", 0.02);
        musicStep += 1;
        // Spawn a drifting glowing musical note on each beat!
        spawnMusicNote(w * (0.12 + Math.random() * 0.76), h * (0.18 + Math.random() * 0.55));
      }, tempoMs);
    }

    function stopSymphony() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    }

    return {
      stepNote(step, total) {
        const idx = Math.min(SCALE.length - 1, Math.floor((step / total) * SCALE.length));
        const f = SCALE[idx];
        tone(f, 0.62, 0.06, "triangle", 0);
        if (step >= 5) tone(f * 1.25, 0.55, 0.035, "sine", 0.04);
        if (step >= 12) tone(f * 1.5, 0.6, 0.03, "sine", 0.08);
      },
      engineWhoosh,
      startSymphony,
      stopSymphony,
      fanfare() {
        stopSymphony();
        [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          tone(f, 1.8, 0.065, i % 2 === 0 ? "triangle" : "sine", i * 0.055);
        });
        // Continue gentle celebratory music box loop after fanfare
        setTimeout(() => startSymphony(420), 1100);
      }
    };
  })();

  /* =========================================================================
   * Rich Visual Entities on Canvas (Fireworks, Halos, Stars, Flowers, Cake,
   * Neon Supercar, Floating Musical Notes, 3D Wireframes, Ribbons)
   * ========================================================================= */
  const entities = {
    rings: [],
    sparks: [],
    stars: [],
    flowers: [],
    notes: [],
    cars: [],
    cakes: [],
    auroraWaves: [],
    cubes3d: []
  };

  let rafActive = false;

  function ensureLoop() {
    if (!rafActive) {
      rafActive = true;
      window.requestAnimationFrame(tick);
    }
  }

  function spawnRing(x, y, maxR = 140, color = "#f5c56b", width = 2.6) {
    entities.rings.push({ x, y, r: 8, maxR, alpha: 0.95, color, width });
    ensureLoop();
  }

  function spawnFirework(x, y, power = 1.0, palette = ["#fff1cf", "#f5c56b", "#7dd3fc", "#ff6b6b"]) {
    const count = Math.floor(54 * power);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
      const spd = (2.2 + Math.random() * 5.8) * power;
      entities.sparks.push({
        x, y, px: x, py: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.8,
        life: 1,
        decay: 0.012 + Math.random() * 0.013,
        size: 1.4 + Math.random() * 2.4,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
    spawnRing(x, y, 120 * power, palette[1], 2.2);
    ensureLoop();
  }

  function spawnStars(x, y, count = 28) {
    const colors = ["#fff4d2", "#f5c56b", "#7dd3fc", "#ffffff"];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 5.2;
      entities.stars.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.2,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.18,
        size: 5 + Math.random() * 9,
        life: 1,
        color: colors[i % colors.length]
      });
    }
    ensureLoop();
  }

  function spawnFlowers(x, y, count = 24) {
    const colors = ["#ff8fab", "#ffd166", "#ffb703", "#fbc4ab", "#f5c56b", "#ff5d8f"];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4.4;
      entities.flowers.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 2.2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        size: 7 + Math.random() * 9,
        petals: i % 2 === 0 ? 5 : 6,
        life: 1,
        color: colors[i % colors.length]
      });
    }
    ensureLoop();
  }

  function spawnMusicNote(x, y) {
    const glyphs = ["♪", "♫", "♬", "♩"];
    const colors = ["#fff1cf", "#f5c56b", "#7dd3fc", "#ff9f43"];
    entities.notes.push({
      x, y,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(1.2 + Math.random() * 1.5),
      sway: Math.random() * Math.PI * 2,
      glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
      size: 20 + Math.random() * 14,
      life: 1,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
    ensureLoop();
  }

  function spawnSupercar(yPos, dir = 1, color = "#f5c56b") {
    entities.cars.push({
      x: dir > 0 ? -220 : w + 220,
      y: Math.max(120, Math.min(h - 120, yPos)),
      vx: dir * (22 + Math.random() * 6),
      dir,
      color,
      trail: []
    });
    AudioSynth.engineWhoosh();
    ensureLoop();
  }

  function spawnBirthdayCake(x, y) {
    entities.cakes.push({
      x, y,
      vy: -1.1,
      scale: 0.25,
      life: 1,
      flicker: 0
    });
    spawnStars(x, y - 24, 18);
    ensureLoop();
  }

  function spawnAuroraWave(colorA = "rgba(125,211,252,0.55)", colorB = "rgba(245,197,107,0.55)") {
    entities.auroraWaves.push({ x: -w * 0.35, colorA, colorB, alpha: 0.9 });
    ensureLoop();
  }

  function spawn3DCubes(count = 8) {
    for (let i = 0; i < count; i++) {
      entities.cubes3d.push({
        x: w * (0.1 + Math.random() * 0.8),
        y: h + 60 + Math.random() * 120,
        vy: -(2.4 + Math.random() * 2.2),
        size: 18 + Math.random() * 22,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        color: i % 2 === 0 ? "#7dd3fc" : "#f5c56b",
        life: 1
      });
    }
    ensureLoop();
  }

  function showComicPop(text, x, y, style = "manga") {
    document.querySelectorAll(".ritual-comic-pop").forEach((n) => n.remove());
    const el = document.createElement("div");
    el.className = `ritual-comic-pop is-${style}`;
    el.textContent = text;
    el.style.left = `${Math.max(90, Math.min(w - 90, x))}px`;
    el.style.top = `${Math.max(80, Math.min(h - 80, y))}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 980);
  }

  function drawStar(x, y, r, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.34;
      const a = (i / 8) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFlower(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.globalAlpha = f.life;
    ctx.fillStyle = f.color;
    for (let i = 0; i < f.petals; i++) {
      const a = (i / f.petals) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(f.size * 0.55, 0, f.size * 0.55, f.size * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#fff7df";
    ctx.beginPath();
    ctx.arc(0, 0, f.size * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSupercar(car) {
    // Laser tail-light speed streaks
    ctx.save();
    const grad = ctx.createLinearGradient(car.x - car.dir * 260, car.y, car.x, car.y);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.55, "rgba(255, 56, 92, 0.55)");
    grad.addColorStop(1, car.color);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(car.x - car.dir * 260, car.y - 4);
    ctx.lineTo(car.x - car.dir * 38, car.y - 4);
    ctx.moveTo(car.x - car.dir * 210, car.y + 8);
    ctx.lineTo(car.x - car.dir * 34, car.y + 8);
    ctx.stroke();

    // Sleek cyber-supercar silhouette
    ctx.translate(car.x, car.y);
    ctx.scale(car.dir, 1);
    ctx.fillStyle = "#0e1320";
    ctx.strokeStyle = car.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-66, 12);
    ctx.lineTo(-56, -4);
    ctx.lineTo(-22, -22);
    ctx.lineTo(18, -22);
    ctx.lineTo(44, -6);
    ctx.lineTo(72, 2);
    ctx.lineTo(72, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cabin glass glow
    ctx.fillStyle = "rgba(125, 211, 252, 0.62)";
    ctx.beginPath();
    ctx.moveTo(-18, -18);
    ctx.lineTo(14, -18);
    ctx.lineTo(34, -7);
    ctx.lineTo(-28, -7);
    ctx.closePath();
    ctx.fill();

    // Headlight beam
    const headGrad = ctx.createLinearGradient(70, 4, 210, 4);
    headGrad.addColorStop(0, "rgba(255, 245, 210, 0.78)");
    headGrad.addColorStop(1, "transparent");
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.moveTo(70, 0);
    ctx.lineTo(210, -18);
    ctx.lineTo(210, 22);
    ctx.lineTo(70, 10);
    ctx.closePath();
    ctx.fill();

    // Glowing wheels
    for (const wx of [-36, 36]) {
      ctx.fillStyle = "#07090f";
      ctx.strokeStyle = "#fff1cf";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(wx, 14, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCake(cake, t) {
    ctx.save();
    ctx.translate(cake.x, cake.y);
    ctx.scale(cake.scale, cake.scale);
    ctx.globalAlpha = cake.life;

    // Halo behind cake
    const glow = ctx.createRadialGradient(0, -10, 8, 0, -10, 74);
    glow.addColorStop(0, "rgba(245, 197, 107, 0.42)");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -10, 74, 0, Math.PI * 2);
    ctx.fill();

    // Bottom tier
    ctx.fillStyle = "#fff4df";
    ctx.strokeStyle = "#f5c56b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-42, 6, 84, 30, 8);
    ctx.fill();
    ctx.stroke();

    // Top tier
    ctx.fillStyle = "#ffe2b0";
    ctx.beginPath();
    ctx.roundRect(-28, -18, 56, 24, 7);
    ctx.fill();
    ctx.stroke();

    // 3 glowing candles
    for (const cx of [-14, 0, 14]) {
      ctx.fillStyle = "#7dd3fc";
      ctx.fillRect(cx - 2.5, -34, 5, 16);
      const fl = 4 + Math.sin(t * 16 + cx) * 1.4;
      ctx.fillStyle = "#ff9f43";
      ctx.beginPath();
      ctx.ellipse(cx, -39, 4, fl + 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, -38, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCube(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.globalAlpha = c.life * 0.72;
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1.6;
    const s = c.size;
    const verts = [
      [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s],
      [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]
    ].map(([vx, vy, vz]) => {
      const x1 = vx * Math.cos(c.ry) - vz * Math.sin(c.ry);
      const z1 = vx * Math.sin(c.ry) + vz * Math.cos(c.ry);
      const y2 = vy * Math.cos(c.rx) - z1 * Math.sin(c.rx);
      const z2 = vy * Math.sin(c.rx) + z1 * Math.cos(c.rx);
      const sc = 260 / (260 + z2);
      return [x1 * sc, y2 * sc];
    });
    const edges = [
      [0,1],[1,2],[2,3],[3,0],
      [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7]
    ];
    ctx.beginPath();
    for (const [a, b] of edges) {
      ctx.moveTo(verts[a][0], verts[a][1]);
      ctx.lineTo(verts[b][0], verts[b][1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  function tick(nowMs) {
    const t = nowMs * 0.001;
    ctx.clearRect(0, 0, w, h);

    // Aurora sweeps
    for (let i = entities.auroraWaves.length - 1; i >= 0; i--) {
      const aw = entities.auroraWaves[i];
      aw.x += w * 0.035;
      aw.alpha *= 0.965;
      if (aw.alpha < 0.02 || aw.x > w * 1.4) {
        entities.auroraWaves.splice(i, 1);
        continue;
      }
      const g = ctx.createLinearGradient(aw.x, 0, aw.x + w * 0.35, h);
      g.addColorStop(0, "transparent");
      g.addColorStop(0.5, aw.colorA);
      g.addColorStop(0.75, aw.colorB);
      g.addColorStop(1, "transparent");
      ctx.save();
      ctx.globalAlpha = aw.alpha;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Shockwave rings
    for (let i = entities.rings.length - 1; i >= 0; i--) {
      const r = entities.rings[i];
      r.r += (r.maxR - r.r) * 0.14;
      r.alpha *= 0.9;
      if (r.alpha < 0.02) { entities.rings.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = r.width;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Firework sparks
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = entities.sparks.length - 1; i >= 0; i--) {
      const sp = entities.sparks[i];
      sp.px = sp.x;
      sp.py = sp.y;
      sp.vx *= 0.96;
      sp.vy = sp.vy * 0.96 + 0.08;
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= sp.decay;
      if (sp.life <= 0) { entities.sparks.splice(i, 1); continue; }
      ctx.strokeStyle = sp.color;
      ctx.globalAlpha = sp.life;
      ctx.lineWidth = sp.size * sp.life;
      ctx.beginPath();
      ctx.moveTo(sp.px, sp.py);
      ctx.lineTo(sp.x, sp.y);
      ctx.stroke();
    }
    ctx.restore();

    // Diamond stars
    for (let i = entities.stars.length - 1; i >= 0; i--) {
      const s = entities.stars[i];
      s.vx *= 0.965;
      s.vy = s.vy * 0.965 + 0.05;
      s.x += s.vx;
      s.y += s.vy;
      s.rot += s.vrot;
      s.life -= 0.014;
      if (s.life <= 0) { entities.stars.splice(i, 1); continue; }
      drawStar(s.x, s.y, s.size, s.rot, s.color, s.life);
    }

    // Blossoming flowers
    for (let i = entities.flowers.length - 1; i >= 0; i--) {
      const f = entities.flowers[i];
      f.vx *= 0.975;
      f.vy = f.vy * 0.975 + 0.045;
      f.x += f.vx + Math.sin(t * 2 + i) * 0.4;
      f.y += f.vy;
      f.rot += f.vrot;
      f.life -= 0.01;
      if (f.life <= 0) { entities.flowers.splice(i, 1); continue; }
      drawFlower(f);
    }

    // 3D wireframe cubes
    for (let i = entities.cubes3d.length - 1; i >= 0; i--) {
      const c = entities.cubes3d[i];
      c.y += c.vy;
      c.rx += 0.035;
      c.ry += 0.045;
      c.life -= 0.008;
      if (c.life <= 0 || c.y < -80) { entities.cubes3d.splice(i, 1); continue; }
      drawCube(c);
    }

    // Neon supercars
    for (let i = entities.cars.length - 1; i >= 0; i--) {
      const car = entities.cars[i];
      car.x += car.vx;
      if (Math.random() < 0.7) {
        entities.sparks.push({
          x: car.x - car.dir * 52,
          y: car.y + 14,
          px: car.x - car.dir * 42,
          py: car.y + 14,
          vx: -car.dir * (2 + Math.random() * 4),
          vy: -Math.random() * 2.5,
          life: 0.85,
          decay: 0.04,
          size: 2.2,
          color: "#ff9f43"
        });
      }
      drawSupercar(car);
      if ((car.dir > 0 && car.x > w + 320) || (car.dir < 0 && car.x < -320)) {
        entities.cars.splice(i, 1);
      }
    }

    // Holographic birthday cakes
    for (let i = entities.cakes.length - 1; i >= 0; i--) {
      const ck = entities.cakes[i];
      ck.y += ck.vy;
      ck.scale += (1.05 - ck.scale) * 0.12;
      ck.life -= 0.009;
      if (ck.life <= 0) { entities.cakes.splice(i, 1); continue; }
      drawCake(ck, t);
    }

    // Floating musical notes
    for (let i = entities.notes.length - 1; i >= 0; i--) {
      const n = entities.notes[i];
      n.x += n.vx + Math.sin(t * 3 + n.sway) * 0.7;
      n.y += n.vy;
      n.life -= 0.009;
      if (n.life <= 0) { entities.notes.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = n.life;
      ctx.font = `700 ${n.size}px "PingFang SC",sans-serif`;
      ctx.fillStyle = n.color;
      ctx.shadowColor = n.color;
      ctx.shadowBlur = 12;
      ctx.fillText(n.glyph, n.x, n.y);
      ctx.restore();
    }

    const alive =
      entities.rings.length +
      entities.sparks.length +
      entities.stars.length +
      entities.flowers.length +
      entities.notes.length +
      entities.cars.length +
      entities.cakes.length +
      entities.auroraWaves.length +
      entities.cubes3d.length;

    if (alive > 0) {
      window.requestAnimationFrame(tick);
    } else {
      rafActive = false;
    }
  }

  /* =========================================================================
   * Escalating Click Choreographer (Clicks 1 -> REQUIRED)
   * ========================================================================= */
  let clicks = 0;
  let unlocked = false;
  let idleTimer = null;

  const countEl = document.getElementById("rc-count");
  const barEl = document.getElementById("rc-bar");
  const tagEl = document.getElementById("rc-tag");

  function clearDimensionClasses() {
    document.body.classList.remove(
      "ritual-mode-manga",
      "ritual-mode-marvel",
      "ritual-mode-3d",
      "ritual-mode-swell",
      "ritual-shake"
    );
    document.body.style.removeProperty("--ritual-scale");
    document.body.style.removeProperty("--ritual-tilt");
  }

  function pulseShake() {
    document.body.classList.remove("ritual-shake");
    void document.body.offsetWidth;
    document.body.classList.add("ritual-shake");
  }

  function resetCombo() {
    if (unlocked) return;
    clicks = 0;
    comboHud.classList.remove("is-visible");
    document.body.classList.remove("ritual-active");
    clearDimensionClasses();
    AudioSynth.stopSymphony();
  }

  function updateHud(stageLabel) {
    if (clicks >= 2) comboHud.classList.add("is-visible");
    if (countEl) countEl.textContent = `${String(clicks).padStart(2, "0")} / ${REQUIRED}`;
    if (barEl) barEl.style.width = `${Math.min(100, (clicks / REQUIRED) * 100)}%`;
    if (tagEl) tagEl.textContent = stageLabel;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function triggerGrandReveal() {
    unlocked = true;
    clearTimeout(idleTimer);
    comboHud.classList.remove("is-visible");

    // 1. Elastic Swell -> Supernova Explosion Flash
    document.body.classList.add("ritual-mode-swell");
    document.body.style.setProperty("--ritual-scale", "1.1");
    pulseShake();
    AudioSynth.fanfare();

    setTimeout(() => {
      flashEl.classList.add("is-boom");
      // 14 synchronized fireworks + flowers + stars + notes!
      for (let i = 0; i < 12; i++) {
        setTimeout(() => {
          spawnFirework(
            w * (0.12 + Math.random() * 0.76),
            h * (0.14 + Math.random() * 0.52),
            1.15 + Math.random() * 0.35
          );
          if (i % 2 === 0) spawnFlowers(w * Math.random(), h * 0.35, 16);
          spawnMusicNote(w * (0.15 + Math.random() * 0.7), h * 0.5);
        }, i * 130);
      }
      spawnSupercar(h * 0.78, 1, "#f5c56b");
      spawnSupercar(h * 0.24, -1, "#7dd3fc");
    }, 120);

    setTimeout(() => {
      document.body.classList.remove("ritual-active");
      clearDimensionClasses();
      flashEl.classList.remove("is-boom");
      openBirthdayRevealCard();
    }, 520);
  }

  async function openBirthdayRevealCard() {
    let events = [];
    try {
      const res = await fetch("happybirthday/manifest.json", { cache: "no-store" });
      const data = await res.json();
      events = (data.events || []).filter((e) => e.phase === "today");
      if (!events.length) events = data.events || [];
    } catch {
      events = [];
    }

    const backdrop = document.createElement("div");
    backdrop.className = "ritual-reveal-backdrop";
    const heading = events.length > 1
      ? "今天有几束很亮的祝福"
      : events[0]
        ? `${events[0].name}，生日快乐`
        : "生日快乐";

    const cardsHtml = events.map((ev) => {
      const tags = Array.isArray(ev.tags) && ev.tags.length
        ? ev.tags
        : ["岁启新章", "世界辽阔", "万事胜意"];
      return `
      <a class="ritual-reveal-card" href="${escapeHtml(ev.url)}">
        <span class="rc-label">${escapeHtml(ev.label || "生日")} · 今天 · ${ev.age ? `${ev.age} 岁` : ""}</span>
        <strong class="rc-heading">祝 ${escapeHtml(ev.name)} 生日快乐</strong>
        <div class="rc-tags">
          ${tags.map((t) => `<b>${escapeHtml(t)}</b>`).join("")}
        </div>
        <p>${escapeHtml(ev.message || `今天这页的 ${REQUIRED} 重惊喜，只为你一个人亮起。`)}</p>
        <span class="ritual-reveal-cta">打开专属互动生日页 ↗</span>
      </a>
    `;
    }).join("");

    backdrop.innerHTML = `
      <div class="ritual-reveal-panel" role="dialog" aria-modal="true">
        <button class="ritual-reveal-close" type="button" aria-label="Close">×</button>
        <p class="ritual-reveal-eyebrow">UNLOCKED · ${REQUIRED} / ${REQUIRED} COMBO COMPLETE</p>
        <h2 class="ritual-reveal-title">${escapeHtml(heading)}</h2>
        <div class="ritual-reveal-list">${cardsHtml}</div>
      </div>
    `;

    const close = () => {
      backdrop.remove();
      AudioSynth.stopSymphony();
      unlocked = false;
      clicks = 0;
    };
    backdrop.querySelector(".ritual-reveal-close")?.addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    document.body.appendChild(backdrop);
  }

  document.addEventListener("click", (e) => {
    if (unlocked) return;
    // Never hijack navigation links, buttons, controls, or the private #today date shortcut
    if (e.target.closest("a, button, input, textarea, select, #today, .ritual-reveal-backdrop")) return;

    clicks += 1;
    document.body.classList.add("ritual-active");
    document.documentElement.style.setProperty("--ritual-origin-y", `${Math.round(window.scrollY + window.innerHeight * 0.45)}px`);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(resetCombo, IDLE_RESET_MS);

    const x = e.clientX;
    const y = e.clientY;
    const pct = clicks / REQUIRED;

    AudioSynth.stepNote(clicks, REQUIRED);

    if (clicks >= REQUIRED) {
      updateHud("超新星揭晓!!");
      triggerGrandReveal();
      return;
    }

    // Distinct, escalating multi-stage spectacle tailored to exact click progression
    if (clicks === 1) {
      spawnRing(x, y, 120, "#7dd3fc", 2.4);
      spawnRing(x, y, 74, "#f5c56b", 1.8);
    } else if (clicks === 2) {
      spawnStars(x, y, 30);
      spawnRing(x, y, 130, "#f5c56b", 2.2);
      updateHud("星尘微光");
    } else if (clicks === 3) {
      spawnAuroraWave("rgba(56,189,248,0.48)", "rgba(245,197,107,0.42)");
      spawnMusicNote(x, y);
      spawnStars(x, y, 22);
      updateHud("极光掠过");
    } else if (clicks === 4) {
      spawnFlowers(x, y, 26);
      spawnMusicNote(x - 16, y);
      spawnMusicNote(x + 16, y - 10);
      updateHud("繁花初绽");
    } else if (clicks === 5) {
      spawnFirework(x, y, 1.05);
      updateHud("金色烟火");
    } else if (clicks === 6) {
      spawnSupercar(y, 1, "#f5c56b");
      spawnRing(x, y, 150, "#ff9f43", 2.6);
      updateHud("霓虹超跑疾驰");
    } else if (clicks === 7) {
      spawnBirthdayCake(x, y);
      spawnFirework(x, y - 40, 0.8);
      updateHud("星光蛋糕降临");
    } else if (clicks === 8) {
      AudioSynth.startSymphony(390);
      for (let i = 0; i < 6; i++) spawnMusicNote(x + (Math.random() - 0.5) * 140, y + (Math.random() - 0.5) * 80);
      spawnAuroraWave("rgba(245,197,107,0.5)", "rgba(255,107,107,0.42)");
      updateHud("旋律降临 · 乐符起飞");
    } else if (clicks === 9) {
      spawnFlowers(x, y, 36);
      spawnFirework(x, y, 1.1, ["#ff8fab", "#ffd166", "#fff1cf"]);
      updateHud("漫天花海");
    } else if (pct <= 0.53) {
      // Japanese Manga Dimension!
      clearDimensionClasses();
      document.body.classList.add("ritual-mode-manga");
      pulseShake();
      showComicPop("ドォン!! 漫画次元", x, y, "manga");
      spawnStars(x, y, 32);
      updateHud("二次元 · 日漫觉醒");
    } else if (pct <= 0.62) {
      // Marvel / Spider-Verse Pop-Art Comic Dimension!
      clearDimensionClasses();
      document.body.classList.add("ritual-mode-marvel");
      pulseShake();
      showComicPop("BOOM!! POW!!", x, y, "marvel");
      spawnFirework(x, y, 1.2, ["#ffe44d", "#ff2a76", "#00e8ff", "#ffffff"]);
      updateHud("美漫波普 · 纵跃次元");
    } else if (pct <= 0.72) {
      // True 3D Extruded Space Dimension!
      clearDimensionClasses();
      document.body.classList.add("ritual-mode-3d");
      spawn3DCubes(10);
      spawnSupercar(h * 0.65, -1, "#7dd3fc");
      spawnFirework(x, y, 1.15);
      AudioSynth.startSymphony(300);
      updateHud("三次元 · 空间跃迁");
    } else if (pct <= 0.86) {
      // Swelling Overdrive!
      clearDimensionClasses();
      document.body.classList.add("ritual-mode-swell");
      const scale = 1.018 + (pct - 0.72) * 0.25;
      const tilt = (clicks % 2 === 0 ? 1 : -1) * 0.9;
      document.body.style.setProperty("--ritual-scale", scale.toFixed(3));
      document.body.style.setProperty("--ritual-tilt", `${tilt}deg`);
      pulseShake();
      spawnFirework(x, y, 1.25);
      spawnFlowers(x, y, 24);
      spawnBirthdayCake(w * (0.2 + Math.random() * 0.6), h * 0.62);
      if (clicks % 2 === 0) spawnSupercar(h * (0.25 + Math.random() * 0.5), clicks % 4 === 0 ? 1 : -1, "#f5c56b");
      updateHud("能量膨胀 · 蓄力冲刺");
    } else {
      // Final Critical Countdown (clicks 19..20)
      clearDimensionClasses();
      document.body.classList.add("ritual-mode-swell", "ritual-mode-marvel");
      document.body.style.setProperty("--ritual-scale", "1.065");
      pulseShake();
      showComicPop(clicks === REQUIRED - 1 ? "还差最后 1 下!!" : `${REQUIRED - clicks}!!`, x, y, "marvel");
      spawnFirework(x, y, 1.35);
      spawnFirework(w - x, y * 0.8, 1.1);
      spawnStars(x, y, 36);
      AudioSynth.startSymphony(220);
      updateHud(clicks === REQUIRED - 1 ? "临界引爆 · 最后 1 击!!" : "超新星临界!!");
    }
  });
})();
