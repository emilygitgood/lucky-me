/* lucky me!  ·  model.js — the spinnable 3D "me" on the home page.
   To use your own model, set SITE.model.file in content.js. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const cfg = (window.SITE && window.SITE.model) || {};
const box = document.getElementById("model");
const outfitBar = document.getElementById("outfits");
const ROOT = document.body.dataset.root || "";

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
box.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 1.2, 4.2);

scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 1.6));
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(2, 4, 3);
scene.add(key);

const floor = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48), new THREE.MeshStandardMaterial({ color: 0xb4b5b8 }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.95, 0);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 1.4;
controls.maxDistance = 7;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.2;
controls.addEventListener("start", () => (controls.autoRotate = false));

const person = new THREE.Group();
scene.add(person);

/* ---------- placeholder figure (used until you add your own .glb) ---------- */
function placeholder() {
  const skin = new THREE.MeshStandardMaterial({ color: 0xe3ecb0, roughness: 0.6 });
  const add = (geo, mat, x, y, z, parent = person) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  add(new THREE.SphereGeometry(0.2, 32, 24), skin, 0, 1.62, 0);                       // head
  add(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 16), skin, 0, 1.4, 0);             // neck
  add(new THREE.CapsuleGeometry(0.2, 0.42, 8, 16), skin, 0, 1.07, 0);                 // torso
  [-1, 1].forEach((s) => {
    const arm = add(new THREE.CapsuleGeometry(0.055, 0.5, 6, 12), skin, s * 0.29, 1.02, 0);
    arm.rotation.z = s * 0.18;
    add(new THREE.CapsuleGeometry(0.075, 0.62, 6, 12), skin, s * 0.1, 0.45, 0);       // legs
  });
  // eyes
  const dark = new THREE.MeshStandardMaterial({ color: 0x222222 });
  [-1, 1].forEach((s) => add(new THREE.SphereGeometry(0.022, 12, 12), dark, s * 0.07, 1.65, 0.18));

  // built-in demo outfits so you can see how clothes toggling works
  const outfits = {};
  const sweater = new THREE.Group();
  const knit = new THREE.MeshStandardMaterial({ color: 0xd93a4a, roughness: 0.95 });
  add(new THREE.CapsuleGeometry(0.225, 0.4, 8, 16), knit, 0, 1.09, 0, sweater);
  [-1, 1].forEach((s) => { const sl = add(new THREE.CapsuleGeometry(0.07, 0.42, 6, 12), knit, s * 0.29, 1.06, 0, sweater); sl.rotation.z = s * 0.18; });
  outfits["sweater"] = sweater;

  const hat = new THREE.Group();
  const felt = new THREE.MeshStandardMaterial({ color: 0xe9b43c, roughness: 0.9 });
  add(new THREE.SphereGeometry(0.215, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), felt, 0, 1.66, 0, hat);
  add(new THREE.SphereGeometry(0.06, 12, 12), felt, 0, 1.9, 0, hat);
  outfits["beanie"] = hat;

  const pants = new THREE.Group();
  const denim = new THREE.MeshStandardMaterial({ color: 0x4f7cc9, roughness: 0.9 });
  [-1, 1].forEach((s) => add(new THREE.CapsuleGeometry(0.088, 0.55, 6, 12), denim, s * 0.1, 0.5, 0, pants));
  outfits["jeans"] = pants;

  Object.entries(outfits).forEach(([name, g]) => { g.visible = false; person.add(g); makeButton(name, (on) => (g.visible = on)); });
  box.querySelector(".model-label").textContent = "placeholder (your model goes here)";
}

/* ---------- your own model ---------- */
const loader = new GLTFLoader();
function fit(obj) {
  // scale any model to ~1.8 units tall, standing on the floor, centered
  const b = new THREE.Box3().setFromObject(obj);
  const size = b.getSize(new THREE.Vector3());
  const s = 1.8 / (size.y || 1);
  obj.scale.multiplyScalar(s);
  const b2 = new THREE.Box3().setFromObject(obj);
  const c = b2.getCenter(new THREE.Vector3());
  obj.position.x -= c.x; obj.position.z -= c.z; obj.position.y -= b2.min.y;
  return { s, offset: obj.position.clone() };
}
function load(file) {
  return new Promise((res, rej) => loader.load(ROOT + file, (g) => res(g.scene), undefined, rej));
}
async function realModel() {
  const me = await load(cfg.file);
  // the model file has no colour of its own, so paint it (content.js → model.color)
  if (cfg.color) me.traverse((o) => {
    if (o.isMesh) o.material = new THREE.MeshStandardMaterial({
      color: cfg.color, roughness: 0.55, emissive: cfg.glow ? cfg.color : 0x000000, emissiveIntensity: cfg.glow ? 0.18 : 0
    });
  });
  person.add(me);
  const { s, offset } = fit(me);
  box.querySelector(".model-label").textContent = "";
  for (const o of cfg.outfits || []) {
    try {
      const g = await load(o.file);
      g.scale.multiplyScalar(s); g.position.copy(offset); g.visible = false;  // same transform as the body
      person.add(g);
      makeButton(o.name, (on) => (g.visible = on));
    } catch (e) { console.warn("couldn't load outfit", o.file, e); }
  }
}

function makeButton(name, toggle) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => { const on = !b.classList.contains("on"); b.classList.toggle("on", on); toggle(on); };
  outfitBar.append(b);
}

if (cfg.file) realModel().catch((e) => { console.warn("model failed, showing placeholder", e); placeholder(); });
else placeholder();

function resize() {
  const w = box.clientWidth, h = box.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(box);
resize();

renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
