import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

const PHONE = "96170933665";
let viewerOpen = false;

/* ---------- fleet (placeholder family cars, swap for the real ones) ---------- */
const cars = [
  { id: "prado", make: "Toyota", model: "Land Cruiser Prado", type: "suv", tags: ["7", "suv"], seats: 7, bags: 4, gear: "Auto", fuel: "Petrol", paint: "#E9E7E1", colors: ["#E9E7E1", "#151515", "#6B6F73", "#2F3B2E"], badge: "Popular" },
  { id: "carnival", make: "Kia", model: "Carnival", type: "van", tags: ["7", "van"], seats: 8, bags: 5, gear: "Auto", fuel: "Petrol", paint: "#1F2328", colors: ["#1F2328", "#E9E7E1", "#7C8086", "#3A2A22"], badge: "8 seats" },
  { id: "santafe", make: "Hyundai", model: "Santa Fe", type: "suv", tags: ["7", "suv"], seats: 7, bags: 3, gear: "Auto", fuel: "Petrol", paint: "#3B4651", colors: ["#3B4651", "#E9E7E1", "#151515", "#8A6E4B"] },
  { id: "rav4", make: "Toyota", model: "RAV4 Hybrid", type: "suv", tags: ["suv", "hybrid"], seats: 5, bags: 3, gear: "Auto", fuel: "Hybrid", paint: "#8A9099", colors: ["#8A9099", "#E9E7E1", "#151515", "#A3352C"], badge: "Hybrid" },
  { id: "patrol", make: "Nissan", model: "Patrol", type: "suv", tags: ["7", "suv"], seats: 8, bags: 5, gear: "Auto", fuel: "Petrol", paint: "#151515", colors: ["#151515", "#E9E7E1", "#5A5F57", "#B9B4A8"] },
  { id: "sportage", make: "Kia", model: "Sportage", type: "suv", tags: ["suv"], seats: 5, bags: 3, gear: "Auto", fuel: "Petrol", paint: "#5B6B5A", colors: ["#5B6B5A", "#E9E7E1", "#151515", "#2E4A6B"] }
];

// side profiles, drawn in the car's colour
const art = {
  suv: `<svg viewBox="0 0 320 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M14 72V56l18-6 30-22c6-4 12-6 20-6h96c8 0 14 2 20 7l26 21 52 6c10 1 18 8 18 18v4H14z" fill="currentColor" fill-opacity=".12"/>
    <path d="M70 50l18-20h66v20zM164 30h30l24 20h-54z"/><path d="M14 78h292"/>
    <circle cx="74" cy="78" r="15" fill="#121212"/><circle cx="74" cy="78" r="6"/><circle cx="248" cy="78" r="15" fill="#121212"/><circle cx="248" cy="78" r="6"/></svg>`,
  van: `<svg viewBox="0 0 320 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M14 72V54l26-6 26-24c5-4 11-6 18-6h150c12 0 20 6 26 14l22 30c6 1 10 6 10 12v4H14z" fill="currentColor" fill-opacity=".12"/>
    <path d="M72 46l20-20h52v20zM154 26h58v20h-58zM222 26h14l18 20h-32z"/><path d="M14 78h292"/>
    <circle cx="74" cy="78" r="15" fill="#121212"/><circle cx="74" cy="78" r="6"/><circle cx="252" cy="78" r="15" fill="#121212"/><circle cx="252" cy="78" r="6"/></svg>`
};

const grid = document.getElementById("grid");
grid.innerHTML = cars.map(c => `
  <article class="card" data-id="${c.id}" data-tags="${c.tags.join(" ")}" tabindex="0" style="--paint:${c.paint === "#151515" || c.paint === "#1F2328" ? "#9a9a96" : c.paint}">
    <div class="card__top"><span class="card__make">${c.make}</span>${c.badge ? `<span class="card__tag">${c.badge}</span>` : ""}</div>
    <h3 class="card__model">${c.model}</h3>
    <div class="card__art">${art[c.type]}</div>
    <ul class="specs">
      <li><b>${c.seats}</b>Seats</li><li><b>${c.bags}</b>Bags</li><li><b>${c.gear}</b>Gear</li><li><b>${c.fuel}</b>Fuel</li>
    </ul>
    <div class="card__open"><span>View in 3D</span><i>360°</i></div>
  </article>`).join("");

document.querySelectorAll(".filters button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".filters button").forEach(x => x.classList.toggle("on", x === b));
  const f = b.dataset.f;
  grid.querySelectorAll(".card").forEach(c => c.classList.toggle("hide", f !== "all" && !c.dataset.tags.split(" ").includes(f)));
}));

/* ---------- booking via WhatsApp ---------- */
const sel = document.getElementById("carSelect");
sel.innerHTML = cars.map(c => `<option value="${c.id}">${c.make} ${c.model} (${c.seats} seats)</option>`).join("");
document.getElementById("bookForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const car = cars.find(c => c.id === f.get("car"));
  const msg = [
    "Hello Car Check, I'd like to rent a car.",
    `Car: ${car.make} ${car.model}`,
    `From: ${f.get("from")}  To: ${f.get("to")}`,
    f.get("place") ? `Pick-up: ${f.get("place")}` : "",
    f.get("name") ? `Name: ${f.get("name")}` : ""
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

/* ---------- 3D: shared model loading ---------- */
const draco = new DRACOLoader();
draco.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/");
const loader = new GLTFLoader();
loader.setDRACOLoader(draco);
let gltfPromise = null;
const getCar = () => gltfPromise ||= loader.loadAsync("models/ferrari.glb");
const aoTex = new THREE.TextureLoader().load("models/ferrari_ao.png");

function buildCar(gltf, paint) {
  const car = gltf.scene.children[0].clone(true);
  const body = new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.02 });
  const details = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: 0.35 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.25, roughness: 0, transmission: 1 });
  car.getObjectByName("body").material = body;
  ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].forEach(n => { const o = car.getObjectByName(n); if (o) o.material = details; });
  car.getObjectByName("glass").material = glass;
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4),
    new THREE.MeshBasicMaterial({ map: aoTex, blending: THREE.MultiplyBlending, toneMapped: false, transparent: true })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = 2;
  car.add(shadow);
  return { car, body };
}

function makeStage(canvas, { bg = 0x0a0a0a, grid = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.fog = new THREE.Fog(bg, 10, 17);
  if (grid) {
    const g = new THREE.GridHelper(40, 60, 0x3a3a3a, 0x1c1c1c);
    g.material.opacity = 0.6; g.material.transparent = true; g.material.depthWrite = false;
    scene.add(g);
  }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.35, metalness: 0.2 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load("https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_08_1k.hdr", hdr => {
    scene.environment = pmrem.fromEquirectangular(hdr).texture; hdr.dispose();
  });
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.target.set(0, 0.5, 0);
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = Math.PI * 0.2;
  return { renderer, scene, camera, controls };
}

function fit(stage, canvas, offsetX = 0) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  stage.renderer.setSize(w, h, false);
  stage.camera.aspect = w / h;
  stage.camera.fov = w / h < 1 ? 40 : w / h < 1.3 ? 34 : 28;
  if (offsetX) stage.camera.setViewOffset(w, h, -w * offsetX, 0, w, h); else stage.camera.clearViewOffset();
  stage.camera.updateProjectionMatrix();
}

/* ---------- hero: luxury car on a turntable ---------- */
const heroCanvas = document.getElementById("hero3d");
const hero = makeStage(heroCanvas);
hero.camera.position.set(6.4, 1.25, -6.6);
hero.controls.enableZoom = false;
hero.controls.autoRotate = true;
hero.controls.autoRotateSpeed = 1.1;
const heroOffset = () => (innerWidth > 720 ? 0.17 : 0);
fit(hero, heroCanvas, heroOffset());
addEventListener("resize", () => fit(hero, heroCanvas, heroOffset()));

let heroVisible = true;
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(heroCanvas);

getCar().then(gltf => {
  const { car } = buildCar(gltf, 0x9c0a0a);
  hero.scene.add(car);
});
(function heroLoop() {
  requestAnimationFrame(heroLoop);
  if (!heroVisible || viewerOpen) return;
  hero.controls.update();
  hero.renderer.render(hero.scene, hero.camera);
})();

/* ---------- 3D viewer on card click ---------- */
const viewer = document.getElementById("viewer");
const vCanvas = document.getElementById("viewer3d");
const vLoad = document.getElementById("vLoad");
let vStage = null, vCar = null, vBody = null;

function ensureViewer() {
  if (vStage) return;
  vStage = makeStage(vCanvas, { bg: 0x111111 });
  vStage.camera.position.set(-5.4, 1.8, 5.6);
  vStage.controls.autoRotate = true;
  vStage.controls.autoRotateSpeed = 0.9;
  vStage.controls.minDistance = 4.2;
  vStage.controls.maxDistance = 11;
  vStage.controls.addEventListener("start", () => { vStage.controls.autoRotate = false; });
  addEventListener("resize", () => viewerOpen && fit(vStage, vCanvas));
  (function loop() {
    requestAnimationFrame(loop);
    if (!viewerOpen) return;
    vStage.controls.update();
    vStage.renderer.render(vStage.scene, vStage.camera);
  })();
}

function openCar(id) {
  const c = cars.find(x => x.id === id);
  if (!c) return;
  document.getElementById("v-make").textContent = c.make;
  document.getElementById("v-name").textContent = c.model;
  document.getElementById("v-specs").innerHTML =
    `<li><b>${c.seats}</b>Seats</li><li><b>${c.bags}</b>Bags</li><li><b>${c.gear}</b>Gearbox</li><li><b>${c.fuel}</b>Fuel</li>`;
  const sw = document.getElementById("v-sw");
  sw.innerHTML = c.colors.map((col, i) => `<button style="--c:${col}" data-c="${col}" class="${i ? "" : "on"}" aria-label="Colour ${col}"></button>`).join("");
  sw.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    sw.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    if (vBody) vBody.color.set(b.dataset.c);
  }));
  document.getElementById("v-book").onclick = () => { closeViewer(); sel.value = c.id; };

  viewer.classList.add("open");
  viewer.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  viewerOpen = true;
  ensureViewer();
  requestAnimationFrame(() => fit(vStage, vCanvas));
  vStage.controls.autoRotate = true;
  vLoad.classList.remove("done");
  getCar().then(gltf => {
    if (vCar) vStage.scene.remove(vCar);
    const built = buildCar(gltf, c.colors[0]);
    vCar = built.car; vBody = built.body;
    vStage.scene.add(vCar);
    vLoad.classList.add("done");
  });
}
function closeViewer() {
  viewer.classList.remove("open");
  viewer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
  viewerOpen = false;
}
grid.addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openCar(c.dataset.id); });
grid.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("card")) openCar(e.target.dataset.id); });
document.getElementById("vClose").addEventListener("click", closeViewer);
viewer.addEventListener("click", e => { if (e.target === viewer) closeViewer(); });
addEventListener("keydown", e => { if (e.key === "Escape" && viewerOpen) closeViewer(); });
