import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
 
// ---------- Cena, câmera, renderer ----------
const scene = new THREE.Scene();
 
const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 0.5, 3.2); // o modelo tem ~1 unidade de tamanho, então 3 já enquadra
 
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); // alpha: fundo transparente (aparece o background.jpg)
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.getElementById("container3D").appendChild(renderer.domElement);
 
// ---------- Grupo do planeta (posição, tamanho e inclinação) ----------
// "tilt" cuida de ONDE o objeto fica, do TAMANHO e da INCLINAÇÃO do eixo.
// Dentro dele, "polaroid" cuida só de girar.
const tilt = new THREE.Group();
tilt.scale.setScalar(0.55);      // tamanho: menor = mais pequeno (1 = original)
tilt.rotation.z = -0.4;          // inclina pra DIREITA (negativo = direita, positivo = esquerda). ~23°, igual a Terra
tilt.rotation.x = 0.3;           // inclina um pouco pra frente pra a gente ver o topo
scene.add(tilt);
 

const POS_X = 0.32;
const POS_Y = 0.40;
 
function posicionar() {
  const altura = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const largura = altura * camera.aspect;
  tilt.position.set(largura * POS_X, altura * POS_Y, 0);
}
posicionar();
 
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
 
const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(3, 5, 4);
scene.add(sun);

let polaroid;
 
new GLTFLoader().load(
  "polaroid.gltf",
  (gltf) => {
    const model = gltf.scene;
 
    model.traverse((obj) => {
      if (obj.isMesh && obj.material.map) {
        obj.material.map.magFilter = THREE.NearestFilter;
        obj.material.map.minFilter = THREE.NearestFilter;
        obj.material.map.needsUpdate = true;
      }
    });
 
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
 
    polaroid = new THREE.Group();
    polaroid.add(model);
    tilt.add(polaroid);
  },
  (xhr) => {
    if (xhr.total) console.log(((xhr.loaded / xhr.total) * 100).toFixed(0) + "% carregado");
  },
  (error) => {
    console.error("Erro ao carregar o polaroid.gltf:", error);
  }
);
 
// ---------- Loop de animação ----------
const clock = new THREE.Clock();
 
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
 
  if (polaroid) {
    polaroid.rotation.y += dt * 0.8;
  }
 
  renderer.render(scene, camera);
}
animate();
 
// ---------- Resize ----------
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  posicionar();
});
 