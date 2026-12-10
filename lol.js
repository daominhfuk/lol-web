(() => {
  "use strict";

  // ===================== SPRITE ASSET LOADER =====================
  const SPRITES = {};
  function loadSprite(key, src) {
    const img = new Image();
    img.src = src;
    SPRITES[key] = img;
  }

  loadSprite("ezreal", "assets/ezreal.png");
  loadSprite("minion_blue", "assets/minion_blue.png");
  loadSprite("minion_red", "assets/minion_red.png");
  loadSprite("enemy_champ", "assets/enemy_champ.png");
  loadSprite("turret", "assets/turret.png");

  function spriteReady(key) {
    const img = SPRITES[key];
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  // ===================== WEB AUDIO SFX =====================
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function sfx(type) {
    if (muted) return;
    const ac = ensureAudio();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.connect(gain);
    gain.connect(ac.destination);

    if (type === "aa") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.08);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.start(t);
      osc.stop(t + 0.1);
    } else if (type === "q") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(760, t);
      osc.frequency.exponentialRampToValueAtTime(310, t + 0.13);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.start(t);
      osc.stop(t + 0.15);
    } else if (type === "w") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.12);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.start(t);
      osc.stop(t + 0.15);
    } else if (type === "wPop") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(620, t);
      osc.frequency.exponentialRampToValueAtTime(1180, t + 0.14);
      gain.gain.setValueAtTime(0.17, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.start(t);
      osc.stop(t + 0.17);
    } else if (type === "e") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(920, t + 0.12);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.start(t);
      osc.stop(t + 0.15);
    } else if (type === "rCharge") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(660, t + 0.45);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.start(t);
      osc.stop(t + 0.5);
    } else if (type === "rFire") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.35);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.start(t);
      osc.stop(t + 0.4);
    } else if (type === "aggro") {
      osc.type = "square";
      osc.frequency.setValueAtTime(660, t);
      osc.frequency.setValueAtTime(880, t + 0.08);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.start(t);
      osc.stop(t + 0.23);
    } else if (type === "gold") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(1046, t);
      osc.frequency.setValueAtTime(1318, t + 0.05);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.start(t);
      osc.stop(t + 0.17);
    } else if (type === "level") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523, t);
      osc.frequency.setValueAtTime(659, t + 0.08);
      osc.frequency.setValueAtTime(784, t + 0.16);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.start(t);
      osc.stop(t + 0.35);
    }
  }

  // ===================== CONSTANTS & ITEMS =====================
  const WORLD_W = 2200;
  const WORLD_H = 1280;
  const FOUNTAIN = { x: 170, y: WORLD_H - 170, r: 120 };
  const DD_VER = "14.24.1";

  const SHOP_ITEMS = [
    {
      id: "boots",
      name: "Giày Khai Sáng Ionia",
      icon: "🥾",
      img: `https://ddragon.leagueoflegends.com/cdn/${DD_VER}/img/item/3158.png`,
      cost: 300,
      desc: "+45 Tốc chạy · +15 Điểm Hồi Chiêu",
      stats: { ms: 45, haste: 15 },
    },
    {
      id: "sheen",
      name: "Thủy Kiếm (Sheen)",
      icon: "🗡️",
      img: `https://ddragon.leagueoflegends.com/cdn/${DD_VER}/img/item/3057.png`,
      cost: 450,
      desc: "+15 AD · Kiếm Phép (+75% AD sau dùng chiêu)",
      stats: { ad: 15, spellblade: 0.75 },
    },
    {
      id: "trinity",
      name: "Tam Hợp Kiếm",
      icon: "⚔️",
      img: `https://ddragon.leagueoflegends.com/cdn/${DD_VER}/img/item/3078.png`,
      cost: 1100,
      desc: "+40 AD · +25% AS · +15 Haste · Kiếm Phép (150% AD)",
      stats: { ad: 40, asBonus: 0.25, haste: 15, spellblade: 1.5, ms: 20 },
    },
    {
      id: "muramana",
      name: "Thần Kiếm Muramana",
      icon: "🔱",
      img: `https://ddragon.leagueoflegends.com/cdn/${DD_VER}/img/item/3042.png`,
      cost: 950,
      desc: "+45 AD · +350 Mana · +25 Sát thương đòn đánh & Q",
      stats: { ad: 45, maxMana: 350, onHit: 25, haste: 10 },
    },
    {
      id: "serylda",
      name: "Thương Phục Hận Serylda",
      icon: "🏹",
      img: `https://ddragon.leagueoflegends.com/cdn/${DD_VER}/img/item/6694.png`,
      cost: 1000,
      desc: "+40 AD · +20 Haste · Kỹ năng làm chậm 30%",
      stats: { ad: 40, haste: 20, slow: 0.3 },
    },
    {
      id: "luden",
      name: "Vọng Âm Luden",
      icon: "🔮",
      img: `https://ddragon.leagueoflegends.com/cdn/${DD_VER}/img/item/6655.png`,
      cost: 950,
      desc: "+75 AP · +250 Mana · +15 Haste (Cường hóa W/E/R)",
      stats: { ap: 75, maxMana: 250, haste: 15 },
    },
  ];

  const SKILL_INFO = {
    Q: {
      title: "Q — Phát Bắn Thần Bí (28 Mana)",
      desc: "Bắn tia năng lượng gây sát thương vật lý (+AD +AP), kích hoạt hiệu ứng đòn đánh và giảm 1.5s hồi chiêu mọi kỹ năng khi trúng.",
    },
    W: {
      title: "W — Tinh Hoa Tuôn Chảy (50 Mana)",
      desc: "Bắn vòng sáng xuyên lính, gắn ấn lên Tướng/Trụ địch trong 4s. Đánh thường hoặc dùng chiêu kích nổ gây sát thương phép lớn và hồi 65 Mana.",
    },
    E: {
      title: "E — Dịch Chuyển Cổ Học (90 Mana)",
      desc: "Dịch chuyển tức thời tới vị trí trỏ chuột và phóng tia năng lượng tự tìm tới kẻ địch ưu tiên có ấn W.",
    },
    R: {
      title: "R — Cung Ánh Sáng (100 Mana)",
      desc: "Vận lực 0.55s rồi tung sóng ánh sáng khổng lồ xuyên toàn bản đồ, gây sát thương phép cực lớn lên mọi mục tiêu.",
    },
    D: {
      title: "D — Hồi Máu (Phép Bổ Trợ)",
      desc: "Hồi ngay lượng máu lớn theo cấp độ và tăng 30% tốc độ di chuyển trong 1.6 giây.",
    },
    F: {
      title: "F — Tốc Biến (Phép Bổ Trợ)",
      desc: "Dịch chuyển tức thời một đoạn ngắn theo hướng con trỏ chuột để né chiêu hoặc truy đuổi.",
    },
  };

  const WALLS = [
    { x: 520, y: 310, w: 180, h: 120 },
    { x: 960, y: 180, w: 220, h: 110 },
    { x: 1460, y: 690, w: 220, h: 130 },
    { x: 1020, y: 890, w: 240, h: 120 },
  ];

  const BRUSHES = [
    { x: 750, y: 470, r: 62 },
    { x: 1310, y: 680, r: 64 },
    { x: 1140, y: 360, r: 58 },
  ];

  // ===================== DOM REFERENCES =====================
  const champSelectEl = document.getElementById("champSelect");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const mctx = minimapCanvas.getContext("2d");

  const sbKills = document.getElementById("sbKills");
  const sbDeaths = document.getElementById("sbDeaths");
  const sbCs = document.getElementById("sbCs");
  const sbGold = document.getElementById("sbGold");
  const sbWave = document.getElementById("sbWave");
  const sbTime = document.getElementById("sbTime");

  const hudLevel = document.getElementById("hudLevel");
  const statAd = document.getElementById("statAd");
  const statAp = document.getElementById("statAp");
  const statAs = document.getElementById("statAs");
  const statCdr = document.getElementById("statCdr");
  const statMs = document.getElementById("statMs");
  const statSpellblade = document.getElementById("statSpellblade");
  const passiveText = document.getElementById("passiveText");
  const spellbladeBadge = document.getElementById("spellbladeBadge");
  const fountainBadge = document.getElementById("fountainBadge");
  const aggroBadge = document.getElementById("aggroBadge");

  const hpFill = document.getElementById("hpFill");
  const hpText = document.getElementById("hpText");
  const manaFill = document.getElementById("manaFill");
  const manaText = document.getElementById("manaText");
  const xpFill = document.getElementById("xpFill");

  const itemsGrid = document.getElementById("itemsGrid");
  const shopModal = document.getElementById("shopModal");
  const shopGrid = document.getElementById("shopGrid");
  const shopGold = document.getElementById("shopGold");

  const endgameModal = document.getElementById("endgameModal");
  const endgameBox = document.getElementById("endgameBox");
  const endgameTitle = document.getElementById("endgameTitle");
  const endgameDesc = document.getElementById("endgameDesc");
  const endgameStats = document.getElementById("endgameStats");

  const announcerBanner = document.getElementById("announcerBanner");
  const skillTooltip = document.getElementById("skillTooltip");
  const camLockBtn = document.getElementById("camLockBtn");
  const muteBtn = document.getElementById("muteBtn");

  // ===================== GAME STATE =====================
  let running = false;
  let gameOver = false;
  let difficulty = "normal";
  let camLocked = true;
  let camera = { x: 0, y: WORLD_H - 720 };
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = 1;

  let matchTime = 0;
  let waveNumber = 0;
  let waveTimer = 1.5;
  let announcerTimer = 0;
  let lastTime = 0;
  let nextEntityId = 1;

  const keys = new Set();
  let mouseScreen = { x: viewW / 2, y: viewH / 2 };
  let mouseWorld = { x: FOUNTAIN.x + 200, y: FOUNTAIN.y - 200 };
  let attackMovePending = false;

  let player = null;
  let structures = [];
  let allies = [];
  let enemies = [];
  let projectiles = [];
  let telegraphs = [];
  let particles = [];
  let floatTexts = [];
  let clickRings = [];

  function createInitialPlayer() {
    return {
      id: "ezreal_player",
      team: "ally",
      kind: "player",
      x: FOUNTAIN.x + 40,
      y: FOUNTAIN.y - 40,
      r: 22,
      facing: -Math.PI / 4,
      walkPhase: 0,
      isMoving: false,
      castAnim: 0,
      level: 1,
      xp: 0,
      xpNext: 100,
      hp: 620,
      maxHp: 620,
      mana: 375,
      maxMana: 375,
      baseAd: 65,
      baseAs: 0.68,
      baseMs: 335,
      gold: 500,
      kills: 0,
      deaths: 0,
      cs: 0,
      items: [],
      moveTarget: null,
      attackTarget: null,
      aaCooldown: 0,
      passiveStacks: 0,
      passiveTimer: 0,
      spellbladeTimer: 0,
      healSpeedTimer: 0,
      respawnTimer: 0,
      rChannel: null,
      slowTimer: 0,
      cds: { Q: 0, W: 0, E: 0, R: 0, D: 0, F: 0 },
      baseCds: { Q: 4.5, W: 9.0, E: 15.0, R: 45.0, D: 30.0, F: 45.0 },
      manaCost: { Q: 28, W: 50, E: 90, R: 100, D: 0, F: 0 },
    };
  }

  function createStructures() {
    return [
      {
        id: "ally_nexus",
        team: "ally",
        kind: "nexus",
        name: "Nhà Chính Đồng Minh",
        x: 240,
        y: WORLD_H - 210,
        r: 46,
        hp: 2600,
        maxHp: 2600,
        range: 0,
        cd: 0,
        aggroTarget: null,
        wMarkTimer: 0,
      },
      {
        id: "ally_turret",
        team: "ally",
        kind: "turret",
        name: "Trụ Đồng Minh",
        x: 610,
        y: WORLD_H - 380,
        r: 36,
        hp: 2400,
        maxHp: 2400,
        range: 360,
        cd: 0,
        aggroTarget: null,
        wMarkTimer: 0,
      },
      {
        id: "enemy_turret",
        team: "enemy",
        kind: "turret",
        name: "Trụ Địch",
        x: WORLD_W - 620,
        y: 385,
        r: 36,
        hp: 2200,
        maxHp: 2200,
        range: 360,
        cd: 0,
        aggroTarget: null,
        wMarkTimer: 0,
      },
      {
        id: "enemy_nexus",
        team: "enemy",
        kind: "nexus",
        name: "Nhà Chính Địch",
        x: WORLD_W - 220,
        y: 190,
        r: 50,
        hp: 2800,
        maxHp: 2800,
        range: 0,
        cd: 0,
        aggroTarget: null,
        wMarkTimer: 0,
      },
    ];
  }

  function drawRoundRectPath(context, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    context.beginPath();
    if (typeof context.roundRect === "function") {
      context.roundRect(x, y, w, h, rad);
    } else {
      context.moveTo(x + rad, y);
      context.lineTo(x + w - rad, y);
      context.quadraticCurveTo(x + w, y, x + w, y + rad);
      context.lineTo(x + w, y + h - rad);
      context.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      context.lineTo(x + rad, y + h);
      context.quadraticCurveTo(x, y + h, x, y + h - rad);
      context.lineTo(x, y + rad);
      context.quadraticCurveTo(x, y, x + rad, y);
      context.closePath();
    }
  }

  // ===================== COMPUTED STATS =====================
  function getPlayerStats() {
    let ad = player.baseAd + (player.level - 1) * 4.5;
    let ap = 0;
    let haste = 0;
    let ms = player.baseMs;
    let maxMana = 375 + (player.level - 1) * 45;
    let itemAs = 0;
    let onHit = 0;
    let spellblade = 0;
    let slow = 0;

    for (const item of player.items) {
      if (item.stats.ad) ad += item.stats.ad;
      if (item.stats.ap) ap += item.stats.ap;
      if (item.stats.haste) haste += item.stats.haste;
      if (item.stats.ms) ms += item.stats.ms;
      if (item.stats.maxMana) maxMana += item.stats.maxMana;
      if (item.stats.asBonus) itemAs += item.stats.asBonus;
      if (item.stats.onHit) onHit += item.stats.onHit;
      if (item.stats.spellblade) spellblade = Math.max(spellblade, item.stats.spellblade);
      if (item.stats.slow) slow = Math.max(slow, item.stats.slow);
    }

    const passiveAs = player.passiveStacks * 0.10;
    const as = +(player.baseAs * (1 + itemAs + passiveAs + (player.level - 1) * 0.03)).toFixed(2);
    if (player.healSpeedTimer > 0) ms *= 1.3;
    if (player.slowTimer > 0) ms *= 0.72;

    const cdrMult = 100 / (100 + haste);
    return { ad: Math.round(ad), ap: Math.round(ap), haste, ms: Math.round(ms), maxMana, as, onHit, spellblade, slow, cdrMult };
  }

  function showBanner(text, duration = 2.4) {
    announcerBanner.textContent = text;
    announcerBanner.classList.add("show");
    announcerTimer = duration;
  }

  function addFloatText(x, y, text, color = "#fff", size = 14) {
    floatTexts.push({ x, y, text, color, size, vy: -38, life: 0.95, maxLife: 0.95 });
  }

  function spawnBurst(x, y, color, count = 10, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const sp = speed * (0.45 + Math.random() * 0.75);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 3.5,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
      });
    }
  }

  // ===================== LEVELING & REWARDS =====================
  function gainXp(amount) {
    player.xp += amount;
    while (player.xp >= player.xpNext && player.level < 18) {
      player.xp -= player.xpNext;
      player.level += 1;
      player.xpNext = Math.round(player.xpNext * 1.28);
      player.maxHp += 85;
      player.hp = Math.min(player.maxHp, player.hp + 110);
      const st = getPlayerStats();
      player.maxMana = st.maxMana;
      player.mana = Math.min(player.maxMana, player.mana + 90);
      sfx("level");
      spawnBurst(player.x, player.y, "#fde047", 18, 190);
      addFloatText(player.x, player.y - 42, `CẤP ${player.level}!`, "#fde047", 17);
    }
  }

  function grantPassiveStack() {
    player.passiveStacks = Math.min(5, player.passiveStacks + 1);
    player.passiveTimer = 6.0;
  }

  function reduceAllCooldowns(seconds) {
    for (const k of ["Q", "W", "E", "R"]) {
      player.cds[k] = Math.max(0, player.cds[k] - seconds);
    }
  }

  // ===================== COLLISION & HELPERS =====================
  function clampToWorldAndWalls(entity) {
    entity.x = Math.max(entity.r + 12, Math.min(WORLD_W - entity.r - 12, entity.x));
    entity.y = Math.max(entity.r + 12, Math.min(WORLD_H - entity.r - 12, entity.y));

    for (const w of WALLS) {
      const cx = Math.max(w.x, Math.min(entity.x, w.x + w.w));
      const cy = Math.max(w.y, Math.min(entity.y, w.y + w.h));
      const dx = entity.x - cx;
      const dy = entity.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq < entity.r * entity.r) {
        const d = Math.sqrt(distSq) || 0.001;
        const push = entity.r - d;
        entity.x += (dx / d) * push;
        entity.y += (dy / d) * push;
      }
    }
  }

  function pointHitsWall(x, y, radius = 4) {
    for (const w of WALLS) {
      if (x + radius > w.x && x - radius < w.x + w.w && y + radius > w.y && y - radius < w.y + w.h) {
        return true;
      }
    }
    return false;
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function separateUnits(list, dt) {
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (a.hp <= 0) continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (b.hp <= 0) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const minD = a.r + b.r + 2;
        if (d > 0.01 && d < minD) {
          const push = (minD - d) * 4 * dt;
          const nx = dx / d;
          const ny = dy / d;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }
  }

  // ===================== SYNCHRONIZED ALLY & ENEMY WAVES =====================
  function createMinion(team, kind, x, y, scale) {
    const isMelee = kind === "melee";
    const isCannon = kind === "cannon";
    return {
      id: nextEntityId++,
      team,
      kind,
      name: isCannon ? "Xe Pháo" : isMelee ? "Lính Cận Chiến" : "Lính Pháp Sư",
      x,
      y,
      r: isCannon ? 22 : isMelee ? 16 : 15,
      facing: team === "ally" ? -Math.PI / 4 : (Math.PI * 3) / 4,
      walkPhase: Math.random() * 6,
      isMoving: false,
      attackAnim: 0,
      hp: Math.round((isCannon ? 560 : isMelee ? 280 : 195) * scale),
      maxHp: Math.round((isCannon ? 560 : isMelee ? 280 : 195) * scale),
      speed: isCannon ? 108 : isMelee ? 122 : 116,
      damage: Math.round((isCannon ? 38 : isMelee ? 18 : 24) * scale),
      range: isMelee ? 46 : isCannon ? 235 : 245,
      cd: 0,
      gold: isCannon ? 60 : isMelee ? 21 : 16,
      xp: isCannon ? 58 : isMelee ? 30 : 25,
      wMarkTimer: 0,
      slowTimer: 0,
    };
  }

  function spawnSynchronizedWaves() {
    waveNumber += 1;
    const allyScale = 1 + (waveNumber - 1) * 0.12;
    const enemyScale = 1 + (waveNumber - 1) * 0.13 + (difficulty === "hard" ? 0.18 : 0);

    const aBaseX = 330;
    const aBaseY = WORLD_H - 280;
    for (let i = 0; i < 3; i++) {
      allies.push(createMinion("ally", "melee", aBaseX + 55 + (i - 1) * 28, aBaseY - 40 + (i - 1) * 22, allyScale));
    }
    for (let i = 0; i < 3; i++) {
      allies.push(createMinion("ally", "caster", aBaseX - 15 + (i - 1) * 28, aBaseY + 12 + (i - 1) * 22, allyScale));
    }
    if (waveNumber % 3 === 0) {
      allies.push(createMinion("ally", "cannon", aBaseX + 20, aBaseY - 14, allyScale));
    }

    const eBaseX = WORLD_W - 310;
    const eBaseY = 265;
    for (let i = 0; i < 3; i++) {
      enemies.push(createMinion("enemy", "melee", eBaseX - 55 + (i - 1) * 28, eBaseY + 40 + (i - 1) * 22, enemyScale));
    }
    for (let i = 0; i < 3; i++) {
      enemies.push(createMinion("enemy", "caster", eBaseX + 15 + (i - 1) * 28, eBaseY - 12 + (i - 1) * 22, enemyScale));
    }
    if (waveNumber % 3 === 0) {
      enemies.push(createMinion("enemy", "cannon", eBaseX - 20, eBaseY + 14, enemyScale));
    }

    const activeEnemyChamps = enemies.filter((e) => e.kind === "champ").length;
    if (activeEnemyChamps === 0 && (waveNumber === 1 || waveNumber % 2 === 0)) {
      const isMage = waveNumber % 4 === 0;
      enemies.push({
        id: nextEntityId++,
        team: "enemy",
        kind: "champ",
        archetype: isMage ? "mage" : "bruiser",
        name: isMage ? "Pháp Sư Noxus" : "Chiến Binh Noxus",
        x: WORLD_W - 460,
        y: 350,
        r: 25,
        facing: (Math.PI * 3) / 4,
        walkPhase: 0,
        isMoving: false,
        attackAnim: 0,
        hp: Math.round((isMage ? 760 : 980) * enemyScale),
        maxHp: Math.round((isMage ? 760 : 980) * enemyScale),
        speed: isMage ? 158 : 182,
        damage: Math.round((isMage ? 42 : 52) * enemyScale),
        range: isMage ? 340 : 62,
        cd: 0,
        skillCd: 2.6,
        gold: 250,
        xp: 150,
        wMarkTimer: 0,
        slowTimer: 0,
      });
      showBanner(isMage ? "PHÁP SƯ ĐỊCH XUẤT TRẬN!" : "CHIẾN BINH NOXUS XUẤT TRẬN!", 2.2);
    }
  }

  // ===================== DAMAGE, TURRET AGGRO & REWARDS =====================
  function checkTurretAggroOnPlayerHit(target) {
    if (!target || target.kind !== "champ" || target.team !== "enemy") return;
    const enemyTurret = structures.find((s) => s.id === "enemy_turret" && s.hp > 0);
    if (!enemyTurret) return;

    if (dist(player, enemyTurret) <= enemyTurret.range + player.r) {
      if (enemyTurret.aggroTarget !== player) {
        enemyTurret.aggroTarget = player;
        sfx("aggro");
        addFloatText(player.x, player.y - 44, "⚠ TRỤ ĐỊCH NHẮM VÀO BẠN!", "#f87171", 14);
      }
    }
  }

  function damageEnemyTarget(target, amount, sourceTag = "magic", fromPlayer = true) {
    if (!target || target.hp <= 0) return;

    if (fromPlayer) {
      checkTurretAggroOnPlayerHit(target);

      if (target.wMarkTimer > 0 && sourceTag !== "w_apply") {
        target.wMarkTimer = 0;
        const st = getPlayerStats();
        const wBurst = Math.round(95 + player.level * 18 + st.ad * 0.55 + st.ap * 0.85);
        amount += wBurst;
        player.mana = Math.min(player.maxMana, player.mana + 65);
        sfx("wPop");
        spawnBurst(target.x, target.y, "#fde047", 14, 180);
        addFloatText(target.x, target.y - 38, `+${wBurst} (W!)`, "#fde047", 16);
        addFloatText(player.x, player.y - 30, "+65 Mana", "#60a5fa", 13);
      }
    }

    target.hp -= Math.round(amount);
    if (fromPlayer) {
      const color = sourceTag === "phys" ? "#fb923c" : "#38bdf8";
      addFloatText(target.x + (Math.random() - 0.5) * 18, target.y - 20, `-${Math.round(amount)}`, color, 13);
    }

    if (target.hp <= 0) {
      target.hp = 0;
      if (player.attackTarget === target) player.attackTarget = null;

      if (target.kind === "nexus") {
        endMatch(true);
        return;
      }
      if (target.kind === "turret") {
        player.gold += 350;
        gainXp(190);
        sfx("gold");
        spawnBurst(target.x, target.y, "#facc15", 28, 250);
        showBanner("ĐÃ PHÁ HỦY TRỤ ĐỊCH! +350g", 2.6);
        return;
      }

      const nearPlayer = player.respawnTimer <= 0 && dist(player, target) <= 560;
      if (fromPlayer) {
        player.gold += target.gold;
        gainXp(target.xp);
        sfx("gold");
        addFloatText(target.x, target.y - 12, `+${target.gold}g`, "#facc15", 14);
        if (target.kind === "champ") {
          player.kills += 1;
          showBanner(player.kills === 1 ? "FIRST BLOOD!" : `ĐÃ HẠ GỤC TƯỚNG ĐỊCH! (${player.kills})`, 2.4);
        } else {
          player.cs += 1;
        }
      } else if (nearPlayer) {
        gainXp(Math.round(target.xp * 0.85));
      }

      spawnBurst(target.x, target.y, target.kind === "champ" ? "#f87171" : "#facc15", 12, 160);
    }
  }

  function damagePlayer(amount, attacker = null) {
    if (player.respawnTimer > 0 || gameOver) return;
    player.hp -= amount;
    addFloatText(player.x, player.y - 28, `-${Math.round(amount)}`, "#ef4444", 13);

    if (attacker && attacker.kind === "champ") {
      const allyTurret = structures.find((s) => s.id === "ally_turret" && s.hp > 0);
      if (allyTurret && dist(attacker, allyTurret) <= allyTurret.range + attacker.r) {
        allyTurret.aggroTarget = attacker;
      }
    }

    if (player.hp <= 0) {
      player.hp = 0;
      player.deaths += 1;
      player.respawnTimer = 4.0 + Math.min(6, player.level * 0.5);
      player.rChannel = null;
      player.moveTarget = null;
      player.attackTarget = null;
      spawnBurst(player.x, player.y, "#ef4444", 22, 220);
      showBanner(`BẠN ĐÃ BỊ HẠ! Hồi sinh sau ${Math.ceil(player.respawnTimer)}s`, 2.6);
    }
  }

  // ===================== EZREAL ACTIONS & ABILITIES =====================
  function stopEzreal() {
    if (!running || gameOver || player.respawnTimer > 0) return;
    player.moveTarget = null;
    player.attackTarget = null;
    attackMovePending = false;
    clickRings.push({ x: player.x, y: player.y + 10, color: "#cbd5e1", life: 0.35 });
  }

  function findNearestEnemy(x, y, maxRange, includeStructures = true) {
    let best = null;
    let bestScore = Infinity;

    const list = includeStructures
      ? [...enemies, ...structures.filter((s) => s.team === "enemy" && s.hp > 0)]
      : enemies;

    for (const e of list) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d <= maxRange + e.r) {
        const priority = e.wMarkTimer > 0 ? d - 160 : d;
        if (priority < bestScore) {
          bestScore = priority;
          best = e;
        }
      }
    }
    return best;
  }

  function fireAutoAttack(target) {
    const st = getPlayerStats();
    player.aaCooldown = 1 / st.as;
    player.facing = Math.atan2(target.y - player.y, target.x - player.x);
    player.castAnim = 0.18;

    let dmg = st.ad + st.onHit;
    let isSpellblade = false;
    if (player.spellbladeTimer > 0 && st.spellblade > 0) {
      dmg += st.ad * st.spellblade;
      player.spellbladeTimer = 0;
      isSpellblade = true;
    }

    sfx("aa");
    projectiles.push({
      kind: "ez_aa",
      team: "ally",
      fromPlayer: true,
      x: player.x + Math.cos(player.facing) * 20,
      y: player.y + Math.sin(player.facing) * 20,
      speed: 860,
      target,
      damage: dmg,
      color: isSpellblade ? "#67e8f9" : "#fde047",
      r: isSpellblade ? 7 : 5,
      sourceTag: "phys",
    });
  }

  function castSkill(key) {
    if (!running || gameOver || player.respawnTimer > 0 || player.rChannel) return;
    if (player.cds[key] > 0) return;

    const cost = player.manaCost[key];
    if (player.mana < cost) {
      addFloatText(player.x, player.y - 34, "Không đủ Mana!", "#60a5fa", 13);
      return;
    }

    const st = getPlayerStats();
    const angle = Math.atan2(mouseWorld.y - player.y, mouseWorld.x - player.x);

    if (key === "Q") {
      player.mana -= cost;
      player.cds.Q = player.baseCds.Q * st.cdrMult;
      player.facing = angle;
      player.castAnim = 0.22;
      if (st.spellblade > 0) player.spellbladeTimer = 6.0;
      sfx("q");

      let qDmg = 45 + player.level * 14 + st.ad * 1.25 + st.ap * 0.2 + st.onHit;
      if (player.spellbladeTimer > 0 && st.spellblade > 0) {
        qDmg += st.ad * st.spellblade;
        player.spellbladeTimer = 0;
      }

      projectiles.push({
        kind: "ez_q",
        team: "ally",
        fromPlayer: true,
        x: player.x + Math.cos(angle) * 24,
        y: player.y + Math.sin(angle) * 24,
        vx: Math.cos(angle) * 1000,
        vy: Math.sin(angle) * 1000,
        angle,
        rangeLeft: 760,
        r: 11,
        damage: qDmg,
        slow: st.slow,
      });
    } else if (key === "W") {
      player.mana -= cost;
      player.cds.W = player.baseCds.W * st.cdrMult;
      player.facing = angle;
      player.castAnim = 0.2;
      if (st.spellblade > 0) player.spellbladeTimer = 6.0;
      sfx("w");

      projectiles.push({
        kind: "ez_w",
        team: "ally",
        fromPlayer: true,
        x: player.x + Math.cos(angle) * 22,
        y: player.y + Math.sin(angle) * 22,
        vx: Math.cos(angle) * 880,
        vy: Math.sin(angle) * 880,
        angle,
        rangeLeft: 760,
        r: 16,
      });
    } else if (key === "E") {
      player.mana -= cost;
      player.cds.E = player.baseCds.E * st.cdrMult;
      player.facing = angle;
      player.castAnim = 0.22;
      if (st.spellblade > 0) player.spellbladeTimer = 6.0;
      sfx("e");

      const blinkDist = Math.min(340, Math.hypot(mouseWorld.x - player.x, mouseWorld.y - player.y));
      spawnBurst(player.x, player.y, "#38bdf8", 14, 170);

      player.x += Math.cos(angle) * blinkDist;
      player.y += Math.sin(angle) * blinkDist;
      clampToWorldAndWalls(player);
      player.moveTarget = null;
      spawnBurst(player.x, player.y, "#67e8f9", 16, 190);

      const target = findNearestEnemy(player.x, player.y, 480, true);
      if (target) {
        const eDmg = 85 + player.level * 15 + st.ad * 0.5 + st.ap * 0.75;
        projectiles.push({
          kind: "ez_e_bolt",
          team: "ally",
          fromPlayer: true,
          x: player.x,
          y: player.y,
          speed: 900,
          target,
          damage: eDmg,
          color: "#38bdf8",
          r: 8,
          sourceTag: "magic",
          fromAbility: true,
        });
      }
    } else if (key === "R") {
      player.mana -= cost;
      player.cds.R = player.baseCds.R * st.cdrMult;
      player.facing = angle;
      player.moveTarget = null;
      if (st.spellblade > 0) player.spellbladeTimer = 6.0;
      sfx("rCharge");
      player.rChannel = { timer: 0.55, angle };
    } else if (key === "D") {
      player.cds.D = player.baseCds.D;
      const healAmt = 140 + player.level * 22;
      player.hp = Math.min(player.maxHp, player.hp + healAmt);
      player.healSpeedTimer = 1.6;
      sfx("level");
      spawnBurst(player.x, player.y, "#4ade80", 14, 150);
      addFloatText(player.x, player.y - 30, `+${healAmt} HP`, "#4ade80", 15);
    } else if (key === "F") {
      player.cds.F = player.baseCds.F;
      sfx("e");
      const flashDist = Math.min(310, Math.hypot(mouseWorld.x - player.x, mouseWorld.y - player.y));
      spawnBurst(player.x, player.y, "#fde047", 14, 160);
      player.x += Math.cos(angle) * flashDist;
      player.y += Math.sin(angle) * flashDist;
      clampToWorldAndWalls(player);
      player.moveTarget = null;
      spawnBurst(player.x, player.y, "#fef08a", 14, 160);
    }
  }

  // ===================== TURRET TARGET SELECTION (LoL RULES) =====================
  function selectTurretTarget(turret) {
    if (turret.aggroTarget && turret.aggroTarget.hp > 0) {
      if (turret.aggroTarget === player && player.respawnTimer > 0) {
        turret.aggroTarget = null;
      } else if (dist(turret, turret.aggroTarget) <= turret.range + turret.aggroTarget.r) {
        return turret.aggroTarget;
      } else {
        turret.aggroTarget = null;
      }
    }

    const candidates = turret.team === "enemy"
      ? [...allies, ...(player.respawnTimer <= 0 ? [player] : [])]
      : [...enemies];

    const inRange = candidates.filter((u) => u.hp > 0 && dist(turret, u) <= turret.range + u.r);
    if (inRange.length === 0) return null;

    const prio = (u) => (u.kind === "cannon" ? 0 : u.kind === "melee" ? 1 : u.kind === "caster" ? 2 : 3);
    inRange.sort((a, b) => prio(a) - prio(b) || dist(turret, a) - dist(turret, b));
    turret.aggroTarget = inRange[0];
    return turret.aggroTarget;
  }

  // ===================== MAIN UPDATE LOOP =====================
  function update(dt) {
    if (!running || gameOver) return;

    matchTime += dt;
    if (announcerTimer > 0) {
      announcerTimer -= dt;
      if (announcerTimer <= 0) announcerBanner.classList.remove("show");
    }

    waveTimer -= dt;
    if (waveTimer <= 0) {
      spawnSynchronizedWaves();
      waveTimer = 20.0;
    }

    for (const k of Object.keys(player.cds)) {
      if (player.cds[k] > 0) player.cds[k] = Math.max(0, player.cds[k] - dt);
    }
    if (player.aaCooldown > 0) player.aaCooldown = Math.max(0, player.aaCooldown - dt);
    if (player.castAnim > 0) player.castAnim = Math.max(0, player.castAnim - dt);
    if (player.passiveTimer > 0) {
      player.passiveTimer -= dt;
      if (player.passiveTimer <= 0) player.passiveStacks = 0;
    }
    if (player.spellbladeTimer > 0) player.spellbladeTimer = Math.max(0, player.spellbladeTimer - dt);
    if (player.healSpeedTimer > 0) player.healSpeedTimer = Math.max(0, player.healSpeedTimer - dt);
    if (player.slowTimer > 0) player.slowTimer = Math.max(0, player.slowTimer - dt);

    const st = getPlayerStats();
    player.maxMana = st.maxMana;
    player.isMoving = false;

    if (player.respawnTimer > 0) {
      player.respawnTimer -= dt;
      if (player.respawnTimer <= 0) {
        player.respawnTimer = 0;
        player.x = FOUNTAIN.x + 40;
        player.y = FOUNTAIN.y - 40;
        player.hp = player.maxHp;
        player.mana = player.maxMana;
        showBanner("EZREAL ĐÃ TRỞ LẠI!", 1.8);
      }
    } else {
      const inFountain = dist(player, FOUNTAIN) <= FOUNTAIN.r;
      fountainBadge.style.display = inFountain ? "inline" : "none";
      player.hp = Math.min(player.maxHp, player.hp + (inFountain ? 140 : 4.5) * dt);
      player.mana = Math.min(player.maxMana, player.mana + (inFountain ? 110 : 7.5) * dt);

      if (player.attackTarget && player.attackTarget.hp <= 0) {
        player.attackTarget = null;
      }

      if (player.rChannel) {
        player.rChannel.timer -= dt;
        if (player.rChannel.timer <= 0) {
          const angle = player.rChannel.angle;
          player.rChannel = null;
          player.castAnim = 0.25;
          sfx("rFire");
          const rDmg = 210 + player.level * 30 + st.ad * 0.9 + st.ap * 1.1;
          projectiles.push({
            kind: "ez_r",
            team: "ally",
            fromPlayer: true,
            x: player.x + Math.cos(angle) * 28,
            y: player.y + Math.sin(angle) * 28,
            vx: Math.cos(angle) * 1100,
            vy: Math.sin(angle) * 1100,
            angle,
            rangeLeft: 2600,
            r: 58,
            damage: rDmg,
            hitIds: new Set(),
            slow: st.slow,
          });
        }
      } else {
        let mx = 0;
        let my = 0;
        if (keys.has("ArrowUp")) my -= 1;
        if (keys.has("ArrowDown")) my += 1;
        if (keys.has("ArrowLeft")) mx -= 1;
        if (keys.has("ArrowRight")) mx += 1;

        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my);
          player.moveTarget = null;
          player.attackTarget = null;
          player.x += (mx / len) * st.ms * dt;
          player.y += (my / len) * st.ms * dt;
          player.facing = Math.atan2(my, mx);
          player.isMoving = true;
          clampToWorldAndWalls(player);
        } else if (player.attackTarget && player.attackTarget.hp > 0) {
          const d = dist(player, player.attackTarget);
          const aaRange = 460 + player.attackTarget.r;
          if (d <= aaRange) {
            if (player.aaCooldown <= 0) {
              fireAutoAttack(player.attackTarget);
            }
          } else {
            const ang = Math.atan2(player.attackTarget.y - player.y, player.attackTarget.x - player.x);
            player.x += Math.cos(ang) * st.ms * dt;
            player.y += Math.sin(ang) * st.ms * dt;
            player.facing = ang;
            player.isMoving = true;
            clampToWorldAndWalls(player);
          }
        } else if (player.moveTarget) {
          const dx = player.moveTarget.x - player.x;
          const dy = player.moveTarget.y - player.y;
          const d = Math.hypot(dx, dy);
          if (d <= 6) {
            player.moveTarget = null;
          } else {
            const step = Math.min(d, st.ms * dt);
            player.x += (dx / d) * step;
            player.y += (dy / d) * step;
            player.facing = Math.atan2(dy, dx);
            player.isMoving = true;
            clampToWorldAndWalls(player);
          }
        }
      }
      if (player.isMoving) player.walkPhase += dt * 11;
    }

    // Camera: Locked if Y is ON or Space is held (classic LoL Spacebar Center/Lock!)
    const holdingSpace = keys.has("Space");
    if (camLocked || holdingSpace) {
      const targetCamX = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW / 2));
      const targetCamY = Math.max(0, Math.min(WORLD_H - viewH, player.y - viewH / 2));
      const lerp = holdingSpace ? Math.min(1, dt * 18) : Math.min(1, dt * 10);
      camera.x += (targetCamX - camera.x) * lerp;
      camera.y += (targetCamY - camera.y) * lerp;
    } else {
      const edge = 28;
      const panSpeed = 720 * dt;
      if (mouseScreen.x < edge) camera.x -= panSpeed;
      if (mouseScreen.x > viewW - edge) camera.x += panSpeed;
      if (mouseScreen.y < edge) camera.y -= panSpeed;
      if (mouseScreen.y > viewH - edge) camera.y += panSpeed;
      camera.x = Math.max(0, Math.min(WORLD_W - viewW, camera.x));
      camera.y = Math.max(0, Math.min(WORLD_H - viewH, camera.y));
    }
    mouseWorld.x = mouseScreen.x + camera.x;
    mouseWorld.y = mouseScreen.y + camera.y;

    const enemyTurret = structures.find((s) => s.id === "enemy_turret");
    for (const s of structures) {
      if (s.hp <= 0) {
        s.aggroTarget = null;
        continue;
      }
      if (s.wMarkTimer > 0) s.wMarkTimer = Math.max(0, s.wMarkTimer - dt);
      if (s.range <= 0) continue;

      const target = selectTurretTarget(s);
      s.cd = Math.max(0, s.cd - dt);
      if (target && s.cd <= 0) {
        s.cd = 1.15;
        projectiles.push({
          kind: "turret_shot",
          team: s.team,
          fromPlayer: false,
          x: s.x,
          y: s.y - 36,
          speed: 620,
          target,
          damage: s.team === "ally" ? 105 : 120,
          color: s.team === "ally" ? "#38bdf8" : "#ef4444",
          r: 10,
        });
      }
    }
    aggroBadge.style.display = enemyTurret && enemyTurret.hp > 0 && enemyTurret.aggroTarget === player ? "inline" : "none";

    // Ally Minions
    const enemyNexus = structures.find((s) => s.id === "enemy_nexus");
    const enemyStructuresAlive = structures.filter((s) => s.team === "enemy" && s.hp > 0);

    for (let i = allies.length - 1; i >= 0; i--) {
      const a = allies[i];
      if (a.hp <= 0) {
        allies.splice(i, 1);
        continue;
      }
      if (a.cd > 0) a.cd -= dt;
      if (a.attackAnim > 0) a.attackAnim -= dt;
      a.isMoving = false;

      let target = null;
      let bestD = 360;
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        const d = dist(a, e);
        if (d < bestD) {
          bestD = d;
          target = e;
        }
      }
      if (!target) {
        for (const s of enemyStructuresAlive) {
          const d = dist(a, s);
          if (d < 360) {
            target = s;
            break;
          }
        }
      }

      if (target && target.hp > 0) {
        const d = dist(a, target);
        a.facing = Math.atan2(target.y - a.y, target.x - a.x);
        if (d <= a.range + target.r) {
          if (a.cd <= 0) {
            a.cd = 1.25;
            a.attackAnim = 0.2;
            if (a.range <= 60) {
              damageEnemyTarget(target, a.damage, "phys", false);
              spawnBurst(target.x, target.y, "#7dd3fc", 4, 80);
            } else {
              projectiles.push({
                kind: "ally_minion_bolt",
                team: "ally",
                fromPlayer: false,
                x: a.x,
                y: a.y - 6,
                speed: 520,
                target,
                damage: a.damage,
                color: a.kind === "cannon" ? "#60a5fa" : "#38bdf8",
                r: a.kind === "cannon" ? 7 : 5,
              });
            }
          }
        } else {
          a.x += Math.cos(a.facing) * a.speed * dt;
          a.y += Math.sin(a.facing) * a.speed * dt;
          a.isMoving = true;
          clampToWorldAndWalls(a);
        }
      } else if (enemyNexus && enemyNexus.hp > 0) {
        const ang = Math.atan2(enemyNexus.y - a.y, enemyNexus.x - a.x);
        a.facing = ang;
        a.x += Math.cos(ang) * a.speed * dt;
        a.y += Math.sin(ang) * a.speed * dt;
        a.isMoving = true;
        clampToWorldAndWalls(a);
      }

      if (a.isMoving) a.walkPhase += dt * 10;
    }

    // Enemies
    const allyTurret = structures.find((s) => s.id === "ally_turret");
    const allyNexus = structures.find((s) => s.id === "ally_nexus");

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hp <= 0) {
        enemies.splice(i, 1);
        continue;
      }
      if (e.wMarkTimer > 0) e.wMarkTimer = Math.max(0, e.wMarkTimer - dt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      if (e.cd > 0) e.cd -= dt;
      if (e.skillCd > 0) e.skillCd -= dt;
      if (e.attackAnim > 0) e.attackAnim -= dt;
      e.isMoving = false;

      let target = null;
      const dPlayer = player.respawnTimer <= 0 ? dist(e, player) : Infinity;

      if (e.kind === "champ") {
        if (dPlayer < 520) {
          target = player;
        } else {
          let bestD = 340;
          for (const a of allies) {
            const d = dist(e, a);
            if (d < bestD) { bestD = d; target = a; }
          }
          if (!target) {
            target = allyTurret && allyTurret.hp > 0 ? allyTurret : allyNexus;
          }
        }
      } else {
        let bestD = 330;
        for (const a of allies) {
          if (a.hp <= 0) continue;
          const d = dist(e, a);
          if (d < bestD) {
            bestD = d;
            target = a;
          }
        }
        if (!target && dPlayer < 310) target = player;
        if (!target && allyTurret && allyTurret.hp > 0 && dist(e, allyTurret) < 350) target = allyTurret;
        if (!target && allyNexus && allyNexus.hp > 0 && dist(e, allyNexus) < 360) target = allyNexus;
      }

      const spd = e.slowTimer > 0 ? e.speed * 0.7 : e.speed;

      if (target && target.hp > 0) {
        const d = dist(e, target);
        e.facing = Math.atan2(target.y - e.y, target.x - e.x);
        if (d <= e.range + target.r) {
          if (e.cd <= 0) {
            e.cd = e.kind === "champ" ? 1.05 : 1.28;
            e.attackAnim = 0.22;
            if (e.range <= 80) {
              if (target === player) damagePlayer(e.damage, e);
              else {
                target.hp = Math.max(0, target.hp - e.damage);
                if (target === allyNexus && target.hp <= 0) endMatch(false);
              }
              spawnBurst(target.x, target.y, "#fca5a5", 5, 90);
            } else {
              projectiles.push({
                kind: "enemy_bolt",
                team: "enemy",
                attacker: e,
                x: e.x,
                y: e.y - 6,
                speed: 520,
                target,
                damage: e.damage,
                color: e.kind === "cannon" ? "#fb923c" : "#f43f5e",
                r: e.kind === "cannon" ? 7 : 5,
              });
            }
          }
        } else {
          e.x += Math.cos(e.facing) * spd * dt;
          e.y += Math.sin(e.facing) * spd * dt;
          e.isMoving = true;
          clampToWorldAndWalls(e);
        }

        if (e.kind === "champ" && target === player && e.skillCd <= 0 && dPlayer < 460) {
          e.skillCd = difficulty === "hard" ? 3.2 : 4.6;
          const ang = Math.atan2(player.y - e.y, player.x - e.x);
          telegraphs.push({
            kind: e.archetype === "mage" ? "line" : "circle",
            attacker: e,
            x: e.archetype === "mage" ? e.x : player.x,
            y: e.archetype === "mage" ? e.y : player.y,
            angle: ang,
            length: 440,
            radius: 74,
            timer: 0.85,
            maxTimer: 0.85,
            damage: e.damage * 2.1,
          });
        }
      } else if (allyNexus && allyNexus.hp > 0) {
        const ang = Math.atan2(allyNexus.y - e.y, allyNexus.x - e.x);
        e.facing = ang;
        e.x += Math.cos(ang) * spd * dt;
        e.y += Math.sin(ang) * spd * dt;
        e.isMoving = true;
        clampToWorldAndWalls(e);
      }

      if (e.isMoving) e.walkPhase += dt * 10;
    }

    separateUnits(allies, dt);
    separateUnits(enemies, dt);

    for (let i = telegraphs.length - 1; i >= 0; i--) {
      const tg = telegraphs[i];
      tg.timer -= dt;
      if (tg.timer <= 0) {
        if (tg.kind === "circle") {
          spawnBurst(tg.x, tg.y, "#f43f5e", 18, 180);
          if (player.respawnTimer <= 0 && dist(player, tg) <= tg.radius + player.r) {
            damagePlayer(tg.damage, tg.attacker);
            player.slowTimer = 1.2;
          }
        } else {
          projectiles.push({
            kind: "enemy_beam",
            team: "enemy",
            attacker: tg.attacker,
            x: tg.x,
            y: tg.y,
            vx: Math.cos(tg.angle) * 950,
            vy: Math.sin(tg.angle) * 950,
            angle: tg.angle,
            rangeLeft: tg.length,
            r: 18,
            damage: tg.damage,
          });
        }
        telegraphs.splice(i, 1);
      }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];

      if (p.target) {
        if (p.target.hp <= 0) {
          projectiles.splice(i, 1);
          continue;
        }
        const dx = p.target.x - p.x;
        const dy = p.target.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d <= p.target.r + p.r) {
          if (p.team === "ally") {
            if (p.fromAbility) grantPassiveStack();
            damageEnemyTarget(p.target, p.damage, p.sourceTag || "phys", Boolean(p.fromPlayer));
          } else {
            if (p.target === player) {
              damagePlayer(p.damage, p.attacker);
            } else {
              p.target.hp = Math.max(0, p.target.hp - p.damage);
              spawnBurst(p.target.x, p.target.y, "#fca5a5", 5, 90);
              if (p.target.id === "ally_nexus" && p.target.hp <= 0) endMatch(false);
            }
          }
          projectiles.splice(i, 1);
          continue;
        }
        p.x += (dx / d) * p.speed * dt;
        p.y += (dy / d) * p.speed * dt;
      } else {
        const stepX = p.vx * dt;
        const stepY = p.vy * dt;
        p.x += stepX;
        p.y += stepY;
        p.rangeLeft -= Math.hypot(stepX, stepY);

        if (p.rangeLeft <= 0 || (p.kind !== "ez_r" && p.kind !== "ez_w" && pointHitsWall(p.x, p.y, 4))) {
          if (p.kind !== "ez_r") spawnBurst(p.x, p.y, "#38bdf8", 6, 90);
          projectiles.splice(i, 1);
          continue;
        }

        if (p.team === "enemy") {
          if (player.respawnTimer <= 0 && dist(p, player) <= p.r + player.r) {
            damagePlayer(p.damage, p.attacker);
            projectiles.splice(i, 1);
          }
          continue;
        }

        if (p.kind === "ez_q") {
          const targets = [...enemies, ...structures.filter((s) => s.team === "enemy" && s.hp > 0)];
          let hit = false;
          for (const t of targets) {
            if (dist(p, t) <= p.r + t.r) {
              grantPassiveStack();
              reduceAllCooldowns(1.5);
              if (p.slow > 0 && t.slowTimer !== undefined) t.slowTimer = 1.4;
              damageEnemyTarget(t, p.damage, "phys", true);
              spawnBurst(p.x, p.y, "#38bdf8", 10, 140);
              hit = true;
              break;
            }
          }
          if (hit) {
            projectiles.splice(i, 1);
            continue;
          }
        } else if (p.kind === "ez_w") {
          const priorityTargets = [
            ...enemies.filter((e) => e.kind === "champ" && e.hp > 0),
            ...structures.filter((s) => s.team === "enemy" && s.hp > 0),
          ];
          let stuck = false;
          for (const t of priorityTargets) {
            if (dist(p, t) <= p.r + t.r) {
              t.wMarkTimer = 4.2;
              grantPassiveStack();
              spawnBurst(t.x, t.y, "#fde047", 10, 120);
              addFloatText(t.x, t.y - 34, "Ấn W!", "#fde047", 13);
              stuck = true;
              break;
            }
          }
          if (stuck) {
            projectiles.splice(i, 1);
            continue;
          }
        } else if (p.kind === "ez_r") {
          const targets = [...enemies, ...structures.filter((s) => s.team === "enemy" && s.hp > 0)];
          for (const t of targets) {
            if (!p.hitIds.has(t.id) && dist(p, t) <= p.r + t.r) {
              p.hitIds.add(t.id);
              grantPassiveStack();
              const mult = t.kind === "turret" || t.kind === "nexus" ? 0.45 : 1;
              if (p.slow > 0 && t.slowTimer !== undefined) t.slowTimer = 1.6;
              damageEnemyTarget(t, p.damage * mult, "magic", true);
              spawnBurst(t.x, t.y, "#fde047", 10, 150);
            }
          }
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    for (let i = clickRings.length - 1; i >= 0; i--) {
      clickRings[i].life -= dt;
      if (clickRings[i].life <= 0) clickRings.splice(i, 1);
    }

    syncHud();
  }

  // ===================== RENDERING =====================
  function drawWorld() {
    ctx.save();
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.translate(-camera.x, -camera.y);

    const groundGrad = ctx.createLinearGradient(0, WORLD_H, WORLD_W, 0);
    groundGrad.addColorStop(0, "#0f2720");
    groundGrad.addColorStop(0.5, "#153228");
    groundGrad.addColorStop(1, "#241923");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    ctx.save();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 230;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(140, WORLD_H - 140);
    ctx.lineTo(WORLD_W - 180, 170);
    ctx.stroke();

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 182;
    ctx.beginPath();
    ctx.moveTo(140, WORLD_H - 140);
    ctx.lineTo(WORLD_W - 180, 170);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "rgba(14, 165, 233, 0.25)";
    ctx.lineWidth = 135;
    ctx.beginPath();
    ctx.moveTo(WORLD_W * 0.26, 0);
    ctx.lineTo(WORLD_W * 0.74, WORLD_H);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    const fGrad = ctx.createRadialGradient(FOUNTAIN.x, FOUNTAIN.y, 12, FOUNTAIN.x, FOUNTAIN.y, FOUNTAIN.r);
    fGrad.addColorStop(0, "rgba(16, 185, 129, 0.45)");
    fGrad.addColorStop(1, "rgba(16, 185, 129, 0.05)");
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.arc(FOUNTAIN.x, FOUNTAIN.y, FOUNTAIN.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "700 12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("BỆ ĐÁ CỔ", FOUNTAIN.x, FOUNTAIN.y + FOUNTAIN.r - 12);
    ctx.restore();

    for (const w of WALLS) {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 3;
      drawRoundRectPath(ctx, w.x, w.y, w.w, w.h, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      drawRoundRectPath(ctx, w.x + 12, w.y + 12, w.w - 24, w.h - 24, 10);
      ctx.fill();
    }

    for (const b of BRUSHES) {
      ctx.fillStyle = "rgba(34, 197, 94, 0.26)";
      ctx.strokeStyle = "rgba(74, 222, 128, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const enemyTurret = structures.find((s) => s.id === "enemy_turret" && s.hp > 0);
    if (enemyTurret && player.respawnTimer <= 0 && dist(player, enemyTurret) < enemyTurret.range + 220) {
      const targetingPlayer = enemyTurret.aggroTarget === player;
      const safeTank = enemyTurret.aggroTarget && enemyTurret.aggroTarget !== player;
      ctx.save();
      ctx.strokeStyle = targetingPlayer
        ? "rgba(239, 68, 68, 0.9)"
        : safeTank
        ? "rgba(56, 189, 248, 0.45)"
        : "rgba(251, 146, 60, 0.55)";
      ctx.lineWidth = targetingPlayer ? 3 : 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(enemyTurret.x, enemyTurret.y, enemyTurret.range, 0, Math.PI * 2);
      ctx.stroke();

      if (targetingPlayer) {
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(enemyTurret.x, enemyTurret.y - 36);
        ctx.lineTo(player.x, player.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const ring of clickRings) {
      const t = ring.life / 0.45;
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = Math.max(0, t);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, 8 + (1 - Math.max(0, t)) * 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (const tg of telegraphs) {
      const pct = 1 - tg.timer / tg.maxTimer;
      ctx.save();
      if (tg.kind === "circle") {
        ctx.fillStyle = "rgba(239, 68, 68, 0.18)";
        ctx.strokeStyle = "rgba(248, 113, 113, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(239, 68, 68, 0.3)";
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, tg.radius * pct, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.translate(tg.x, tg.y);
        ctx.rotate(tg.angle);
        ctx.fillStyle = "rgba(239, 68, 68, 0.2)";
        ctx.strokeStyle = "rgba(248, 113, 113, 0.85)";
        ctx.lineWidth = 2;
        ctx.fillRect(0, -18, tg.length, 36);
        ctx.strokeRect(0, -18, tg.length, 36);
        ctx.fillStyle = "rgba(239, 68, 68, 0.36)";
        ctx.fillRect(0, -18, tg.length * pct, 36);
      }
      ctx.restore();
    }

    const renderables = [];
    for (const s of structures) if (s.hp > 0) renderables.push({ y: s.y, draw: () => drawStructure(s) });
    for (const a of allies) if (a.hp > 0) renderables.push({ y: a.y, draw: () => drawMinion(a) });
    for (const e of enemies) if (e.hp > 0) renderables.push({ y: e.y, draw: () => (e.kind === "champ" ? drawEnemyChamp(e) : drawMinion(e)) });
    if (player.respawnTimer <= 0) renderables.push({ y: player.y, draw: drawEzrealEntity });

    renderables.sort((a, b) => a.y - b.y);
    for (const r of renderables) r.draw();

    for (const p of projectiles) {
      ctx.save();
      if (p.kind === "ez_q") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        const g = ctx.createLinearGradient(-26, 0, 14, 0);
        g.addColorStop(0, "rgba(56, 189, 248, 0)");
        g.addColorStop(1, "#67e8f9");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(-5, 0, 22, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(9, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "ez_w") {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(253, 224, 71, 0.35)";
        ctx.fill();
      } else if (p.kind === "ez_r") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        ctx.beginPath();
        ctx.arc(0, 0, p.r, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(-8, 0, p.r, -Math.PI * 0.52, Math.PI * 0.52);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color || "#fde047";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const ft of floatTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `800 ${ft.size}px system-ui`;
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#000";
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    if (attackMovePending) {
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mouseWorld.x, mouseWorld.y, 14, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
    drawMinimap();
  }

  function drawShadow(x, y, rx, ry) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStructure(s) {
    const isAlly = s.team === "ally";
    ctx.save();
    drawShadow(s.x, s.y + 14, s.r * 1.15, s.r * 0.55);

    ctx.strokeStyle = isAlly ? "rgba(56, 189, 248, 0.75)" : "rgba(239, 68, 68, 0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 12, s.r * 1.1, s.r * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (s.kind === "turret" && spriteReady("turret")) {
      const size = 112;
      if (!isAlly) {
        ctx.filter = "hue-rotate(155deg) saturate(1.35)";
      }
      ctx.drawImage(SPRITES.turret, s.x - size / 2, s.y - size * 0.72, size, size);
      ctx.filter = "none";
    } else {
      const pulse = Math.sin(matchTime * 3.5) * 4;
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#c8aa6e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = s.x + Math.cos(a) * s.r;
        const py = s.y + Math.sin(a) * (s.r * 0.65);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isAlly ? "#38bdf8" : "#ef4444";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - 46 + pulse);
      ctx.lineTo(s.x + 22, s.y - 12 + pulse);
      ctx.lineTo(s.x, s.y + 12 + pulse);
      ctx.lineTo(s.x - 22, s.y - 12 + pulse);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (s.wMarkTimer > 0) drawWMark(s.x, s.y - 12, s.r + 8);
    drawOverheadHpBar(s.x, s.y - 78, 86, s.hp, s.maxHp, isAlly ? "#38bdf8" : "#ef4444", s.name);
    ctx.restore();
  }

  function drawMinion(m) {
    const isAlly = m.team === "ally";
    const spriteKey = isAlly ? "minion_blue" : "minion_red";
    const bob = m.isMoving ? Math.abs(Math.sin(m.walkPhase)) * 3.5 : 0;
    const baseSize = m.kind === "cannon" ? 66 : m.kind === "melee" ? 48 : 44;

    ctx.save();
    drawShadow(m.x, m.y + 10, m.r * 0.95, m.r * 0.45);

    if (m.kind === "cannon") {
      ctx.strokeStyle = isAlly ? "#38bdf8" : "#fb923c";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y + 10, m.r * 1.15, m.r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(m.x, m.y - bob);
    const facingLeft = Math.cos(m.facing) < 0;
    const flip = isAlly ? (facingLeft ? -1 : 1) : (facingLeft ? 1 : -1);
    if (m.attackAnim > 0) {
      ctx.translate(Math.cos(m.facing) * 5, Math.sin(m.facing) * 3);
    }
    ctx.scale(flip, 1);

    if (spriteReady(spriteKey)) {
      ctx.drawImage(SPRITES[spriteKey], -baseSize / 2, -baseSize * 0.72, baseSize, baseSize);
    } else {
      ctx.fillStyle = isAlly ? "#2563eb" : "#dc2626";
      ctx.beginPath();
      ctx.arc(0, 0, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (m.kind === "caster") {
      ctx.fillStyle = isAlly ? "#67e8f9" : "#f472b6";
      ctx.beginPath();
      ctx.arc(14, -14 + Math.sin(matchTime * 6 + m.id) * 2.5, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    if (m.wMarkTimer > 0) drawWMark(m.x, m.y - 8, m.r + 7);
    drawOverheadHpBar(m.x, m.y - baseSize * 0.75 - 4, m.kind === "cannon" ? 52 : 34, m.hp, m.maxHp, isAlly ? "#38bdf8" : "#ef4444", null);
  }

  function drawEnemyChamp(e) {
    const bob = e.isMoving ? Math.abs(Math.sin(e.walkPhase)) * 4 : 0;
    const size = 86;

    ctx.save();
    drawShadow(e.x, e.y + 14, 28, 12);

    ctx.strokeStyle = e.archetype === "mage" ? "rgba(192, 132, 252, 0.85)" : "rgba(239, 68, 68, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 14, 28, 12, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.translate(e.x, e.y - bob);
    const facingRight = Math.cos(e.facing) >= 0;
    if (e.attackAnim > 0) {
      ctx.translate(Math.cos(e.facing) * 7, Math.sin(e.facing) * 4);
    }
    if (facingRight) ctx.scale(-1, 1);

    if (spriteReady("enemy_champ")) {
      if (e.archetype === "mage") {
        ctx.filter = "hue-rotate(250deg) saturate(1.25)";
      }
      ctx.drawImage(SPRITES.enemy_champ, -size / 2, -size * 0.74, size, size);
      ctx.filter = "none";
    }
    ctx.restore();

    if (e.wMarkTimer > 0) drawWMark(e.x, e.y - 10, e.r + 10);
    drawOverheadHpBar(e.x, e.y - 68, 70, e.hp, e.maxHp, "#ef4444", e.name);
  }

  function drawEzrealEntity() {
    const bob = player.isMoving ? Math.abs(Math.sin(player.walkPhase)) * 4.5 : Math.sin(matchTime * 3) * 1.2;
    const size = 84;

    ctx.save();
    drawShadow(player.x, player.y + 14, 24, 10);

    // Classic LoL Spacebar Champion Spotlight Beam when holding Space
    if (keys.has("Space")) {
      const beam = ctx.createLinearGradient(player.x, player.y - 130, player.x, player.y + 18);
      beam.addColorStop(0, "rgba(250, 204, 21, 0)");
      beam.addColorStop(1, "rgba(250, 204, 21, 0.28)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(player.x - 18, player.y - 130);
      ctx.lineTo(player.x + 18, player.y - 130);
      ctx.lineTo(player.x + 30, player.y + 16);
      ctx.lineTo(player.x - 30, player.y + 16);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(250, 204, 21, 0.85)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 14, 32, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (attackMovePending) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(player.x, player.y, 460, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (player.passiveStacks > 0) {
      ctx.strokeStyle = `rgba(250, 204, 21, ${0.35 + player.passiveStacks * 0.12})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 14, 28 + player.passiveStacks * 1.5, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (player.rChannel) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(player.x, player.y - 10, 38, 0, Math.PI * 2 * (1 - player.rChannel.timer / 0.55));
      ctx.stroke();
    }

    ctx.translate(player.x, player.y - bob);

    if (player.castAnim > 0) {
      ctx.translate(Math.cos(player.facing) * 6, Math.sin(player.facing) * 4);
    }

    const facingLeft = Math.cos(player.facing) < 0;
    if (facingLeft) ctx.scale(-1, 1);

    if (spriteReady("ezreal")) {
      ctx.drawImage(SPRITES.ezreal, -size / 2, -size * 0.74, size, size);
    }

    if (player.castAnim > 0) {
      ctx.fillStyle = "rgba(103, 232, 249, 0.7)";
      ctx.beginPath();
      ctx.arc(24, -14, 11 * (player.castAnim / 0.22), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    drawOverheadHpBar(player.x, player.y - 68, 66, player.hp, player.maxHp, "#22c55e", `Ezreal (${player.level})`);
  }

  function drawWMark(x, y, r) {
    ctx.save();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.8;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawOverheadHpBar(x, y, w, hp, maxHp, color, label) {
    const pct = Math.max(0, Math.min(1, hp / maxHp));
    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 7);
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, y, w * pct, 5);
    if (label) {
      ctx.font = "700 11px system-ui";
      ctx.textAlign = "center";
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(0,0,0,0.85)";
      ctx.strokeText(label, x, y - 4);
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(label, x, y - 4);
    }
  }

  function drawMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    const sx = mw / WORLD_W;
    const sy = mh / WORLD_H;

    mctx.clearRect(0, 0, mw, mh);
    mctx.fillStyle = "#071821";
    mctx.fillRect(0, 0, mw, mh);

    mctx.strokeStyle = "#334155";
    mctx.lineWidth = 8;
    mctx.beginPath();
    mctx.moveTo(140 * sx, (WORLD_H - 140) * sy);
    mctx.lineTo((WORLD_W - 180) * sx, 170 * sy);
    mctx.stroke();

    for (const s of structures) {
      if (s.hp <= 0) continue;
      mctx.fillStyle = s.team === "ally" ? "#38bdf8" : "#ef4444";
      mctx.beginPath();
      mctx.arc(s.x * sx, s.y * sy, s.kind === "nexus" ? 5 : 3.5, 0, Math.PI * 2);
      mctx.fill();
    }

    mctx.fillStyle = "#60a5fa";
    for (const a of allies) {
      mctx.beginPath();
      mctx.arc(a.x * sx, a.y * sy, 2, 0, Math.PI * 2);
      mctx.fill();
    }

    for (const e of enemies) {
      mctx.fillStyle = e.kind === "champ" ? "#fde047" : "#f87171";
      mctx.beginPath();
      mctx.arc(e.x * sx, e.y * sy, e.kind === "champ" ? 3.5 : 2, 0, Math.PI * 2);
      mctx.fill();
    }

    if (player.respawnTimer <= 0) {
      mctx.fillStyle = "#4ade80";
      mctx.beginPath();
      mctx.arc(player.x * sx, player.y * sy, 4, 0, Math.PI * 2);
      mctx.fill();
    }

    mctx.strokeStyle = "rgba(255,255,255,0.6)";
    mctx.lineWidth = 1;
    mctx.strokeRect(camera.x * sx, camera.y * sy, viewW * sx, viewH * sy);
  }

  // ===================== HUD & SHOP SYNC =====================
  function syncHud() {
    const st = getPlayerStats();

    sbKills.textContent = player.kills;
    sbDeaths.textContent = player.deaths;
    sbCs.textContent = player.cs;
    sbGold.textContent = Math.floor(player.gold);
    sbWave.textContent = Math.max(1, waveNumber);

    const mins = String(Math.floor(matchTime / 60)).padStart(2, "0");
    const secs = String(Math.floor(matchTime % 60)).padStart(2, "0");
    sbTime.textContent = `${mins}:${secs}`;

    hudLevel.textContent = player.level;
    statAd.textContent = st.ad;
    statAp.textContent = st.ap;
    statAs.textContent = st.as;
    statCdr.textContent = st.haste;
    statMs.textContent = st.ms;
    statSpellblade.textContent = st.spellblade > 0 ? `${Math.round(st.spellblade * 100)}%` : "Không";

    passiveText.textContent = `Nội Tại: ${player.passiveStacks}/5 (+${player.passiveStacks * 10}% AS)`;
    spellbladeBadge.style.display = player.spellbladeTimer > 0 && st.spellblade > 0 ? "inline" : "none";

    hpFill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    hpText.textContent = player.respawnTimer > 0
      ? `Hồi sinh: ${Math.ceil(player.respawnTimer)}s`
      : `${Math.ceil(player.hp)} / ${player.maxHp}`;

    manaFill.style.width = `${Math.max(0, (player.mana / player.maxMana) * 100)}%`;
    manaText.textContent = `${Math.floor(player.mana)} / ${player.maxMana}`;
    xpFill.style.width = `${Math.min(100, (player.xp / player.xpNext) * 100)}%`;

    document.querySelectorAll(".skill-slot").forEach((slot) => {
      const key = slot.dataset.skill;
      const cd = player.cds[key];
      const overlay = slot.querySelector(".cd-overlay");
      slot.classList.toggle("on-cd", cd > 0);
      slot.classList.toggle("no-mana", player.mana < player.manaCost[key]);
      if (cd > 0) {
        overlay.textContent = cd >= 1 ? Math.ceil(cd) : cd.toFixed(1);
      }
    });
  }

  function renderItemsAndShop() {
    const slots = itemsGrid.querySelectorAll(".item-slot");
    slots.forEach((slot, idx) => {
      const item = player.items[idx];
      slot.innerHTML = "";
      if (item) {
        const img = document.createElement("img");
        img.src = item.img;
        img.alt = item.name;
        img.onerror = () => { slot.textContent = item.icon; };
        slot.appendChild(img);
        slot.title = `${item.name} — ${item.desc}`;
        slot.classList.add("filled");
      } else {
        slot.title = "";
        slot.classList.remove("filled");
      }
    });

    shopGold.textContent = Math.floor(player.gold);
    shopGrid.innerHTML = "";
    for (const item of SHOP_ITEMS) {
      const owned = player.items.some((i) => i.id === item.id);
      const full = player.items.length >= 6;
      const canBuy = !owned && !full && player.gold >= item.cost;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shop-item";
      btn.disabled = !canBuy;
      btn.innerHTML = `
        <div class="ico"><img src="${item.img}" alt="${item.name}" onerror="this.parentElement.textContent='${item.icon}'" /></div>
        <div class="info">
          <strong>${item.name}${owned ? " (Đã có)" : ""}</strong>
          <small>${item.desc}</small>
        </div>
        <div class="price">${item.cost}g</div>
      `;
      btn.addEventListener("click", () => {
        if (player.gold < item.cost || player.items.length >= 6) return;
        player.gold -= item.cost;
        player.items.push(item);
        const st = getPlayerStats();
        player.maxMana = st.maxMana;
        sfx("gold");
        renderItemsAndShop();
        syncHud();
      });
      shopGrid.appendChild(btn);
    }
  }

  function toggleShop() {
    const opening = !shopModal.classList.contains("open");
    if (opening) renderItemsAndShop();
    shopModal.classList.toggle("open", opening);
  }

  function endMatch(victory) {
    gameOver = true;
    endgameBox.classList.remove("victory", "defeat");
    endgameBox.classList.add(victory ? "victory" : "defeat");
    endgameTitle.textContent = victory ? "VICTORY" : "DEFEAT";
    endgameDesc.textContent = victory
      ? "Tuyệt vời! Bạn cùng đội lính xanh đã phá hủy Nhà Chính đối phương!"
      : "Nhà Chính đồng minh đã thất thủ.";

    const mins = String(Math.floor(matchTime / 60)).padStart(2, "0");
    const secs = String(Math.floor(matchTime % 60)).padStart(2, "0");
    endgameStats.innerHTML = `
      <div class="endgame-stat">KDA<b>${player.kills} / ${player.deaths}</b></div>
      <div class="endgame-stat">Lính (CS)<b>${player.cs}</b></div>
      <div class="endgame-stat">Cấp Độ<b>Cấp ${player.level}</b></div>
      <div class="endgame-stat">Thời Gian<b>${mins}:${secs}</b></div>
    `;
    endgameModal.classList.add("open");
  }

  // ===================== INPUT & GAME LOOP =====================
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (running) {
      update(dt);
      drawWorld();
    }
    requestAnimationFrame(loop);
  }

  function startMatch() {
    ensureAudio();
    difficulty = document.getElementById("difficultySelect").value;
    player = createInitialPlayer();
    structures = createStructures();
    allies = [];
    enemies = [];
    projectiles = [];
    telegraphs = [];
    particles = [];
    floatTexts = [];
    clickRings = [];
    matchTime = 0;
    waveNumber = 0;
    waveTimer = 1.0;
    gameOver = false;
    running = true;

    camera.x = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW / 2));
    camera.y = Math.max(0, Math.min(WORLD_H - viewH, player.y - viewH / 2));

    champSelectEl.classList.add("hidden");
    endgameModal.classList.remove("open");
    shopModal.classList.remove("open");

    renderItemsAndShop();
    syncHud();
    showBanner("CHÀO MỪNG ĐẾN VỚI SUMMONER'S RIFT!", 2.4);
  }

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseScreen.x = e.clientX - rect.left;
    mouseScreen.y = e.clientY - rect.top;
    mouseWorld.x = mouseScreen.x + camera.x;
    mouseWorld.y = mouseScreen.y + camera.y;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (!running || gameOver || player.respawnTimer > 0) return;
    if (shopModal.classList.contains("open")) return;
    ensureAudio();

    const rect = canvas.getBoundingClientRect();
    const wx = e.clientX - rect.left + camera.x;
    const wy = e.clientY - rect.top + camera.y;

    if (e.button === 2) {
      const clickedEnemy = findNearestEnemy(wx, wy, 30, true);
      if (clickedEnemy && dist(clickedEnemy, { x: wx, y: wy }) <= clickedEnemy.r + 22) {
        player.attackTarget = clickedEnemy;
        player.moveTarget = null;
        clickRings.push({ x: clickedEnemy.x, y: clickedEnemy.y, color: "#ef4444", life: 0.45 });
      } else {
        player.moveTarget = { x: wx, y: wy };
        player.attackTarget = null;
        clickRings.push({ x: wx, y: wy, color: "#4ade80", life: 0.45 });
      }
      attackMovePending = false;
    } else if (e.button === 0) {
      if (attackMovePending) {
        attackMovePending = false;
        const target = findNearestEnemy(wx, wy, 360, true) || findNearestEnemy(player.x, player.y, 460, true);
        if (target) {
          player.attackTarget = target;
          clickRings.push({ x: target.x, y: target.y, color: "#ef4444", life: 0.45 });
        } else {
          player.moveTarget = { x: wx, y: wy };
          clickRings.push({ x: wx, y: wy, color: "#ef4444", life: 0.45 });
        }
        return;
      }

      const clickedEnemy = findNearestEnemy(wx, wy, 38, true);
      if (clickedEnemy) {
        player.attackTarget = clickedEnemy;
        clickRings.push({ x: clickedEnemy.x, y: clickedEnemy.y, color: "#ef4444", life: 0.45 });
      }
    }
  });

  window.addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (!running) return;

    if (e.code === "Space") {
      e.preventDefault();
      // Snap camera immediately toward Ezreal on press (holding Space keeps camera locked!)
      if (!shopModal.classList.contains("open") && player) {
        camera.x = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW / 2));
        camera.y = Math.max(0, Math.min(WORLD_H - viewH, player.y - viewH / 2));
      }
      return;
    }

    if (e.repeat) return;

    if (e.code === "KeyB") {
      toggleShop();
      return;
    }
    if (e.code === "Escape" && shopModal.classList.contains("open")) {
      shopModal.classList.remove("open");
      return;
    }
    if (shopModal.classList.contains("open")) return;

    if (e.code === "KeyS") stopEzreal();
    else if (e.code === "KeyQ") castSkill("Q");
    else if (e.code === "KeyW") castSkill("W");
    else if (e.code === "KeyE") castSkill("E");
    else if (e.code === "KeyR") castSkill("R");
    else if (e.code === "KeyD") castSkill("D");
    else if (e.code === "KeyF") castSkill("F");
    else if (e.code === "KeyA") attackMovePending = !attackMovePending;
    else if (e.code === "KeyY") {
      camLocked = !camLocked;
      camLockBtn.textContent = `🎥 Khóa Cam (Y): ${camLocked ? "BẬT" : "TẮT"}`;
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => keys.clear());

  document.querySelectorAll(".skill-slot").forEach((slot) => {
    const k = slot.dataset.skill;
    slot.addEventListener("click", () => castSkill(k));
    slot.addEventListener("mouseenter", () => {
      const info = SKILL_INFO[k];
      if (!info) return;
      skillTooltip.innerHTML = `<h4>${info.title}</h4><p>${info.desc}</p>`;
      skillTooltip.style.display = "block";
    });
    slot.addEventListener("mouseleave", () => {
      skillTooltip.style.display = "none";
    });
  });

  document.getElementById("startMatchBtn").addEventListener("click", startMatch);
  document.getElementById("playAgainBtn").addEventListener("click", startMatch);
  document.getElementById("shopToggleBtn").addEventListener("click", toggleShop);
  document.getElementById("hudShopBtn").addEventListener("click", toggleShop);
  document.getElementById("closeShopBtn").addEventListener("click", () => shopModal.classList.remove("open"));

  camLockBtn.addEventListener("click", () => {
    camLocked = !camLocked;
    camLockBtn.textContent = `🎥 Khóa Cam (Y): ${camLocked ? "BẬT" : "TẮT"}`;
  });

  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.textContent = muted ? "🔇 Tắt Tiếng" : "🔊 Âm Thanh";
  });

  document.getElementById("backSelectBtn").addEventListener("click", () => {
    running = false;
    shopModal.classList.remove("open");
    endgameModal.classList.remove("open");
    champSelectEl.classList.remove("hidden");
  });

  minimapCanvas.addEventListener("mousedown", (e) => {
    if (!running || gameOver) return;
    const rect = minimapCanvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * WORLD_W;
    const wy = ((e.clientY - rect.top) / rect.height) * WORLD_H;
    player.moveTarget = { x: wx, y: wy };
    player.attackTarget = null;
    clickRings.push({ x: wx, y: wy, color: "#4ade80", life: 0.45 });
  });

  window.addEventListener("resize", resize);
  resize();
  lastTime = performance.now();
  requestAnimationFrame(loop);
})();
