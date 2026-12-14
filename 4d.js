"use strict";

const canvas = document.getElementById("canvas4d");
const ctx = canvas.getContext("2d");

const moods = {
  amber: {
    accent: "#e8b85a",
    glow: "rgba(232, 184, 90, 0.24)",
    particle: [232, 184, 90],
    word: "Golden Motion.",
    desc: "Move your cursor or tilt & scroll on mobile: real-time 3D particle physics, dynamic atmosphere morphing, and depth-layered hospitality crafted to win high-margin tourists.",
    img: "assets/hero-latte-3d.webp",
    title: "Ethiopian Yirgacheffe Pour",
    sub: "93°C · 28s Micro-Foam · 1 690 Ft",
  },
  matcha: {
    accent: "#72d69f",
    glow: "rgba(114, 214, 159, 0.22)",
    particle: [114, 214, 159],
    word: "Botanical Rhythm.",
    desc: "Switch your venue mood live from espresso morning rush to sunlit matcha brunch — color temperature, steam particles and spotlight dishes transform seamlessly.",
    img: "assets/brunch-plate.webp",
    title: "Uji Iced Matcha & Sourdough",
    sub: "Organic Microgreens · Cold Foam · 3 690 Ft",
  },
  velvet: {
    accent: "#e28c6b",
    glow: "rgba(226, 140, 107, 0.24)",
    particle: [226, 140, 107],
    word: "Evening Velvet.",
    desc: "After dark, shift into intimate espresso-martini and artisan patisserie ambiance — keeping reservations flowing into late evening.",
    img: "assets/croissant-espresso.webp",
    title: "48h Croissant & Cortado",
    sub: "Normandy Butter · Roast Cacao · 2 290 Ft",
  },
};

let currentMood = moods.amber;
let width = 0;
let height = 0;
let pointerX = 0;
let pointerY = 0;
let scrollVelocity = 0;
let lastScrollY = window.scrollY;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const particleCount = window.innerWidth < 700 ? 48 : 85;
const particles = Array.from({ length: particleCount }, () => ({
  x: (Math.random() - 0.5) * 1600,
  y: (Math.random() - 0.5) * 1100,
  z: Math.random() * 900 + 100,
  r: Math.random() * 2.2 + 0.9,
  speed: Math.random() * 0.6 + 0.25,
}));

function animate4D() {
  ctx.clearRect(0, 0, width, height);
  const cx = width * 0.5 + pointerX * 36;
  const cy = height * 0.5 + pointerY * 24;
  const [cr, cg, cb] = currentMood.particle;

  scrollVelocity *= 0.92;
  const zStep = 1.1 + Math.min(Math.abs(scrollVelocity) * 0.25, 8);

  for (const p of particles) {
    p.z -= p.speed * zStep;
    p.y -= 0.18;
    if (p.z < 40) {
      p.z = 980;
      p.x = (Math.random() - 0.5) * 1600;
      p.y = (Math.random() - 0.5) * 1100;
    }
    const scale = 360 / p.z;
    const sx = cx + p.x * scale;
    const sy = cy + p.y * scale;
    if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

    const alpha = Math.min(1, (1 - p.z / 1000) * 0.85);
    const radius = Math.max(0.8, p.r * scale * 0.95);
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
    ctx.fill();
  }
  requestAnimationFrame(animate4D);
}
requestAnimationFrame(animate4D);

window.addEventListener("pointermove", (e) => {
  pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
  pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
}, { passive: true });

// 3D Tilt Cards + Glare
document.querySelectorAll("[data-tilt]").forEach((card) => {
  const maxDeg = Number(card.dataset.tilt) || 14;
  const glare = card.querySelector(".glare");

  card.addEventListener("pointermove", (e) => {
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateX(${(-ny * maxDeg).toFixed(2)}deg) rotateY(${(nx * maxDeg).toFixed(2)}deg) translateY(-2px)`;
    if (glare) {
      glare.style.setProperty("--gx", `${((nx + 0.5) * 100).toFixed(1)}%`);
      glare.style.setProperty("--gy", `${((ny + 0.5) * 100).toFixed(1)}%`);
    }
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "rotateX(0deg) rotateY(0deg)";
  });
});

// Scroll-driven 3D chapter depth progress
const chapterCards = [...document.querySelectorAll(".chapter-card")];
function updateScrollDepth() {
  const nowY = window.scrollY;
  scrollVelocity = nowY - lastScrollY;
  lastScrollY = nowY;
  const vh = window.innerHeight || 800;

  chapterCards.forEach((card, idx) => {
    const rect = card.getBoundingClientRect();
    const center = rect.top + rect.height * 0.5;
    const norm = Math.max(-1, Math.min(1, (center - vh * 0.55) / (vh * 0.65)));
    const rotY = norm * (idx % 2 === 0 ? -5 : 5);
    const transY = Math.abs(norm) * 14;
    const scale = 1 - Math.abs(norm) * 0.035;
    card.style.transform = `translate3d(0, ${transY.toFixed(1)}px, 0) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
  });
}
window.addEventListener("scroll", updateScrollDepth, { passive: true });
updateScrollDepth();

// Atmosphere Morph Switcher
const rootStyle = document.documentElement.style;
document.querySelectorAll("[data-mood]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.mood;
    const m = moods[key];
    if (!m) return;
    currentMood = m;
    rootStyle.setProperty("--aura-accent", m.accent);
    rootStyle.setProperty("--aura-glow", m.glow);
    document.getElementById("moodWord").textContent = m.word;
    document.getElementById("moodDesc").textContent = m.desc;
    document.getElementById("hero4dImg").src = m.img;
    document.getElementById("hero4dTitle").textContent = m.title;
    document.getElementById("hero4dSub").textContent = m.sub;
    document.querySelectorAll("[data-mood]").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.mood === key);
    });
  });
});
