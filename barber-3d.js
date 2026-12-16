import * as THREE from "three";
import { mount } from "./cinema.js";

const MOODS = {
  brass: {
    accent: "#d8a752",
    glow: "rgba(216, 167, 82, 0.25)",
    keyColor: 0xffe4b8,
    rimColor: 0xd8a752,
    fillColor: 0x7c481c,
    stripeColor: "#d8a752",
    word: "Brass Precision.",
    desc: "Turn the brass pole, explore signature cuts and see prices before you book.",
  },
  crimson: {
    accent: "#df5858",
    glow: "rgba(223, 88, 88, 0.26)",
    keyColor: 0xffdcdc,
    rimColor: 0xdf5858,
    fillColor: 0x264b8c,
    stripeColor: "#c82d32",
    word: "Classic Heritage.",
    desc: "Heritage red and ivory stripes recall the barbershops of the Grand Boulevard.",
  },
  chrome: {
    accent: "#b8cde0",
    glow: "rgba(184, 205, 224, 0.24)",
    keyColor: 0xedf6ff,
    rimColor: 0xb8cde0,
    fillColor: 0x35495e,
    stripeColor: "#c6d6e6",
    word: "Stealth Steel.",
    desc: "Cool chrome and slate reflections give the traditional pole a sharper profile.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · HERITAGE SALON",
  "02 / 05 · MICRO-PRECISION ZOOM",
  "03 / 05 · 3D ARCHITECTURAL EXPLODE",
  "04 / 05 · CUSTOM BRAND LIGHTING",
  "05 / 05 · SALONIC & WALK-IN FUNNEL",
];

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

function build(scene) {
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe6be6e, roughness: 0.18, metalness: 0.96 });
  const darkMetalMat = new THREE.MeshPhysicalMaterial({ color: 0x151312, roughness: 0.25, metalness: 0.65, clearcoat: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: 0.13,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const helixMat = new THREE.MeshPhysicalMaterial({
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

  for (const y of [-1.025, 1.025]) {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(.56, .013, 8, 72), brassMat);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = y;
    glassSleeve.add(lip);
  }

  function relight(mood) {
    helixMat.map.dispose();
    helixMat.map = createBarberHelixTexture(mood.stripeColor);
    brassMat.color.set(mood === MOODS.chrome ? 0xb9cddd : 0xe6be6e);
  }
  function animate(ex, elapsed, dt, macro) {
    crownGroup.position.y = 0.68 * ex;
    baseGroup.position.y = -.72 * ex;
    glassSleeve.position.set(-.72 * ex, 0.08, 0.25 * ex);
    helixCore.position.set(.57 * ex, 0.08, -0.1 * ex);
    helixCore.rotation.y += (.55 + macro + ex) * dt;

    gyroA.scale.setScalar(1 + 0.32 * ex);
    gyroB.scale.setScalar(1 + 0.4 * ex);
    gyroA.rotation.y = elapsed * 0.65;
    gyroB.rotation.y = -elapsed * 0.45;
  }

  return { heroRig, animate, relight,
    angle: -.12, pitch: .17, lift: .48, center: .3, shift: 0, width: 3.65, height: 4.45, open: 1.65
  };
}

mount(MOODS, CHAPTER_LABELS, build);
