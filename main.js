const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clips = document.querySelectorAll("video.clip");

// Browsers block autoplay with sound, so clips start muted and each gets a sound toggle.
// Only one clip plays audio at a time.
const iconOff = '<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
const iconOn = '<svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const buttons = [];

function setSound(video, button, on) {
  video.muted = !on;
  button.setAttribute("aria-pressed", String(on));
  button.setAttribute("aria-label", on ? "Mute clip" : "Play clip with sound");
}

clips.forEach((video) => {
  const wrap = document.createElement("div");
  wrap.className = "clip-wrap";
  video.parentNode.insertBefore(wrap, video);
  wrap.appendChild(video);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "sound-btn";
  button.innerHTML = iconOff + iconOn;
  setSound(video, button, false);
  wrap.appendChild(button);
  buttons.push([video, button]);

  button.addEventListener("click", () => {
    const turnOn = video.muted;
    buttons.forEach(([v, b]) => setSound(v, b, false));
    setSound(video, button, turnOn);
    if (turnOn) {
      video.play().catch(() => {
        setSound(video, button, false);
        video.play().catch(() => {});
      });
    }
  });
});

if (reduceMotion) {
  clips.forEach((v) => { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });
} else if ("IntersectionObserver" in window) {
  // Only play clips while they are on screen to save bandwidth and battery.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.play().catch(() => {});
      } else {
        target.pause();
      }
    });
  }, { threshold: 0.35 });
  clips.forEach((v) => observer.observe(v));
}

document.getElementById("booking-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = `Booking inquiry: ${f.get("type")}${f.get("date") ? ` on ${f.get("date")}` : ""}`;
  const body = [
    `Name: ${f.get("name")}`,
    `Email: ${f.get("email")}`,
    `Event type: ${f.get("type")}`,
    `Date: ${f.get("date") || "TBD"}`,
    `Venue / location: ${f.get("venue") || "TBD"}`,
    "",
    f.get("details") || "",
  ].join("\n");
  window.location.href = `mailto:skidush.mp3@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
