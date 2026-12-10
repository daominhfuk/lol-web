(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const pauseBtn = document.getElementById("pauseBtn");
  const pauseIcon = document.getElementById("pauseIcon");
  const muteBtn = document.getElementById("muteBtn");
  const muteIcon = document.getElementById("muteIcon");

  const STORAGE_BEST_KEY = "flappy_bird_best_score_v1";
  const STORAGE_MUTE_KEY = "flappy_bird_muted_v1";

  const LOGICAL_HEIGHT = 640;
  const GROUND_HEIGHT = 96;
  const PLAYABLE_HEIGHT = LOGICAL_HEIGHT - GROUND_HEIGHT;

  const GRAVITY = 1560;
  const FLAP_VELOCITY = -445;
  const MAX_FALL_SPEED = 640;

  const BIRD_RADIUS = 14;
  const PIPE_WIDTH = 64;
  const PIPE_CAP_HEIGHT = 26;
  const PIPE_CAP_OVERHANG = 5;
  const PIPE_MIN_MARGIN = 68;
  const PIPE_SPACING = 228;

  const STATE = {
    READY: "ready",
    PLAYING: "playing",
    PAUSED: "paused",
    DYING: "dying",
    GAME_OVER: "game_over",
  };

  let logicalWidth = 420;
  let dpr = 1;

  // Game state
  let state = STATE.READY;
  let score = 0;
  let bestScore = loadNumber(STORAGE_BEST_KEY, 0);
  let isNewBest = false;
  let muted = loadBool(STORAGE_MUTE_KEY, false);

  let elapsed = 0;
  let groundOffset = 0;
  let cityOffset = 0;
  let bushOffset = 0;
  let distSincePipe = 0;
  let flashAlpha = 0;
  let shakeTimer = 0;
  let gameOverTimer = 0;
  let scorePopTimer = 0;
  let lastFrameTime = 0;

  // Restart button bounds in logical coordinates for pointer hit-testing
  let restartBtnRect = { x: 0, y: 0, w: 0, h: 0 };

  const bird = {
    x: 112,
    y: PLAYABLE_HEIGHT * 0.46,
    vy: 0,
    rotation: 0,
    wingPhase: 0,
  };

  const pipes = [];
  const particles = [];
  const floatingTexts = [];
  const clouds = [];

  // --- Web Audio Synthesizer (zero external asset dependencies) ---
  let audioCtx = null;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSound(type) {
    if (muted) return;
    const ac = ensureAudio();
    if (!ac) return;

    const now = ac.currentTime;

    if (type === "flap") {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.085);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (type === "score") {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(784, now); // G5
      osc.frequency.setValueAtTime(1046.5, now + 0.07); // C6
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "hit") {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === "swoosh") {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }
  }

  // --- Storage Helpers ---
  function loadNumber(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      const val = Number(raw);
      return Number.isFinite(val) && val >= 0 ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function loadBool(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return raw === "true";
    } catch {
      return fallback;
    }
  }

  function saveValue(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }

  // --- Sizing & HiDPI ---
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const aspect = rect.width / rect.height;
    logicalWidth = Math.max(320, Math.min(540, Math.round(LOGICAL_HEIGHT * aspect)));

    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);

    bird.x = Math.round(logicalWidth * 0.27);
  }

  // --- World Setup ---
  function initClouds() {
    clouds.length = 0;
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: Math.random() * logicalWidth,
        y: 55 + Math.random() * 190,
        scale: 0.65 + Math.random() * 0.65,
        speed: 14 + Math.random() * 14,
      });
    }
  }

  function resetGame() {
    score = 0;
    isNewBest = false;
    pipes.length = 0;
    particles.length = 0;
    floatingTexts.length = 0;
    distSincePipe = PIPE_SPACING * 0.65;
    flashAlpha = 0;
    shakeTimer = 0;
    gameOverTimer = 0;
    scorePopTimer = 0;

    bird.x = Math.round(logicalWidth * 0.27);
    bird.y = PLAYABLE_HEIGHT * 0.45;
    bird.vy = 0;
    bird.rotation = 0;
    bird.wingPhase = 0;

    state = STATE.READY;
    updateHudButtons();
    playSound("swoosh");
  }

  function updateHudButtons() {
    muteIcon.textContent = muted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-pressed", String(muted));

    const canPause = state === STATE.PLAYING || state === STATE.PAUSED;
    pauseBtn.hidden = !canPause;
    pauseIcon.textContent = state === STATE.PAUSED ? "▶" : "❚❚";
    pauseBtn.setAttribute("aria-label", state === STATE.PAUSED ? "Tiếp tục" : "Tạm dừng");
  }

  function currentPipeSpeed() {
    // Gradually ramps from 165 to 218 px/s as score climbs
    return 165 + Math.min(score, 45) * 1.18;
  }

  function currentPipeGap() {
    // Starts forgiving (150px) and tightens gently to 124px
    return 150 - Math.min(score, 40) * 0.65;
  }

  function spawnPipe() {
    const gap = currentPipeGap();
    const minCenter = PIPE_MIN_MARGIN + gap / 2;
    const maxCenter = PLAYABLE_HEIGHT - PIPE_MIN_MARGIN - gap / 2;
    const gapCenter = minCenter + Math.random() * (maxCenter - minCenter);

    pipes.push({
      x: logicalWidth + 16,
      gapY: gapCenter,
      gap: gap,
      passed: false,
    });
  }

  function spawnFlapParticles() {
    for (let i = 0; i < 4; i++) {
      particles.push({
        x: bird.x - 10 + (Math.random() - 0.5) * 6,
        y: bird.y + 4 + (Math.random() - 0.5) * 6,
        vx: -40 - Math.random() * 65,
        vy: 30 + Math.random() * 60,
        size: 2.5 + Math.random() * 2.5,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
        color: i % 2 === 0 ? "#fef08a" : "#ffffff",
      });
    }
  }

  function spawnCrashParticles() {
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      const speed = 70 + Math.random() * 170;
      particles.push({
        x: bird.x,
        y: bird.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 3 + Math.random() * 4,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color: i % 3 === 0 ? "#f97316" : i % 3 === 1 ? "#fde047" : "#ffffff",
      });
    }
  }

  // --- Actions ---
  function flap() {
    if (state === STATE.READY) {
      state = STATE.PLAYING;
      bird.vy = FLAP_VELOCITY;
      bird.wingPhase = 0;
      spawnFlapParticles();
      updateHudButtons();
      playSound("flap");
      return;
    }

    if (state === STATE.PLAYING) {
      bird.vy = FLAP_VELOCITY;
      bird.wingPhase = 0;
      spawnFlapParticles();
      playSound("flap");
      return;
    }

    if (state === STATE.PAUSED) {
      togglePause();
    }
  }

  function togglePause() {
    if (state === STATE.PLAYING) {
      state = STATE.PAUSED;
      updateHudButtons();
    } else if (state === STATE.PAUSED) {
      state = STATE.PLAYING;
      lastFrameTime = performance.now();
      updateHudButtons();
    }
  }

  function toggleMute() {
    muted = !muted;
    saveValue(STORAGE_MUTE_KEY, muted);
    updateHudButtons();
    if (!muted) {
      ensureAudio();
      playSound("swoosh");
    }
  }

  function triggerDeath(hitGroundDirectly) {
    if (state === STATE.DYING || state === STATE.GAME_OVER) return;

    flashAlpha = 0.85;
    shakeTimer = 0.24;
    spawnCrashParticles();
    playSound("hit");

    if (score > bestScore) {
      bestScore = score;
      isNewBest = true;
      saveValue(STORAGE_BEST_KEY, bestScore);
    }

    if (hitGroundDirectly) {
      bird.y = PLAYABLE_HEIGHT - BIRD_RADIUS;
      bird.vy = 0;
      state = STATE.GAME_OVER;
      gameOverTimer = 0;
    } else {
      bird.vy = Math.max(bird.vy, 60);
      state = STATE.DYING;
    }

    updateHudButtons();
  }

  // --- Collision Detection ---
  function circleRectCollides(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  // --- Update Loop ---
  function update(dt) {
    elapsed += dt;

    // Clouds drift gently in ready & playing states
    if (state !== STATE.PAUSED) {
      for (const c of clouds) {
        c.x -= c.speed * dt;
        if (c.x < -120) {
          c.x = logicalWidth + 100;
          c.y = 50 + Math.random() * 195;
        }
      }
    }

    if (flashAlpha > 0) {
      flashAlpha = Math.max(0, flashAlpha - dt * 3.2);
    }
    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
    }
    if (scorePopTimer > 0) {
      scorePopTimer = Math.max(0, scorePopTimer - dt);
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 380 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update floating score popups
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    if (state === STATE.READY) {
      const speed = currentPipeSpeed();
      groundOffset = (groundOffset + speed * dt) % 24;
      cityOffset = (cityOffset + speed * 0.14 * dt) % 160;
      bushOffset = (bushOffset + speed * 0.35 * dt) % 120;

      bird.y = PLAYABLE_HEIGHT * 0.45 + Math.sin(elapsed * 4.2) * 8;
      bird.wingPhase += dt * 11;
      bird.rotation = 0;
      return;
    }

    if (state === STATE.PAUSED) {
      return;
    }

    if (state === STATE.PLAYING) {
      const speed = currentPipeSpeed();
      groundOffset = (groundOffset + speed * dt) % 24;
      cityOffset = (cityOffset + speed * 0.14 * dt) % 160;
      bushOffset = (bushOffset + speed * 0.35 * dt) % 120;

      // Bird physics
      bird.vy = Math.min(MAX_FALL_SPEED, bird.vy + GRAVITY * dt);
      bird.y += bird.vy * dt;
      bird.wingPhase += dt * (bird.vy < 0 ? 18 : 10);

      // Smooth tilt: snap up on flap, nose down while falling
      if (bird.vy < 0) {
        bird.rotation += (-0.44 - bird.rotation) * Math.min(1, dt * 14);
      } else {
        const targetRot = Math.min(Math.PI * 0.48, ((bird.vy - 40) / MAX_FALL_SPEED) * 1.45);
        bird.rotation += (targetRot - bird.rotation) * Math.min(1, dt * 7);
      }

      // Ceiling clamp (prevents flying over pipes)
      if (bird.y - BIRD_RADIUS < 0) {
        bird.y = BIRD_RADIUS;
        bird.vy = Math.max(0, bird.vy);
      }

      // Ground check
      if (bird.y + BIRD_RADIUS >= PLAYABLE_HEIGHT) {
        triggerDeath(true);
        return;
      }

      // Spawn pipes by traveled distance
      distSincePipe += speed * dt;
      if (distSincePipe >= PIPE_SPACING) {
        distSincePipe -= PIPE_SPACING;
        spawnPipe();
      }

      // Move pipes & check collisions/score
      for (let i = pipes.length - 1; i >= 0; i--) {
        const pipe = pipes[i];
        pipe.x -= speed * dt;

        const topHeight = pipe.gapY - pipe.gap / 2;
        const bottomY = pipe.gapY + pipe.gap / 2;
        const bottomHeight = PLAYABLE_HEIGHT - bottomY;

        // Check pipe body + cap collision
        const hitTop =
          circleRectCollides(bird.x, bird.y, BIRD_RADIUS, pipe.x, 0, PIPE_WIDTH, topHeight) ||
          circleRectCollides(
            bird.x,
            bird.y,
            BIRD_RADIUS,
            pipe.x - PIPE_CAP_OVERHANG,
            topHeight - PIPE_CAP_HEIGHT,
            PIPE_WIDTH + PIPE_CAP_OVERHANG * 2,
            PIPE_CAP_HEIGHT
          );

        const hitBottom =
          circleRectCollides(bird.x, bird.y, BIRD_RADIUS, pipe.x, bottomY, PIPE_WIDTH, bottomHeight) ||
          circleRectCollides(
            bird.x,
            bird.y,
            BIRD_RADIUS,
            pipe.x - PIPE_CAP_OVERHANG,
            bottomY,
            PIPE_WIDTH + PIPE_CAP_OVERHANG * 2,
            PIPE_CAP_HEIGHT
          );

        if (hitTop || hitBottom) {
          triggerDeath(false);
          return;
        }

        if (!pipe.passed && pipe.x + PIPE_WIDTH / 2 < bird.x) {
          pipe.passed = true;
          score += 1;
          scorePopTimer = 0.22;
          playSound("score");

          floatingTexts.push({
            x: bird.x + 8,
            y: bird.y - 24,
            text: score % 10 === 0 ? `★ ${score}!` : "+1",
            vy: -48,
            life: 0.65,
            maxLife: 0.65,
            highlight: score % 10 === 0,
          });
        }

        if (pipe.x + PIPE_WIDTH + PIPE_CAP_OVERHANG < -20) {
          pipes.splice(i, 1);
        }
      }
      return;
    }

    if (state === STATE.DYING) {
      bird.vy = Math.min(MAX_FALL_SPEED * 1.15, bird.vy + GRAVITY * dt);
      bird.y += bird.vy * dt;
      bird.rotation = Math.min(Math.PI * 0.5, bird.rotation + dt * 5.5);

      if (bird.y + BIRD_RADIUS >= PLAYABLE_HEIGHT) {
        bird.y = PLAYABLE_HEIGHT - BIRD_RADIUS;
        bird.vy = 0;
        state = STATE.GAME_OVER;
        gameOverTimer = 0;
      }
      return;
    }

    if (state === STATE.GAME_OVER) {
      gameOverTimer += dt;
    }
  }

  // --- Rendering Helpers ---
  function getSkyPalette() {
    // Cycles gently across Day -> Sunset -> Night every 15 points
    const phase = Math.floor(score / 15) % 3;
    if (phase === 0) {
      return {
        top: "#38bdf8",
        bottom: "#bae6fd",
        city: "#7dd3fc",
        cityWindow: "rgba(255,255,255,0.45)",
        bush: "#6ee7b7",
        bushDark: "#34d399",
        stars: 0,
      };
    }
    if (phase === 1) {
      return {
        top: "#f97316",
        bottom: "#fde68a",
        city: "#fb923c",
        cityWindow: "rgba(254, 249, 195, 0.5)",
        bush: "#4ade80",
        bushDark: "#16a34a",
        stars: 0.2,
      };
    }
    return {
      top: "#0f172a",
      bottom: "#312e81",
      city: "#1e1b4b",
      cityWindow: "rgba(253, 224, 71, 0.65)",
      bush: "#15803d",
      bushDark: "#14532d",
      stars: 0.9,
    };
  }

  function drawSky(palette) {
    const grad = ctx.createLinearGradient(0, 0, 0, PLAYABLE_HEIGHT);
    grad.addColorStop(0, palette.top);
    grad.addColorStop(1, palette.bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, logicalWidth, PLAYABLE_HEIGHT);

    // Subtle stars at sunset/night
    if (palette.stars > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${palette.stars * 0.75})`;
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 97) % logicalWidth);
        const sy = 28 + ((i * 53) % 210);
        const twinkle = 1 + Math.sin(elapsed * 3 + i) * 0.4;
        ctx.beginPath();
        ctx.arc(sx, sy, twinkle, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sun or moon
    ctx.save();
    if (palette.stars > 0.5) {
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath();
      ctx.arc(logicalWidth - 74, 86, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.top;
      ctx.beginPath();
      ctx.arc(logicalWidth - 65, 80, 19, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(255, 251, 214, 0.35)";
      ctx.beginPath();
      ctx.arc(logicalWidth - 76, 86, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(logicalWidth - 76, 86, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawClouds(palette) {
    ctx.save();
    ctx.fillStyle = palette.stars > 0.5 ? "rgba(226, 232, 240, 0.22)" : "rgba(255, 255, 255, 0.85)";
    for (const c of clouds) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.arc(22, -6, 24, 0, Math.PI * 2);
      ctx.arc(46, 0, 18, 0, Math.PI * 2);
      ctx.arc(22, 8, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCityscape(palette) {
    const baseY = PLAYABLE_HEIGHT;
    const buildings = [
      { w: 34, h: 72 },
      { w: 26, h: 48 },
      { w: 40, h: 92 },
      { w: 30, h: 58 },
      { w: 30, h: 76 },
    ];
    const patternWidth = 160;

    ctx.save();
    for (let startX = -cityOffset; startX < logicalWidth + patternWidth; startX += patternWidth) {
      let x = startX;
      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];
        ctx.fillStyle = palette.city;
        ctx.fillRect(x, baseY - b.h - 18, b.w - 2, b.h + 18);

        // Tiny lit windows
        ctx.fillStyle = palette.cityWindow;
        for (let wy = baseY - b.h - 8; wy < baseY - 26; wy += 12) {
          for (let wx = x + 5; wx < x + b.w - 9; wx += 9) {
            ctx.fillRect(wx, wy, 4, 6);
          }
        }
        x += b.w;
      }
    }

    // Parallax bushes
    const bushStep = 120;
    for (let bx = -bushOffset; bx < logicalWidth + bushStep; bx += bushStep) {
      ctx.fillStyle = palette.bushDark;
      ctx.beginPath();
      ctx.arc(bx + 20, baseY - 2, 22, Math.PI, 0);
      ctx.arc(bx + 54, baseY - 2, 28, Math.PI, 0);
      ctx.arc(bx + 88, baseY - 2, 20, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = palette.bush;
      ctx.beginPath();
      ctx.arc(bx + 24, baseY, 17, Math.PI, 0);
      ctx.arc(bx + 56, baseY, 22, Math.PI, 0);
      ctx.arc(bx + 86, baseY, 15, Math.PI, 0);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPipeSegment(x, y, w, h, capAtBottom) {
    if (h <= 0) return;

    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, "#4d7c0f");
    grad.addColorStop(0.22, "#a3e635");
    grad.addColorStop(0.5, "#84cc16");
    grad.addColorStop(0.85, "#4d7c0f");
    grad.addColorStop(1, "#365314");

    // Shaft
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Gloss highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(x + 9, y, 7, h);

    // Outline
    ctx.strokeStyle = "#1a2e05";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);

    // Rim cap
    const capX = x - PIPE_CAP_OVERHANG;
    const capW = w + PIPE_CAP_OVERHANG * 2;
    const capY = capAtBottom ? y + h - PIPE_CAP_HEIGHT : y;

    const capGrad = ctx.createLinearGradient(capX, 0, capX + capW, 0);
    capGrad.addColorStop(0, "#4d7c0f");
    capGrad.addColorStop(0.22, "#bef264");
    capGrad.addColorStop(0.55, "#84cc16");
    capGrad.addColorStop(0.88, "#4d7c0f");
    capGrad.addColorStop(1, "#365314");

    ctx.fillStyle = capGrad;
    ctx.fillRect(capX, capY, capW, PIPE_CAP_HEIGHT);

    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.fillRect(capX + 10, capY + 2, 8, PIPE_CAP_HEIGHT - 4);

    ctx.strokeStyle = "#1a2e05";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(capX, capY, capW, PIPE_CAP_HEIGHT);
  }

  function drawPipes() {
    for (const pipe of pipes) {
      const topHeight = pipe.gapY - pipe.gap / 2;
      const bottomY = pipe.gapY + pipe.gap / 2;
      const bottomHeight = PLAYABLE_HEIGHT - bottomY;

      drawPipeSegment(pipe.x, 0, PIPE_WIDTH, topHeight, true);
      drawPipeSegment(pipe.x, bottomY, PIPE_WIDTH, bottomHeight, false);
    }
  }

  function drawGround() {
    const y = PLAYABLE_HEIGHT;

    // Top grass lip
    ctx.fillStyle = "#65a30d";
    ctx.fillRect(0, y, logicalWidth, 18);

    // Diagonal scrolling stripes on grass
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y, logicalWidth, 18);
    ctx.clip();
    ctx.fillStyle = "#a3e635";
    for (let sx = -groundOffset - 24; sx < logicalWidth + 24; sx += 24) {
      ctx.beginPath();
      ctx.moveTo(sx, y + 18);
      ctx.lineTo(sx + 10, y);
      ctx.lineTo(sx + 20, y);
      ctx.lineTo(sx + 10, y + 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Soil base
    const dirtGrad = ctx.createLinearGradient(0, y + 18, 0, LOGICAL_HEIGHT);
    dirtGrad.addColorStop(0, "#ded895");
    dirtGrad.addColorStop(1, "#cbb968");
    ctx.fillStyle = dirtGrad;
    ctx.fillRect(0, y + 18, logicalWidth, GROUND_HEIGHT - 18);

    // Top & grass borders
    ctx.fillStyle = "#1a2e05";
    ctx.fillRect(0, y, logicalWidth, 3);
    ctx.fillStyle = "#4d7c0f";
    ctx.fillRect(0, y + 16, logicalWidth, 3);
  }

  function drawBird() {
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.rotation);

    // Body
    const bodyGrad = ctx.createRadialGradient(-4, -5, 3, 0, 0, 20);
    bodyGrad.addColorStop(0, "#fef08a");
    bodyGrad.addColorStop(0.55, "#facc15");
    bodyGrad.addColorStop(1, "#eab308");

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#422006";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly highlight
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.ellipse(-2, 6, 11, 6, 0, 0, Math.PI);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(7, -5, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(9, -5, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(9.8, -6.2, 1, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(12, -1);
    ctx.lineTo(24, 3);
    ctx.lineTo(12, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.moveTo(12, 3.5);
    ctx.lineTo(22, 3.5);
    ctx.lineTo(12, 7.5);
    ctx.closePath();
    ctx.fill();

    // Animated Wing
    const wingY = Math.sin(bird.wingPhase) * 4.5;
    ctx.save();
    ctx.translate(-5, 2 + wingY * 0.4);
    ctx.rotate(wingY * 0.08);
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.5, 6.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = ft.highlight ? "800 20px system-ui, sans-serif" : "800 17px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.75)";
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.highlight ? "#fde047" : "#ffffff";
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawScoreHUD() {
    if (state !== STATE.PLAYING && state !== STATE.DYING && state !== STATE.PAUSED) return;

    const popScale = 1 + Math.sin((scorePopTimer / 0.22) * Math.PI) * 0.16;
    ctx.save();
    ctx.translate(logicalWidth / 2, 66);
    ctx.scale(popScale, popScale);
    ctx.font = "900 50px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeText(String(score), 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(score), 0, 0);
    ctx.restore();
  }

  function drawReadyOverlay() {
    ctx.save();
    const cx = logicalWidth / 2;

    // Title
    ctx.font = "900 42px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#1e293b";
    ctx.strokeText("FLAPPY BIRD", cx, 132);
    ctx.fillStyle = "#fef08a";
    ctx.fillText("FLAPPY BIRD", cx, 132);

    // Best score badge if > 0
    if (bestScore > 0) {
      ctx.font = "700 15px system-ui, sans-serif";
      const label = `Kỷ lục: ${bestScore}`;
      const badgeW = ctx.measureText(label).width + 28;
      drawRoundedRect(cx - badgeW / 2, 152, badgeW, 30, 15, "rgba(15, 23, 42, 0.48)", "rgba(255,255,255,0.35)");
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, cx, 172);
    }

    // Pulsing Tap / Space prompt
    const pulse = 0.88 + Math.sin(elapsed * 4.5) * 0.12;
    ctx.save();
    ctx.translate(cx, PLAYABLE_HEIGHT * 0.68);
    ctx.scale(pulse, pulse);
    drawRoundedRect(-126, -24, 252, 48, 24, "rgba(15, 23, 42, 0.65)", "rgba(255, 255, 255, 0.5)");
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Chạm hoặc nhấn Space để bay", 0, 1);
    ctx.restore();

    ctx.restore();
  }

  function drawPausedOverlay() {
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
    ctx.fillRect(0, 0, logicalWidth, LOGICAL_HEIGHT);

    const cx = logicalWidth / 2;
    const cy = LOGICAL_HEIGHT / 2 - 20;
    drawRoundedRect(cx - 120, cy - 52, 240, 104, 18, "rgba(15, 23, 42, 0.85)", "rgba(255, 255, 255, 0.28)");

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 24px system-ui, sans-serif";
    ctx.fillText("TẠM DỪNG", cx, cy - 6);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 14px system-ui, sans-serif";
    ctx.fillText("Nhấn Space, Click hoặc P để tiếp tục", cx, cy + 26);
    ctx.restore();
  }

  function getMedalInfo(points) {
    if (points >= 40) return { name: "Bạch kim", color: "#e2e8f0", rim: "#94a3b8", shine: "#ffffff" };
    if (points >= 30) return { name: "Vàng", color: "#facc15", rim: "#ca8a04", shine: "#fef9c3" };
    if (points >= 20) return { name: "Bạc", color: "#cbd5e1", rim: "#64748b", shine: "#f8fafc" };
    if (points >= 10) return { name: "Đồng", color: "#d97706", rim: "#92400e", shine: "#fde68a" };
    return null;
  }

  function drawGameOverOverlay() {
    const progress = Math.min(1, gameOverTimer / 0.35);
    const easeOut = 1 - Math.pow(1 - progress, 3);

    ctx.save();
    ctx.fillStyle = `rgba(15, 23, 42, ${0.42 * easeOut})`;
    ctx.fillRect(0, 0, logicalWidth, LOGICAL_HEIGHT);

    const cx = logicalWidth / 2;
    const cardW = Math.min(316, logicalWidth - 44);
    const cardH = 200;
    const cardX = cx - cardW / 2;
    const targetCardY = 178;
    const cardY = targetCardY + (1 - easeOut) * 48;

    // Header
    ctx.globalAlpha = easeOut;
    ctx.font = "900 38px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#1e293b";
    ctx.strokeText("GAME OVER", cx, cardY - 28);
    ctx.fillStyle = "#fb923c";
    ctx.fillText("GAME OVER", cx, cardY - 28);

    // Score card
    drawRoundedRect(cardX, cardY, cardW, cardH, 18, "#fef3c7", "#92400e", 3);

    // Medal section (left)
    const medalX = cardX + 68;
    const medalY = cardY + 96;
    ctx.fillStyle = "#92400e";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("HUY CHƯƠNG", medalX, cardY + 36);

    const medal = getMedalInfo(score);
    if (medal) {
      ctx.fillStyle = medal.color;
      ctx.strokeStyle = medal.rim;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(medalX, medalY, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = medal.shine;
      ctx.beginPath();
      ctx.arc(medalX - 8, medalY - 9, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#78350f";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(medal.name, medalX, medalY + 46);
    } else {
      ctx.fillStyle = "rgba(146, 64, 14, 0.14)";
      ctx.beginPath();
      ctx.arc(medalX, medalY, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#b45309";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText("Cần ≥ 10 điểm", medalX, medalY + 46);
    }

    // Score & Best (right)
    const rightX = cardX + cardW - 26;
    ctx.textAlign = "right";
    ctx.fillStyle = "#92400e";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.fillText("ĐIỂM", rightX, cardY + 36);

    ctx.fillStyle = "#1e293b";
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.fillText(String(score), rightX, cardY + 72);

    ctx.fillStyle = "#92400e";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.fillText("KỶ LỤC", rightX, cardY + 114);

    if (isNewBest) {
      const badgeW = 46;
      drawRoundedRect(rightX - 108, cardY + 100, badgeW, 18, 6, "#ef4444");
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("MỚI!", rightX - 108 + badgeW / 2, cardY + 113);
      ctx.textAlign = "right";
    }

    ctx.fillStyle = "#1e293b";
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.fillText(String(bestScore), rightX, cardY + 150);

    // Restart Button
    const btnW = 196;
    const btnH = 50;
    const btnX = cx - btnW / 2;
    const btnY = cardY + cardH + 24;
    restartBtnRect = { x: btnX, y: btnY, w: btnW, h: btnH };

    drawRoundedRect(btnX, btnY + 4, btnW, btnH, 14, "#15803d");
    drawRoundedRect(btnX, btnY, btnW, btnH, 14, "#22c55e", "#ffffff", 2.5);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("↻ CHƠI LẠI", cx, btnY + btnH / 2 + 1);

    ctx.restore();
  }

  function drawRoundedRect(x, y, w, h, r, fill, stroke, lineWidth = 1.5) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, w, h, radius);
    } else {
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function render() {
    ctx.save();
    ctx.scale(dpr, dpr);

    // Screen shake on collision
    if (shakeTimer > 0) {
      const mag = (shakeTimer / 0.24) * 7;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const palette = getSkyPalette();
    drawSky(palette);
    drawClouds(palette);
    drawCityscape(palette);
    drawPipes();
    drawGround();
    drawParticles();
    drawBird();
    drawScoreHUD();

    if (state === STATE.READY) {
      drawReadyOverlay();
    } else if (state === STATE.PAUSED) {
      drawPausedOverlay();
    } else if (state === STATE.GAME_OVER) {
      drawGameOverOverlay();
    }

    // Impact white flash
    if (flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      ctx.fillRect(0, 0, logicalWidth, LOGICAL_HEIGHT);
    }

    ctx.restore();
  }

  // --- Main Loop ---
  function tick(now) {
    const rawDt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    const dt = Math.min(rawDt, 0.05); // clamp delta to prevent huge jumps after tab switch

    update(dt);
    render();

    requestAnimationFrame(tick);
  }

  // --- Input Handling ---
  function handleCanvasPointerDown(e) {
    e.preventDefault();
    ensureAudio();

    if (state === STATE.GAME_OVER) {
      if (gameOverTimer < 0.35) return;

      const rect = canvas.getBoundingClientRect();
      const lx = ((e.clientX - rect.left) / rect.width) * logicalWidth;
      const ly = ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;

      const hitRestartBtn =
        lx >= restartBtnRect.x - 10 &&
        lx <= restartBtnRect.x + restartBtnRect.w + 10 &&
        ly >= restartBtnRect.y - 10 &&
        ly <= restartBtnRect.y + restartBtnRect.h + 10;

      if (hitRestartBtn || gameOverTimer > 0.55) {
        resetGame();
      }
      return;
    }

    flap();
  }

  function handleKeyDown(e) {
    if (e.repeat) return;

    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      ensureAudio();

      if (state === STATE.GAME_OVER) {
        if (gameOverTimer >= 0.45) {
          resetGame();
        }
        return;
      }

      flap();
    } else if (e.code === "Enter" && state === STATE.GAME_OVER && gameOverTimer >= 0.35) {
      e.preventDefault();
      resetGame();
    } else if (e.code === "KeyP" || e.code === "Escape") {
      if (state === STATE.PLAYING || state === STATE.PAUSED) {
        e.preventDefault();
        togglePause();
      }
    } else if (e.code === "KeyM") {
      e.preventDefault();
      toggleMute();
    }
  }

  canvas.addEventListener("pointerdown", handleCanvasPointerDown);
  window.addEventListener("keydown", handleKeyDown);

  pauseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePause();
  });

  muteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMute();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === STATE.PLAYING) {
      togglePause();
    }
  });

  window.addEventListener("resize", resizeCanvas);

  // --- Boot ---
  resizeCanvas();
  initClouds();
  updateHudButtons();
  lastFrameTime = performance.now();
  requestAnimationFrame(tick);
})();
