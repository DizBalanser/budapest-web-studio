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
    desc: "Scroll from the copper canopy to the charcoal mixed grill platter and oak embers.",
  },
  bosphorus: {
    accent: "#e8c166",
    glow: "rgba(232, 193, 102, 0.26)",
    keyColor: 0xffe9bd,
    rimColor: 0xe8c166,
    fillColor: 0x1e606e,
    emberColor: 0xff7b1c,
    word: "Bosphorus Gold.",
    desc: "Brushed brass and oak-grilled platters catch warm reflections along the Bosphorus.",
  },
  midnight: {
    accent: "#e26a5a",
    glow: "rgba(226, 106, 90, 0.26)",
    keyColor: 0xffcfc8,
    rimColor: 0xe26a5a,
    fillColor: 0x5c1824,
    emberColor: 0xff3010,
    word: "Late Ocakbaşı.",
    desc: "Deep ember warmth puts the charcoal grill and Iskender service front and center.",
  },
};

const CHAPTER_LABELS = [
  "01 / 05 · OAK MANGAL HEARTH",
  "02 / 05 · GRILL CENTERPIECE ZOOM",
  "03 / 05 · 3D MANGAL DECONSTRUCTION",
  "04 / 05 · TOURIST & GROUP TABLES",
  "05 / 05 · TRILINGUAL TURKISH CONVERSION",
];

function createPolarReliefGeometry(radius, radialSegs = 40, angularSegs = 84, domeHeight = 0.16) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r <= radialSegs; r += 1) {
    const rn = r / radialSegs;
    const rad = rn * radius;
    const baseY = Math.cos(rn * Math.PI * 0.5) * domeHeight;
    for (let a = 0; a <= angularSegs; a += 1) {
      const theta = (a / angularSegs) * Math.PI * 2;
      positions.push(Math.cos(theta) * rad, baseY, Math.sin(theta) * rad);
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

function createPhotorealPlatter(loader, url, radius, domeHeight, reliefAmp, copperMat, rimMat) {
  const group = new THREE.Group();
  const geo = createPolarReliefGeometry(radius, 40, 84, domeHeight);

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.27,
    metalness: 0.04,
    clearcoat: 0.52,
    clearcoatRoughness: 0.24,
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
      mat.bumpScale = 0.032;
      mat.needsUpdate = true;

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
      // Texture renders cleanly even if canvas pixel read is skipped
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  mat.map = tex;

  const platterTray = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.07, radius * 0.96, 0.055, 72),
    copperMat
  );
  platterTray.position.y = -0.028;
  const platterRim = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.045, 0.02, 14, 72), rimMat);
  platterRim.rotation.x = Math.PI * 0.5;
  platterRim.position.y = 0.004;

  const dishMesh = new THREE.Mesh(geo, mat);
  group.add(platterTray, platterRim, dishMesh);
  return group;
}

function createSteamTexture() {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, "rgba(255, 232, 200, 0.52)");
  g.addColorStop(0.55, "rgba(255, 205, 150, 0.16)");
  g.addColorStop(1, "rgba(255, 205, 150, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function build(scene) {
  const loader = new THREE.TextureLoader();
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xc97340, roughness: 0.24, metalness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xebc16c, roughness: 0.2, metalness: 0.94 });
  const ironMat = new THREE.MeshPhysicalMaterial({ color: 0x161414, roughness: 0.45, metalness: 0.6, clearcoat: 0.3 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd9dee4, roughness: 0.18, metalness: 0.96 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0x2b0b04,
    emissive: MOODS.ember.emberColor,
    emissiveIntensity: 1.8,
    roughness: 0.65,
  });

  const heroRig = new THREE.Group();
  scene.add(heroRig);

  // Layer 1: Smooth Hammered Anatolian Copper Bell Hood (72 segments)
  const hoodGroup = new THREE.Group();
  const hoodProfile = [
    new THREE.Vector2(1.36, 0.72),
    new THREE.Vector2(1.22, 0.95),
    new THREE.Vector2(0.84, 1.32),
    new THREE.Vector2(0.42, 1.62),
    new THREE.Vector2(0.32, 1.78),
    new THREE.Vector2(0.28, 2.24),
  ];
  const hoodMesh = new THREE.Mesh(new THREE.LatheGeometry(hoodProfile, 72), copperMat);
  const hoodTrim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.032, 14, 72), brassMat);
  hoodTrim.rotation.x = Math.PI * 0.5;
  hoodTrim.position.y = 0.72;
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.022, 12, 64), brassMat);
  collarRing.rotation.x = Math.PI * 0.5;
  collarRing.position.y = 1.74;
  hoodGroup.add(hoodMesh, hoodTrim, collarRing);
  heroRig.add(hoodGroup);

  // Layer 2: Real Photorealistic Mixed Grill Platter + Pure Steel Adana Skewers + Tasting Plates
  const feastGroup = new THREE.Group();
  const centerPlatter = createPhotorealPlatter(loader, "assets/mixed-grill.webp", 1.06, 0.14, 0.10, ironMat, brassMat);
  centerPlatter.position.y = 0.14;
  feastGroup.add(centerPlatter);

  // Warm key light illuminating the sizzling mixed grill texture
  const grillGlow = new THREE.PointLight(0xffe1b5, 1.9, 4.5, 1.5);
  grillGlow.position.set(0.18, 0.85, 0.52);
  feastGroup.add(grillGlow);

  // Flanking pure steel Adana skewers (sleek forged metalwork only — zero artificial spheres)
  const skewers = [];
  for (const side of [-1, 1]) {
    const sk = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.014, 2.15), steelMat);
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 16), brassMat);
    guard.rotation.x = Math.PI * 0.5;
    guard.position.z = 1.02;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.42, 16), copperMat);
    handle.rotation.x = Math.PI * 0.5;
    handle.position.z = 1.24;
    sk.add(blade, guard, handle);
    sk.position.set(side * 1.22, 0.16, 0);
    feastGroup.add(sk);
    skewers.push({ group: sk, side });
  }

  // Two exploded culinary platters (Charcoal Grill & Iskender Kebab) revealed on scroll
  const mangalCourse = createPhotorealPlatter(loader, "assets/kebab-mangal.webp", 0.58, 0.05, 0.045, copperMat, brassMat);
  mangalCourse.rotation.x = Math.PI * 0.3;
  const iskenderCourse = createPhotorealPlatter(loader, "assets/iskender-kebab.webp", 0.58, 0.05, 0.045, copperMat, brassMat);
  iskenderCourse.rotation.x = Math.PI * 0.3;
  mangalCourse.visible = false;
  iskenderCourse.visible = false;
  feastGroup.add(mangalCourse, iskenderCourse);

  // Gentle warm steam wisps rising off the hot grill platter
  const steamTex = createSteamTexture();
  const steamBaseMat = new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.16, depthWrite: false });
  const steamSprites = [];
  for (let i = 0; i < 8; i += 1) {
    const sp = new THREE.Sprite(steamBaseMat.clone());
    feastGroup.add(sp);
    steamSprites.push({ sprite: sp, phase: i / 8, radius: 0.25 + (i % 4) * 0.18, angle: i * 1.7 });
  }
  heroRig.add(feastGroup);

  // Layer 3: Cast-Iron Mangal Hearth & Glowing Oak Embers
  const brazierGroup = new THREE.Group();
  const trough = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.06, 0.48, 64), ironMat);
  trough.position.y = -0.35;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.036, 14, 64), brassMat);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = -0.12;
  const emberBed = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.12, 0.12, 48), emberMat);
  emberBed.position.y = -0.16;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.88, 0.44, 48), ironMat);
  pedestal.position.y = -0.78;
  brazierGroup.add(trough, rim, emberBed, pedestal);

  const fire = new THREE.PointLight(0xff5115, 2.4, 3.2);
  fire.position.y = 0.22;
  brazierGroup.add(fire);

  const coal = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.14), ironMat, 56);
  const lump = new THREE.Object3D();
  for (let i = 0; i < 56; i += 1) {
    const r = Math.sqrt(i / 56) * 0.98;
    lump.position.set(r * Math.cos(i * 2.4), -0.08, r * Math.sin(i * 2.4));
    lump.rotation.y = i;
    lump.scale.set(1, 0.42, 0.85);
    lump.updateMatrix();
    coal.setMatrixAt(i, lump.matrix);
  }
  brazierGroup.add(coal);
  heroRig.add(brazierGroup);

  // Rising Ember Sparks
  const sparksGroup = new THREE.Group();
  const sparkGeo = new THREE.SphereGeometry(0.018, 8, 6);
  const sparks = [];
  for (let i = 0; i < 20; i += 1) {
    const sp = new THREE.Mesh(sparkGeo, emberMat);
    const angle = (i / 20) * Math.PI * 2;
    const radius = 0.82 + (i % 4) * 0.42;
    sparksGroup.add(sp);
    sparks.push({ mesh: sp, angle, radius, phase: i / 20 });
  }
  heroRig.add(sparksGroup);

  function relight(mood) { emberMat.emissive.setHex(mood.emberColor); }
  function animate(ex, elapsed, dt, macro) {
    hoodGroup.position.y = 0.92 * ex;
    brazierGroup.position.y = -0.68 * ex;
    feastGroup.position.y = 0.14 * ex;
    centerPlatter.rotation.y = elapsed * 0.12;

    emberMat.emissiveIntensity = 1.45 + Math.sin(elapsed * 4.2) * 0.38;

    for (const sk of skewers) {
      sk.group.position.x = sk.side * (1.22 + 0.32 * ex);
      sk.group.position.y = 0.16 + 0.22 * ex + Math.sin(elapsed * 2 + sk.side) * 0.02;
      sk.group.rotation.z = sk.side * 0.12 * ex;
    }

    const reveal = THREE.MathUtils.smoothstep(ex, 0.06, 0.5);
    if (reveal > 0.01) {
      mangalCourse.visible = true;
      iskenderCourse.visible = true;
      mangalCourse.scale.setScalar(reveal);
      iskenderCourse.scale.setScalar(reveal);
      mangalCourse.position.set(-1.42 * reveal, 0.44 + Math.sin(elapsed * 1.1) * 0.04, 0.28 * reveal);
      mangalCourse.rotation.y = 0.32 * reveal;
      iskenderCourse.position.set(1.42 * reveal, 0.38 + Math.cos(elapsed * 1.1) * 0.04, 0.28 * reveal);
      iskenderCourse.rotation.y = -0.32 * reveal;
    } else {
      mangalCourse.visible = false;
      iskenderCourse.visible = false;
    }

    for (const s of steamSprites) {
      const cyc = (elapsed * 0.3 + s.phase) % 1;
      const a = s.angle + elapsed * 0.35;
      s.sprite.position.set(Math.cos(a) * s.radius * 0.65, 0.28 + cyc * 0.72, Math.sin(a) * s.radius * 0.65);
      s.sprite.scale.setScalar(0.32 + cyc * 0.36);
      s.sprite.material.opacity = (0.12 + 0.12 * ex) * Math.sin(cyc * Math.PI);
    }

    for (const sp of sparks) {
      const cyc = (elapsed * 0.35 + sp.phase) % 1;
      sp.mesh.position.set(
        Math.cos(sp.angle + elapsed * 0.4) * (sp.radius * (0.7 + cyc * 0.5)),
        -0.1 + cyc * 2.1,
        Math.sin(sp.angle + elapsed * 0.4) * (sp.radius * (0.7 + cyc * 0.5))
      );
      sp.mesh.scale.setScalar(Math.max(0.15, 1 - cyc));
    }
  }

  return {
    heroRig,
    animate,
    relight,
    angle: 0.38,
    pitch: 0.24,
    lift: 0.58,
    center: 0.52,
    shift: 0.12,
    width: 4.35,
    height: 4.5,
    open: 1.85,
  };
}

mount(MOODS, CHAPTER_LABELS, build);
