import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)
camera.position.set(0, 5, 8)
camera.lookAt(0, 0, 0)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)
control.enableDamping = true

scene.add(new THREE.AmbientLight(0xffffff, 0.3))

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(10, 10, 5);
directionalLight.castShadow = true;
scene.add(directionalLight);

const objects = [];

const cubeGeometry = new THREE.BoxGeometry(1, 1, 1)
const cubeMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 })
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial)
cube.position.set(-3, 0, 0)
cube.castShadow = true
scene.add(cube)
objects.push({ mesh: cube, type: 'cube' }) //mesh is the actual cube, and type is its label for the switch. 

const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32)
const sphereMaterial = new THREE.MeshLambertMaterial({ color: 0x0000ff })
const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
sphere.position.set(0, 0, 0)
sphere.castShadow = true
scene.add(sphere)
objects.push({ mesh: sphere, type: 'sphere' })

const torusGeometry = new THREE.TorusGeometry(0.7, 0.3, 16, 100)
const torusMaterial = new THREE.MeshLambertMaterial({ color: 0x00ff00 })
const torus = new THREE.Mesh(torusGeometry, torusMaterial)
torus.position.set(3, 0, 0)
torus.castShadow = true
scene.add(torus)
objects.push({ mesh: torus, type: 'torus' })

const plane = new THREE.Mesh(new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x0c5490, side: THREE.DoubleSide }))
plane.rotation.x = -Math.PI / 2
plane.position.y = -1
plane.receiveShadow = true
scene.add(plane)


//animation variables
let frameCount = 0;
const animationSpeed = 0.02

function animate() {
    requestAnimationFrame(animate)
    frameCount++ //animate() runs once for every frame the screen draws, so frameCount goes 1, 2, 3, 4 and so on

    objects.forEach(obj => {
        switch (obj.type) {
            case 'cube':
                // Spin on all three axes, each at a different speed
                obj.mesh.rotation.x += animationSpeed 
                obj.mesh.rotation.y += animationSpeed * 2 
                obj.mesh.rotation.z += animationSpeed * 0.5  
                break;

            case 'sphere':
                //Bouncing motion ,it will touch the floor and bounce back up
                obj.mesh.position.y = -0.5 + Math.abs(Math.sin(frameCount * animationSpeed * 2)) * 2
                break;

            case 'torus':
                obj.mesh.position.z = Math.sin(frameCount * animationSpeed) * 2
                obj.mesh.rotation.x += animationSpeed
                obj.mesh.rotation.y += animationSpeed * 0.7
                break;

        }
    })

    control.update()
    renderer.render(scene, camera)
}
animate()