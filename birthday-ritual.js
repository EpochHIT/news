/**
 * V3 Secret Passphrase-Gated Birthday Ritual for EpochHIT/news
 * - Zero visual presence & zero PII exposed on page load.
 * - Default ritualArmed = false: casual visitors clicking blank space trigger NOTHING.
 * - Unlocked ONLY when today's data/pulse-trigger.json is active AND the user submits
 *   a matching SHA-256 passphrase in the Apple Spotlight bar.
 * - Powered by self-hosted GSAP + canvas-confetti + procedural Web Audio + Canvas FX.
 */
(() => {
  "use strict";

  /* =========================================================================
   * SHA-256 (Web Crypto primary + Pure-JS FIPS 180-4 fallback for HTTP/file)
   * ========================================================================= */
  const SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str);
    }
    const encoded = unescape(encodeURIComponent(str));
    const bytes = new Uint8Array(encoded.length);
    for (let i = 0; i < encoded.length; i++) bytes[i] = encoded.charCodeAt(i);
    return bytes;
  }

  function sha256Fallback(str) {
    const bytes = utf8Bytes(str);
    const bitLen = bytes.length * 8;
    const paddedLen = (((bytes.length + 9 + 63) >> 6) << 6);
    const buf = new Uint8Array(paddedLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const wArr = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let off = 0; off < paddedLen; off += 64) {
      for (let i = 0; i < 16; i++) wArr[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(wArr[i - 15], 7) ^ rotr(wArr[i - 15], 18) ^ (wArr[i - 15] >>> 3);
        const s1 = rotr(wArr[i - 2], 17) ^ rotr(wArr[i - 2], 19) ^ (wArr[i - 2] >>> 10);
        wArr[i] = (wArr[i - 16] + s0 + wArr[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + SHA256_K[i] + wArr[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7]
      .map((n) => n.toString(16).padStart(8, "0"))
      .join("");
  }

  async function sha256Hex(str) {
    try {
      if (window.crypto?.subtle?.digest) {
        const digest = await window.crypto.subtle.digest("SHA-256", utf8Bytes(str));
        return Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      }
    } catch {
      // Fall through to pure-JS implementation in non-secure contexts
    }
    return sha256Fallback(str);
  }

  function normalizePhrase(value) {
    return String(value || "")
      .normalize("NFKC")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  /* =========================================================================
   * Ritual State & Public Bridge (window.__EPOCH_RITUAL__)
   * ========================================================================= */
  let triggerActive = false;
  let requiredClicks = 21;
  let hashSet = new Set();
  let ritualArmed = false;
  let clicks = 0;
  let unlocked = false;
  let symphonyStarted = false;
  let idleTimer = null;
  let toastTimer = null;
  let activeToastEl = null;
  let stageInitialized = false;

  const IDLE_RESET_MS = 16000;
  const RING_RADIUS = 15.5;
  const RING_CIRC = 2 * Math.PI * RING_RADIUS;

  // Cleanup any transition curtain if user returns via browser back-forward cache
  window.addEventListener("pageshow", () => {
    document.querySelectorAll(".ritual-transition-curtain").forEach((el) => el.remove());
  });

  /* =========================================================================
   * Procedural Web Audio Engine (Glass Unlock Chime + Ascending Scale + Melody)
   * ========================================================================= */
  const AudioSynth = (() => {
    let ac = null;
    let musicTimer = null;
    let musicStep = 0;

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

    function tone(freq, dur = 0.55, vol = 0.055, type = "sine", delay = 0) {
      const a = ctxReady();
      if (!a) return;
      const now = a.currentTime + delay;
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(a.destination);
      osc.start(now);
      osc.stop(now + dur + 0.06);
    }

    function unlockChime() {
      // Soft E-major-9 crystalline chime welcoming the secret passphrase
      [329.63, 415.3, 493.88, 659.25, 739.99].forEach((f, idx) => {
        tone(f, 0.95, 0.036, "sine", idx * 0.055);
      });
    }

    function ribbonWhoosh() {
      const a = ctxReady();
      if (!a) return;
      const now = a.currentTime;
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(330, now + 0.58);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      osc.connect(gain);
      gain.connect(a.destination);
      osc.start(now);
      osc.stop(now + 0.64);
    }

    function startSymphony(tempoMs = 360) {
      if (musicTimer) clearInterval(musicTimer);
      musicTimer = setInterval(() => {
        const freq = MELODY[musicStep % MELODY.length];
        tone(freq, 0.56, 0.042, "triangle", 0);
        tone(freq * 0.5, 0.66, 0.022, "sine", 0.02);
        musicStep += 1;
        spawnMusicNote(w * (0.14 + Math.random() * 0.72), h * (0.2 + Math.random() * 0.52));
      }, tempoMs);
    }

    function stopSymphony() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    }

    return {
      unlockChime,
      ribbonWhoosh,
      startSymphony,
      stopSymphony,
      stepNote(step, total) {
        const idx = Math.min(SCALE.length - 1, Math.floor((step / total) * SCALE.length));
        const f = SCALE[idx];
        tone(f, 0.62, 0.055, "triangle", 0);
        if (step >= 4) tone(f * 1.25, 0.54, 0.032, "sine", 0.035);
        if (step >= 10) tone(f * 1.5, 0.58, 0.028, "sine", 0.07);
      },
      fanfare() {
        stopSymphony();
        [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          tone(f, 1.85, 0.06, i % 2 === 0 ? "triangle" : "sine", i * 0.055);
        });
        setTimeout(() => {
          if (unlocked) startSymphony(430);
        }, 1150);
      }
    };
  })();

  /* =========================================================================
   * Lazy-Initialized Visual Layers (Created ONLY after Passphrase Unlock!)
   * ========================================================================= */
  let fxCanvas = null;
  let fxCtx = null;
  let confettiCanvas = null;
  let fireConfetti = null;
  let dimOverlay = null;
  let flashEl = null;
  let beadHud = null;
  let ringProgressEl = null;
  let ringCenterEl = null;
  let beadCurEl = null;
  let beadTotalEl = null;
  let beadTagEl = null;

  let w = window.innerWidth;
  let h = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvases() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (fxCanvas && fxCtx) {
      fxCanvas.width = Math.floor(w * dpr);
      fxCanvas.height = Math.floor(h * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function ensureStageLayers() {
    if (stageInitialized) return;
    stageInitialized = true;

    fxCanvas = document.createElement("canvas");
    fxCanvas.id = "ritual-fx-canvas";
    fxCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(fxCanvas);
    fxCtx = fxCanvas.getContext("2d");

    confettiCanvas = document.createElement("canvas");
    confettiCanvas.id = "ritual-confetti-canvas";
    confettiCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(confettiCanvas);

    if (typeof window.confetti?.create === "function") {
      fireConfetti = window.confetti.create(confettiCanvas, {
        resize: true,
        useWorker: false
      });
    } else if (typeof window.confetti === "function") {
      fireConfetti = window.confetti;
    }

    dimOverlay = document.createElement("div");
    dimOverlay.className = "ritual-dimension-overlay";
    dimOverlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(dimOverlay);

    flashEl = document.createElement("div");
    flashEl.className = "ritual-flash";
    flashEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(flashEl);

    beadHud = document.createElement("div");
    beadHud.className = "ritual-bead-hud";
    beadHud.setAttribute("aria-live", "polite");
    beadHud.innerHTML = `
      <div class="ritual-bead-ring" aria-hidden="true">
        <svg viewBox="0 0 38 38">
          <defs>
            <linearGradient id="ritualRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="var(--ritual-ring-c1, #72f0c8)"></stop>
              <stop offset="52%" stop-color="var(--ritual-ring-c2, #f5c56b)"></stop>
              <stop offset="100%" stop-color="var(--ritual-ring-c3, #ff8c69)"></stop>
            </linearGradient>
          </defs>
          <circle class="ritual-ring-track" cx="19" cy="19" r="${RING_RADIUS}"></circle>
          <circle
            class="ritual-ring-progress"
            id="rb-ring-progress"
            cx="19"
            cy="19"
            r="${RING_RADIUS}"
            stroke-dasharray="${RING_CIRC.toFixed(2)}"
            stroke-dashoffset="${RING_CIRC.toFixed(2)}"
          ></circle>
        </svg>
        <span class="ritual-ring-center" id="rb-ring-center">✦</span>
      </div>
      <div class="ritual-bead-meta">
        <span class="ritual-bead-nums">
          <span class="ritual-bead-cur" id="rb-cur">00</span>
          <span class="ritual-bead-slash" id="rb-total">/ ${requiredClicks}</span>
        </span>
        <span class="ritual-bead-tag" id="rb-tag">星尘微光</span>
      </div>
    `;
    document.body.appendChild(beadHud);

    ringProgressEl = document.getElementById("rb-ring-progress");
    ringCenterEl = document.getElementById("rb-ring-center");
    beadCurEl = document.getElementById("rb-cur");
    beadTotalEl = document.getElementById("rb-total");
    beadTagEl = document.getElementById("rb-tag");

    resizeCanvases();
    window.addEventListener("resize", resizeCanvases);
  }

  /* =========================================================================
   * Watery Apple Liquid Glass 3-Second Toast
   * ========================================================================= */
  function showLiquidGlassToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    if (activeToastEl) {
      activeToastEl.remove();
      activeToastEl = null;
    }

    const toast = document.createElement("div");
    toast.className = "ritual-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.innerHTML = `
      <p class="ritual-toast-title">✨ 收到了一份今日限定暗号</p>
      <p class="ritual-toast-sub">试着连续轻点页面空白处，点满属于今年的次数，看看会发生什么</p>
    `;
    document.body.appendChild(toast);
    activeToastEl = toast;

    const G = window.gsap;
    if (G) {
      G.fromTo(
        toast,
        { opacity: 0, xPercent: -50, y: -18, scale: 0.94 },
        { opacity: 1, xPercent: -50, y: 0, scale: 1, duration: 0.48, ease: "back.out(1.4)" }
      );
    }

    toastTimer = setTimeout(() => {
      if (G) {
        G.to(toast, {
          opacity: 0,
          xPercent: -50,
          y: -10,
          scale: 0.97,
          duration: 0.52,
          ease: "power2.inOut",
          onComplete: () => {
            toast.remove();
            if (activeToastEl === toast) activeToastEl = null;
          }
        });
      } else {
        toast.style.transition = "opacity 480ms ease, transform 480ms ease";
        toast.style.opacity = "0";
        toast.style.transform = "translateX(-50%) translateY(-10px)";
        setTimeout(() => {
          toast.remove();
          if (activeToastEl === toast) activeToastEl = null;
        }, 500);
      }
      toastTimer = null;
    }, 3000);
  }

  /* =========================================================================
   * Refined Canvas Entities (Water Ripples, Neon Light Streams, Starlight Cake,
   * Floating Musical Notes, Aurora Ribbons, 3D Wireframe Cubes)
   * ========================================================================= */
  const entities = {
    rings: [],
    streams: [],
    cakes: [],
    notes: [],
    auroras: [],
    cubes3d: []
  };
  let rafActive = false;

  function ensureLoop() {
    if (!rafActive && fxCtx) {
      rafActive = true;
      window.requestAnimationFrame(tick);
    }
  }

  function spawnWaterRipples(x, y, scale = 1) {
    entities.rings.push(
      { x, y, r: 6, maxR: 112 * scale, alpha: 0.92, color: "#7dd3fc", width: 2.2 },
      { x, y, r: 2, maxR: 68 * scale, alpha: 0.85, color: "#f5c56b", width: 1.6 }
    );
    ensureLoop();
  }

  function spawnNeonStream(yPos, dir = 1, colorA = "#7dd3fc", colorB = "#f5c56b") {
    const startY = Math.max(96, Math.min(h - 96, yPos));
    entities.streams.push({
      x: dir > 0 ? -180 : w + 180,
      y: startY,
      baseY: startY,
      vx: dir * (24 + Math.random() * 8),
      dir,
      phase: Math.random() * Math.PI * 2,
      amp: 26 + Math.random() * 26,
      colorA,
      colorB,
      trail: []
    });
    AudioSynth.ribbonWhoosh();
    ensureLoop();
  }

  function spawnStarlightCake(x, y) {
    entities.cakes.push({
      x: Math.max(76, Math.min(w - 76, x)),
      y: Math.max(120, Math.min(h - 90, y)),
      vy: -0.95,
      scale: 0.22,
      life: 1
    });
    ensureLoop();
  }

  function spawnMusicNote(x, y) {
    if (!fxCtx) return;
    const glyphs = ["♪", "♫", "♬", "♩"];
    const colors = ["#fff3d4", "#f5c56b", "#7dd3fc", "#ffb4a2"];
    entities.notes.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 1.1,
      vy: -(1.15 + Math.random() * 1.4),
      sway: Math.random() * Math.PI * 2,
      glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
      size: 20 + Math.random() * 13,
      life: 1,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
    ensureLoop();
  }

  function spawnAuroraRibbon(colorA = "rgba(125,211,252,0.42)", colorB = "rgba(245,197,107,0.42)") {
    entities.auroras.push({ x: -w * 0.36, colorA, colorB, alpha: 0.85 });
    ensureLoop();
  }

  function spawn3DCubes(count = 10) {
    for (let i = 0; i < count; i++) {
      entities.cubes3d.push({
        x: w * (0.1 + Math.random() * 0.8),
        y: h + 50 + Math.random() * 140,
        vy: -(2.3 + Math.random() * 2.1),
        size: 18 + Math.random() * 22,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        color: i % 2 === 0 ? "#7dd3fc" : "#f5c56b",
        life: 1
      });
    }
    ensureLoop();
  }

  function drawStarlightCake(cake, t) {
    const ctx = fxCtx;
    ctx.save();
    ctx.translate(cake.x, cake.y);
    ctx.scale(cake.scale, cake.scale);
    ctx.globalAlpha = cake.life;

    // Soft starlight radial aura
    const glow = ctx.createRadialGradient(0, -10, 6, 0, -10, 82);
    glow.addColorStop(0, "rgba(255, 232, 175, 0.5)");
    glow.addColorStop(0.55, "rgba(125, 211, 252, 0.14)");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -10, 82, 0, Math.PI * 2);
    ctx.fill();

    // Base frosted crystal dish
    ctx.strokeStyle = "rgba(255, 241, 207, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 36, 48, 8, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Bottom cake layer
    const botGrad = ctx.createLinearGradient(-40, 6, 40, 34);
    botGrad.addColorStop(0, "rgba(255, 248, 232, 0.94)");
    botGrad.addColorStop(1, "rgba(245, 214, 152, 0.92)");
    ctx.fillStyle = botGrad;
    ctx.strokeStyle = "#f5c56b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-40, 6, 80, 28, 9);
    ctx.fill();
    ctx.stroke();

    // Top cake layer
    ctx.fillStyle = "rgba(255, 234, 194, 0.95)";
    ctx.beginPath();
    ctx.roundRect(-26, -18, 52, 24, 8);
    ctx.fill();
    ctx.stroke();

    // Three delicate candles with dancing star flames
    for (const cx of [-13, 0, 13]) {
      ctx.fillStyle = "#93c5fd";
      ctx.fillRect(cx - 2, -33, 4, 15);
      const flick = 4.2 + Math.sin(t * 15 + cx) * 1.3;
      ctx.fillStyle = "#ff9f43";
      ctx.beginPath();
      ctx.ellipse(cx, -39, 3.6, flick + 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, -38, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCube(c) {
    const ctx = fxCtx;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.globalAlpha = c.life * 0.78;
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1.65;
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
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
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
    const ctx = fxCtx;
    ctx.clearRect(0, 0, w, h);

    // Aurora sweeps
    for (let i = entities.auroras.length - 1; i >= 0; i--) {
      const aw = entities.auroras[i];
      aw.x += w * 0.034;
      aw.alpha *= 0.964;
      if (aw.alpha < 0.02 || aw.x > w * 1.4) {
        entities.auroras.splice(i, 1);
        continue;
      }
      const g = ctx.createLinearGradient(aw.x, 0, aw.x + w * 0.36, h);
      g.addColorStop(0, "transparent");
      g.addColorStop(0.48, aw.colorA);
      g.addColorStop(0.72, aw.colorB);
      g.addColorStop(1, "transparent");
      ctx.save();
      ctx.globalAlpha = aw.alpha;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Water-ripple shockwave rings
    for (let i = entities.rings.length - 1; i >= 0; i--) {
      const r = entities.rings[i];
      r.r += (r.maxR - r.r) * 0.13;
      r.alpha *= 0.9;
      if (r.alpha < 0.02) {
        entities.rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = r.width;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Luminous neon light-stream trajectories
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = entities.streams.length - 1; i >= 0; i--) {
      const st = entities.streams[i];
      st.x += st.vx;
      st.y = st.baseY + Math.sin(st.x * 0.012 + st.phase) * st.amp;
      st.trail.push({ x: st.x, y: st.y });
      if (st.trail.length > 26) st.trail.shift();

      if (st.trail.length >= 2) {
        const tail = st.trail[0];
        const head = st.trail[st.trail.length - 1];
        const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(0.55, st.colorA);
        grad.addColorStop(1, st.colorB);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        for (let j = 1; j < st.trail.length; j++) {
          ctx.lineTo(st.trail[j].x, st.trail[j].y);
        }
        ctx.stroke();

        // Starlight head comet
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = st.colorB;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if ((st.dir > 0 && st.x > w + 260) || (st.dir < 0 && st.x < -260)) {
        entities.streams.splice(i, 1);
      }
    }
    ctx.restore();

    // 3D wireframe cubes
    for (let i = entities.cubes3d.length - 1; i >= 0; i--) {
      const c = entities.cubes3d[i];
      c.y += c.vy;
      c.rx += 0.036;
      c.ry += 0.044;
      c.life -= 0.008;
      if (c.life <= 0 || c.y < -80) {
        entities.cubes3d.splice(i, 1);
        continue;
      }
      drawCube(c);
    }

    // Starlight birthday cakes
    for (let i = entities.cakes.length - 1; i >= 0; i--) {
      const ck = entities.cakes[i];
      ck.y += ck.vy;
      ck.scale += (1.04 - ck.scale) * 0.12;
      ck.life -= 0.0085;
      if (ck.life <= 0) {
        entities.cakes.splice(i, 1);
        continue;
      }
      drawStarlightCake(ck, t);
    }

    // Floating glowing musical notes
    for (let i = entities.notes.length - 1; i >= 0; i--) {
      const n = entities.notes[i];
      n.x += n.vx + Math.sin(t * 3 + n.sway) * 0.65;
      n.y += n.vy;
      n.life -= 0.0085;
      if (n.life <= 0) {
        entities.notes.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = n.life;
      ctx.font = `700 ${n.size}px "PingFang SC", sans-serif`;
      ctx.fillStyle = n.color;
      ctx.shadowColor = n.color;
      ctx.shadowBlur = 12;
      ctx.fillText(n.glyph, n.x, n.y);
      ctx.restore();
    }

    const alive =
      entities.rings.length +
      entities.streams.length +
      entities.cakes.length +
      entities.notes.length +
      entities.auroras.length +
      entities.cubes3d.length;

    if (alive > 0) {
      window.requestAnimationFrame(tick);
    } else {
      rafActive = false;
    }
  }

  /* =========================================================================
   * Confetti & GSAP Motion Helpers
   * ========================================================================= */
  function burst(opts) {
    if (!fireConfetti) return;
    try {
      fireConfetti(opts);
    } catch {
      // Never block interaction if confetti fails
    }
  }

  function dualSideCannons(particleCount = 34, colors = ["#fff3d4", "#f5c56b", "#ff9eb5", "#7dd3fc", "#ffd166"]) {
    burst({
      particleCount,
      angle: 60,
      spread: 58,
      startVelocity: 46,
      gravity: 0.88,
      ticks: 220,
      origin: { x: 0.03, y: 0.72 },
      colors
    });
    burst({
      particleCount,
      angle: 120,
      spread: 58,
      startVelocity: 46,
      gravity: 0.88,
      ticks: 220,
      origin: { x: 0.97, y: 0.72 },
      colors
    });
  }

  function getShell() {
    return document.querySelector(".shell");
  }

  function shellOriginY() {
    return `50% ${Math.round(window.scrollY + window.innerHeight * 0.45)}px`;
  }

  function gsapBreathShell() {
    const shell = getShell();
    const G = window.gsap;
    if (!shell || !G) return;
    G.killTweensOf(shell, "scale");
    G.fromTo(
      shell,
      { scale: 1, transformOrigin: shellOriginY() },
      { scale: 1.012, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out" }
    );
  }

  function gsapShakeShell(intensity = 5) {
    const shell = getShell();
    const G = window.gsap;
    if (!shell || !G) return;
    G.fromTo(
      shell,
      { x: -intensity, y: intensity * 0.5 },
      {
        x: 0,
        y: 0,
        duration: 0.28,
        ease: "elastic.out(1.6, 0.25)",
        overwrite: "auto"
      }
    );
  }

  function gsapEnter3DShell() {
    const shell = getShell();
    const G = window.gsap;
    if (!shell || !G) return;
    G.to(shell, {
      transformPerspective: 1200,
      transformOrigin: shellOriginY(),
      rotateX: 6,
      rotateY: -5,
      scale: 0.95,
      duration: 0.44,
      ease: "power3.out",
      overwrite: "auto"
    });
  }

  function gsapSwellShell(scale, tiltDeg) {
    const shell = getShell();
    const G = window.gsap;
    if (!shell || !G) return;
    G.to(shell, {
      transformPerspective: 1200,
      transformOrigin: shellOriginY(),
      rotateX: 0,
      rotateY: 0,
      rotation: tiltDeg,
      scale,
      duration: 0.22,
      ease: "back.out(1.7)",
      overwrite: "auto"
    });
  }

  function resetShellTransform() {
    const shell = getShell();
    const G = window.gsap;
    if (!shell) return;
    if (G) {
      G.killTweensOf(shell);
      G.set(shell, { clearProps: "transform" });
    } else {
      shell.style.transform = "";
    }
  }

  function showComicPop(text, x, y, style = "manga") {
    document.querySelectorAll(".ritual-comic-pop").forEach((n) => n.remove());
    const el = document.createElement("div");
    el.className = `ritual-comic-pop is-${style}`;
    el.textContent = text;
    el.style.left = `${Math.max(96, Math.min(w - 96, x))}px`;
    el.style.top = `${Math.max(84, Math.min(h - 84, y))}px`;
    document.body.appendChild(el);

    const G = window.gsap;
    if (G) {
      const tl = G.timeline({ onComplete: () => el.remove() });
      tl.fromTo(
        el,
        { opacity: 0, scale: 0.28, rotation: -16, y: 12 },
        { opacity: 1, scale: 1.12, rotation: -6, y: -10, duration: 0.28, ease: "back.out(2.2)" }
      )
        .to(el, { scale: 1, rotation: -4, y: -22, duration: 0.42, ease: "power1.out" })
        .to(el, { opacity: 0, scale: 1.16, y: -44, duration: 0.24, ease: "power2.in" });
    } else {
      setTimeout(() => el.remove(), 920);
    }
  }

  /* =========================================================================
   * HUD Bead & Stage Cleanup
   * ========================================================================= */
  function clearDimensionClasses() {
    document.body.classList.remove(
      "ritual-mode-manga",
      "ritual-mode-marvel",
      "ritual-mode-3d",
      "ritual-mode-swell"
    );
  }

  function resetCombo() {
    if (unlocked) return;
    clicks = 0;
    symphonyStarted = false;
    if (beadHud) beadHud.classList.remove("is-visible");
    if (ringProgressEl) ringProgressEl.setAttribute("stroke-dashoffset", RING_CIRC.toFixed(2));
    document.body.classList.remove("ritual-active");
    clearDimensionClasses();
    resetShellTransform();
    AudioSynth.stopSymphony();
  }

  function updateBeadHud(stageLabel) {
    if (!beadHud) return;
    if (ritualArmed && clicks >= 1) {
      beadHud.classList.add("is-visible");
    }
    const progress = Math.min(1, clicks / requiredClicks);
    const offset = RING_CIRC * (1 - progress);
    if (ringProgressEl) {
      const G = window.gsap;
      if (G) {
        G.to(ringProgressEl, {
          attr: { "stroke-dashoffset": offset.toFixed(2) },
          duration: 0.32,
          ease: "power2.out"
        });
      } else {
        ringProgressEl.setAttribute("stroke-dashoffset", offset.toFixed(2));
      }
    }
    if (ringCenterEl && window.gsap) {
      window.gsap.fromTo(
        ringCenterEl,
        { scale: 1.45, rotation: -25 },
        { scale: 1, rotation: 0, duration: 0.34, ease: "back.out(2.2)" }
      );
    }
    if (beadCurEl) {
      beadCurEl.textContent = String(clicks).padStart(2, "0");
      if (window.gsap) {
        window.gsap.fromTo(
          beadCurEl,
          { scale: 1.26 },
          { scale: 1, duration: 0.24, ease: "back.out(2.2)" }
        );
      }
    }
    if (beadTotalEl) beadTotalEl.textContent = `/ ${requiredClicks}`;
    if (beadTagEl) beadTagEl.textContent = stageLabel;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function appendRitualParams(rawUrl) {
    const clean = String(rawUrl || "happybirthday/");
    const [baseAndQuery, hashPart] = clean.split("#");
    const sep = baseAndQuery.includes("?") ? "&" : "?";
    return `${baseAndQuery}${sep}from=ritual&music=1${hashPart ? `#${hashPart}` : ""}`;
  }

  /* =========================================================================
   * Supernova Grand Finale & Luxury Reveal Card + 420ms Silk Cross-Page Curtain
   * ========================================================================= */
  async function triggerGrandReveal() {
    unlocked = true;
    clearTimeout(idleTimer);
    if (beadHud) beadHud.classList.remove("is-visible");

    document.body.classList.add("ritual-mode-swell");
    gsapSwellShell(1.08, 0);
    gsapShakeShell(7);
    AudioSynth.fanfare();

    const G = window.gsap;
    if (flashEl && G) {
      G.timeline()
        .to(flashEl, { opacity: 1, scale: 2.4, duration: 0.34, ease: "power2.out" })
        .to(flashEl, { opacity: 0, duration: 0.55, ease: "power2.inOut" });
    }

    // Multi-wave full-screen canvas-confetti grand celebration
    const celebrationColors = ["#fff4d4", "#f5c56b", "#ff7b72", "#7dd3fc", "#ffd166", "#ffffff"];
    burst({
      particleCount: 110,
      spread: 110,
      startVelocity: 50,
      scalar: 1.15,
      origin: { x: 0.5, y: 0.52 },
      colors: celebrationColors
    });
    for (let wave = 0; wave < 6; wave++) {
      setTimeout(() => {
        dualSideCannons(42, celebrationColors);
        if (wave % 2 === 0) {
          burst({
            particleCount: 55,
            spread: 85,
            startVelocity: 38,
            shapes: ["star", "circle"],
            origin: { x: 0.2 + Math.random() * 0.6, y: 0.22 + Math.random() * 0.26 },
            colors: celebrationColors
          });
        }
        spawnMusicNote(w * (0.18 + Math.random() * 0.64), h * 0.52);
      }, 180 + wave * 240);
    }
    spawnNeonStream(h * 0.26, 1, "#7dd3fc", "#f5c56b");
    spawnNeonStream(h * 0.74, -1, "#ff9eb5", "#fff1cf");

    setTimeout(() => {
      document.body.classList.remove("ritual-active");
      clearDimensionClasses();
      resetShellTransform();
      openBirthdayRevealCard();
    }, 520);
  }

  function navigateWithSilkCurtain(targetUrl) {
    try {
      sessionStorage.setItem("hb_music_armed", "1");
    } catch {
      // Ignore storage restrictions
    }
    AudioSynth.stopSymphony();

    const curtain = document.createElement("div");
    curtain.className = "ritual-transition-curtain";
    curtain.setAttribute("aria-hidden", "true");
    document.body.appendChild(curtain);

    const G = window.gsap;
    if (G) {
      G.fromTo(
        curtain,
        { opacity: 0, scale: 1.04 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.42,
          ease: "power2.inOut",
          onComplete: () => {
            window.location.href = targetUrl;
          }
        }
      );
    } else {
      curtain.style.transition = "opacity 420ms ease";
      requestAnimationFrame(() => {
        curtain.style.opacity = "1";
      });
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 420);
    }
  }

  async function openBirthdayRevealCard() {
    let events = [];
    try {
      const res = await fetch("happybirthday/manifest.json", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        events = (data.events || []).filter((e) => e.phase === "today");
        if (!events.length) events = data.events || [];
      }
    } catch {
      events = [];
    }

    const scrim = document.createElement("div");
    scrim.className = "ritual-reveal-scrim";
    scrim.setAttribute("aria-hidden", "true");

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
      const destUrl = appendRitualParams(ev.url || `happybirthday/${ev.slug}/`);
      return `
        <a class="ritual-reveal-card" href="${escapeHtml(destUrl)}">
          <span class="rc-label">${escapeHtml(ev.label || "生日")} · 今天${ev.age ? ` · ${ev.age} 岁` : ""}</span>
          <strong class="rc-heading">祝 ${escapeHtml(ev.name)} 生日快乐</strong>
          <div class="rc-tags">
            ${tags.map((t) => `<b>${escapeHtml(t)}</b>`).join("")}
          </div>
          <p>${escapeHtml(ev.message || `今天这页的 ${requiredClicks} 重惊喜，只为你一个人亮起。`)}</p>
          <span class="ritual-reveal-cta">打开专属互动生日页 ↗</span>
        </a>
      `;
    }).join("");

    backdrop.innerHTML = `
      <div class="ritual-reveal-panel" role="dialog" aria-modal="true">
        <button class="ritual-reveal-close" type="button" aria-label="Close">×</button>
        <p class="ritual-reveal-eyebrow">UNLOCKED · ${requiredClicks} / ${requiredClicks} COMBO COMPLETE</p>
        <h2 class="ritual-reveal-title">${escapeHtml(heading)}</h2>
        <div class="ritual-reveal-list">${cardsHtml || '<a class="ritual-reveal-card" href="happybirthday/?from=ritual&music=1"><strong class="rc-heading">进入今日生日祝福</strong><span class="ritual-reveal-cta">打开专属互动生日页 ↗</span></a>'}</div>
      </div>
    `;

    const close = () => {
      scrim.remove();
      backdrop.remove();
      AudioSynth.stopSymphony();
      unlocked = false;
      clicks = 0;
      symphonyStarted = false;
      ritualArmed = false;
      if (ringProgressEl) ringProgressEl.setAttribute("stroke-dashoffset", RING_CIRC.toFixed(2));
    };

    backdrop.querySelector(".ritual-reveal-close")?.addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });

    backdrop.querySelectorAll(".ritual-reveal-card").forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          try {
            sessionStorage.setItem("hb_music_armed", "1");
          } catch {}
          return;
        }
        e.preventDefault();
        navigateWithSilkCurtain(anchor.getAttribute("href"));
      });
    });

    document.body.appendChild(scrim);
    document.body.appendChild(backdrop);

    const G = window.gsap;
    const panel = backdrop.querySelector(".ritual-reveal-panel");
    if (G && panel) {
      G.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
      G.fromTo(
        panel,
        { opacity: 0, scale: 0.88, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.56, ease: "back.out(1.45)" }
      );
    }
  }

  /* =========================================================================
   * Escalating Click Stage Choreographer (Only runs when ritualArmed === true!)
   * ========================================================================= */
  function resolveStage(step, total) {
    if (step >= total) return "finale";
    if (total >= 17) {
      if (step <= 3) return "ripple";
      if (step <= 6) return "cannons";
      if (step <= 9) return "melody";
      if (step <= 11) return "manga";
      if (step <= 13) return "marvel";
      if (step <= 15) return "space3d";
      return "overdrive";
    }
    const pct = step / total;
    if (pct <= 0.18) return "ripple";
    if (pct <= 0.34) return "cannons";
    if (pct <= 0.48) return "melody";
    if (pct <= 0.58) return "manga";
    if (pct <= 0.68) return "marvel";
    if (pct <= 0.78) return "space3d";
    return "overdrive";
  }

  function handleArmedClick(e) {
    if (!triggerActive || !ritualArmed || unlocked) return;
    if (
      e.target.closest(
        "a, button, input, textarea, select, label, #today, .ritual-reveal-backdrop, .spotlight-wrap, .spotlight-dropdown, .ritual-toast"
      )
    ) {
      return;
    }

    ensureStageLayers();
    clicks += 1;
    document.body.classList.add("ritual-active");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(resetCombo, IDLE_RESET_MS);

    const x = e.clientX;
    const y = e.clientY;
    const nx = x / Math.max(1, w);
    const ny = y / Math.max(1, h);

    AudioSynth.stepNote(clicks, requiredClicks);
    const stage = resolveStage(clicks, requiredClicks);

    if (stage === "finale") {
      updateBeadHud("超新星盛放!!");
      triggerGrandReveal();
      return;
    }

    if (stage === "ripple") {
      spawnWaterRipples(x, y, 0.92 + clicks * 0.14);
      burst({
        particleCount: 20 + clicks * 7,
        spread: 56 + clicks * 8,
        startVelocity: 22 + clicks * 3,
        scalar: 0.76,
        ticks: 140,
        shapes: ["star", "circle"],
        origin: { x: nx, y: ny },
        colors: ["#fff4d4", "#f5c56b", "#7dd3fc", "#a7f3d0"]
      });
      if (clicks === 3) spawnAuroraRibbon();
      updateBeadHud(clicks === 1 ? "星尘微光" : clicks === 2 ? "水波涟漪" : "极光流影");
      return;
    }

    if (stage === "cannons") {
      spawnWaterRipples(x, y, 1.15);
      dualSideCannons(30 + (clicks - 4) * 6);
      burst({
        particleCount: 24,
        spread: 72,
        startVelocity: 26,
        origin: { x: nx, y: ny },
        colors: ["#ff9eb5", "#ffd166", "#fff1cf", "#7dd3fc"]
      });
      gsapBreathShell();
      updateBeadHud(clicks === 4 ? "双侧礼炮" : clicks === 5 ? "花瓣弧线" : "微光律动");
      return;
    }

    if (stage === "melody") {
      spawnNeonStream(y, clicks % 2 === 0 ? -1 : 1, "#7dd3fc", "#f5c56b");
      spawnStarlightCake(x, y);
      burst({
        particleCount: 38,
        spread: 86,
        startVelocity: 32,
        shapes: ["star", "circle"],
        origin: { x: nx, y: ny },
        colors: ["#fff3d4", "#f5c56b", "#7dd3fc", "#ff9f43"]
      });
      if (!symphonyStarted) {
        symphonyStarted = true;
        AudioSynth.startSymphony(390);
        for (let i = 0; i < 5; i++) {
          spawnMusicNote(x + (Math.random() - 0.5) * 140, y + (Math.random() - 0.5) * 70);
        }
        updateBeadHud("流光轨迹 · 旋律启程");
      } else if (clicks === 8 || clicks % 2 === 0) {
        spawnAuroraRibbon("rgba(245,197,107,0.46)", "rgba(125,211,252,0.4)");
        for (let i = 0; i < 6; i++) {
          spawnMusicNote(w * (0.2 + Math.random() * 0.6), h * (0.3 + Math.random() * 0.4));
        }
        updateBeadHud("星光蛋糕 · 乐符飘升");
      } else {
        dualSideCannons(34, ["#fff3d4", "#f5c56b", "#ff9eb5", "#7dd3fc"]);
        updateBeadHud("金色乐章");
      }
      return;
    }

    if (stage === "manga") {
      clearDimensionClasses();
      resetShellTransform();
      document.body.classList.add("ritual-mode-manga");
      gsapShakeShell(6);
      showComicPop(clicks % 2 === 0 ? "ドォン!!" : "ドン!! 漫画次元", x, y, "manga");
      burst({
        particleCount: 44,
        spread: 92,
        startVelocity: 38,
        shapes: ["star"],
        origin: { x: nx, y: ny },
        colors: ["#ffffff", "#e5e7eb", "#f5c56b"]
      });
      updateBeadHud("二次元 · 日漫分镜");
      return;
    }

    if (stage === "marvel") {
      clearDimensionClasses();
      resetShellTransform();
      document.body.classList.add("ritual-mode-marvel");
      gsapShakeShell(6.5);
      showComicPop(clicks % 2 === 0 ? "BOOM!! POW!!" : "WHAM!! ZAP!!", x, y, "marvel");
      burst({
        particleCount: 58,
        spread: 100,
        startVelocity: 42,
        origin: { x: nx, y: ny },
        colors: ["#ffe44d", "#ff2a76", "#00e8ff", "#ffffff"]
      });
      updateBeadHud("美漫波普 · 纵跃次元");
      return;
    }

    if (stage === "space3d") {
      clearDimensionClasses();
      document.body.classList.add("ritual-mode-3d");
      gsapEnter3DShell();
      spawn3DCubes(11);
      spawnNeonStream(h * 0.64, -1, "#7dd3fc", "#fff3d4");
      dualSideCannons(46, ["#7dd3fc", "#f5c56b", "#fff4d4", "#a7f3d0"]);
      AudioSynth.startSymphony(305);
      updateBeadHud("三次元 · 空间跃迁");
      return;
    }

    // Overdrive & Critical Sprint (Clicks 16 .. N-1)
    const remaining = requiredClicks - clicks;
    clearDimensionClasses();
    document.body.classList.add("ritual-mode-swell");
    if (remaining <= 2) document.body.classList.add("ritual-mode-marvel");

    const pct = clicks / requiredClicks;
    const targetScale = 1.018 + Math.max(0, pct - 0.72) * 0.18;
    const tilt = (clicks % 2 === 0 ? 1 : -1) * 0.85;
    gsapSwellShell(targetScale, tilt);
    gsapShakeShell(remaining <= 2 ? 7 : 5.5);

    dualSideCannons(42 + (remaining <= 2 ? 16 : 0));
    burst({
      particleCount: 56,
      spread: 105,
      startVelocity: 44,
      origin: { x: nx, y: ny },
      colors: ["#fff3d4", "#f5c56b", "#ff7b72", "#7dd3fc", "#ffd166"]
    });
    if (clicks % 2 === 0) spawnStarlightCake(w * (0.24 + Math.random() * 0.52), h * 0.62);
    if (remaining <= 3) {
      AudioSynth.startSymphony(225);
      showComicPop(remaining === 1 ? "还差最后 1 下!!" : `${remaining}!!`, x, y, "marvel");
      updateBeadHud(remaining === 1 ? "临界引爆 · 最后 1 下" : `临界冲刺 · 还差 ${remaining} 下`);
    } else {
      updateBeadHud("能量蓄力 · 礼炮齐发");
    }
  }

  document.addEventListener("click", handleArmedClick);

  /* =========================================================================
   * Public Controller API for Spotlight Search
   * ========================================================================= */
  async function checkPassphrase(rawQuery) {
    if (!triggerActive || !hashSet.size) return false;
    const spaced = normalizePhrase(rawQuery);
    if (!spaced) return false;
    const hSpaced = await sha256Hex(spaced);
    if (hashSet.has(hSpaced)) return true;
    const compact = spaced.replace(/\s+/g, "");
    if (compact && compact !== spaced) {
      const hCompact = await sha256Hex(compact);
      if (hashSet.has(hCompact)) return true;
    }
    return false;
  }

  function arm() {
    if (!triggerActive) return false;
    ritualArmed = true;
    ensureStageLayers();
    AudioSynth.unlockChime();
    showLiquidGlassToast();
    return true;
  }

  window.__EPOCH_RITUAL__ = {
    isActive: () => triggerActive,
    isArmed: () => ritualArmed,
    getSteps: () => requiredClicks,
    checkPassphrase,
    arm,
    // Expose pure-JS hash helper for verification/diagnostics
    _sha256Fallback: sha256Fallback
  };

  /* =========================================================================
   * Load Zero-PII Trigger Configuration
   * ========================================================================= */
  (async () => {
    try {
      const res = await fetch("data/pulse-trigger.json", { cache: "no-store" });
      if (!res.ok) return;
      const trigger = await res.json();
      const hashes = Array.isArray(trigger?.hashes)
        ? trigger.hashes.map((h) => String(h || "").trim().toLowerCase()).filter(Boolean)
        : [];
      if (trigger?.active && Number(trigger.steps) > 0 && hashes.length > 0) {
        triggerActive = true;
        requiredClicks = Math.max(5, Number(trigger.steps) || 21);
        hashSet = new Set(hashes);
      }
    } catch {
      triggerActive = false;
    } finally {
      window.dispatchEvent(new CustomEvent("epoch:ritual-ready", { detail: { active: triggerActive } }));
    }
  })();
})();
