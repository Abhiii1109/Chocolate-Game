/* ============================================================
   game.js — NINTENDO STYLE CHOCOLATE HUNT
   ============================================================ */

// ── State ──────────────────────────────────────────────────
let chocolateBox = -1;
let gameActive = true;
let wins = 0, losses = 0;

const BOX_COUNT = 4;
const LABELS = ['BOX 1', 'BOX 2', 'BOX 3', 'BOX 4'];

const THEMES = [
  { main: '#EF4444', dark: '#991B1B', accent: '#FACC15' }, // Red
  { main: '#3B82F6', dark: '#1E3A8A', accent: '#FFFFFF' }, // Blue
  { main: '#A855F7', dark: '#581C87', accent: '#FDE047' }, // Purple
  { main: '#F97316', dark: '#9A3412', accent: '#FFFFFF' }, // Orange
];

// ── Bold Flat SVG Builder ──────────────────────────────────
function createCartoonSVG(idx, t) {
  const W = 200, H = 240;
  const BX = 20, BY = 80;
  const BW = 150, BH = 140;
  const BORDER = 6;
  const LID_H = 40;

  return `
<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <!-- Solid 3D Base -->
  <rect x="${BX}" y="${BY + BH}" width="${BW}" height="15" fill="#2C1810" rx="5"/>
  
  <!-- Box Body -->
  <rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" fill="${t.main}" stroke="#2C1810" stroke-width="${BORDER}" rx="10"/>
  
  <!-- Ribbon Vertical -->
  <rect x="${BX + BW / 2 - 15}" y="${BY}" width="30" height="${BH}" fill="${t.accent}" stroke="#2C1810" stroke-width="${BORDER}"/>
  
  <!-- LID GROUP -->
  <g class="lid-group" style="transition: transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
    <rect x="${BX - 10}" y="${BY - LID_H + 10}" width="${BW + 20}" height="${LID_H}" fill="${t.main}" stroke="#2C1810" stroke-width="${BORDER}" rx="10"/>
    <rect x="${BX + BW / 2 - 15}" y="${BY - LID_H + 10}" width="30" height="${LID_H}" fill="${t.accent}" stroke="#2C1810" stroke-width="${BORDER}"/>
    
    <!-- Big Ribbon Bow (Simple) -->
    <circle cx="${BX + BW / 2}" cy="${BY - LID_H}" r="25" fill="${t.accent}" stroke="#2C1810" stroke-width="${BORDER}"/>
    <text x="${BX + BW / 2}" y="${BY - LID_H + 8}" text-anchor="middle" font-size="24" font-weight="900" fill="#2C1810">?</text>
  </g>
</svg>`;
}

// ── Build DOM ───────────────────────────────────────────────
function buildBoxes() {
  const row = document.getElementById('boxesRow');
  row.innerHTML = '';

  for (let i = 0; i < BOX_COUNT; i++) {
    const wrap = document.createElement('div');
    wrap.className = 'box-wrapper';
    wrap.id = `box-${i}`;
    wrap.onclick = () => handlePick(i);

    const lbl = document.createElement('div');
    lbl.className = 'box-label';
    lbl.textContent = LABELS[i];

    const svgWrap = document.createElement('div');
    svgWrap.className = 'box-svg-wrap';
    svgWrap.innerHTML = createCartoonSVG(i, THEMES[i]);

    const choc = document.createElement('div');
    choc.className = 'choc-pop';
    choc.textContent = '🍫';

    const empty = document.createElement('div');
    empty.className = 'empty-pop';
    empty.textContent = '💨';

    wrap.append(lbl, svgWrap, choc, empty);
    row.appendChild(wrap);
  }
}

// ── Interaction ─────────────────────────────────────────────
function handlePick(idx) {
  if (!gameActive) return;
  gameActive = false;

  const chosen = document.getElementById(`box-${idx}`);

  if (idx === chocolateBox) {
    wins++;
    updateStats(true, false);
    chosen.classList.add('opened', 'has-choc');
    startConfetti();
    setTimeout(() => showPopup('win'), 1000);
  } else {
    losses++;
    updateStats(false, true);
    chosen.classList.add('opened', 'no-choc');
    chosen.classList.add('wrong');

    setTimeout(() => {
      const real = document.getElementById(`box-${chocolateBox}`);
      real.classList.add('opened', 'has-choc');
      setTimeout(() => showPopup('lose', chocolateBox), 800);
    }, 600);
  }
}

// ── UI Updates ──────────────────────────────────────────────
function updateStats(bW, bL) {
  document.getElementById('wins').textContent = wins;
  document.getElementById('losses').textContent = losses;

  if (bW) bump('wins');
  if (bL) bump('losses');
}

function bump(id) {
  const el = document.getElementById(id).parentElement.parentElement;
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

function showPopup(type, realIdx) {
  const overlay = document.getElementById('overlay');
  const emoji = document.getElementById('popupEmoji');
  const title = document.getElementById('popupTitle');
  const msg = document.getElementById('popupMsg');

  if (type === 'win') {
    emoji.textContent = '🥳';
    title.textContent = 'YOU WIN!';
    title.style.color = '#22C55E';
    msg.textContent = 'Yummy! You found the chocolate!';
  } else {
    emoji.textContent = '😭';
    title.textContent = 'OH NO!';
    title.style.color = '#EF4444';
    msg.innerHTML = `It was hiding in <b>${LABELS[realIdx]}</b>!`;
  }

  overlay.style.display = 'flex';
  setTimeout(() => overlay.classList.add('show'), 10);
}

function startGame() {
  const startScreen = document.getElementById('startScreen');
  startScreen.classList.remove('show');
  setTimeout(() => {
    startScreen.style.display = 'none';
  }, 300);
}

function resetGame() {
  const overlay = document.getElementById('overlay');
  overlay.classList.remove('show');
  setTimeout(() => {
    overlay.style.display = 'none';
    stopConfetti();
    init();
  }, 300);
}

// ── Confetti ────────────────────────────────────────────────
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');
let pieces = [], raf;

function startConfetti() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  pieces = Array.from({ length: 150 }, () => ({
    x: Math.random() * canvas.width,
    y: -20,
    s: 10 + Math.random() * 15,
    c: ['#FACC15', '#4ADE80', '#3B82F6', '#EF4444'][Math.floor(Math.random() * 4)],
    vx: -3 + Math.random() * 6,
    vy: 4 + Math.random() * 8,
    r: Math.random() * 360
  }));
  renderConfetti();
}

function renderConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces.forEach(p => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r * Math.PI / 180);
    ctx.fillStyle = p.c;
    ctx.strokeStyle = '#2C1810';
    ctx.lineWidth = 3;
    ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
    ctx.strokeRect(-p.s / 2, -p.s / 2, p.s, p.s);
    ctx.restore();
    p.x += p.vx; p.y += p.vy; p.r += 10;
    if (p.y > canvas.height) p.y = -40;
  });
  raf = requestAnimationFrame(renderConfetti);
}

function stopConfetti() {
  cancelAnimationFrame(raf);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ── Start ───────────────────────────────────────────────────
function init() {
  chocolateBox = Math.floor(Math.random() * BOX_COUNT);
  gameActive = true;
  buildBoxes();
  updateStats(false, false, false);
}

init();
