// Countdown target follows the main invitation date printed on page 2 and page 4.
const weddingDate = new Date("2027-01-27T20:00:00+05:30").getTime();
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

// Prepares an email draft. Set the recipient below before publishing.
const RSVP_EMAIL = "YOUR_EMAIL_ADDRESS";
document.getElementById("rsvpForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const subject = encodeURIComponent("Wedding RSVP - Nancy & Alwyn");
  const body = encodeURIComponent(
    `Name: ${form.get("guestName")}\nNumber of guests: ${form.get("guestCount")}\nResponse: ${form.get("attendance")}`
  );
  if (RSVP_EMAIL === "YOUR_EMAIL_ADDRESS") {
    alert("Please add your RSVP email address in script.js (RSVP_EMAIL) before publishing this website.");
    return;
  }
  window.location.href = `mailto:${RSVP_EMAIL}?subject=${subject}&body=${body}`;
});

// Music starts after the visitor taps the button because browsers block autoplay with sound.
const weddingAudio = document.getElementById("weddingAudio");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
musicToggle.addEventListener("click", async () => {
  if (weddingAudio.paused) {
    try {
      await weddingAudio.play();
      musicToggle.classList.add("is-playing");
      musicToggle.setAttribute("aria-pressed", "true");
      musicLabel.textContent = "Pause our song";
    } catch (error) {
      musicLabel.textContent = "Add your MP3 song";
      alert("Please add your music file as assets/background-song.mp3, then refresh the website.");
    }
  } else {
    weddingAudio.pause();
    musicToggle.classList.remove("is-playing");
    musicToggle.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Play our song";
  }
});

// Tap a gallery photo to open it in a full-screen lightbox.
const galleryLightbox = document.getElementById("galleryLightbox");
const lightboxImage = document.getElementById("lightboxImage");
document.querySelectorAll(".gallery-item").forEach(item => {
  item.addEventListener("click", () => {
    const img = item.querySelector("img");
    if (!img || img.style.display === "none" || !img.complete || img.naturalWidth === 0) {
      alert("Add your photograph to the assets folder using the matching gallery filename.");
      return;
    }
    lightboxImage.src = img.src;
    lightboxImage.alt = img.alt;
    galleryLightbox.showModal();
  });
});
galleryLightbox.querySelector(".lightbox-close").addEventListener("click", () => galleryLightbox.close());
galleryLightbox.addEventListener("click", event => { if (event.target === galleryLightbox) galleryLightbox.close(); });
