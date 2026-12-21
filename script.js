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

// Interactive stacked keepsake photo gallery (inspired by tossed print decks).
const deckStage = document.getElementById("photoDeck");
const deckPile = document.getElementById("deckPile");
const deckNote = document.getElementById("deckNote");
const deckKicker = document.getElementById("deckKicker");
const deckTitle = document.getElementById("deckTitle");
const deckCaption = document.getElementById("deckCaption");
const deckCounter = document.getElementById("deckCounter");
const deckPrev = document.getElementById("deckPrev");
const deckNext = document.getElementById("deckNext");
const galleryLightbox = document.getElementById("galleryLightbox");
const lightboxImage = document.getElementById("lightboxImage");

const PHOTOS = [
  { src: "assets/gallery/gallery-01.jpg", alt: "Nancy and Alwyn, photo 1", title: "Together Always", caption: "A celebration of love and grace" },
  { src: "assets/gallery/gallery-02.jpg", alt: "Nancy and Alwyn, photo 2", title: "Evening Lights", caption: "Every smile tells our story" },
  { src: "assets/gallery/gallery-03.jpg", alt: "Nancy and Alwyn, photo 3", title: "Timeless Joy", caption: "Laughter that feels like home" },
  { src: "assets/gallery/gallery-04.jpg", alt: "Nancy and Alwyn, photo 4", title: "Simple Moments", caption: "Happiness in every quiet day" },
  { src: "assets/gallery/gallery-05.jpg", alt: "Nancy and Alwyn, photo 5", title: "Hand in Hand", caption: "Growing stronger side by side" },
  { src: "assets/gallery/gallery-06.jpg", alt: "Nancy and Alwyn, photo 6", title: "Forever Begins", caption: "Counting down to 27 January 2027" }
];

// Scattered perimeter slots for viewed ("discarded") prints on desktop vs mobile.
const SCATTER_DESKTOP = [
  { x: -330, y: -38, r: -14, s: 0.72 },
  { x: 320, y: -66, r: 12, s: 0.7 },
  { x: -305, y: 126, r: 10, s: 0.68 },
  { x: 315, y: 92, r: -11, s: 0.66 },
  { x: -195, y: -112, r: -8, s: 0.64 },
  { x: 205, y: -115, r: 9, s: 0.64 }
];
const SCATTER_MOBILE = [
  { x: -92, y: -22, r: -13, s: 0.76 },
  { x: 96, y: -30, r: 12, s: 0.74 },
  { x: -88, y: 40, r: 9, s: 0.72 },
  { x: 92, y: 34, r: -10, s: 0.72 },
  { x: -64, y: -48, r: -7, s: 0.7 },
  { x: 68, y: -46, r: 8, s: 0.7 }
];
const QUEUE_SLOTS = [
  { x: -8, y: 4, r: -4.2, s: 0.96 },
  { x: 10, y: -6, r: 3.8, s: 0.93 },
  { x: -14, y: -4, r: -6.2, s: 0.9 },
  { x: 14, y: 8, r: 5.5, s: 0.88 },
  { x: -6, y: 10, r: 2.5, s: 0.86 }
];

let activePhoto = 0;
const deckCards = PHOTOS.map((photo, index) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "deck-card";
  card.setAttribute("aria-label", `Photo ${index + 1}: ${photo.title}`);
  const img = new Image();
  img.src = photo.src;
  img.alt = photo.alt;
  img.decoding = "async";
  card.append(img);
  card.addEventListener("click", () => {
    if (index === activePhoto) {
      openLightbox(index);
    } else {
      setDeckIndex(index);
    }
  });
  deckPile.append(card);
  return card;
});

function layoutDeck() {
  const isMobile = window.innerWidth <= 700;
  const scatter = isMobile ? SCATTER_MOBILE : SCATTER_DESKTOP;
  deckCards.forEach((card, i) => {
    card.classList.remove("is-active", "is-queued", "is-discarded");
    if (i === activePhoto) {
      const tilt = i % 2 === 0 ? -0.9 : 0.8;
      card.classList.add("is-active");
      card.style.zIndex = 12;
      card.style.transform = `translate(-50%, -50%) translate(0px, -6px) rotate(${tilt}deg) scale(1)`;
    } else if (i < activePhoto) {
      const slot = scatter[i % scatter.length];
      card.classList.add("is-discarded");
      card.style.zIndex = 2 + i;
      card.style.transform = `translate(-50%, -50%) translate(${slot.x}px, ${slot.y}px) rotate(${slot.r}deg) scale(${slot.s})`;
    } else {
      const depth = i - activePhoto - 1;
      const slot = QUEUE_SLOTS[Math.min(depth, QUEUE_SLOTS.length - 1)];
      card.classList.add("is-queued");
      card.style.zIndex = 10 - depth;
      card.style.transform = `translate(-50%, -50%) translate(${slot.x}px, ${slot.y}px) rotate(${slot.r}deg) scale(${slot.s})`;
    }
  });
}

function updateNote() {
  const photo = PHOTOS[activePhoto];
  deckCounter.textContent = `${activePhoto + 1} / ${PHOTOS.length}`;
  deckNote.classList.add("is-shifting");
  setTimeout(() => {
    deckKicker.textContent = `MOMENT ${String(activePhoto + 1).padStart(2, "0")}`;
    deckTitle.textContent = photo.title;
    deckCaption.textContent = photo.caption;
    deckNote.classList.remove("is-shifting");
  }, 160);
}

function setDeckIndex(index) {
  activePhoto = (index + PHOTOS.length) % PHOTOS.length;
  layoutDeck();
  updateNote();
}

deckPrev.addEventListener("click", () => setDeckIndex(activePhoto - 1));
deckNext.addEventListener("click", () => setDeckIndex(activePhoto + 1));
deckStage.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") { e.preventDefault(); setDeckIndex(activePhoto - 1); }
  if (e.key === "ArrowRight") { e.preventDefault(); setDeckIndex(activePhoto + 1); }
});
let deckStartX = 0;
deckStage.addEventListener("touchstart", e => { deckStartX = e.touches[0].clientX; }, { passive: true });
deckStage.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - deckStartX;
  if (Math.abs(dx) > 45) setDeckIndex(activePhoto + (dx < 0 ? 1 : -1));
});
window.addEventListener("resize", layoutDeck);
layoutDeck();

function openLightbox(index) {
  activePhoto = (index + PHOTOS.length) % PHOTOS.length;
  const photo = PHOTOS[activePhoto];
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt;
  if (!galleryLightbox.open) galleryLightbox.showModal();
  layoutDeck();
  updateNote();
}
function stepLightbox(dir) {
  openLightbox(activePhoto + dir);
}
galleryLightbox.querySelector(".lightbox-close").addEventListener("click", () => galleryLightbox.close());
galleryLightbox.querySelector(".lightbox-prev").addEventListener("click", () => stepLightbox(-1));
galleryLightbox.querySelector(".lightbox-next").addEventListener("click", () => stepLightbox(1));
galleryLightbox.addEventListener("click", event => { if (event.target === galleryLightbox) galleryLightbox.close(); });
galleryLightbox.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") stepLightbox(-1);
  if (event.key === "ArrowRight") stepLightbox(1);
});
let touchStartX = 0;
galleryLightbox.addEventListener("touchstart", event => { touchStartX = event.touches[0].clientX; }, { passive: true });
galleryLightbox.addEventListener("touchend", event => {
  const dx = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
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
