import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const viewport = document.querySelector(".stage");
const canvas = document.querySelector("#webgl3d");
const fallback = document.querySelector("#webglFallback");
const story = document.querySelector("#cinemaStory");
const play = document.querySelector("#playFilmBtn");
const bar = document.querySelector("#scrollProgressBar");
const hud = document.querySelector("#hudChapterText");
const { smoothstep, damp, lerp, clamp } = THREE.MathUtils;

function setupCards() {
  for (const card of document.querySelectorAll("[data-tilt]")) {
    function tilt(e) {
      if (reduced.matches) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const angle = Number(card.dataset.tilt);
      card.style.transform = `perspective(900px) rotateX(${(.5-y)*angle}deg) rotateY(${(x-.5)*angle}deg)`;
      card.style.setProperty("--gx", x * 100 + "%");
      card.style.setProperty("--gy", y * 100 + "%");
    }
    card.onpointerdown = tilt;
    card.onpointermove = tilt;
    card.onpointerleave = card.onpointercancel = card.onpointerup = () => card.style.transform = "";
  }
}

export function mount(moods, labels, build) {
  setupCards();
  let mood = Object.values(moods)[0];
  let progress = 0, end = 1, film = 0, stage;
  function update() {
    progress = clamp(scrollY / end, 0, 1);
    bar.style.width = (progress * 100).toFixed(2) + "%";
    const chapter = Math.round(progress * 4);
    if (hud.textContent !== labels[chapter]) hud.textContent = labels[chapter];
    const past = scrollY - end;
    viewport.style.opacity = clamp(1 - past / (innerHeight * .65), 0, 1);
    stage?.wake();
  }
  function resize() {
    end = Math.max(1, story.offsetHeight - innerHeight);
    stage?.resize();
    update();
  }
  function stop() {
    cancelAnimationFrame(film);
    film = 0;
    play.classList.remove("is-playing");
    play.setAttribute("aria-pressed", "false");
    play.textContent = "▶ Play film · 14s";
  }
  play.onclick = () => {
    if (film) return stop();
    const start = scrollY >= end - 20 ? 0 : progress;
    const time = performance.now();
    play.classList.add("is-playing");
    play.setAttribute("aria-pressed", "true");
    play.textContent = "Ⅱ Pause film";
    function tick(now) {
      const t = clamp((now - time) / 14000, 0, 1);
      const eased = t - Math.sin(t * Math.PI * 2) * .045;
      scrollTo(0, end * lerp(start, 1, eased));
      if (t < 1) film = requestAnimationFrame(tick);
      else stop();
    }
    film = requestAnimationFrame(tick);
  };
  stop();
  for (const event of ["wheel", "touchmove", "keydown", "pagehide"]) {
    addEventListener(event, () => { if (film) stop(); }, { passive: true });
  }
  document.querySelectorAll('a[href^="#"]').forEach(link => link.onclick = () => stop());
  const buttons = document.querySelectorAll("[data-mood]");
  for (const b of buttons) b.style.setProperty("--swatch", moods[b.dataset.mood].accent);
  for (const button of buttons) button.onclick = () => {
    mood = moods[button.dataset.mood];
    const style = document.documentElement.style;
    style.setProperty("--aura-accent", mood.accent);
    style.setProperty("--aura-glow", mood.glow);
    document.querySelector("#moodWord").textContent = mood.word;
    document.querySelector("#moodDesc").textContent = mood.desc;
    for (const b of buttons) b.setAttribute("aria-pressed", b.dataset.mood === button.dataset.mood);
    stage?.relight(mood);
    resize();
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", resize);
  document.fonts.ready.then(resize);
  addEventListener("pageshow", resize);
  resize();
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  stage = createStage(context, build, mood, () => progress);
  resize();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { stop(); stage.pause(); }
    else stage.wake();
  });
  addEventListener("pagehide", e => e.persisted ? stage.pause() : stage.dispose());
}

function createStage(context, build, mood, progress) {
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .2, 45);
  const studio = new RoomEnvironment();
  // Narrow softboxes leave long highlights along the turned metal edges.
  for (const x of [-4, 4]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(.58, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8, 7), side: THREE.DoubleSide }));
    strip.position.set(x, 1, 3);
    strip.lookAt(0, 0, 0);
    studio.add(strip);
  }
  function bake() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const target = pmrem.fromScene(studio, .025);
    pmrem.dispose();
    return target;
  }
  let env = bake();
  scene.environment = env.texture;
  scene.environmentIntensity = .63;
  const key = new THREE.DirectionalLight(mood.keyColor, 2.1);
  const rim = new THREE.PointLight(mood.rimColor, 42, 16, 1.65);
  const fill = new THREE.PointLight(mood.fillColor, 23, 12, 1.6);
  key.position.set(-4, 6, 4);
  fill.position.set(2, -.8, 2.4);
  scene.add(key, rim, fill, new THREE.HemisphereLight(0xfff2db, 0x442622, .45));
  const targets = [key, rim, fill].map(l => l.color.clone());
  const model = build(scene);
  // Fine variation in the finish breaks up broad reflections without extra meshes.
  const grain = new Uint8Array(128 * 128);
  for (let i = 0; i < grain.length; i++) grain[i] = 170 + Math.random() * 85;
  const finish = new THREE.DataTexture(grain, 128, 128, THREE.RedFormat);
  finish.wrapS = finish.wrapT = THREE.RepeatWrapping;
  finish.repeat.set(5, 2);
  finish.minFilter = THREE.LinearMipmapLinearFilter;
  finish.magFilter = THREE.LinearFilter;
  finish.generateMipmaps = true;
  finish.needsUpdate = true;
  model.heroRig.traverse(o => {
    if (o.isMesh && o.material.metalness > .5) {
      o.material.bumpMap = finish;
      o.material.bumpScale = .00055;
    }
  });
  const dust = new THREE.BufferGeometry();
  const coords = [];
  for (let i = 0; i < 145; i++) {
    const a = i * 2.4, r = 1.6 + i % 13 * .29;
    coords.push(Math.sin(a)*r, Math.cos(a)*r, -4 + (i*37 % 80)*.075);
  }
  dust.setAttribute("position", new THREE.Float32BufferAttribute(coords, 3));
  const motes = new THREE.Points(dust, new THREE.PointsMaterial({
    size: .026, color: mood.rimColor, transparent: true, opacity: .48,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  scene.add(motes);

  let frame = 0, last = 0, elapsed = 0, p = progress(), lost = false;
  let x = 0, y = 0, tx = 0, ty = 0;
  function wake() {
    if (!frame && !lost && !document.hidden && viewport.style.opacity !== "0")
      frame = requestAnimationFrame(draw);
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = last = 0;
  }
  function pointer(e) {
    if (e.pointerType === "touch" || reduced.matches) return;
    tx = e.clientX / innerWidth * 2 - 1;
    ty = e.clientY / innerHeight * 2 - 1;
  }
  addEventListener("pointermove", pointer, { passive: true });
  document.addEventListener("pointerleave", () => { tx = ty = 0; });
  reduced.addEventListener("change", wake);
  canvas.addEventListener("webglcontextlost", e => {
    e.preventDefault();
    lost = true;
    env.dispose();
    pause();
    fallback.hidden = false;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    env = bake();
    scene.environment = env.texture;
    wake();
  });
  function draw(now) {
    frame = 0;
    const dt = last ? Math.min(.06, (now-last)/1000) : 1/60;
    last = now;
    const still = reduced.matches;
    if (!still) elapsed += dt;
    p = still ? progress() : damp(p, progress(), 12, dt);
    x = still ? 0 : damp(x, tx, 6, dt);
    y = still ? 0 : damp(y, ty, 6, dt);

    // Independent envelopes keep the reveal fully open through the third act.
    const macro = smoothstep(p, 0, .222) * (1-smoothstep(p, .222, .445));
    const ex = smoothstep(p, .235, .445) * (1-smoothstep(p, .56, .96));
    const overhead = smoothstep(p, .56, .778) * (1-smoothstep(p, .778, 1));
    const turn = smoothstep(p, 0, 1);
    const azimuth = model.angle + .75 * macro - .36 * ex + .58 * turn + x * .14;
    const elevation = model.pitch + overhead * model.lift - ex * .09 - y * .065;
    const height = model.center + ex * model.shift;
    const span = Math.max(model.width/camera.aspect, model.height + model.open * ex);
    const radius = span * (1 - macro * .19 + overhead * .09) / (2 * Math.tan(Math.PI/10));
    camera.position.setFromSphericalCoords(radius, Math.PI/2 - elevation, azimuth);
    camera.position.y += height;
    camera.lookAt(0, height, 0);
    model.heroRig.position.y = Math.sin(elapsed * .92) * .032;
    model.heroRig.rotation.y = Math.sin(elapsed * .29) * .09 - .28 * macro + .16 * ex;
    model.animate(ex, elapsed, still ? 0 : dt, macro);
    scene.environmentRotation.y = .3 + turn * 2.1 + x * .25;
    rim.position.set(2.6 * Math.cos(turn * Math.PI), 2 + ex, -2.4);
    const fade = still ? 1 : 1 - Math.exp(-7*dt);
    key.color.lerp(targets[0], fade);
    rim.color.lerp(targets[1], fade);
    fill.color.lerp(targets[2], fade);
    motes.material.color.copy(rim.color);
    motes.rotation.z = elapsed * .025 + turn;
    renderer.render(scene, camera);
    fallback.hidden = true;
    if (!still) wake();
  }
  return {
    wake, pause,
    resize() {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      camera.aspect = w/h;
      camera.updateProjectionMatrix();
      const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(1050000/(w*h)));
      if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
        renderer.setDrawingBufferSize(w, h, ratio);
      }
      wake();
    },
    relight(m) {
      targets[0].setHex(m.keyColor);
      targets[1].setHex(m.rimColor);
      targets[2].setHex(m.fillColor);
      model.relight?.(m);
      wake();
    },
    dispose() {
      pause();
      lost = true;
      removeEventListener("pointermove", pointer);
      const resources = new Set();
      scene.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry) resources.add(o.geometry);
        if (o.material) resources.add(o.material);
        if (o.material?.map) resources.add(o.material.map);
      });
      resources.forEach(r => r.dispose());
      finish.dispose();
      studio.dispose();
      env.dispose();
      renderer.dispose();
    }
  };
}
