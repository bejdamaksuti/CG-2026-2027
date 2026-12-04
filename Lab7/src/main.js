
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import GUI from 'three/addons/libs/lil-gui.module.min.js';
import './style.css';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color('#202020');

// Camera
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);
camera.position.set(5, 6, 8);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Orbit controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(5, 10, 5);
scene.add(directionalLight);

// Ground
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({
        color: '#777777',
        side: THREE.DoubleSide
    })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.01;
scene.add(ground);

// Grid
const grid = new THREE.GridHelper(20, 20);
scene.add(grid);

// Different geometries
const geometries = [
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.SphereGeometry(0.6, 32, 32),
    new THREE.ConeGeometry(0.6, 1.2, 32),
    new THREE.TorusGeometry(0.5, 0.2, 16, 48)
];

// Materials
const materials = [
    new THREE.MeshStandardMaterial({ color: '#e74c3c', emissive: 0x000000 }),
    new THREE.MeshStandardMaterial({ color: '#3498db', emissive: 0x000000 }),
    new THREE.MeshStandardMaterial({ color: '#2ecc71', emissive: 0x000000 }),
    new THREE.MeshStandardMaterial({ color: '#f1c40f', emissive: 0x000000 })
];

// Create objects
const pickables = [];

for (let i = 0; i < geometries.length; i++) {
    const mesh = new THREE.Mesh(geometries[i], materials[i]);

    mesh.position.set((i - 1.5) * 2, 0.6, 0);

    scene.add(mesh);
    pickables.push(mesh);
}

// Save original positions and scales
const startTransforms = pickables.map((obj) => ({
    position: obj.position.clone(),
    scale: obj.scale.clone()
}));

// Raycasting
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const plane = new THREE.Plane(
    new THREE.Vector3(0, 1, 0),
    0
);

const intersection = new THREE.Vector3();

let selectedObject = null;
let isDragging = false;
let previousColor = null;

// Update mouse position
function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

// Select object
function selectObject(object) {
    if (selectedObject) {
        selectedObject.material.emissive.setHex(previousColor);
    }

    selectedObject = object;

    if (selectedObject) {
        previousColor = selectedObject.material.emissive.getHex();
        selectedObject.material.emissive.setHex(0x333333);
    }
}

// Mouse click
renderer.domElement.addEventListener('pointerdown', (event) => {
    updatePointer(event);

    raycaster.setFromCamera(pointer, camera);

    const intersects = raycaster.intersectObjects(pickables);

    if (intersects.length > 0) {
        selectObject(intersects[0].object);
        isDragging = true;
        controls.enabled = false;
    } else {
        selectObject(null);
    }
});

// Drag objects
renderer.domElement.addEventListener('pointermove', (event) => {
    if (!isDragging || !selectedObject) return;

    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);

    if (raycaster.ray.intersectPlane(plane, intersection)) {
        selectedObject.position.x = intersection.x;
        selectedObject.position.z = intersection.z;
    }
});

// Release mouse
window.addEventListener('pointerup', () => {
    isDragging = false;
    controls.enabled = true;
});

// GUI
const gui = new GUI();

const settings = {
    backgroundColor: '#202020',

    resetObjects: function () {
        pickables.forEach((obj, i) => {
            obj.position.copy(startTransforms[i].position);
            obj.scale.copy(startTransforms[i].scale);
        });

        selectObject(null);
    }
};

// Background color controller
gui.addColor(settings, 'backgroundColor')
    .name('Background Color')
    .onChange((value) => {
        scene.background.set(value);
    });

// Reset button
gui.add(settings, 'resetObjects').name('Reset Objects');

// Window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation
function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
}

animate();
