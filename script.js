const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   Reactive ASCII field.
   The grid is otherwise still — nothing redraws itself on a
   timer. Cells only change in response to the pointer, and
   settle back down on their own via a CSS transition (no JS
   animation loop needed for the fade).
   ========================================================= */

const field = document.getElementById('asciiField');
const GLITCH_CHARS = '@#%&$*+=-:.?/\\|(){}[]<>01❤︎★✿';
// const NATURE = [
//   '🌿','🍃','🌱','🌲','🌳','🍄','🌸','🌼','🌻','🌾','🍂','🍁',
//   '🌊','🔥','🌙','☀️','⭐','☁️','⚡','❄️','🪨','🐚','🦋','🐝','🐞','🐸','🐦','🐟',
// ];
// const RANDOM = [
//   '👁️','💾','📼','🧿','🎲','🪩','🛸','🧊','🍒','🥒','🧀','📎',
//   '🔮','🪐','💿','🦴','🧲','🪄','🕳️','🫧',
// ];
// const GLITCH_CHARS = [...NATURE, ...NATURE, ...RANDOM];   // nature is twice as likely as random
const IDLE_CHAR = '·';
const CELL = 30; // px, square-ish grid cell
const lit = new Map(); 

let cols = 0;
let rows = 0;
let cells = []; // flat array of { el, timers: [] }

function randomChar() {
  return GLITCH_CHARS[(Math.random() * GLITCH_CHARS.length) | 0];
}

function buildGrid() {
   lit.clear();
  const width = window.innerWidth;
  const height = window.innerHeight;
  cols = Math.ceil(width / CELL);
  rows = Math.ceil(height / CELL);

  field.style.setProperty('--cols', cols);
  field.style.gridTemplateColumns = `repeat(${cols}, ${CELL}px)`;
  field.style.gridAutoRows = `${CELL}px`;
  //field.style.fontSize = `${Math.round(CELL * 0.3)}px`;
  field.style.fontSize = `${Math.round(CELL * 0.3)}px`;
  field.style.lineHeight = `${CELL}px`;

  field.innerHTML = '';
  cells = new Array(cols * rows);

  const frag = document.createDocumentFragment();
  for (let i = 0; i < cols * rows; i++) {
    const span = document.createElement('span');
    span.className = 'cell';
    span.textContent = IDLE_CHAR;
    frag.appendChild(span);
    cells[i] = { el: span, timers: [] };
  }
  field.appendChild(frag);
}

buildGrid();

let resizeDebounce;
window.addEventListener('resize', () => {
  clearTimeout(resizeDebounce);
  resizeDebounce = setTimeout(buildGrid, 150);
});


function excite(index) {
  if (index < 0 || index >= cells.length) return;
  const now = performance.now();

  // already lit: only extend its time, no page work at all
  const s = lit.get(index);
  if (s) { s.until = now + 180 + Math.random() * 140; return; }

  const el = cells[index].el;
  el.textContent = randomChar();
  el.classList.add('active');
  lit.set(index, { until: now + 180 + Math.random() * 140, swapAt: now + 50, swapped: false });
}

function fadeLoop(now) {
  for (const [index, s] of lit) {
    const el = cells[index].el;
    if (!s.swapped && now >= s.swapAt) { el.textContent = randomChar(); s.swapped = true; }   // one glitch flip
    if (now >= s.until) { el.classList.remove('active'); lit.delete(index); }
  }
  requestAnimationFrame(fadeLoop);
}
requestAnimationFrame(fadeLoop);


function exciteCell(col, row, radius = 1) {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > radius) continue;
      if (dist > 0 && Math.random() < dist / (radius + 0.6)) continue;

      const c = col + dx;
      const r = row + dy;
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      excite(r * cols + c);
    }
  }
}

let prevCol = null;
let prevRow = null;
let queued = null;
let ticking = false;

function onPointerMove(e) {
  queued = e;
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    if (!queued) return;

    const col = Math.floor(queued.clientX / CELL);
    const row = Math.floor(queued.clientY / CELL);
    if (prevCol === null) { prevCol = col; prevRow = row; }

    // walk from the previous position to the new one, lighting every cell on the way
    const steps = Math.max(Math.abs(col - prevCol), Math.abs(row - prevRow), 1);
    for (let i = 1; i <= steps; i++) {
      const c = Math.round(prevCol + ((col - prevCol) * i) / steps);
      const r = Math.round(prevRow + ((row - prevRow) * i) / steps);
      exciteCell(c, r, i === steps ? 1.8 : 0.9);   // full radius at the cursor, thin line behind it
    }

    prevCol = col;
    prevRow = row;
    queued = null;
  });
}

// don't draw a line from the old spot when the cursor re-enters the window
document.documentElement.addEventListener('mouseleave', () => { prevCol = null; prevRow = null; });

if (!prefersReducedMotion) {
  window.addEventListener('pointermove', onPointerMove);
}

/* click clears every currently-active cell immediately */
window.addEventListener('pointerdown', () => {
  for (const index of lit.keys()) cells[index].el.classList.remove('active');
  lit.clear();
});

/* ---------- glitch-burst on fast mouse movement (hero name) ---------- */

const pointer = { lastX: 0, lastY: 0 };
const nameEl = document.querySelector('.glitch-text');
let burstTimeout = null;

window.addEventListener('pointermove', (e) => {
  const dx = e.clientX - pointer.lastX;
  const dy = e.clientY - pointer.lastY;
  const speed = Math.sqrt(dx * dx + dy * dy);
  pointer.lastX = e.clientX;
  pointer.lastY = e.clientY;

  if (!prefersReducedMotion && speed > 45 && nameEl) {
    nameEl.classList.add('glitch-burst');
    clearTimeout(burstTimeout);
    burstTimeout = setTimeout(() => nameEl.classList.remove('glitch-burst'), 220);
  }
});
