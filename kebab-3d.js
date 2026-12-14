import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MOODS = {
  ember: {
    accent: "#e58e42",
    glow: "rgba(229, 142, 66, 0.28)",
    keyColor: 0xffd7b0,
    rimColor: 0xe58e42,
    fillColor: 0xaa2e0c,
    emberColor: 0xff4d14,
    word: "Copper Craft.",
    desc: "Turn a neighborhood Turkish kebab & grill house into an unforgettable Budapest dining destination: scroll to explode the hammered-copper Mangal brazier, glowing embers, and hand-forged steel skewers.",
  },
  bosphorus: {
    accent: "#e8c166",
    glow: "rgba(232, 193, 102, 0.26)",
    keyColor: 0xffe9bd,
    rimColor: 0xe8c166,
    fillColor: 0x1e606e,
    emberColor: 0xff7b1c,
    word: "Bosphorus Gold.",
    desc: "Switch cleanly into Bosphorus turquoise & brass contrast — warm Turkish hospitality bathed in Aegean evening reflections.",
  },
  midnight: {
    accent: "#e26a5a",
    glow: "rgba(226, 106, 90, 0.26)",
    keyColor: 0xffcfc8,
    rimColor: 0xe26a5a,
    fillColor: 0x5c1824,
    emberColor: 0xff3010,
    word: "Late Ocakbaşı.",
    desc: "After 22:00 along Nagykörút, spotlight sizzling oak embers and late-night table reservations built for hungry tourists.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · OAK MANGAL HEARTH",
  "02 / 05 · EMBER CORE ZOOM",
  "03 / 05 · 3D MANGAL DECONSTRUCTION",
  "04 / 05 · TOURIST & GROUP TABLES",
  "05 / 05 · TRILINGUAL TURKISH CONVERSION",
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
let emberMat = null;

function initMangalScene() {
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
  camera.position.set(0, 1.4, 6.2);

  scene.add(new THREE.AmbientLight(0xffe9d4, 0.48));
  keyLight = new THREE.DirectionalLight(MOODS.ember.keyColor, 2.2);
  keyLight.position.set(4.2, 6, 5);
  scene.add(keyLight);

  rimLight = new THREE.PointLight(MOODS.ember.rimColor, 18, 20, 1.4);
  rimLight.position.set(-3.2, 2.5, -2.2);
  scene.add(rimLight);

  fillLight = new THREE.PointLight(MOODS.ember.fillColor, 13, 16, 1.4);
  fillLight.position.set(0, -0.6, 1.8);
  scene.add(fillLight);

  const copperMat = new THREE.MeshStandardMaterial({ color: 0xc97340, roughness: 0.24, metalness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xebc16c, roughness: 0.2, metalness: 0.94 });
  const ironMat = new THREE.MeshPhysicalMaterial({ color: 0x161414, roughness: 0.45, metalness: 0.6, clearcoat: 0.3 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd9dee4, roughness: 0.18, metalness: 0.96 });
  const meatMat = new THREE.MeshPhysicalMaterial({ color: 0x6f2a14, roughness: 0.36, metalness: 0.05, clearcoat: 0.55 });
  emberMat = new THREE.MeshStandardMaterial({
    color: 0x2b0b04,
    emissive: MOODS.ember.emberColor,
    emissiveIntensity: 1.8,
    roughness: 0.65,
  });

  const heroRig = new THREE.Group();
  scene.add(heroRig);

  // Layer 1: Hammered Copper Chimney Canopy
  const hoodGroup = new THREE.Group();
  const hoodCone = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 1.38, 0.95, 8), copperMat);
  hoodCone.position.y = 1.15;
  const chimneyPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 0.68, 16), copperMat);
  chimneyPipe.position.y = 1.92;
  const hoodTrim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.032, 12, 8), brassMat);
  hoodTrim.rotation.x = Math.PI * 0.5;
  hoodTrim.rotation.z = Math.PI * 0.125;
  hoodTrim.position.y = 0.68;
  hoodGroup.add(hoodCone, chimneyPipe, hoodTrim);
  heroRig.add(hoodGroup);

  // Layer 2: Forged Steel Adana Skewers
  const skewersGroup = new THREE.Group();
  const skewers = [];
  for (let i = -2; i <= 2; i += 1) {
    const sk = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.016, 2.35), steelMat);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.42, 12), brassMat);
    handle.rotation.x = Math.PI * 0.5;
    handle.position.z = 1.32;
    sk.add(blade, handle);

    // Sculpted spiced kebab ribbon / medallions along blade
    for (let k = -2; k <= 2; k += 1) {
      const piece = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), meatMat);
      piece.scale.set(0.95, 0.58, 1.45);
      piece.position.z = k * 0.32;
      sk.add(piece);
    }

    sk.position.set(i * 0.34, 0.14, 0);
    skewersGroup.add(sk);
    skewers.push({ group: sk, offsetIndex: i });
  }
  heroRig.add(skewersGroup);

  // Layer 3: Cast-Iron Mangal Hearth & Glowing Oak Embers
  const brazierGroup = new THREE.Group();
  const trough = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.05, 0.52, 8), ironMat);
  trough.position.y = -0.35;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.036, 12, 8), brassMat);
  rim.rotation.x = Math.PI * 0.5;
  rim.rotation.z = Math.PI * 0.125;
  rim.position.y = -0.1;
  const emberBed = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.12, 0.12, 24), emberMat);
  emberBed.position.y = -0.14;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 0.45, 8), ironMat);
  pedestal.position.y = -0.8;
  brazierGroup.add(trough, rim, emberBed, pedestal);
  heroRig.add(brazierGroup);

  // Rising Ember Sparks & Smoke Rings
  const sparksGroup = new THREE.Group();
  const sparkGeo = new THREE.SphereGeometry(0.04, 10, 8);
  const sparks = [];
  for (let i = 0; i < 24; i += 1) {
    const sp = new THREE.Mesh(sparkGeo, emberMat);
    const angle = (i / 24) * Math.PI * 2;
    const radius = 0.8 + (i % 4) * 0.45;
    sparksGroup.add(sp);
    sparks.push({ mesh: sp, angle, radius, phase: i / 24 });
  }
  heroRig.add(sparksGroup);

  const anim = { camX: 0, camY: 1.4, camZ: 6.2, lookX: 0, lookY: 0.35, explode: 0, rotY: -0.35, rigY: 0 };

  function getViewportFraming() {
    if (window.innerWidth < 960) return { scale: 0.64, yShift: 0.34, xShift: 0, camZMul: 1.44 };
    return { scale: 0.88, yShift: -0.05, xShift: 0.55, camZMul: 1.06 };
  }

  function applyStageMotion(p) {
    const desktopRight = window.innerWidth >= 960;
    if (p < 0.25) {
      const t = p / 0.25;
      anim.camX = THREE.MathUtils.lerp(desktopRight ? -0.5 : 0, desktopRight ? 0.55 : 0, t);
      anim.camY = THREE.MathUtils.lerp(1.4, 1.05, t);
      anim.camZ = THREE.MathUtils.lerp(6.1, 4.45, t);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? -0.45 : 0, desktopRight ? 0.35 : 0, t);
      anim.lookY = 0.35;
      anim.rotY = THREE.MathUtils.lerp(-0.35, 0.85, t);
      anim.explode = t * 0.14;
      anim.rigY = 0;
    } else if (p < 0.52) {
      const t = (p - 0.25) / 0.27;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(desktopRight ? 0.55 : 0, 0, sm);
      anim.camY = THREE.MathUtils.lerp(1.05, 1.38, sm);
      anim.camZ = THREE.MathUtils.lerp(4.45, 7.65, sm);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? 0.35 : 0, 0, sm);
      anim.lookY = 0.35;
      anim.rotY = THREE.MathUtils.lerp(0.85, Math.PI * 1.15, sm);
      anim.explode = THREE.MathUtils.lerp(0.14, 1.0, sm);
      anim.rigY = sm * 0.08;
    } else if (p < 0.78) {
      const t = (p - 0.52) / 0.26;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(0, desktopRight ? -0.45 : 0, sm);
      anim.camY = THREE.MathUtils.lerp(1.28, 3.25, sm);
      anim.camZ = THREE.MathUtils.lerp(6.75, 4.85, sm);
      anim.lookX = THREE.MathUtils.lerp(0, desktopRight ? -0.4 : 0, sm);
      anim.lookY = 0.35;
      anim.rotY = THREE.MathUtils.lerp(Math.PI * 1.15, Math.PI * 1.9, sm);
      anim.explode = THREE.MathUtils.lerp(1.0, 0.5, sm);
      anim.rigY = 0.15;
    } else {
      const t = (p - 0.78) / 0.22;
      const sm = t * t * (3 - 2 * t);
      anim.camX = THREE.MathUtils.lerp(desktopRight ? -0.45 : 0, desktopRight ? 0.55 : 0, sm);
      anim.camY = THREE.MathUtils.lerp(3.25, 1.65, sm);
      anim.camZ = THREE.MathUtils.lerp(4.85, 6.85, sm);
      anim.lookX = THREE.MathUtils.lerp(desktopRight ? -0.4 : 0, desktopRight ? 0.4 : 0, sm);
      anim.lookY = 0.25;
      anim.explode = THREE.MathUtils.lerp(0.5, 0, sm);
      anim.rigY = sm * 0.45;
    }
  }

  const clock = new THREE.Clock();
  function renderFrame() {
    const elapsed = clock.getElapsedTime();
    const vp = getViewportFraming();
    applyStageMotion(sceneState.scrollProgress);

    const ex = anim.explode;
    hoodGroup.position.y = 0.85 * ex;
    brazierGroup.position.y = -0.68 * ex;

    emberMat.emissiveIntensity = 1.5 + Math.sin(elapsed * 4.2) * 0.4;

    for (const sk of skewers) {
      sk.group.position.x = sk.offsetIndex * (0.34 + 0.24 * ex);
      sk.group.position.y = 0.14 + (0.28 + Math.abs(sk.offsetIndex) * 0.12) * ex + Math.sin(elapsed * 2 + sk.offsetIndex) * 0.025;
      sk.group.rotation.z = sk.offsetIndex * 0.08 * ex;
    }

    for (const sp of sparks) {
      const cyc = (elapsed * 0.35 + sp.phase) % 1;
      sp.mesh.position.set(
        Math.cos(sp.angle + elapsed * 0.4) * (sp.radius * (0.7 + cyc * 0.5)),
        -0.1 + cyc * 2.2,
        Math.sin(sp.angle + elapsed * 0.4) * (sp.radius * (0.7 + cyc * 0.5))
      );
      sp.mesh.scale.setScalar(Math.max(0.15, 1 - cyc));
    }

    heroRig.scale.setScalar(vp.scale);
    heroRig.position.y = vp.yShift + anim.rigY + Math.sin(elapsed * 1.2) * 0.04;
    heroRig.rotation.y = anim.rotY + sceneState.pointerX * 0.2 + elapsed * 0.1;
    heroRig.rotation.x = sceneState.pointerY * 0.08;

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

initMangalScene();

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
    if (emberMat) emberMat.emissive.setHex(m.emberColor);
    document.querySelectorAll("[data-mood]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mood === key)));
  });
});
