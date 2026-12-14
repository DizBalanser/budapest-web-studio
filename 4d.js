import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MOODS = {
  amber: {
    accent: "#e8b85a",
    glow: "rgba(232, 184, 90, 0.28)",
    keyColor: 0xffe4b8,
    rimColor: 0xe8b85a,
    fillColor: 0xc86a32,
    word: "3D Cinema.",
    desc: "Scroll slowly or tap Play 14s Scroll Film below: a live procedural Three.js 3D espresso sculpture orbits, zooms, and explodes into individual architectural layers synced frame-by-frame to your scroll.",
  },
  matcha: {
    accent: "#72d69f",
    glow: "rgba(114, 214, 159, 0.25)",
    keyColor: 0xdfffe9,
    rimColor: 0x72d69f,
    fillColor: 0x2b8c60,
    word: "Botanical 3D.",
    desc: "Switch your venue mood live from espresso roast to sunlit Uji matcha brunch — WebGL studio rim lights, steam sheen, and brand accents morph instantaneously at 60 FPS.",
  },
  velvet: {
    accent: "#e28c6b",
    glow: "rgba(226, 140, 107, 0.26)",
    keyColor: 0xffd5c6,
    rimColor: 0xe28c6b,
    fillColor: 0x7b2c4e,
    word: "Velvet Night.",
    desc: "After dark, shift into intimate espresso-martini and artisan patisserie lighting — captivating evening tourists and funneling table bookings straight to WhatsApp.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · REAL-TIME 3D ORIGIN",
  "02 / 05 · 9-BAR EXTRACTION ZOOM",
  "03 / 05 · EXPLODED 3D DECONSTRUCTION",
  "04 / 05 · OVERHEAD STUDIO MORPH",
  "05 / 05 · MAGNETIC REASSEMBLY",
];

// ---------- HUD + TILT CARDS ----------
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

// ---------- LATTE ROSETTA CANVAS TEXTURE ----------
function createLatteArtTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  const rad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  rad.addColorStop(0, "#b9733b");
  rad.addColorStop(0.68, "#935022");
  rad.addColorStop(0.92, "#4a220c");
  rad.addColorStop(1, "#2a1206");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle crema texture speckles
  for (let i = 0; i < 650; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 2.1 + 0.4;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,220,175,0.08)" : "rgba(40,15,5,0.12)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy milk microfoam rosetta
  ctx.save();
  ctx.translate(256, 268);
  ctx.shadowColor = "rgba(60,25,8,0.35)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "#f7ecdc";

  // Top heart crown
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.bezierCurveTo(-56, -152, -108, -94, -52, -46);
  ctx.bezierCurveTo(-20, -20, 0, -28, 0, -12);
  ctx.bezierCurveTo(0, -28, 20, -20, 52, -46);
  ctx.bezierCurveTo(108, -94, 56, -152, 0, -108);
  ctx.fill();

  // Layered leaves
  const leaves = [
    { y: -12, rx: 92, ry: 22 },
    { y: 26, rx: 78, ry: 19 },
    { y: 62, rx: 60, ry: 16 },
    { y: 94, rx: 40, ry: 13 },
  ];
  for (const lf of leaves) {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * (lf.rx * 0.48), lf.y, lf.rx * 0.56, lf.ry, dir * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Central crema pull streak
  ctx.strokeStyle = "#f7ecdc";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 125);
  ctx.lineTo(0, -126);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ---------- PROCEDURAL 3D SCENE ----------
const canvas = document.getElementById("webgl3d");
const fallbackEl = document.getElementById("webglFallback");

let sceneState = {
  scrollProgress: 0,
  pointerX: 0,
  pointerY: 0,
};

let rimLight = null;
let fillLight = null;
let keyLight = null;

function initThreeScene() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    fallbackEl.hidden = false;
    return null;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  } catch {
    // Proceed with direct lights if PMREM unsupported
  }

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(0, 1.3, 6.2);

  // Studio Lights
  const ambient = new THREE.AmbientLight(0xfff1dc, 0.55);
  scene.add(ambient);

  keyLight = new THREE.DirectionalLight(MOODS.amber.keyColor, 2.4);
  keyLight.position.set(4.5, 6.5, 5.2);
  scene.add(keyLight);

  rimLight = new THREE.PointLight(MOODS.amber.rimColor, 16, 18, 1.5);
  rimLight.position.set(-3.4, 2.6, -2.5);
  scene.add(rimLight);

  fillLight = new THREE.PointLight(MOODS.amber.fillColor, 9, 16, 1.5);
  fillLight.position.set(3.2, -1.6, 2.6);
  scene.add(fillLight);

  // Materials
  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0x161311,
    roughness: 0.24,
    metalness: 0.12,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf1c76e,
    roughness: 0.2,
    metalness: 0.94,
  });
  const cremaMat = new THREE.MeshPhysicalMaterial({
    map: createLatteArtTexture(),
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
  });
  const beanMat = new THREE.MeshPhysicalMaterial({
    color: 0x2c150a,
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: 0.45,
  });

  // Hero Assembly (named groups for clean exploded choreography)
  const heroRig = new THREE.Group();
  scene.add(heroRig);

  const saucerGroup = new THREE.Group();
  const saucerProfile = [
    new THREE.Vector2(0.0, -0.16),
    new THREE.Vector2(0.86, -0.16),
    new THREE.Vector2(1.42, -0.03),
    new THREE.Vector2(1.74, 0.08),
    new THREE.Vector2(1.72, 0.12),
    new THREE.Vector2(1.36, 0.02),
    new THREE.Vector2(0.76, -0.06),
    new THREE.Vector2(0.0, -0.06),
  ];
  const saucerMesh = new THREE.Mesh(new THREE.LatheGeometry(saucerProfile, 64), ceramicMat);
  const saucerRing = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.017, 14, 72), goldMat);
  saucerRing.rotation.x = Math.PI * 0.5;
  saucerRing.position.y = 0.075;
  saucerGroup.add(saucerMesh, saucerRing);
  heroRig.add(saucerGroup);

  const cupBodyGroup = new THREE.Group();
  const cupProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.54, 0.0),
    new THREE.Vector2(0.88, 0.38),
    new THREE.Vector2(1.06, 0.88),
    new THREE.Vector2(1.04, 1.18),
    new THREE.Vector2(0.96, 1.19),
    new THREE.Vector2(0.88, 0.86),
    new THREE.Vector2(0.68, 0.34),
    new THREE.Vector2(0.0, 0.24),
  ];
  const cupMesh = new THREE.Mesh(new THREE.LatheGeometry(cupProfile, 64), ceramicMat);
  const rimCollar = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.026, 16, 72), goldMat);
  rimCollar.rotation.x = Math.PI * 0.5;
  rimCollar.position.y = 1.18;

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.96, 1.0, 0),
    new THREE.Vector3(1.42, 0.96, 0),
    new THREE.Vector3(1.45, 0.45, 0),
    new THREE.Vector3(0.84, 0.34, 0),
  ]);
  const handleMesh = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 28, 0.078, 16, false), ceramicMat);
  cupBodyGroup.add(cupMesh, rimCollar, handleMesh);
  heroRig.add(cupBodyGroup);

  const cremaGroup = new THREE.Group();
  const cremaGeo = new THREE.CylinderGeometry(0.92, 0.88, 0.07, 64);
  const cremaMesh = new THREE.Mesh(cremaGeo, cremaMat);
  cremaMesh.position.y = 1.02;
  cremaGroup.add(cremaMesh);
  heroRig.add(cremaGroup);

  const spoonGroup = new THREE.Group();
  const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 1.55, 16), goldMat);
  stemMesh.position.y = 0.25;
  const bowlGeo = new THREE.SphereGeometry(0.24, 24, 16);
  const bowlMesh = new THREE.Mesh(bowlGeo, goldMat);
  bowlMesh.scale.set(0.75, 0.16, 1.15);
  bowlMesh.position.y = -0.58;
  spoonGroup.add(stemMesh, bowlMesh);
  spoonGroup.position.set(1.52, 0.22, 0.55);
  spoonGroup.rotation.set(Math.PI * 0.48, 0.22, -0.35);
  heroRig.add(spoonGroup);

  // Orbiting 3D Coffee Beans Constellation (twin sculpted halves, zero boxy edges)
  const beansGroup = new THREE.Group();
  const beanGeo = new THREE.SphereGeometry(0.145, 16, 12);
  const beans = [];
  const beanCount = 26;
  for (let i = 0; i < beanCount; i += 1) {
    const beanWrap = new THREE.Group();
    const leftLobe = new THREE.Mesh(beanGeo, beanMat);
    leftLobe.scale.set(0.46, 0.48, 1.14);
    leftLobe.position.x = -0.028;
    const rightLobe = new THREE.Mesh(beanGeo, beanMat);
    rightLobe.scale.set(0.46, 0.48, 1.14);
    rightLobe.position.x = 0.028;
    beanWrap.add(leftLobe, rightLobe);

    const angle = (i / beanCount) * Math.PI * 2;
    const baseRadius = 2.0 + (i % 4) * 0.42;
    const baseY = ((i % 5) - 2) * 0.36;
    beanWrap.position.set(Math.cos(angle) * baseRadius, baseY, Math.sin(angle) * baseRadius);
    beanWrap.rotation.set(i * 0.7, i * 1.1, i * 0.4);
    beansGroup.add(beanWrap);

    beans.push({
      mesh: beanWrap,
      angle,
      baseRadius,
      baseY,
      speed: 0.18 + (i % 5) * 0.045,
      tumbleX: (i % 2 === 0 ? 1 : -1) * (0.4 + (i % 3) * 0.25),
      tumbleY: 0.55 + (i % 4) * 0.18,
    });
  }
  scene.add(beansGroup);

  // Rising Translucent Steam Rings
  const steamGroup = new THREE.Group();
  const steamRings = [];
  for (let i = 0; i < 6; i += 1) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf7e6c4,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.56, 40), ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.userData.phase = i / 6;
    steamGroup.add(ring);
    steamRings.push(ring);
  }
  heroRig.add(steamGroup);

  // Scroll + Responsive Framing Logic
  const animState = {
    camX: 0.9,
    camY: 1.55,
    camZ: 5.9,
    lookX: 0.35,
    lookY: 0.55,
    cupRotY: -0.45,
    cupRotX: 0.12,
    explode: 0,
    beanSpread: 1,
    beanSpeedMul: 1,
    rigY: 0,
  };

  function getResponsiveViewportOffset() {
    const w = window.innerWidth;
    if (w < 960) {
      // Mobile: keep cup centered clearly above bottom glass card
      return { baseScale: 0.8, xShift: 0, yShift: 0.72, camZMul: 1.3 };
    }
    return { baseScale: 1.0, xShift: 0.55, yShift: 0.05, camZMul: 1.0 };
  }

  function applyStageMotion(p) {
    // 0.0 -> 0.22: Origin spotlight
    // 0.22 -> 0.44: 9-Bar extraction close zoom
    // 0.44 -> 0.70: Apple-style Exploded Deconstruction
    // 0.70 -> 0.86: Overhead studio morph
    // 0.86 -> 1.00: Reassembly & fade upward
    const w = window.innerWidth;
    const desktopRight = w >= 960;

    if (p < 0.25) {
      const t = p / 0.25;
      animState.camX = THREE.MathUtils.lerp(desktopRight ? -0.55 : 0, desktopRight ? 0.65 : 0, t);
      animState.camY = THREE.MathUtils.lerp(1.5, 1.35, t);
      animState.camZ = THREE.MathUtils.lerp(5.8, 4.15, t);
      animState.lookX = THREE.MathUtils.lerp(desktopRight ? -0.55 : 0, desktopRight ? 0.4 : 0, t);
      animState.lookY = THREE.MathUtils.lerp(0.55, 0.72, t);
      animState.cupRotX = THREE.MathUtils.lerp(0.08, 0.3, t);
      animState.cupRotY = THREE.MathUtils.lerp(-0.4, 1.1, t);
      animState.explode = 0;
      animState.beanSpread = THREE.MathUtils.lerp(1.05, 0.82, t);
      animState.beanSpeedMul = THREE.MathUtils.lerp(1.0, 2.2, t);
      animState.rigY = 0;
    } else if (p < 0.5) {
      const t = (p - 0.25) / 0.25;
      const smooth = t * t * (3 - 2 * t);
      animState.camX = THREE.MathUtils.lerp(desktopRight ? 0.65 : 0, 0, smooth);
      animState.camY = THREE.MathUtils.lerp(1.35, 1.45, smooth);
      animState.camZ = THREE.MathUtils.lerp(4.15, 6.45, smooth);
      animState.lookX = THREE.MathUtils.lerp(desktopRight ? 0.4 : 0, 0, smooth);
      animState.lookY = THREE.MathUtils.lerp(0.72, 0.62, smooth);
      animState.cupRotX = THREE.MathUtils.lerp(0.3, 0.14, smooth);
      animState.cupRotY = THREE.MathUtils.lerp(1.1, Math.PI * 0.95, smooth);
      animState.explode = smooth;
      animState.beanSpread = THREE.MathUtils.lerp(0.82, 1.32, smooth);
      animState.beanSpeedMul = THREE.MathUtils.lerp(2.2, 1.35, smooth);
      animState.rigY = smooth * 0.46;
    } else if (p < 0.76) {
      const t = (p - 0.5) / 0.26;
      const smooth = t * t * (3 - 2 * t);
      animState.camX = THREE.MathUtils.lerp(0, desktopRight ? -0.4 : 0, smooth);
      animState.camY = THREE.MathUtils.lerp(1.15, 3.65, smooth);
      animState.camZ = THREE.MathUtils.lerp(6.25, 4.35, smooth);
      animState.lookX = THREE.MathUtils.lerp(0, desktopRight ? -0.45 : 0, smooth);
      animState.lookY = THREE.MathUtils.lerp(0.68, 0.8, smooth);
      animState.cupRotX = THREE.MathUtils.lerp(0.14, 0.05, smooth);
      animState.cupRotY = THREE.MathUtils.lerp(Math.PI * 0.95, Math.PI * 1.8, smooth);
      animState.explode = THREE.MathUtils.lerp(1, 0.42, smooth);
      animState.beanSpread = THREE.MathUtils.lerp(1.32, 1.48, smooth);
      animState.beanSpeedMul = 1.65;
      animState.rigY = THREE.MathUtils.lerp(0.18, 0.05, smooth);
    } else {
      const t = (p - 0.76) / 0.24;
      const smooth = t * t * (3 - 2 * t);
      animState.camX = THREE.MathUtils.lerp(desktopRight ? -0.4 : 0, desktopRight ? 0.55 : 0, smooth);
      animState.camY = THREE.MathUtils.lerp(3.65, 1.85, smooth);
      animState.camZ = THREE.MathUtils.lerp(4.35, 6.9, smooth);
      animState.lookX = THREE.MathUtils.lerp(desktopRight ? -0.45 : 0, desktopRight ? 0.45 : 0, smooth);
      animState.lookY = THREE.MathUtils.lerp(0.8, 0.45, smooth);
      animState.cupRotX = 0.08;
      animState.cupRotY = THREE.MathUtils.lerp(Math.PI * 1.8, Math.PI * 2.35, smooth);
      animState.explode = THREE.MathUtils.lerp(0.42, 0, smooth);
      animState.beanSpread = THREE.MathUtils.lerp(1.48, 1.15, smooth);
      animState.beanSpeedMul = 1.0;
      animState.rigY = smooth * 0.65;
    }
  }

  // Smooth render loop
  const clock = new THREE.Clock();
  let prevElapsed = 0;
  function renderFrame() {
    const elapsed = clock.getElapsedTime();
    const dt = Math.min(0.05, Math.max(0.001, elapsed - prevElapsed));
    prevElapsed = elapsed;
    const vp = getResponsiveViewportOffset();

    applyStageMotion(sceneState.scrollProgress);

    // Exploded sub-assembly kinematics
    const ex = animState.explode;
    saucerGroup.position.set(0, -1.05 * ex, 0);
    saucerGroup.rotation.x = 0.22 * ex;

    cupBodyGroup.position.set(-0.42 * ex, 0.05 * ex, 0);
    cupBodyGroup.rotation.z = 0.14 * ex;

    cremaGroup.position.set(0.18 * ex, 1.38 * ex, 0.12 * ex);
    cremaMesh.rotation.y = elapsed * 0.25 + ex * 1.8;

    spoonGroup.position.set(1.52 + 0.95 * ex, 0.22 + 0.85 * ex, 0.55 - 0.35 * ex);
    spoonGroup.rotation.z = -0.35 - 0.45 * ex;

    // Gentle levitation + pointer micro-parallax
    heroRig.scale.setScalar(vp.baseScale);
    heroRig.position.y = vp.yShift + animState.rigY + Math.sin(elapsed * 1.4) * 0.06;
    heroRig.rotation.y = animState.cupRotY + sceneState.pointerX * 0.22 + elapsed * 0.12;
    heroRig.rotation.x = animState.cupRotX + sceneState.pointerY * 0.1;

    // Camera framing
    const targetCamX = animState.camX + vp.xShift * 0.25 + sceneState.pointerX * 0.22;
    const targetCamY = animState.camY - sceneState.pointerY * 0.15;
    const targetCamZ = animState.camZ * vp.camZMul;
    camera.position.x += (targetCamX - camera.position.x) * 0.08;
    camera.position.y += (targetCamY - camera.position.y) * 0.08;
    camera.position.z += (targetCamZ - camera.position.z) * 0.08;
    camera.lookAt(animState.lookX, animState.lookY + vp.yShift * 0.4, 0);

    // Orbiting roasted coffee beans
    for (const b of beans) {
      b.angle += b.speed * animState.beanSpeedMul * dt * 1.8;
      const r = b.baseRadius * animState.beanSpread;
      b.mesh.position.set(
        Math.cos(b.angle) * r,
        b.baseY + Math.sin(elapsed * 1.3 + b.angle) * 0.22 + ex * 0.4,
        Math.sin(b.angle) * r
      );
      b.mesh.rotation.x += b.tumbleX * dt;
      b.mesh.rotation.y += b.tumbleY * dt;
    }

    // Rising steam rings above crema
    steamGroup.position.y = cremaGroup.position.y + 1.05;
    for (const ring of steamRings) {
      const cyc = (elapsed * 0.22 + ring.userData.phase) % 1;
      ring.position.y = cyc * (1.25 + ex * 0.8);
      ring.position.x = Math.sin(cyc * 5 + elapsed) * 0.12;
      const s = 0.5 + cyc * 1.45;
      ring.scale.set(s, s, s);
      ring.material.opacity = Math.sin(cyc * Math.PI) * 0.15;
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
  return { renderer };
}

initThreeScene();

window.addEventListener("pointermove", (e) => {
  sceneState.pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
  sceneState.pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
}, { passive: true });

// ---------- GSAP SCROLLTRIGGER + LENIS CINEMA CHOREOGRAPHY ----------
let lenisInstance = null;

function setupScrollCinema() {
  const storyEl = document.getElementById("cinemaStory");
  const chapters = [...document.querySelectorAll(".chapter-scene")];

  const updateChapterHud = (p) => {
    sceneState.scrollProgress = p;
    if (progressFill) progressFill.style.width = `${(p * 100).toFixed(1)}%`;
    const idx = Math.min(CHAPTER_LABELS.length - 1, Math.floor(p * CHAPTER_LABELS.length));
    if (hudChapterText) hudChapterText.textContent = CHAPTER_LABELS[idx];
  };

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    if (window.Lenis) {
      lenisInstance = new window.Lenis({
        duration: 1.15,
        smoothWheel: true,
      });
      lenisInstance.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    }

    window.ScrollTrigger.create({
      trigger: storyEl,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => updateChapterHud(self.progress),
    });

    chapters.forEach((ch) => {
      const panel = ch.querySelector(".glass-panel");
      if (!panel) return;
      window.gsap.fromTo(
        panel,
        { y: 36, opacity: 0.35 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ch,
            start: "top 75%",
            end: "top 30%",
            scrub: 0.6,
          },
        }
      );
    });
  } else {
    // Fallback scroll progress if GSAP fails
    window.addEventListener("scroll", () => {
      const maxScroll = Math.max(1, storyEl.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      updateChapterHud(p);
    }, { passive: true });
  }
}

window.addEventListener("DOMContentLoaded", setupScrollCinema);

// ---------- AUTO-PLAY 14s SCROLL FILM MODE ----------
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
    if (lenisInstance) {
      lenisInstance.scrollTo(nextY, { immediate: true });
    } else {
      window.scrollTo(0, nextY);
    }
    if (window.ScrollTrigger) window.ScrollTrigger.update();
    if (t < 1) {
      filmRaf = requestAnimationFrame(step);
    } else {
      stopScrollFilm();
    }
  };
  filmRaf = requestAnimationFrame(step);
}

playFilmBtn?.addEventListener("click", () => {
  if (isPlayingFilm) stopScrollFilm();
  else startScrollFilm();
});

window.addEventListener("wheel", stopScrollFilm, { passive: true });
window.addEventListener("touchstart", stopScrollFilm, { passive: true });

// ---------- LIVE 3D STUDIO MOOD SWITCHER ----------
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

    if (rimLight) rimLight.color.setHex(m.rimColor);
    if (fillLight) fillLight.color.setHex(m.fillColor);
    if (keyLight) keyLight.color.setHex(m.keyColor);

    document.querySelectorAll("[data-mood]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.mood === key));
    });
  });
});
