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

function createPolarReliefGeometry(radius, radialSegs = 40, angularSegs = 84, domeHeight = 0.14) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r <= radialSegs; r += 1) {
    const rn = r / radialSegs;
    const rad = rn * radius;
    const baseY = Math.cos(rn * Math.PI * 0.5) * domeHeight;
    for (let a = 0; a <= angularSegs; a += 1) {
      const theta = (a / angularSegs) * Math.PI * 2;
      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad;
      positions.push(x, baseY, z);
      uvs.push(0.5 + 0.48 * rn * Math.cos(theta), 0.5 - 0.48 * rn * Math.sin(theta));
    }
  }

  const stride = angularSegs + 1;
  for (let r = 0; r < radialSegs; r += 1) {
    for (let a = 0; a < angularSegs; a += 1) {
      const i0 = r * stride + a;
      const i1 = i0 + 1;
      const i2 = i0 + stride;
      const i3 = i2 + 1;
      indices.push(i0, i1, i2, i1, i3, i2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createPhotorealDish(loader, url, radius, domeHeight, reliefAmp, rimMat) {
  const group = new THREE.Group();
  const geo = createPolarReliefGeometry(radius, 40, 84, domeHeight);

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.46,
    clearcoatRoughness: 0.22,
  });

  const tex = loader.load(url, loaded => {
    const img = loaded.image;
    if (!img) return;
    try {
      const size = 128;
      const cv = document.createElement("canvas");
      cv.width = size;
      cv.height = size;
      const ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);
      const px = ctx.getImageData(0, 0, size, size).data;

      const bumpBytes = new Uint8Array(size * size);
      for (let i = 0; i < bumpBytes.length; i += 1) {
        const lum = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
        bumpBytes[i] = Math.round(lum * 255);
      }
      const bump = new THREE.DataTexture(bumpBytes, size, size, THREE.RedFormat);
      bump.wrapS = bump.wrapT = THREE.ClampToEdgeWrapping;
      bump.needsUpdate = true;
      mat.bumpMap = bump;
      mat.bumpScale = 0.028;
      mat.needsUpdate = true;

      // Sculpt gentle 3D surface relief matching photo highlights & culinary textures
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i += 1) {
        const u = Math.min(size - 1, Math.max(0, Math.round(uv.getX(i) * (size - 1))));
        const v = Math.min(size - 1, Math.max(0, Math.round((1 - uv.getY(i)) * (size - 1))));
        const val = bumpBytes[v * size + u] / 255;
        const dx = pos.getX(i) / radius;
        const dz = pos.getZ(i) / radius;
        const edgeFade = Math.max(0, 1 - (dx * dx + dz * dz));
        pos.setY(i, pos.getY(i) + val * reliefAmp * edgeFade);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    } catch {
      // Texture renders cleanly even without canvas pixel sampling
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  mat.map = tex;

  const foodMesh = new THREE.Mesh(geo, mat);
  group.add(foodMesh);

  if (rimMat) {
    const porcelainBase = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.06, radius * 0.96, 0.045, 72),
      new THREE.MeshPhysicalMaterial({ color: 0x161413, roughness: 0.22, metalness: 0.1, clearcoat: 0.7 })
    );
    porcelainBase.position.y = -0.024;
    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.03, 0.016, 12, 72), rimMat);
    goldRim.rotation.x = Math.PI * 0.5;
    goldRim.position.y = 0.002;
    group.add(porcelainBase, goldRim);
  }
  return group;
}

function createSteamTexture() {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, "rgba(255, 244, 224, 0.55)");
  g.addColorStop(0.5, "rgba(255, 238, 210, 0.18)");
  g.addColorStop(1, "rgba(255, 238, 210, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function build(scene) {
  const loader = new THREE.TextureLoader();
  const basaltMat = new THREE.MeshPhysicalMaterial({ color: 0x151312, roughness: 0.42, metalness: 0.12, clearcoat: 0.35 });
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0c0b, roughness: 0.2, metalness: 0.2, clearcoat: 0.75 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd3a354, side: THREE.DoubleSide, roughness: 0.26, metalness: 0.96 });
  const bandMat = new THREE.MeshPhysicalMaterial({ color: 0xf4cf87, roughness: 0.12, metalness: 0.55, clearcoat: 1.0 });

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

  // Layer 2: Photorealistic Plated Duck Main Course + Floating Tasting Course Medallions
  const coreGroup = new THREE.Group();
  const mainDish = createPhotorealDish(loader, "assets/michelin-duck.webp", 1.03, 0.12, 0.09, goldMat);
  mainDish.position.y = 0.075;
  coreGroup.add(mainDish);

  // Warm showcase overhead light illuminating the unveiled dish
  const dishLight = new THREE.PointLight(0xffe7c2, 1.8, 4.5, 1.5);
  dishLight.position.set(0.25, 0.85, 0.55);
  coreGroup.add(dishLight);

  const wineCourse = createPhotorealDish(loader, "assets/michelin-wine.webp", 0.58, 0.04, 0.04, goldMat);
  wineCourse.rotation.x = Math.PI * 0.32;
  const dessertCourse = createPhotorealDish(loader, "assets/michelin-dessert.webp", 0.58, 0.05, 0.045, goldMat);
  dessertCourse.rotation.x = Math.PI * 0.32;
  wineCourse.visible = false;
  dessertCourse.visible = false;
  coreGroup.add(wineCourse, dessertCourse);

  // Gentle warm steam wisps rising off the hot plate once unveiled
  const steamTex = createSteamTexture();
  const steamMat = new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false });
  const steamSprites = [];
  for (let i = 0; i < 7; i += 1) {
    const sp = new THREE.Sprite(steamMat.clone());
    coreGroup.add(sp);
    steamSprites.push({ sprite: sp, phase: i / 7, radius: 0.28 + (i % 3) * 0.16, angle: i * 1.9 });
  }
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

  for (const y of [0.15, 0.19, 1.205]) {
    const radius = 1.24 * Math.sqrt(1 - ((y - 0.07) / 1.18) ** 2);
    const band = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.009, 8, 112), bandMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    clocheGroup.add(band);
  }
  heroRig.add(clocheGroup);

  // Subtle ambient golden candlelight dust
  const sparksGroup = new THREE.Group();
  const sparkGeo = new THREE.SphereGeometry(0.017, 10, 8);
  const sparks = [];
  for (let i = 0; i < 20; i += 1) {
    const m = new THREE.Mesh(sparkGeo, goldMat);
    const angle = (i / 20) * Math.PI * 2;
    const radius = 2.05 + (i % 4) * 0.42;
    const baseY = ((i % 6) - 2.5) * 0.34;
    sparksGroup.add(m);
    sparks.push({ mesh: m, angle, radius, baseY, speed: 0.14 + (i % 4) * 0.05 });
  }
  scene.add(sparksGroup);

  function animate(ex, elapsed, dt, macro) {
    pedestalGroup.position.y = -0.64 * ex;
    coreGroup.position.y = 0.22 * ex;
    mainDish.rotation.y = elapsed * 0.14;

    clocheGroup.position.set(0, 1.48 * ex, 0);
    clocheGroup.rotation.z = -0.14 * ex;

    // Pairings glide outward cleanly once cloche begins lifting
    const pairReveal = THREE.MathUtils.smoothstep(ex, 0.08, 0.55);
    if (pairReveal > 0.01) {
      wineCourse.visible = true;
      dessertCourse.visible = true;
      wineCourse.scale.setScalar(pairReveal);
      dessertCourse.scale.setScalar(pairReveal);
      wineCourse.position.set(-1.38 * pairReveal, 0.46 + Math.sin(elapsed * 1.1) * 0.05, 0.26 * pairReveal);
      wineCourse.rotation.y = 0.35 * pairReveal;
      dessertCourse.position.set(1.38 * pairReveal, 0.36 + Math.cos(elapsed * 1.1) * 0.05, 0.26 * pairReveal);
      dessertCourse.rotation.y = -0.35 * pairReveal;
    } else {
      wineCourse.visible = false;
      dessertCourse.visible = false;
    }

    const steamReveal = THREE.MathUtils.smoothstep(ex, 0.05, 0.4);
    for (const s of steamSprites) {
      const cyc = (elapsed * 0.28 + s.phase) % 1;
      const a = s.angle + elapsed * 0.35;
      s.sprite.position.set(Math.cos(a) * s.radius * 0.6, 0.22 + cyc * 0.68, Math.sin(a) * s.radius * 0.6);
      s.sprite.scale.setScalar(0.32 + cyc * 0.38);
      s.sprite.material.opacity = steamReveal * Math.sin(cyc * Math.PI) * 0.22;
    }

    for (const s of sparks) {
      s.angle += s.speed * dt * 1.5;
      const r = s.radius * (1 + ex * 0.28);
      s.mesh.position.set(Math.cos(s.angle) * r, s.baseY + Math.sin(elapsed * 1.4 + s.angle) * 0.25, Math.sin(s.angle) * r);
    }
  }

  return {
    heroRig,
    animate,
    angle: 0.05,
    pitch: 0.32,
    lift: 0.62,
    center: 0.5,
    shift: 0.34,
    width: 4.65,
    height: 3.5,
    open: 1.65,
  };
}

mount(MOODS, CHAPTER_LABELS, build);
