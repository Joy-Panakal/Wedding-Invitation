// Countdown: the +05:30 offset fixes the target to IST on every device
const target = Date.parse('2027-01-27T16:30:00+05:30');
function tick() {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
  for (const k in v) document.querySelector(`[data-unit="${k}"]`).textContent = String(v[k]).padStart(2, '0');
  if (!s) document.getElementById('count-title').textContent = 'The celebration has begun';
}
tick();
setInterval(tick, 1000);

// Gallery slider: native scrolling gives smooth sliding and touch swipe
const track = document.querySelector('.os-track');
const dots = document.querySelector('.os-dots');
const box = document.querySelector('.os-box');
const big = box.querySelector('img');
const TOTAL = 6;
let current, active = 0;

const go = i => {
  active = (i + TOTAL) % TOTAL;
  track.scrollTo({ left: active * track.clientWidth }); // CSS controls smoothness
  mark();
};
const mark = () => [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === active));

for (let n = 1; n <= TOTAL; n++) {
  const slide = document.createElement('button');
  const img = new Image();
  slide.type = 'button';
  img.alt = `Nancy and Alwyn, photo ${n}`;
  img.loading = 'lazy';
  img.onerror = () => { slide.disabled = true; slide.textContent = 'Photo coming soon'; };
  img.src = `assets/gallery/gallery-0${n}.jpg`;
  slide.append(img);
  slide.onclick = () => { show(slide); box.showModal(); };
  track.append(slide);

  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `Go to photo ${n}`);
  dot.onclick = () => go(n - 1);
  dots.append(dot);
}
mark();

document.querySelectorAll('.os-arrow').forEach(b => b.onclick = () => go(active + Number(b.dataset.dir)));
track.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
});
// Update the dots after a swipe, once scrolling settles
let settle;
track.addEventListener('scroll', () => {
  clearTimeout(settle);
  settle = setTimeout(() => { active = Math.round(track.scrollLeft / track.clientWidth); mark(); }, 100);
});
addEventListener('resize', () => go(active));

function show(slide) {
  current = slide;
  const img = slide.querySelector('img');
  big.src = img.src;
  big.alt = img.alt;
}
function step(dir) {
  const list = [...track.querySelectorAll('button:not(:disabled)')];
  show(list[(list.indexOf(current) + dir + list.length) % list.length]);
}
box.addEventListener('click', e => {
  const act = e.target.dataset.act;
  if (act === 'prev') step(-1);
  else if (act === 'next') step(1);
  else if (act === 'close' || e.target === box) box.close();
});
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});
let startX;
box.addEventListener('touchstart', e => startX = e.touches[0].clientX, { passive: true });
box.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
});
box.addEventListener('close', () => go([...track.children].indexOf(current)));

// Music: play on opening. If the browser blocks that, start at the visitor's first tap.
const song = document.getElementById('song');
const btn = document.querySelector('.os-music');
const label = btn.querySelector('span');
const state = (playing, text) => { btn.setAttribute('aria-pressed', playing); label.textContent = text; };
const gestures = ['click', 'touchend', 'keydown'];
let stopped = false; // true once the visitor taps Stop

const start = () => song.play().catch(err => {
  if (err.name !== 'NotAllowedError') state(false, 'Music unavailable');
});
const firstTap = e => { if (!stopped && !btn.contains(e.target)) start(); };
const forget = () => gestures.forEach(g => document.removeEventListener(g, firstTap, true));
gestures.forEach(g => document.addEventListener(g, firstTap, true));

song.addEventListener('playing', () => { forget(); state(true, 'Stop music'); });
song.addEventListener('pause', () => state(false, 'Play music'));
song.addEventListener('error', () => state(false, 'Music unavailable'));
btn.addEventListener('click', () => {
  if (song.error) song.load();
  if (song.paused) { stopped = false; start(); }
  else { stopped = true; forget(); song.pause(); }
});
start();

// Cover overlay: one tap unlocks audio reliably on mobile browsers
const cover = document.getElementById('cover');
const openBtn = document.querySelector('.os-open');
if (cover && openBtn) {
  openBtn.addEventListener('click', () => {
    stopped = false;
    if (song.paused) start();
    cover.classList.add('is-open');
    cover.setAttribute('aria-hidden', 'true');
    openBtn.disabled = true;
    document.body.classList.remove('os-locked');
    window.scrollTo({ top: 0, behavior: 'auto' });
    setTimeout(() => cover.remove(), 650);
  });
  openBtn.focus({ preventScroll: true });
}
