import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MOODS = {
  candle: {
    accent: "#dec087",
    glow: "rgba(222, 192, 135, 0.25)",
    keyColor: 0xffdfad,
    rimColor: 0xdec087,
    fillColor: 0x8c4d1f,
    word: "Unveiled.",
    desc: "Inspired by Michelin tasting rooms across Budapest & Copenhagen: as guests scroll, a solid champagne-gold cloche dome levitates above black basalt stoneware, revealing the gilded culinary centerpiece.",
  },
  burgundy: {
    accent: "#df6f80",
    glow: "rgba(223, 111, 128, 0.25)",
    keyColor: 0xffd5dc,
    rimColor: 0xdf6f80,
    fillColor: 0x5c1125,
    word: "In Reserve.",
    desc: "Switch cleanly into vaulted cellar atmosphere — deep ruby reflection bathes the gold dome and crystal tasting centerpiece for sommelier pairings and private cellar dinners.",
  },
  truffle: {
    accent: "#aebed4",
    glow: "rgba(174, 190, 212, 0.22)",
    keyColor: 0xebf2ff,
    rimColor: 0xaebed4,
    fillColor: 0x2c3647,
    word: "After Midnight.",
    desc: "Cool silver moonlight tones shift the mood effortlessly for late digestifs, aged Cognac service, and intimate chef's counter seatings.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · TABLE TERROIR",
  "02 / 05 · CHEF'S TABLE APPROACH",
  "03 / 05 · THE CLOCHE REVEAL",
  "04 / 05 · SOMMELIER CELLAR LIGHT",
  "05 / 05 · PRIVATE TABLE BOOKING",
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

const canvas = document.getElementById("webgl3d");
const fallbackEl = document.getElementById("webglFallback");
const sceneState = { scrollProgress: 0, pointerX: 0, pointerY: 0 };
let keyLight = null;
let rimLight = null;
let fillLight = null;

function initMichelinScene() {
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
  renderer.toneMappingExposure = 1.22;

  const scene = new THREE.Scene();
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  } catch {}

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(0, 1.4, 6.2);

  scene.add(new THREE.AmbientLight(0xfff0db, 0.5));
  keyLight = new THREE.DirectionalLight(MOODS.candle.keyColor, 2.3);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  rimLight = new THREE.PointLight(MOODS.candle.rimColor, 18, 20, 1.4);
  rimLight.position.set(-3.2, 2.8, -2.2);
  scene.add(rimLight);

  fillLight = new THREE.PointLight(MOODS.candle.fillColor, 10, 18, 1.4);
  fillLight.position.set(3.4, -1.2, 2.5);
  scene.add(fillLight);

  const basaltMat = new THREE.MeshPhysicalMaterial({ color: 0x151312, roughness: 0.42, metalness: 0.12, clearcoat: 0.35 });
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0c0b, roughness: 0.2, metalness: 0.2, clearcoat: 0.75 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xebcb86, roughness: 0.18, metalness: 0.96 });
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xf4cf87, roughness: 0.12, metalness: 0.55, clearcoat: 1.0 });

  const heroRig = new THREE.Group();
  scene.add(heroRig);

  // Layer 3: Sculpted Basalt Pedestal & Plate
  const pedestalGroup = new THREE.Group();
  const plinthProfile = [
    new THREE.Vector2(0, -0.35),
    new THREE.Vector2(1.42, -0.35),
    new THREE.Vector2(1.48, -0.22),
    new THREE.Vector2(1.22, -0.14),
    new THREE.Vector2(1.75, 0.02),
    new THREE.Vector2(1.78, 0.08),
    new THREE.Vector2(1.35, 0.04),
    new THREE.Vector2(0.85, -0.02),
    new THREE.Vector2(0, -0.02),
  ];
  pedestalGroup.add(new THREE.Mesh(new THREE.LatheGeometry(plinthProfile, 64), basaltMat));
  const platterRim = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.018, 14, 72), goldMat);
  platterRim.rotation.x = Math.PI * 0.5;
  platterRim.position.y = 0.06;
  const innerPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.05, 0.07, 64), plateMat);
  innerPlate.position.y = 0.03;
  pedestalGroup.add(platterRim, innerPlate);
  heroRig.add(pedestalGroup);

  // Layer 2: Gilded Culinary Sphere + Orbital Rings
  const coreGroup = new THREE.Group();
  const pearlMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), pearlMat);
  pearlMesh.scale.set(1.15, 0.78, 1.15);
  pearlMesh.position.y = 0.36;
  const orbitRingA = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.014, 14, 72), goldMat);
  orbitRingA.rotation.set(Math.PI * 0.38, 0.3, 0);
  orbitRingA.position.y = 0.42;
  const orbitRingB = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.01, 14, 72), goldMat);
  orbitRingB.rotation.set(-Math.PI * 0.42, -0.4, 0.2);
  orbitRingB.position.y = 0.42;
  coreGroup.add(pearlMesh, orbitRingA, orbitRingB);
  heroRig.add(coreGroup);

  // Layer 1: Hammered Gold Cloche Dome
  const clocheGroup = new THREE.Group();
  const clochePts = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const angle = t * Math.PI * 0.5;
    const r = Math.cos(angle) * 1.24;
    const y = Math.sin(angle) * 1.18 + 0.07;
    clochePts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const clocheDome = new THREE.Mesh(new THREE.LatheGeometry(clochePts, 64), goldMat);
  const clocheSkirt = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.035, 16, 72), goldMat);
  clocheSkirt.rotation.x = Math.PI * 0.5;
  clocheSkirt.position.y = 0.07;
  const finialStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.14, 24), goldMat);
  finialStem.position.y = 1.28;
  const finialKnob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 28, 20), goldMat);
  finialKnob.position.y = 1.41;
  clocheGroup.add(clocheDome, clocheSkirt, finialStem, finialKnob);
  heroRig.add(clocheGroup);

  // Candlelight embers
  const sparksGroup = new THREE.Group();
  const sparkGeo = new THREE.SphereGeometry(0.038, 12, 10);
  const sparks = [];
  for (let i = 0; i < 24; i += 1) {
    const m = new THREE.Mesh(sparkGeo, goldMat);
    const angle = (i / 24) * Math.PI * 2;
    const radius = 2.0 + (i % 4) * 0.45;
    const baseY = ((i % 6) - 2.5) * 0.35;
    sparksGroup.add(m);
    sparks.push({ mesh: m, angle, radius, baseY, speed: 0.14 + (i % 4) * 0.05 });
  }
  scene.add(sparksGroup);

  const anim = { camX: 0, camY: 1.5, camZ: 5.9, lookX: 0, lookY: 0.55, explode: 0, rotY: -0.35, rigY: 0 };

  function getViewportFraming() {
    if (window.innerWidth < 960) return { scale: 0.68, yShift: 0.32, xShift: 0, camZMul: 1.44 };
    return { scale: 0.92, yShift: -0.05, xShift: 0.55, camZMul: 1.04 };
  }

  function applyStageMotion(p) {
    const desktopRight = window.innerWidth >= 960;
    if (p < 0.25) {
      const t = p / 0.25;
      anim.camX = THREE.MathUtils.lerp(desktopRight ? -0.5 : 0, desktopRight ? 0.6 : 0, t);
      anim.camY = THREE.MathUtils.lerp(1.45, 1.25, t);
      anim.camZ = THREE.MathUtils.lerp(5.8, 4.35, t);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? -0.45 : 0, desktopRight ? 0.35 : 0, t);
      anim.lookY = 0.62;
      anim.rotY = THREE.MathUtils.lerp(-0.35, 0.9, t);
      anim.explode = t * 0.15;
      anim.rigY = 0;
    } else if (p < 0.52) {
      const t = (p - 0.25) / 0.27;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(desktopRight ? 0.6 : 0, 0, sm);
      anim.camY = THREE.MathUtils.lerp(1.25, 1.55, sm);
      anim.camZ = THREE.MathUtils.lerp(4.35, 7.65, sm);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? 0.35 : 0, 0, sm);
      anim.lookY = 0.62;
      anim.rotY = THREE.MathUtils.lerp(0.9, Math.PI * 1.1, sm);
      anim.explode = THREE.MathUtils.lerp(0.15, 1.0, sm);
      anim.rigY = sm * 0.12;
    } else if (p < 0.78) {
      const t = (p - 0.52) / 0.26;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(0, desktopRight ? -0.45 : 0, sm);
      anim.camY = THREE.MathUtils.lerp(1.48, 3.45, sm);
      anim.camZ = THREE.MathUtils.lerp(6.5, 4.65, sm);
      anim.lookX = THREE.MathUtils.lerp(0, desktopRight ? -0.4 : 0, sm);
      anim.lookY = 0.7;
      anim.rotY = THREE.MathUtils.lerp(Math.PI * 1.1, Math.PI * 1.9, sm);
      anim.explode = THREE.MathUtils.lerp(1.0, 0.55, sm);
      anim.rigY = THREE.MathUtils.lerp(0.35, 0.1, sm);
    } else {
      const t = (p - 0.78) / 0.22;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(desktopRight ? -0.45 : 0, desktopRight ? 0.55 : 0, sm);
      anim.camY = THREE.MathUtils.lerp(3.45, 1.75, sm);
      anim.camZ = THREE.MathUtils.lerp(4.65, 6.8, sm);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? -0.4 : 0, desktopRight ? 0.4 : 0, sm);
      anim.lookY = 0.5;
      anim.rotY = THREE.MathUtils.lerp(Math.PI * 1.9, Math.PI * 2.4, sm);
      anim.explode = THREE.MathUtils.lerp(0.55, 0, sm);
      anim.rigY = sm * 0.55;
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
    pedestalGroup.position.y = -0.68 * ex;
    coreGroup.position.y = 0.24 * ex;
    orbitRingA.rotation.z = elapsed * 0.7 + ex * 1.5;
    orbitRingB.rotation.y = -elapsed * 0.55;
    clocheGroup.position.set(0, 1.18 * ex, 0);
    clocheGroup.rotation.z = -0.14 * ex;

    heroRig.scale.setScalar(vp.scale);
    heroRig.position.y = vp.yShift + anim.rigY + Math.sin(elapsed * 1.2) * 0.05;
    heroRig.rotation.y = anim.rotY + sceneState.pointerX * 0.2 + elapsed * 0.1;
    heroRig.rotation.x = sceneState.pointerY * 0.08;

    camera.position.x += (anim.camX + vp.xShift * 0.2 + sceneState.pointerX * 0.2 - camera.position.x) * 0.08;
    camera.position.y += (anim.camY - sceneState.pointerY * 0.14 - camera.position.y) * 0.08;
    camera.position.z += (anim.camZ * vp.camZMul - camera.position.z) * 0.08;
    camera.lookAt(anim.lookX, anim.lookY + vp.yShift * 0.4, 0);

    for (const s of sparks) {
      s.angle += s.speed * dt * 1.5;
      const r = s.radius * (1 + ex * 0.28);
      s.mesh.position.set(Math.cos(s.angle) * r, s.baseY + Math.sin(elapsed * 1.4 + s.angle) * 0.25, Math.sin(s.angle) * r);
    }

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

initMichelinScene();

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
    document.querySelectorAll("[data-mood]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mood === key)));
  });
});
