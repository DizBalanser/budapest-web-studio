import * as THREE from "three";
import { mount } from "./cinema.js";

const MOODS = {
  candle: {
    accent: "#dec087",
    glow: "rgba(222, 192, 135, 0.25)",
    keyColor: 0xffdfad,
    rimColor: 0xdec087,
    fillColor: 0x8c4d1f,
    word: "Unveiled.",
    desc: "Scroll to lift the gold cloche and discover a five-act tasting menu in Budapest.",
  },
  burgundy: {
    accent: "#df6f80",
    glow: "rgba(223, 111, 128, 0.25)",
    keyColor: 0xffd5dc,
    rimColor: 0xdf6f80,
    fillColor: 0x5c1125,
    word: "In Reserve.",
    desc: "A wash of burgundy warms the gold as the evening moves to the wine cellar.",
  },
  truffle: {
    accent: "#aebed4",
    glow: "rgba(174, 190, 212, 0.22)",
    keyColor: 0xebf2ff,
    rimColor: 0xaebed4,
    fillColor: 0x2c3647,
    word: "After Midnight.",
    desc: "Silver light catches the dome for the final pour at the chef’s counter.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · TABLE TERROIR",
  "02 / 05 · CHEF'S TABLE APPROACH",
  "03 / 05 · THE CLOCHE REVEAL",
  "04 / 05 · SOMMELIER CELLAR LIGHT",
  "05 / 05 · PRIVATE TABLE BOOKING",
];

function build(scene) {
  const basaltMat = new THREE.MeshPhysicalMaterial({ color: 0x151312, roughness: 0.42, metalness: 0.12, clearcoat: 0.35 });
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0c0b, roughness: 0.2, metalness: 0.2, clearcoat: 0.75 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd3a354, side: THREE.DoubleSide, roughness: 0.26, metalness: 0.96 });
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
  const platterRim = new THREE.Mesh(new THREE.TorusGeometry(1.775, 0.018, 14, 72), goldMat);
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
  const clocheDome = new THREE.Mesh(new THREE.LatheGeometry(clochePts, 128), goldMat);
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
  const sparkGeo = new THREE.SphereGeometry(0.019, 12, 10);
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

  // Fine turned bands at the lip and finial.
  for (const y of [.15, .19, 1.205]) {
    const radius = 1.24 * Math.sqrt(1 - ((y - .07) / 1.18) ** 2);
    const band = new THREE.Mesh(new THREE.TorusGeometry(radius, .009, 8, 112), pearlMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    clocheGroup.add(band);
  }

  function animate(ex, elapsed, dt, macro) {
    pedestalGroup.position.y = -0.68 * ex;
    coreGroup.position.y = 0.24 * ex;
    orbitRingA.rotation.z = elapsed * 0.7 + ex * 1.5;
    orbitRingB.rotation.z = -elapsed * 0.55;
    clocheGroup.position.set(0, 1.34 * ex, 0);
    clocheGroup.rotation.z = -0.14 * ex;

    for (const s of sparks) {
      s.angle += s.speed * dt * 1.5;
      const r = s.radius * (1 + ex * 0.28);
      s.mesh.position.set(Math.cos(s.angle) * r, s.baseY + Math.sin(elapsed * 1.4 + s.angle) * 0.25, Math.sin(s.angle) * r);
    }
  }

  return { heroRig, animate,
    angle: .05, pitch: .32, lift: .62, center: .5, shift: .34, width: 4.65, height: 3.5, open: 1.65
  };
}

mount(MOODS, CHAPTER_LABELS, build);
