import * as THREE from "three";
import { mount } from "./cinema.js";

const MOODS = {
  ember: {
    accent: "#e58e42",
    glow: "rgba(229, 142, 66, 0.28)",
    keyColor: 0xffd7b0,
    rimColor: 0xe58e42,
    fillColor: 0xaa2e0c,
    emberColor: 0xff4d14,
    word: "Copper Craft.",
    desc: "Scroll from the copper canopy to the oak embers, then explore the grill menu.",
  },
  bosphorus: {
    accent: "#e8c166",
    glow: "rgba(232, 193, 102, 0.26)",
    keyColor: 0xffe9bd,
    rimColor: 0xe8c166,
    fillColor: 0x1e606e,
    emberColor: 0xff7b1c,
    word: "Bosphorus Gold.",
    desc: "Brass catches the light against cool reflections inspired by the Bosphorus.",
  },
  midnight: {
    accent: "#e26a5a",
    glow: "rgba(226, 106, 90, 0.26)",
    keyColor: 0xffcfc8,
    rimColor: 0xe26a5a,
    fillColor: 0x5c1824,
    emberColor: 0xff3010,
    word: "Late Ocakbaşı.",
    desc: "A deep red glow brings late-night service on Nagykörút into focus.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · OAK MANGAL HEARTH",
  "02 / 05 · EMBER CORE ZOOM",
  "03 / 05 · 3D MANGAL DECONSTRUCTION",
  "04 / 05 · TOURIST & GROUP TABLES",
  "05 / 05 · TRILINGUAL TURKISH CONVERSION",
];

function build(scene) {
  const copperMat = new THREE.MeshStandardMaterial({ flatShading: true, color: 0xc97340, roughness: 0.24, metalness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xebc16c, roughness: 0.2, metalness: 0.94 });
  const ironMat = new THREE.MeshPhysicalMaterial({ color: 0x161414, roughness: 0.45, metalness: 0.6, clearcoat: 0.3 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd9dee4, roughness: 0.18, metalness: 0.96 });
  const meatMat = new THREE.MeshPhysicalMaterial({ color: 0x6f2a14, roughness: 0.36, metalness: 0.05, clearcoat: 0.55 });
  const emberMat = new THREE.MeshStandardMaterial({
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
  hoodTrim.rotation.z = 0;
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
  rim.rotation.z = 0;
  rim.position.y = -0.1;
  const emberBed = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.12, 0.12, 24), emberMat);
  emberBed.position.y = -0.14;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 0.45, 8), ironMat);
  pedestal.position.y = -0.8;
  brazierGroup.add(trough, rim, emberBed, pedestal);
  heroRig.add(brazierGroup);

  // Rising Ember Sparks & Smoke Rings
  const sparksGroup = new THREE.Group();
  const sparkGeo = new THREE.SphereGeometry(0.022, 10, 8);
  const sparks = [];
  for (let i = 0; i < 24; i += 1) {
    const sp = new THREE.Mesh(sparkGeo, emberMat);
    const angle = (i / 24) * Math.PI * 2;
    const radius = 0.8 + (i % 4) * 0.45;
    sparksGroup.add(sp);
    sparks.push({ mesh: sp, angle, radius, phase: i / 24 });
  }
  heroRig.add(sparksGroup);

  const fire = new THREE.PointLight(0xff5115, 2.4, 3);
  fire.position.y = .32;
  brazierGroup.add(fire);
  const coal = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.15), ironMat, 64);
  const lump = new THREE.Object3D();
  for (let i = 0; i < 64; i++) {
    const r = Math.sqrt(i / 64);
    lump.position.set(r * Math.cos(i * 2.4), -.055, r * Math.sin(i * 2.4));
    lump.rotation.y = i;
    lump.scale.set(1, .42, .85);
    lump.updateMatrix();
    coal.setMatrixAt(i, lump.matrix);
  }
  brazierGroup.add(coal);

  function relight(mood) { emberMat.emissive.setHex(mood.emberColor); }
  function animate(ex, elapsed, dt, macro) {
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
  }

  return { heroRig, animate, relight,
    angle: .38, pitch: .22, lift: .58, center: .54, shift: .1, width: 4.3, height: 4.55, open: 1.85
  };
}

mount(MOODS, CHAPTER_LABELS, build);
