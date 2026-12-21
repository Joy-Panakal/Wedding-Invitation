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

// Gallery lightbox with prev/next buttons, keyboard arrows, and swipe support.
const galleryItems = [...document.querySelectorAll(".gallery-item")];
const galleryLightbox = document.getElementById("galleryLightbox");
const lightboxImage = document.getElementById("lightboxImage");
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + galleryItems.length) % galleryItems.length;
  const img = galleryItems[currentPhoto].querySelector("img");
  lightboxImage.src = img.src;
  lightboxImage.alt = img.alt;
}

galleryItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    showPhoto(index);
    galleryLightbox.showModal();
  });
});
galleryLightbox.querySelector(".lightbox-close").addEventListener("click", () => galleryLightbox.close());
galleryLightbox.querySelector(".lightbox-prev").addEventListener("click", () => showPhoto(currentPhoto - 1));
galleryLightbox.querySelector(".lightbox-next").addEventListener("click", () => showPhoto(currentPhoto + 1));
galleryLightbox.addEventListener("click", event => { if (event.target === galleryLightbox) galleryLightbox.close(); });
galleryLightbox.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") showPhoto(currentPhoto - 1);
  if (event.key === "ArrowRight") showPhoto(currentPhoto + 1);
});
let touchStartX = 0;
galleryLightbox.addEventListener("touchstart", event => { touchStartX = event.touches[0].clientX; }, { passive: true });
galleryLightbox.addEventListener("touchend", event => {
  const dx = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) showPhoto(currentPhoto + (dx < 0 ? 1 : -1));
});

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
