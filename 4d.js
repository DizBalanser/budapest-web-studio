import * as THREE from "three";
import { mount } from "./cinema.js";

const MOODS = {
  amber: {
    accent: "#e8b85a",
    glow: "rgba(232, 184, 90, 0.28)",
    keyColor: 0xffe4b8,
    rimColor: 0xe8b85a,
    fillColor: 0xc86a32,
    word: "3D Cinema.",
    desc: "Follow the pour from dark porcelain to the last leaf of the milk rosetta.",
  },
  matcha: {
    accent: "#72d69f",
    glow: "rgba(114, 214, 159, 0.25)",
    keyColor: 0xdfffe9,
    rimColor: 0x72d69f,
    fillColor: 0x2b8c60,
    word: "Botanical 3D.",
    desc: "Soft green light sets the table for Uji matcha and a slow weekend brunch.",
  },
  velvet: {
    accent: "#e28c6b",
    glow: "rgba(226, 140, 107, 0.26)",
    keyColor: 0xffd5c6,
    rimColor: 0xe28c6b,
    fillColor: 0x7b2c4e,
    word: "Velvet Night.",
    desc: "Warm copper reflections mark the shift from morning coffee to evening cocktails.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · REAL-TIME 3D ORIGIN",
  "02 / 05 · 9-BAR EXTRACTION ZOOM",
  "03 / 05 · EXPLODED 3D DECONSTRUCTION",
  "04 / 05 · OVERHEAD STUDIO MORPH",
  "05 / 05 · MAGNETIC REASSEMBLY",
];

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

function build(scene) {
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
  saucerRing.position.y = 0.098;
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
  bowlMesh.scale.set(0.68, 1.15, 0.16);
  bowlMesh.position.y = -0.58;
  spoonGroup.add(stemMesh, bowlMesh);
  spoonGroup.position.set(1.52, 0.22, 0.55);
  spoonGroup.rotation.set(Math.PI * 0.48, 0.22, -0.35);
  heroRig.add(spoonGroup);

  // Orbiting 3D Coffee Beans Constellation (twin sculpted halves, zero boxy edges)
  const beanGeo = new THREE.SphereGeometry(0.115, 16, 12);
  const beans = [];
  const beanCount = 26;
  const instances = new THREE.InstancedMesh(beanGeo, beanMat, beanCount * 2);
  instances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  instances.frustumCulled = false;
  const lobes = [-.028, .028].map(offset => new THREE.Matrix4()
    .makeScale(.46, .48, 1.14).setPosition(offset, 0, 0));
  const transform = new THREE.Matrix4();
  for (let i = 0; i < beanCount; i++) {
    const beanWrap = new THREE.Object3D();
    const angle = (i / beanCount) * Math.PI * 2;
    const baseRadius = 2.0 + (i % 4) * 0.42;
    const baseY = ((i % 5) - 2) * 0.36;
    beanWrap.position.set(Math.cos(angle) * baseRadius, baseY, Math.sin(angle) * baseRadius);
    beanWrap.rotation.set(i * 0.7, i * 1.1, i * 0.4);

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
  scene.add(instances);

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
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.49, 0.51, 56), ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.userData.phase = i / 6;
    steamGroup.add(ring);
    steamRings.push(ring);
  }
  heroRig.add(steamGroup);

  function animate(ex, elapsed, dt, macro) {
    saucerGroup.position.set(0, -1.05 * ex, 0);
    saucerGroup.rotation.x = 0.22 * ex;

    cupBodyGroup.position.set(-0.42 * ex, 0.05 * ex, 0);
    cupBodyGroup.rotation.z = 0.14 * ex;

    cremaGroup.position.set(0.18 * ex, 1.38 * ex, 0.12 * ex);
    cremaMesh.rotation.y = elapsed * 0.08 + ex * 1.8;

    spoonGroup.position.set(1.14 + .72 * ex, .18 + .85 * ex, .03 - .25 * ex);
    spoonGroup.rotation.z = .14 - .49 * ex;

    // Orbiting roasted coffee beans
    let index = 0;
    for (const b of beans) {
      b.angle += b.speed * (.48 + macro) * dt * 1.8;
      const r = b.baseRadius * (1 + .1 * ex);
      b.mesh.position.set(
        Math.cos(b.angle) * r,
        b.baseY + Math.sin(elapsed * 1.3 + b.angle) * 0.22 + ex * 0.4,
        Math.sin(b.angle) * r
      );
      b.mesh.rotation.x += b.tumbleX * dt;
      b.mesh.rotation.y += b.tumbleY * dt;
      b.mesh.updateMatrix();
      for (const lobe of lobes) {
        instances.setMatrixAt(index++, transform.multiplyMatrices(b.mesh.matrix, lobe));
      }
    }
    instances.instanceMatrix.needsUpdate = true;

    // Rising steam rings above crema
    steamGroup.position.y = cremaGroup.position.y + 1.05;
    for (const ring of steamRings) {
      const cyc = (elapsed * 0.22 + ring.userData.phase) % 1;
      ring.position.y = cyc * (1.25 + ex * 0.8);
      ring.position.x = Math.sin(cyc * 5 + elapsed) * 0.12;
      const s = 0.5 + cyc * 1.45;
      ring.scale.set(s, s, s);
      ring.material.opacity = Math.sin(cyc * Math.PI) * 0.07;
    }
  }

  return { heroRig, animate,
    angle: -.46, pitch: .52, lift: .72, center: .39, shift: .04, width: 5, height: 3.9, open: 1.65
  };
}

mount(MOODS, CHAPTER_LABELS, build);
