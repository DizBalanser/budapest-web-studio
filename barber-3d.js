import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MOODS = {
  brass: {
    accent: "#d8a752",
    glow: "rgba(216, 167, 82, 0.25)",
    keyColor: 0xffe4b8,
    rimColor: 0xd8a752,
    fillColor: 0x7c481c,
    stripeColor: "#d8a752",
    word: "Brass Precision.",
    desc: "Built to turn walk-ins and Instagram traffic into high-ticket bookings: scroll or tap Play Film to rotate, zoom, and deconstruct our custom 3D helical barber sculpture with Salonic & WhatsApp instant booking.",
  },
  crimson: {
    accent: "#df5858",
    glow: "rgba(223, 88, 88, 0.26)",
    keyColor: 0xffdcdc,
    rimColor: 0xdf5858,
    fillColor: 0x264b8c,
    stripeColor: "#c82d32",
    word: "Classic Heritage.",
    desc: "Switch cleanly into heritage red-white-obsidian studio lighting — honoring classic street barbershop identity with ultra-modern scroll physics.",
  },
  chrome: {
    accent: "#b8cde0",
    glow: "rgba(184, 205, 224, 0.24)",
    keyColor: 0xedf6ff,
    rimColor: 0xb8cde0,
    fillColor: 0x35495e,
    stripeColor: "#c6d6e6",
    word: "Stealth Steel.",
    desc: "Cool architectural chrome & ice-steel reflections engineered for modern minimalist grooming ateliers across Budapest's inner boulevard.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · HERITAGE SALON",
  "02 / 05 · MICRO-PRECISION ZOOM",
  "03 / 05 · 3D ARCHITECTURAL EXPLODE",
  "04 / 05 · CUSTOM BRAND LIGHTING",
  "05 / 05 · SALONIC & WALK-IN FUNNEL",
];

const progressFill = document.getElementById("scrollProgressBar");
const hudChapterText = document.getElementById("hudChapterText");
const playFilmBtn = document.getElementById("playFilmBtn");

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

function createBarberHelixTexture(accentHex = "#d8a752") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#12100e";
  ctx.fillRect(0, 0, 512, 512);

  // Diagonal seamless barber pole stripes
  const step = 128;
  for (let i = -512; i < 1024; i += step) {
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 44, 0);
    ctx.lineTo(i + 44 + 512, 512);
    ctx.lineTo(i + 512, 512);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f4ece0";
    ctx.beginPath();
    ctx.moveTo(i + 58, 0);
    ctx.lineTo(i + 88, 0);
    ctx.lineTo(i + 88 + 512, 512);
    ctx.lineTo(i + 58 + 512, 512);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const canvas = document.getElementById("webgl3d");
const fallbackEl = document.getElementById("webglFallback");
const sceneState = { scrollProgress: 0, pointerX: 0, pointerY: 0 };
let keyLight = null;
let rimLight = null;
let fillLight = null;
let helixMat = null;

function initBarberScene() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    fallbackEl.hidden = false;
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  } catch {}

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(0, 1.0, 6.2);

  scene.add(new THREE.AmbientLight(0xfff2e0, 0.52));
  keyLight = new THREE.DirectionalLight(MOODS.brass.keyColor, 2.3);
  keyLight.position.set(4.5, 6, 5);
  scene.add(keyLight);

  rimLight = new THREE.PointLight(MOODS.brass.rimColor, 18, 20, 1.4);
  rimLight.position.set(-3.2, 2.2, -2.4);
  scene.add(rimLight);

  fillLight = new THREE.PointLight(MOODS.brass.fillColor, 10, 18, 1.4);
  fillLight.position.set(3.2, -1.6, 2.6);
  scene.add(fillLight);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe6be6e, roughness: 0.18, metalness: 0.96 });
  const darkMetalMat = new THREE.MeshPhysicalMaterial({ color: 0x151312, roughness: 0.25, metalness: 0.65, clearcoat: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: 0.24,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  helixMat = new THREE.MeshPhysicalMaterial({
    map: createBarberHelixTexture(MOODS.brass.stripeColor),
    roughness: 0.2,
    metalness: 0.15,
    clearcoat: 0.85,
  });

  const heroRig = new THREE.Group();
  scene.add(heroRig);

  // Layer 1: Top Brass Crown & Finial
  const crownGroup = new THREE.Group();
  const crownDome = new THREE.Mesh(new THREE.SphereGeometry(0.58, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), brassMat);
  crownDome.position.y = 1.18;
  const crownCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.6, 0.14, 48), brassMat);
  crownCollar.position.y = 1.13;
  const crownOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 18), brassMat);
  crownOrb.position.y = 1.84;
  crownGroup.add(crownDome, crownCollar, crownOrb);
  heroRig.add(crownGroup);

  // Layer 2: Inner Spinning Helical Core
  const helixCore = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.05, 48), helixMat);
  helixCore.position.y = 0.08;
  heroRig.add(helixCore);

  // Outer Crystal Glass Cylinder Sleeve
  const glassSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 2.12, 48, 1, true), glassMat);
  glassSleeve.position.y = 0.08;
  heroRig.add(glassSleeve);

  // Layer 3: Bottom Marble & Brass Plinth
  const baseGroup = new THREE.Group();
  const baseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.66, 0.16, 48), brassMat);
  baseCollar.position.y = -1.0;
  const marblePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.94, 0.24, 48), darkMetalMat);
  marblePlinth.position.y = -1.2;
  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.02, 14, 64), brassMat);
  plinthRing.rotation.x = Math.PI * 0.5;
  plinthRing.position.y = -1.08;
  baseGroup.add(baseCollar, marblePlinth, plinthRing);
  heroRig.add(baseGroup);

  // Twin Gyro Precision Rings
  const gyroA = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.024, 16, 72), brassMat);
  gyroA.rotation.set(Math.PI * 0.36, 0.25, 0);
  const gyroB = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.016, 14, 72), brassMat);
  gyroB.rotation.set(-Math.PI * 0.34, -0.35, 0.15);
  heroRig.add(gyroA, gyroB);

  const anim = { camX: 0, camY: 0.9, camZ: 6.2, lookX: 0, lookY: 0.1, explode: 0, rotY: 0.2, spinRate: 0.8, rigY: 0 };

  function getViewportFraming() {
    if (window.innerWidth < 960) return { scale: 0.65, yShift: 0.32, xShift: 0, camZMul: 1.44 };
    return { scale: 0.88, yShift: -0.05, xShift: 0.55, camZMul: 1.06 };
  }

  function applyStageMotion(p) {
    const desktopRight = window.innerWidth >= 960;
    if (p < 0.25) {
      const t = p / 0.25;
      anim.camX = THREE.MathUtils.lerp(desktopRight ? -0.45 : 0, desktopRight ? 0.55 : 0, t);
      anim.camY = THREE.MathUtils.lerp(0.85, 0.45, t);
      anim.camZ = THREE.MathUtils.lerp(6.1, 4.4, t);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? -0.45 : 0, desktopRight ? 0.35 : 0, t);
      anim.lookY = 0.15;
      anim.explode = t * 0.15;
      anim.spinRate = 0.9 + t * 1.4;
      anim.rigY = 0;
    } else if (p < 0.52) {
      const t = (p - 0.25) / 0.27;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(desktopRight ? 0.55 : 0, 0, sm);
      anim.camY = THREE.MathUtils.lerp(0.45, 0.85, sm);
      anim.camZ = THREE.MathUtils.lerp(4.4, 7.6, sm);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? 0.35 : 0, 0, sm);
      anim.lookY = 0.15;
      anim.explode = THREE.MathUtils.lerp(0.15, 1.0, sm);
      anim.spinRate = 2.4;
      anim.rigY = sm * 0.08;
    } else if (p < 0.78) {
      const t = (p - 0.52) / 0.26;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(0, desktopRight ? -0.45 : 0, sm);
      anim.camY = THREE.MathUtils.lerp(0.75, 2.75, sm);
      anim.camZ = THREE.MathUtils.lerp(6.7, 5.1, sm);
      anim.lookX = THREE.MathUtils.lerp(0, desktopRight ? -0.4 : 0, sm);
      anim.lookY = 0.15;
      anim.explode = THREE.MathUtils.lerp(1.0, 0.48, sm);
      anim.spinRate = 1.6;
      anim.rigY = 0.15;
    } else {
      const t = (p - 0.78) / 0.22;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(desktopRight ? -0.45 : 0, desktopRight ? 0.55 : 0, sm);
      anim.camY = THREE.MathUtils.lerp(2.75, 1.25, sm);
      anim.camZ = THREE.MathUtils.lerp(5.1, 6.9, sm);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? -0.4 : 0, desktopRight ? 0.4 : 0, sm);
      anim.lookY = 0.05;
      anim.explode = THREE.MathUtils.lerp(0.48, 0, sm);
      anim.spinRate = 1.0;
      anim.rigY = sm * 0.5;
    }
  }

  const clock = new THREE.Clock();
  let prevElapsed = 0;
  function renderFrame() {
    const elapsed = clock.getElapsedTime();
    const dt = Math.min(0.05, Math.max(0.001, elapsed - prevElapsed));
    prevElapsed = elapsed;
    const vp = getViewportFraming();
    applyStageMotion(sceneState.scrollProgress);

    const ex = anim.explode;
    crownGroup.position.y = 0.68 * ex;
    baseGroup.position.y = -0.62 * ex;
    glassSleeve.position.set(-0.62 * ex, 0.08, 0.25 * ex);
    helixCore.position.set(0.28 * ex, 0.08, -0.1 * ex);
    helixCore.rotation.y += anim.spinRate * dt;

    gyroA.scale.setScalar(1 + 0.32 * ex);
    gyroB.scale.setScalar(1 + 0.4 * ex);
    gyroA.rotation.z = elapsed * 0.65;
    gyroB.rotation.z = -elapsed * 0.45;

    heroRig.scale.setScalar(vp.scale);
    heroRig.position.y = vp.yShift + anim.rigY + Math.sin(elapsed * 1.2) * 0.05;
    heroRig.rotation.y = sceneState.pointerX * 0.22 + elapsed * 0.1;
    heroRig.rotation.x = sceneState.pointerY * 0.09;

    camera.position.x += (anim.camX + vp.xShift * 0.2 + sceneState.pointerX * 0.2 - camera.position.x) * 0.08;
    camera.position.y += (anim.camY - sceneState.pointerY * 0.14 - camera.position.y) * 0.08;
    camera.position.z += (anim.camZ * vp.camZMul - camera.position.z) * 0.08;
    camera.lookAt(anim.lookX, anim.lookY + vp.yShift * 0.4, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(renderFrame);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  renderFrame();
}

initBarberScene();

window.addEventListener("pointermove", (e) => {
  sceneState.pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
  sceneState.pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
}, { passive: true });

let lenisInstance = null;
function setupScrollCinema() {
  const storyEl = document.getElementById("cinemaStory");
  const chapters = [...document.querySelectorAll(".chapter-scene")];
  const updateHud = (p) => {
    sceneState.scrollProgress = p;
    if (progressFill) progressFill.style.width = `${(p * 100).toFixed(1)}%`;
    const idx = Math.min(CHAPTER_LABELS.length - 1, Math.floor(p * CHAPTER_LABELS.length));
    if (hudChapterText) hudChapterText.textContent = CHAPTER_LABELS[idx];
  };

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    if (window.Lenis) {
      lenisInstance = new window.Lenis({ duration: 1.15, smoothWheel: true });
      lenisInstance.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    }
    window.ScrollTrigger.create({
      trigger: storyEl, start: "top top", end: "bottom bottom", scrub: true,
      onUpdate: (self) => updateHud(self.progress),
    });
    chapters.forEach((ch) => {
      const panel = ch.querySelector(".glass-panel");
      if (!panel) return;
      window.gsap.fromTo(panel, { y: 36, opacity: 0.35 }, {
        y: 0, opacity: 1, duration: 0.85, ease: "power2.out",
        scrollTrigger: { trigger: ch, start: "top 75%", end: "top 30%", scrub: 0.6 },
      });
    });
  } else {
    window.addEventListener("scroll", () => {
      const maxScroll = Math.max(1, storyEl.offsetHeight - window.innerHeight);
      updateHud(Math.max(0, Math.min(1, window.scrollY / maxScroll)));
    }, { passive: true });
  }
}
window.addEventListener("DOMContentLoaded", setupScrollCinema);

let filmRaf = null;
let isPlayingFilm = false;
function stopScrollFilm() {
  if (!isPlayingFilm) return;
  isPlayingFilm = false;
  if (filmRaf) cancelAnimationFrame(filmRaf);
  filmRaf = null;
  playFilmBtn.classList.remove("is-playing");
  playFilmBtn.setAttribute("aria-pressed", "false");
  playFilmBtn.textContent = "▶ Play 14s Scroll Film";
}
function startScrollFilm() {
  const storyEl = document.getElementById("cinemaStory");
  const endTarget = Math.max(400, storyEl.offsetHeight - window.innerHeight);
  const startY = window.scrollY >= endTarget - 40 ? 0 : window.scrollY;
  if (startY === 0) window.scrollTo(0, 0);
  const duration = 14000;
  const startedAt = performance.now();
  isPlayingFilm = true;
  playFilmBtn.classList.add("is-playing");
  playFilmBtn.setAttribute("aria-pressed", "true");
  playFilmBtn.textContent = "❚❚ Pause 3D Film";
  const step = (now) => {
    if (!isPlayingFilm) return;
    const t = Math.min(1, (now - startedAt) / duration);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const nextY = startY + (endTarget - startY) * eased;
    if (lenisInstance) lenisInstance.scrollTo(nextY, { immediate: true });
    else window.scrollTo(0, nextY);
    if (window.ScrollTrigger) window.ScrollTrigger.update();
    if (t < 1) filmRaf = requestAnimationFrame(step);
    else stopScrollFilm();
  };
  filmRaf = requestAnimationFrame(step);
}
playFilmBtn?.addEventListener("click", () => (isPlayingFilm ? stopScrollFilm() : startScrollFilm()));
window.addEventListener("wheel", stopScrollFilm, { passive: true });
window.addEventListener("touchstart", stopScrollFilm, { passive: true });

const rootStyle = document.documentElement.style;
document.querySelectorAll("[data-mood]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.mood;
    const m = MOODS[key];
    if (!m) return;
    rootStyle.setProperty("--aura-accent", m.accent);
    rootStyle.setProperty("--aura-glow", m.glow);
    document.getElementById("moodWord").textContent = m.word;
    document.getElementById("moodDesc").textContent = m.desc;
    if (keyLight) keyLight.color.setHex(m.keyColor);
    if (rimLight) rimLight.color.setHex(m.rimColor);
    if (fillLight) fillLight.color.setHex(m.fillColor);
    if (helixMat) {
      helixMat.map = createBarberHelixTexture(m.stripeColor);
      helixMat.needsUpdate = true;
    }
    document.querySelectorAll("[data-mood]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mood === key)));
  });
});
