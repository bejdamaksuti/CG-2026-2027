import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'

const scene = new THREE.Scene()

const width = innerWidth / 2

const camera = new THREE.PerspectiveCamera(55, width / innerHeight, 0.1, 100)
camera.position.set(7, 6, 10)

document.body.style.margin = '0'
document.body.style.display = 'flex'

const SRGBrenderer = new THREE.WebGLRenderer({ antialias: true })
SRGBrenderer.setSize(width, innerHeight)
SRGBrenderer.shadowMap.enabled = true
SRGBrenderer.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(SRGBrenderer.domElement)

const LinearRenderer = new THREE.WebGLRenderer({ antialias: true })
LinearRenderer.setSize(width, innerHeight)
LinearRenderer.shadowMap.enabled = true
LinearRenderer.outputColorSpace = THREE.LinearSRGBColorSpace
document.body.appendChild(LinearRenderer.domElement)

SRGBrenderer.toneMapping = THREE.ReinhardToneMapping
SRGBrenderer.toneMappingExposure = 0.4

LinearRenderer.toneMapping = THREE.ACESFilmicToneMapping
LinearRenderer.toneMappingExposure = 0.4

const control = new OrbitControls(camera, SRGBrenderer.domElement)

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x453e3e, side: THREE.DoubleSide })
)
ground.receiveShadow = true
ground.rotation.x = -Math.PI / 2
scene.add(ground)

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0x4dbbc7, roughness: 0.35 })
)
sphere.castShadow = true
sphere.position.set(-3, 1.3, 0)

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({ color: 0xe067d4, roughness: 0.5 })
)
cube.castShadow = true
cube.position.set(0, 1.3, 1)

const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({ color: 0xdce067, roughness: 0.4 })
)
torus.castShadow = true
torus.position.set(3, 1.5, 0)
scene.add(sphere, cube, torus)

const point1 = new THREE.PointLight(0xffffff, 500)
point1.position.set(-2, 4, 2)
const point2 = new THREE.PointLight(0xffffff, 50)
point1.position.set(2, 4, 4)
scene.add(point1, point2)

//TODO : add a lil-gui panel with H, S and V sliders. Use hsvToRGB to convert the values and apply them to the sphere's color
function hsvToRGB(h, s, v) {
    const c = v * s                                  // chroma: strength of the color
    const hp = h / 60                                // 360 / 6 = which of the 6 sectors
    const x = c * (1 - Math.abs((hp % 2) - 1))       // blend value: rises and falls within a sector
    let r = 0, g = 0, b = 0
    if (hp < 1) { r = c; g = x }                     // Red -> Yellow (0-60)
    else if (hp < 2) { r = x; g = c }                // Yellow -> Green (60-120)
    else if (hp < 3) { g = c; b = x }                // Green -> Cyan (120-180)
    else if (hp < 4) { g = x; b = c }                // Cyan -> Blue (180-240)
    else if (hp < 5) { r = x; b = c }                // Blue -> Magenta (240-300)
    else { r = c; b = x }                            // Magenta -> Red (300-360)
    const m = v - c                                  // lifts all channels so the brightest equals V
    return { r: r + m, g: g + m, b: b + m }
}

function animate() {
    requestAnimationFrame(animate)
    control.update()
    SRGBrenderer.render(scene, camera)
    LinearRenderer.render(scene, camera)
}
animate()