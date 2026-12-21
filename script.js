// Countdown target fixed to IST (Holy Mass: 27 January 2027 at 4:30 PM).
const weddingDate = Date.parse("2027-01-27T16:30:00+05:30");
const countdownIds = ["days", "hours", "minutes", "seconds"];
function updateCountdown() {
  const distance = weddingDate - Date.now();
  const values = distance <= 0 ? [0, 0, 0, 0] : [
    Math.floor(distance / 86400000),
    Math.floor((distance % 86400000) / 3600000),
    Math.floor((distance % 3600000) / 60000),
    Math.floor((distance % 60000) / 1000)
  ];
  countdownIds.forEach((id, index) => {
    const node = document.getElementById(id);
    if (node) node.textContent = String(values[index]).padStart(2, "0");
  });
  if (distance <= 0) {
    const title = document.getElementById("countTitle");
    if (title) title.textContent = "The celebration has begun";
  }
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Reveal sections as they enter the viewport.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

// Mobile navigation.
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navigation.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Gallery slider: native scrolling gives smooth sliding and touch swipe.
const track = document.querySelector(".gallery-track");
const dots = document.querySelector(".gallery-dots");
const galleryLightbox = document.getElementById("galleryLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const TOTAL = 6;
let currentSlide, activeSlide = 0;

const go = i => {
  activeSlide = (i + TOTAL) % TOTAL;
  track.scrollTo({ left: activeSlide * track.clientWidth });
  mark();
};
const mark = () => [...dots.children].forEach((d, i) => d.setAttribute("aria-current", i === activeSlide));

for (let n = 1; n <= TOTAL; n++) {
  const slide = document.createElement("button");
  const img = new Image();
  slide.type = "button";
  img.alt = `Nancy and Alwyn, photo ${n}`;
  img.loading = "lazy";
  img.onerror = () => { slide.disabled = true; slide.textContent = "Photo coming soon"; };
  img.src = `assets/gallery/gallery-0${n}.jpg`;
  slide.append(img);
  slide.onclick = () => { showPhoto(slide); galleryLightbox.showModal(); };
  track.append(slide);

  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `Go to photo ${n}`);
  dot.onclick = () => go(n - 1);
  dots.append(dot);
}
mark();

document.querySelectorAll(".gallery-arrow").forEach(b => b.onclick = () => go(activeSlide + Number(b.dataset.dir)));
track.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") { e.preventDefault(); go(activeSlide - 1); }
  if (e.key === "ArrowRight") { e.preventDefault(); go(activeSlide + 1); }
});
let settle;
track.addEventListener("scroll", () => {
  clearTimeout(settle);
  settle = setTimeout(() => { activeSlide = Math.round(track.scrollLeft / track.clientWidth); mark(); }, 100);
});
addEventListener("resize", () => go(activeSlide));

function showPhoto(slide) {
  currentSlide = slide;
  const img = slide.querySelector("img");
  lightboxImage.src = img.src;
  lightboxImage.alt = img.alt;
}
function stepPhoto(dir) {
  const list = [...track.querySelectorAll("button:not(:disabled)")];
  showPhoto(list[(list.indexOf(currentSlide) + dir + list.length) % list.length]);
}
galleryLightbox.querySelector(".lightbox-close").addEventListener("click", () => galleryLightbox.close());
galleryLightbox.querySelector(".lightbox-prev").addEventListener("click", () => stepPhoto(-1));
galleryLightbox.querySelector(".lightbox-next").addEventListener("click", () => stepPhoto(1));
galleryLightbox.addEventListener("click", event => { if (event.target === galleryLightbox) galleryLightbox.close(); });
galleryLightbox.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") stepPhoto(-1);
  if (event.key === "ArrowRight") stepPhoto(1);
});
let touchStartX = 0;
galleryLightbox.addEventListener("touchstart", event => { touchStartX = event.touches[0].clientX; }, { passive: true });
galleryLightbox.addEventListener("touchend", event => {
  const dx = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) stepPhoto(dx < 0 ? 1 : -1);
});
galleryLightbox.addEventListener("close", () => go([...track.children].indexOf(currentSlide)));

// Music: try to play on opening; fallback to first tap/click/keypress if blocked by browser.
const weddingAudio = document.getElementById("weddingAudio");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const setMusicState = (playing, text) => {
  musicToggle.classList.toggle("is-playing", playing);
  musicToggle.setAttribute("aria-pressed", String(playing));
  musicLabel.textContent = text;
};
const gestures = ["click", "touchend", "keydown"];
let stopped = false;

const startMusic = () => weddingAudio.play().catch(err => {
  if (err.name !== "NotAllowedError") setMusicState(false, "Music unavailable");
});
const firstTap = event => { if (!stopped && !musicToggle.contains(event.target)) startMusic(); };
const clearGestures = () => gestures.forEach(g => document.removeEventListener(g, firstTap, true));
gestures.forEach(g => document.addEventListener(g, firstTap, true));

weddingAudio.addEventListener("playing", () => { clearGestures(); setMusicState(true, "Stop music"); });
weddingAudio.addEventListener("pause", () => setMusicState(false, "Play music"));
weddingAudio.addEventListener("error", () => setMusicState(false, "Music unavailable"));
musicToggle.addEventListener("click", () => {
  if (weddingAudio.error) weddingAudio.load();
  if (weddingAudio.paused) { stopped = false; startMusic(); }
  else { stopped = true; clearGestures(); weddingAudio.pause(); }
});
startMusic();

// Cover overlay: one tap unlocks audio reliably on mobile browsers.
const cover = document.getElementById("cover");
const openBtn = document.getElementById("openInvitation");
if (cover && openBtn) {
  openBtn.addEventListener("click", () => {
    stopped = false;
    if (weddingAudio.paused) startMusic();
    cover.classList.add("is-open");
    cover.setAttribute("aria-hidden", "true");
    openBtn.disabled = true;
    document.body.classList.remove("is-locked");
    window.scrollTo({ top: 0, behavior: "auto" });
    setTimeout(() => cover.remove(), 700);
  });
  openBtn.focus({ preventScroll: true });
}
