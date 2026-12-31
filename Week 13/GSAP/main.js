import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3/index.js'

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
cube.position.set(0, 0, -3) 
cube.castShadow = true
scene.add(cube)
objects.push({ mesh: cube, type: 'cube' })

const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32)
const sphereMaterial = new THREE.MeshLambertMaterial({ color: 0x0000ff, transparent: true })
const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
sphere.position.set(-3, 0, 0)
sphere.castShadow = true
scene.add(sphere)

const torusGeometry = new THREE.TorusGeometry(0.7, 0.3, 16, 100)
const torusMaterial = new THREE.MeshLambertMaterial({ color: 0x00ff00 })
const torus = new THREE.Mesh(torusGeometry, torusMaterial)
torus.position.set(3, 0, 0)
torus.castShadow = true
scene.add(torus)

const plane = new THREE.Mesh(new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x0c5490, side: THREE.DoubleSide }))
plane.rotation.x = -Math.PI / 2
plane.position.y = -1
plane.receiveShadow = true
scene.add(plane)


// GSAP timeline: a playlist that plays forward, then backward, forever
const masterTimeline = gsap.timeline({ repeat: -1, yoyo: true })

masterTimeline
    .to(sphere.position, { duration: 2, x: 3, y: 3, ease: 'bounce.out' })
    .to(torus.rotation, { duration: 2, x: Math.PI, z: Math.PI, ease: 'power3.inOut' }, '-=1.5')
    .to(sphere.scale, { duration: 1, x: 2, y: 2, z: 2, ease: 'elastic.out(1, 0.3)' }, '-=1')
    .to(torus.position, { duration: 1.5, y: 2, ease: 'power2.inOut' }, '-=1')

// Button animations
function animateBasic() {
    gsap.to(sphere.position, {
        duration: 2,
        x: Math.random() * 8 - 4,
        y: Math.random() * 4,
        z: Math.random() * 8 - 4,
        ease: 'bounce.out'
    })
    gsap.to(sphere.rotation, {
        duration: 2,
        x: Math.random() * Math.PI * 2,
        y: Math.random() * Math.PI * 2,
        z: Math.random() * Math.PI * 2,
        ease: 'power2.inOut'
    })
}

function animateSequence() {
    gsap.timeline()
        .to(sphere.scale, { duration: 0.5, x: 0.1, y: 0.1, z: 0.1, ease: 'power2.in' })
        .to(sphere.position, { duration: 0.3, y: 5, ease: 'power2.out' })
        .to(sphere.scale, { duration: 0.5, x: 2, y: 2, z: 2, ease: 'elastic.out' })
        .to(sphere.position, { duration: 1, y: 0, ease: 'bounce.out' })
        .to(sphere.scale, { duration: 0.5, x: 1, y: 1, z: 1, ease: 'power2.inOut' })
}

function animateStagger() {
    gsap.to([sphere.position, torus.position], {
        duration: 1.5, y: 3, stagger: 0.3, ease: 'power2.out', yoyo: true, repeat: 1
    })
}

function animatePhysics() {
    gsap.to(sphere.position, {
        duration: 3,
        x: (Math.random() - 0.5) * 8,
        y: Math.random() * 4,
        z: (Math.random() - 0.5) * 8,
        ease: 'power2.out'
    })
    gsap.to(sphere.material, { duration: 2, opacity: 0.5, repeat: 3, yoyo: true, ease: 'power2.inOut' })
}

function animateMorphing() {
    gsap.timeline()
        .to(torus.scale, { duration: 1, x: 2, y: 0.5, z: 2, ease: 'power2.inOut' })
        .to(torus.scale, { duration: 1, x: 0.5, y: 2, z: 0.5, ease: 'power2.inOut' })
        .to(torus.scale, { duration: 1, x: 1, y: 1, z: 1, ease: 'elastic.out' })

    gsap.to(torus.material.color, {
        duration: 3, r: Math.random(), g: Math.random(), b: Math.random(),
        repeat: 2, yoyo: true, ease: 'power2.inOut'
    })
}

function resetAll() {
    gsap.to(sphere.position, { duration: 1, x: -3, y: 0, z: 0 })
    gsap.to(sphere.rotation, { duration: 1, x: 0, y: 0, z: 0 })
    gsap.to(sphere.scale, { duration: 1, x: 1, y: 1, z: 1 })
    gsap.to(torus.position, { duration: 1, x: 3, y: 0, z: 0 })
    gsap.to(torus.rotation, { duration: 1, x: 0, y: 0, z: 0 })
    gsap.to(torus.scale, { duration: 1, x: 1, y: 1, z: 1 })
}

// Create the buttons on the screen
const menu = document.createElement('div')
menu.style.cssText = 'position: fixed; top: 10px; left: 10px'
document.body.appendChild(menu)

const buttons = {
    Basic: animateBasic,
    Sequence: animateSequence,
    Stagger: animateStagger,
    Physics: animatePhysics,
    Morphing: animateMorphing,
    Reset: resetAll
}

Object.entries(buttons).forEach(([name, action]) => {
    const button = document.createElement('button')
    button.textContent = name
    button.onclick = () => {
        masterTimeline.pause() // stop the loop so it doesn't fight the button
        action()
    }
    menu.appendChild(button)
})

//animation variables
const animationSpeed = 0.02

function animate() {
    requestAnimationFrame(animate)

    objects.forEach(obj => {
        switch (obj.type) {
            case 'cube':
                // Spin on all three axes, each at a different speed
                obj.mesh.rotation.x += animationSpeed
                obj.mesh.rotation.y += animationSpeed * 2
                obj.mesh.rotation.z += animationSpeed * 0.5
                break;
        }
    })

    control.update()
    renderer.render(scene, camera)
}
animate()