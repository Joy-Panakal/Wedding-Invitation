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
