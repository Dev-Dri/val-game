<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as THREE from 'three';
import QuoteModal from './QuoteModal.vue';

const canvasContainer = ref(null);
const showMessage = ref(false);
const messageText = ref('');

// Chat bubble state
const showChatBubble = ref(true);
const chatBubblePosition = ref({ x: 0, y: 0 });
const codingThoughts = [
    "const love = true; 💕",
    "// thinking of you...",
    "if (you) return ❤️",
    "while(true) { love++; }",
    "function sayILoveYou() {}",
    "// TODO: hug you 🤗",
    "let feelings = '💖💖💖';",
    "await seeYou.soon();",
];
const currentThought = ref(codingThoughts[0]);
let thoughtInterval = null;

// Quote modal state
const isModalOpen = ref(false);
const selectedTulipColor = ref('pink');

let scene, camera, renderer, clock;
let tulips = [];
let character = null;
let characterGroup = null;
let laptop = null;
let isCharacterStartled = false;
let startleTime = 0;
let mousePosition = new THREE.Vector2();
let smoothMousePosition = new THREE.Vector2();
let raycaster = new THREE.Raycaster();
let animationId = null;

// Camera orbit controls
let isDragging = false;
let dragMoved = false;
let previousMousePosition = { x: 0, y: 0 };
let cameraOrbit = { theta: 0, phi: Math.PI / 6 };
let targetCameraOrbit = { theta: 0, phi: Math.PI / 6 };
let cameraDistance = 14;
let targetCameraDistance = 14;
const minDistance = 6;
const maxDistance = 25;
const cameraTarget = new THREE.Vector3(0, 1, 0);

// Colors
const COLORS = {
    pink: 0xf472b6,
    red: 0xf87171,
    yellow: 0xfde047,
    purple: 0xc4b5fd,
    white: 0xfff1f2,
    coral: 0xfda4af,
    stem: 0x22c55e,
    ground: 0x4ade80,
    sky: 0xfce7f3,
    skin: 0xffdbac,
    hair: 0x4a3728,
    shirt: 0x60a5fa,
    laptop: 0x374151,
};

// Color names for modal
const colorNames = {
    [0xf472b6]: 'pink',
    [0xf87171]: 'red',
    [0xfde047]: 'yellow',
    [0xc4b5fd]: 'purple',
    [0xfff1f2]: 'white',
    [0xfda4af]: 'coral',
};

onMounted(() => {
    initScene();
    createEnvironment();
    createTulipField();
    createCharacter();
    animate();

    // Cycle through coding thoughts
    thoughtInterval = setInterval(() => {
        const idx = Math.floor(Math.random() * codingThoughts.length);
        currentThought.value = codingThoughts[idx];
    }, 3000);

    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('click', onClick);
    window.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('wheel', onWheel, { passive: false });
});

onUnmounted(() => {
    if (thoughtInterval) clearInterval(thoughtInterval);

    window.removeEventListener('resize', onWindowResize);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('click', onClick);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('wheel', onWheel);

    if (animationId) {
        cancelAnimationFrame(animationId);
    }

    if (renderer) {
        renderer.dispose();
    }
});

function initScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(COLORS.sky);
    scene.fog = new THREE.Fog(COLORS.sky, 15, 35);

    camera = new THREE.PerspectiveCamera(
        60,
        canvasContainer.value.clientWidth / canvasContainer.value.clientHeight,
        0.1,
        100
    );
    updateCameraPosition();

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasContainer.value.clientWidth, canvasContainer.value.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    canvasContainer.value.appendChild(renderer.domElement);

    clock = new THREE.Clock();

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    sunLight.position.set(10, 15, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0xfce7f3, 0x4ade80, 0.4);
    scene.add(hemiLight);
}

function createEnvironment() {
    // Ground
    const groundGeometry = new THREE.CircleGeometry(25, 64);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: COLORS.ground });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Hills
    const hillGeometry = new THREE.SphereGeometry(8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const hillMaterial = new THREE.MeshLambertMaterial({ color: 0x86efac });

    const hill1 = new THREE.Mesh(hillGeometry, hillMaterial);
    hill1.position.set(-12, -1, -15);
    hill1.scale.set(1.5, 0.5, 1);
    scene.add(hill1);

    const hill2 = new THREE.Mesh(hillGeometry, hillMaterial);
    hill2.position.set(10, -1, -18);
    hill2.scale.set(2, 0.6, 1.2);
    scene.add(hill2);

    // Sun
    const sunGeometry = new THREE.SphereGeometry(2, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.position.set(15, 12, -20);
    scene.add(sun);

    // Sun glow
    const glowGeometry = new THREE.SphereGeometry(3, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.copy(sun.position);
    scene.add(glow);

    // Clouds
    createCloud(-8, 8, -10);
    createCloud(6, 9, -12);
    createCloud(12, 7, -8);
}

function createCloud(x, y, z) {
    const cloudGroup = new THREE.Group();
    const cloudMaterial = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9
    });

    const positions = [
        [0, 0, 0, 1],
        [0.8, 0.2, 0, 0.8],
        [-0.7, 0.1, 0.2, 0.7],
        [0.3, 0.4, -0.3, 0.6]
    ];

    positions.forEach(([px, py, pz, scale]) => {
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(scale, 16, 16), cloudMaterial);
        sphere.position.set(px, py, pz);
        cloudGroup.add(sphere);
    });

    cloudGroup.position.set(x, y, z);
    scene.add(cloudGroup);
}

function createTulip(x, z, color) {
    const tulipGroup = new THREE.Group();
    tulipGroup.userData.originalY = 0;
    tulipGroup.userData.swayOffset = Math.random() * Math.PI * 2;
    tulipGroup.userData.swaySpeed = 0.5 + Math.random() * 0.5;
    tulipGroup.userData.color = color;
    tulipGroup.userData.currentRotZ = 0;
    tulipGroup.userData.currentRotX = 0;

    // Stem
    const stemGeometry = new THREE.CylinderGeometry(0.03, 0.04, 1.2, 8);
    const stemMaterial = new THREE.MeshLambertMaterial({ color: COLORS.stem });
    const stem = new THREE.Mesh(stemGeometry, stemMaterial);
    stem.position.y = 0.6;
    stem.castShadow = true;
    tulipGroup.add(stem);

    // Leaves
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.15, 0.3, 0.05, 0.6);
    leafShape.quadraticCurveTo(0, 0.4, -0.05, 0.6);
    leafShape.quadraticCurveTo(-0.15, 0.3, 0, 0);

    const leafGeometry = new THREE.ShapeGeometry(leafShape);
    const leafMaterial = new THREE.MeshLambertMaterial({ color: COLORS.stem, side: THREE.DoubleSide });

    const leaf1 = new THREE.Mesh(leafGeometry, leafMaterial);
    leaf1.position.set(0.05, 0.1, 0);
    leaf1.rotation.set(0.3, 0.5, -0.3);
    tulipGroup.add(leaf1);

    const leaf2 = new THREE.Mesh(leafGeometry, leafMaterial);
    leaf2.position.set(-0.05, 0.15, 0);
    leaf2.rotation.set(0.3, -0.5, 0.3);
    tulipGroup.add(leaf2);

    // Flower head
    const flowerGroup = new THREE.Group();
    flowerGroup.position.y = 1.2;

    const petalGeometry = new THREE.SphereGeometry(0.15, 16, 16);
    petalGeometry.scale(0.7, 1, 0.5);
    const petalMaterial = new THREE.MeshLambertMaterial({ color: color });

    for (let i = 0; i < 6; i++) {
        const petal = new THREE.Mesh(petalGeometry, petalMaterial);
        const angle = (i / 6) * Math.PI * 2;
        petal.position.set(Math.cos(angle) * 0.08, 0, Math.sin(angle) * 0.08);
        petal.rotation.set(0.3, angle, 0);
        petal.castShadow = true;
        flowerGroup.add(petal);
    }

    const centerPetal = new THREE.Mesh(petalGeometry, petalMaterial);
    centerPetal.scale.set(1.2, 1.3, 1.2);
    centerPetal.position.y = 0.05;
    flowerGroup.add(centerPetal);

    tulipGroup.add(flowerGroup);
    tulipGroup.position.set(x, 0, z);
    tulipGroup.rotation.y = Math.random() * Math.PI * 2;

    scene.add(tulipGroup);
    tulips.push(tulipGroup);

    return tulipGroup;
}

function createTulipField() {
    const colors = [COLORS.pink, COLORS.red, COLORS.yellow, COLORS.purple, COLORS.white, COLORS.coral];

    // Create tulips, avoiding the hidden character area (far back corner)
    for (let i = 0; i < 70; i++) {
        let x, z;
        do {
            x = (Math.random() - 0.5) * 22;
            z = (Math.random() - 0.5) * 18 - 2;
        } while (x > 6 && x < 12 && z < -6 && z > -10); // Character hidden area

        const color = colors[Math.floor(Math.random() * colors.length)];
        createTulip(x, z, color);
    }
}

function createCharacter() {
    characterGroup = new THREE.Group();

    // Body
    const bodyGeometry = new THREE.CapsuleGeometry(0.4, 0.6, 8, 16);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: COLORS.shirt });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.9;
    body.castShadow = true;
    characterGroup.add(body);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.35, 32, 32);
    const headMaterial = new THREE.MeshLambertMaterial({ color: COLORS.skin });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.7;
    head.castShadow = true;
    characterGroup.add(head);

    // Curly hair
    const hairMaterial = new THREE.MeshLambertMaterial({ color: COLORS.hair });
    const hairGroup = new THREE.Group();

    for (let i = 0; i < 40; i++) {
        const curlGeometry = new THREE.SphereGeometry(0.08 + Math.random() * 0.06, 8, 8);
        const curl = new THREE.Mesh(curlGeometry, hairMaterial);

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.6;
        const radius = 0.35 + Math.random() * 0.1;

        curl.position.set(
            Math.sin(phi) * Math.cos(theta) * radius,
            Math.cos(phi) * radius * 0.8 + 0.1,
            Math.sin(phi) * Math.sin(theta) * radius
        );

        hairGroup.add(curl);
    }

    hairGroup.position.y = 1.75;
    characterGroup.add(hairGroup);

    // Eyes
    const eyeGeometry = new THREE.SphereGeometry(0.05, 16, 16);
    const eyeWhiteMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyePupilMaterial = new THREE.MeshBasicMaterial({ color: 0x2d1810 });

    const leftEyeWhite = new THREE.Mesh(eyeGeometry, eyeWhiteMaterial);
    leftEyeWhite.position.set(-0.12, 1.72, 0.3);
    characterGroup.add(leftEyeWhite);

    const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyePupilMaterial);
    leftPupil.position.set(-0.12, 1.72, 0.34);
    characterGroup.add(leftPupil);

    const rightEyeWhite = new THREE.Mesh(eyeGeometry, eyeWhiteMaterial);
    rightEyeWhite.position.set(0.12, 1.72, 0.3);
    characterGroup.add(rightEyeWhite);

    const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyePupilMaterial);
    rightPupil.position.set(0.12, 1.72, 0.34);
    characterGroup.add(rightPupil);

    // Smile (hidden initially)
    const smileGeometry = new THREE.TorusGeometry(0.08, 0.02, 8, 16, Math.PI);
    const smileMaterial = new THREE.MeshBasicMaterial({ color: 0xd4736a });
    const smile = new THREE.Mesh(smileGeometry, smileMaterial);
    smile.position.set(0, 1.6, 0.32);
    smile.rotation.x = Math.PI;
    smile.visible = false;
    smile.name = 'smile';
    characterGroup.add(smile);

    // Focused expression
    const focusedMouth = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.02, 0.02),
        new THREE.MeshBasicMaterial({ color: 0xd4736a })
    );
    focusedMouth.position.set(0, 1.6, 0.33);
    focusedMouth.name = 'focusedMouth';
    characterGroup.add(focusedMouth);

    // Arms
    const armGeometry = new THREE.CapsuleGeometry(0.08, 0.4, 4, 8);
    const armMaterial = new THREE.MeshLambertMaterial({ color: COLORS.shirt });

    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-0.5, 0.85, 0.3);
    leftArm.rotation.set(0.8, 0, 0.3);
    leftArm.name = 'leftArm';
    characterGroup.add(leftArm);

    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(0.5, 0.85, 0.3);
    rightArm.rotation.set(0.8, 0, -0.3);
    rightArm.name = 'rightArm';
    characterGroup.add(rightArm);

    // Hands
    const handGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const handMaterial = new THREE.MeshLambertMaterial({ color: COLORS.skin });

    const leftHand = new THREE.Mesh(handGeometry, handMaterial);
    leftHand.position.set(-0.35, 0.55, 0.6);
    leftHand.name = 'leftHand';
    characterGroup.add(leftHand);

    const rightHand = new THREE.Mesh(handGeometry, handMaterial);
    rightHand.position.set(0.35, 0.55, 0.6);
    rightHand.name = 'rightHand';
    characterGroup.add(rightHand);

    // Legs
    const legGeometry = new THREE.CapsuleGeometry(0.1, 0.5, 4, 8);
    const legMaterial = new THREE.MeshLambertMaterial({ color: 0x374151 });

    const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    leftLeg.position.set(-0.2, 0.25, 0.3);
    leftLeg.rotation.x = Math.PI / 2;
    characterGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    rightLeg.position.set(0.2, 0.25, 0.3);
    rightLeg.rotation.x = Math.PI / 2;
    characterGroup.add(rightLeg);

    // Laptop
    createLaptop();

    // Stool
    const stoolGeometry = new THREE.CylinderGeometry(0.5, 0.4, 0.3, 16);
    const stoolMaterial = new THREE.MeshLambertMaterial({ color: 0x8b5a2b });
    const stool = new THREE.Mesh(stoolGeometry, stoolMaterial);
    stool.position.set(0, 0.15, 0);
    stool.castShadow = true;
    characterGroup.add(stool);

    // Position character in a hidden corner - user must explore to find
    characterGroup.position.set(9, 0, -8);
    characterGroup.rotation.y = -Math.PI / 4; // Facing slightly away
    scene.add(characterGroup);

    character = characterGroup;
}

function createLaptop() {
    const laptopGroup = new THREE.Group();

    const baseGeometry = new THREE.BoxGeometry(0.8, 0.05, 0.5);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: COLORS.laptop });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    laptopGroup.add(base);

    const screenGeometry = new THREE.BoxGeometry(0.75, 0.5, 0.03);
    const screenMaterial = new THREE.MeshLambertMaterial({ color: COLORS.laptop });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.set(0, 0.27, -0.22);
    screen.rotation.x = -0.3;
    laptopGroup.add(screen);

    const displayGeometry = new THREE.PlaneGeometry(0.65, 0.4);
    const displayMaterial = new THREE.MeshBasicMaterial({ color: 0x1e3a5f });
    const display = new THREE.Mesh(displayGeometry, displayMaterial);
    display.position.set(0, 0.27, -0.2);
    display.rotation.x = -0.3;
    laptopGroup.add(display);

    // Code lines
    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    for (let i = 0; i < 5; i++) {
        const lineGeometry = new THREE.PlaneGeometry(0.3 + Math.random() * 0.2, 0.02);
        const line = new THREE.Mesh(lineGeometry, lineMaterial);
        line.position.set(-0.1 + Math.random() * 0.1, 0.35 - i * 0.07, -0.19);
        line.rotation.x = -0.3;
        laptopGroup.add(line);
    }

    laptopGroup.position.set(0, 0.5, 0.8);
    characterGroup.add(laptopGroup);
    laptop = laptopGroup;
}

function startleCharacter() {
    if (isCharacterStartled) return;

    isCharacterStartled = true;
    startleTime = clock.getElapsedTime();
    showChatBubble.value = false; // Hide chat bubble when startled

    const smile = characterGroup.getObjectByName('smile');
    const focusedMouth = characterGroup.getObjectByName('focusedMouth');
    if (smile) smile.visible = true;
    if (focusedMouth) focusedMouth.visible = false;

    setTimeout(() => {
        showMessage.value = true;
        messageText.value = "I love you! 💕";
    }, 500);
}

function resetCharacter() {
    // Reset character to coding state
    isCharacterStartled = false;

    const smile = characterGroup.getObjectByName('smile');
    const focusedMouth = characterGroup.getObjectByName('focusedMouth');
    if (smile) smile.visible = false;
    if (focusedMouth) focusedMouth.visible = true;

    // Reset arms to typing position
    const leftArm = characterGroup.getObjectByName('leftArm');
    const rightArm = characterGroup.getObjectByName('rightArm');
    const leftHand = characterGroup.getObjectByName('leftHand');
    const rightHand = characterGroup.getObjectByName('rightHand');

    if (leftArm) {
        leftArm.rotation.set(0.8, 0, 0.3);
        leftArm.position.y = 0.85;
    }
    if (rightArm) {
        rightArm.rotation.set(0.8, 0, -0.3);
        rightArm.position.y = 0.85;
    }
    if (leftHand) {
        leftHand.position.set(-0.35, 0.55, 0.6);
    }
    if (rightHand) {
        rightHand.position.set(0.35, 0.55, 0.6);
    }

    // Reset position
    characterGroup.position.y = 0;

    // Show chat bubble again after a delay
    setTimeout(() => {
        showChatBubble.value = true;
    }, 500);
}

function closeMessage() {
    showMessage.value = false;
    // Reset character after modal closes
    setTimeout(() => {
        resetCharacter();
    }, 300);
}

function closeQuoteModal() {
    isModalOpen.value = false;
}

// Event Handlers
function onMouseMove(event) {
    mousePosition.x = (event.clientX / window.innerWidth) * 2 - 1;
    mousePosition.y = -(event.clientY / window.innerHeight) * 2 + 1;

    if (isDragging) {
        dragMoved = true;
        const deltaX = event.clientX - previousMousePosition.x;
        const deltaY = event.clientY - previousMousePosition.y;

        targetCameraOrbit.theta -= deltaX * 0.005;
        targetCameraOrbit.phi -= deltaY * 0.005;
        targetCameraOrbit.phi = Math.max(0.1, Math.min(Math.PI / 2.5, targetCameraOrbit.phi));

        previousMousePosition.x = event.clientX;
        previousMousePosition.y = event.clientY;
    }
}

function onMouseDown(event) {
    isDragging = true;
    dragMoved = false;
    previousMousePosition.x = event.clientX;
    previousMousePosition.y = event.clientY;
}

function onMouseUp() {
    isDragging = false;
}

function onWheel(event) {
    event.preventDefault();
    targetCameraDistance += event.deltaY * 0.01;
    targetCameraDistance = Math.max(minDistance, Math.min(maxDistance, targetCameraDistance));
}

// Touch controls
let touchStartDistance = 0;

function onTouchStart(event) {
    if (event.touches.length === 1) {
        isDragging = true;
        dragMoved = false;
        previousMousePosition.x = event.touches[0].clientX;
        previousMousePosition.y = event.touches[0].clientY;
        mousePosition.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mousePosition.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
    } else if (event.touches.length === 2) {
        event.preventDefault();
        touchStartDistance = Math.hypot(
            event.touches[0].clientX - event.touches[1].clientX,
            event.touches[0].clientY - event.touches[1].clientY
        );
    }
}

function onTouchMove(event) {
    if (event.touches.length === 1 && isDragging) {
        const deltaX = event.touches[0].clientX - previousMousePosition.x;
        const deltaY = event.touches[0].clientY - previousMousePosition.y;

        if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
            dragMoved = true;
        }

        targetCameraOrbit.theta -= deltaX * 0.008;
        targetCameraOrbit.phi -= deltaY * 0.008;
        targetCameraOrbit.phi = Math.max(0.1, Math.min(Math.PI / 2.5, targetCameraOrbit.phi));

        previousMousePosition.x = event.touches[0].clientX;
        previousMousePosition.y = event.touches[0].clientY;
        mousePosition.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mousePosition.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
    } else if (event.touches.length === 2) {
        event.preventDefault();
        const currentDistance = Math.hypot(
            event.touches[0].clientX - event.touches[1].clientX,
            event.touches[0].clientY - event.touches[1].clientY
        );
        const delta = touchStartDistance - currentDistance;
        targetCameraDistance += delta * 0.02;
        targetCameraDistance = Math.max(minDistance, Math.min(maxDistance, targetCameraDistance));
        touchStartDistance = currentDistance;
    }
}

function onTouchEnd() {
    // If user didn't drag much, treat as a tap/click
    if (!dragMoved) {
        handleClick();
    }
    isDragging = false;
    dragMoved = false;
}

function onClick(event) {
    // Don't handle clicks if we were dragging
    if (dragMoved) return;
    handleClick();
}

function handleClick() {
    raycaster.setFromCamera(mousePosition, camera);

    // Check character click
    if (characterGroup) {
        const characterIntersects = raycaster.intersectObjects(characterGroup.children, true);
        if (characterIntersects.length > 0) {
            startleCharacter();
            return;
        }
    }

    // Check tulip clicks - open quote modal
    const tulipIntersects = raycaster.intersectObjects(tulips.flatMap(t => t.children), true);
    if (tulipIntersects.length > 0) {
        // Find the parent tulip group to get its color
        let clickedTulip = tulipIntersects[0].object;
        while (clickedTulip.parent && !clickedTulip.userData.color) {
            clickedTulip = clickedTulip.parent;
        }

        const tulipColor = clickedTulip.userData?.color;
        selectedTulipColor.value = colorNames[tulipColor] || 'pink';
        isModalOpen.value = true;
    }
}

function updateCameraPosition() {
    const x = cameraDistance * Math.sin(cameraOrbit.phi) * Math.sin(cameraOrbit.theta);
    const y = cameraDistance * Math.cos(cameraOrbit.phi) + 2;
    const z = cameraDistance * Math.sin(cameraOrbit.phi) * Math.cos(cameraOrbit.theta);

    camera.position.set(cameraTarget.x + x, cameraTarget.y + y, cameraTarget.z + z);
    camera.lookAt(cameraTarget);
}

function onWindowResize() {
    if (!canvasContainer.value) return;
    camera.aspect = canvasContainer.value.clientWidth / canvasContainer.value.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvasContainer.value.clientWidth, canvasContainer.value.clientHeight);
}

function animate() {
    animationId = requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Smooth camera movement
    cameraOrbit.theta += (targetCameraOrbit.theta - cameraOrbit.theta) * 0.08;
    cameraOrbit.phi += (targetCameraOrbit.phi - cameraOrbit.phi) * 0.08;
    cameraDistance += (targetCameraDistance - cameraDistance) * 0.08;
    updateCameraPosition();

    // Smooth mouse position for tulip effect
    smoothMousePosition.x += (mousePosition.x - smoothMousePosition.x) * 0.06;
    smoothMousePosition.y += (mousePosition.y - smoothMousePosition.y) * 0.06;

    // Animate tulips
    tulips.forEach((tulip) => {
        const swayAmount = 0.05;
        const sway = Math.sin(time * tulip.userData.swaySpeed + tulip.userData.swayOffset) * swayAmount;

        const tulipScreenPos = tulip.position.clone().project(camera);
        const distToMouse = Math.sqrt(
            Math.pow(tulipScreenPos.x - smoothMousePosition.x, 2) +
            Math.pow(tulipScreenPos.y - smoothMousePosition.y, 2)
        );

        const mouseInfluence = Math.max(0, 1 - distToMouse * 1.5) * 0.2;
        const mouseDirectionX = smoothMousePosition.x - tulipScreenPos.x;
        const mouseDirectionY = smoothMousePosition.y - tulipScreenPos.y;

        const targetRotZ = sway + mouseInfluence * mouseDirectionX * 3;
        const targetRotX = Math.sin(time * tulip.userData.swaySpeed * 0.7 + tulip.userData.swayOffset) * swayAmount * 0.5 + mouseInfluence * mouseDirectionY * 2;

        tulip.userData.currentRotZ += (targetRotZ - tulip.userData.currentRotZ) * 0.1;
        tulip.userData.currentRotX += (targetRotX - tulip.userData.currentRotX) * 0.1;

        tulip.rotation.z = tulip.userData.currentRotZ;
        tulip.rotation.x = tulip.userData.currentRotX;
    });

    // Animate character
    if (characterGroup) {
        // Update chat bubble position (above character's head)
        if (showChatBubble.value && canvasContainer.value) {
            const headPosition = new THREE.Vector3(
                characterGroup.position.x,
                characterGroup.position.y + 2.5,
                characterGroup.position.z
            );
            headPosition.project(camera);

            const rect = canvasContainer.value.getBoundingClientRect();
            chatBubblePosition.value = {
                x: ((headPosition.x + 1) / 2) * rect.width,
                y: ((-headPosition.y + 1) / 2) * rect.height
            };
        }

        if (!isCharacterStartled) {
            // Typing animation
            const leftHand = characterGroup.getObjectByName('leftHand');
            const rightHand = characterGroup.getObjectByName('rightHand');

            if (leftHand) leftHand.position.y = 0.55 + Math.sin(time * 8) * 0.02;
            if (rightHand) rightHand.position.y = 0.55 + Math.sin(time * 8 + Math.PI) * 0.02;
        } else {
            // Startled animation
            const timeSinceStartle = time - startleTime;

            const leftArm = characterGroup.getObjectByName('leftArm');
            const rightArm = characterGroup.getObjectByName('rightArm');
            const leftHand = characterGroup.getObjectByName('leftHand');
            const rightHand = characterGroup.getObjectByName('rightHand');

            const armLift = Math.min(timeSinceStartle * 3, 1);

            if (leftArm) {
                leftArm.rotation.set(0.8 - armLift * 1.5, 0, 0.3 - armLift * 0.8);
                leftArm.position.y = 0.85 + armLift * 0.3;
            }
            if (rightArm) {
                rightArm.rotation.set(0.8 - armLift * 1.5, 0, -0.3 + armLift * 0.8);
                rightArm.position.y = 0.85 + armLift * 0.3;
            }
            if (leftHand) {
                leftHand.position.set(-0.5 - armLift * 0.2, 0.55 + armLift * 0.8, 0.6 - armLift * 0.4);
            }
            if (rightHand) {
                rightHand.position.set(0.5 + armLift * 0.2, 0.55 + armLift * 0.8, 0.6 - armLift * 0.4);
            }

            if (timeSinceStartle < 0.5) {
                characterGroup.position.y = Math.sin(timeSinceStartle * Math.PI * 2) * 0.2;
            } else {
                characterGroup.position.y = Math.abs(Math.sin(time * 3)) * 0.05;
            }
        }
    }

    renderer.render(scene, camera);
}
</script>

<template>
    <div class="relative w-full h-screen overflow-hidden">
        <!-- Three.js Canvas -->
        <div ref="canvasContainer" class="w-full h-full" />

        <!-- Chat bubble above character -->
        <Transition name="chat">
            <div v-if="showChatBubble && chatBubblePosition.x > 0"
                class="absolute pointer-events-none z-30 transform -translate-x-1/2" :style="{
                    left: `${chatBubblePosition.x}px`,
                    top: `${chatBubblePosition.y}px`
                }">
                <div
                    class="bg-white/95 backdrop-blur-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shadow-lg border border-pink-200 max-w-[120px] sm:max-w-[180px]">
                    <p
                        class="text-[10px] sm:text-xs font-mono text-gray-700 whitespace-nowrap overflow-hidden text-ellipsis">
                        {{ currentThought }}
                    </p>
                </div>
                <!-- Chat bubble tail -->
                <div
                    class="absolute left-1/2 -translate-x-1/2 -bottom-1.5 sm:-bottom-2 w-0 h-0 border-l-[6px] sm:border-l-[8px] border-l-transparent border-r-[6px] sm:border-r-[8px] border-r-transparent border-t-[6px] sm:border-t-[8px] border-t-white/95">
                </div>
            </div>
        </Transition>

        <!-- Quote Modal for tulip clicks -->
        <QuoteModal :is-open="isModalOpen" :tulip-color="selectedTulipColor" @close="closeQuoteModal" />

        <!-- Love message overlay when clicking character -->
        <Transition name="bounce">
            <div v-if="showMessage" class="absolute inset-0 flex items-center justify-center z-50 p-4"
                @click="closeMessage">
                <div
                    class="bg-gradient-to-br from-pink-100 to-rose-100 border-2 border-pink-300 px-6 sm:px-12 py-5 sm:py-8 rounded-2xl sm:rounded-3xl shadow-2xl text-center transform animate-bounce-slow cursor-pointer max-w-[90vw] sm:max-w-md">
                    <div class="text-3xl sm:text-6xl mb-3 sm:mb-4">💕</div>
                    <h1 class="text-xl sm:text-4xl font-bold text-pink-600 mb-1 sm:mb-2">{{ messageText }}</h1>
                    <p class="text-pink-400 text-xs sm:text-base">Happy Valentine's Day!</p>
                    <div class="flex justify-center gap-2 mt-3 sm:mt-4 text-xl sm:text-2xl">
                        <span class="animate-bounce" style="animation-delay: 0ms;">🌷</span>
                        <span class="animate-bounce" style="animation-delay: 100ms;">💖</span>
                        <span class="animate-bounce" style="animation-delay: 200ms;">🌷</span>
                    </div>
                    <p class="text-pink-300 text-[10px] sm:text-xs mt-3 sm:mt-4">tap anywhere to close</p>
                </div>
            </div>
        </Transition>

        <!-- Instructions -->
        <div class="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 text-center w-full px-4">
            <p
                class="text-white/80 text-[10px] sm:text-sm font-medium bg-black/20 backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full inline-block max-w-full">
                <span class="hidden sm:inline">🖱️ Drag to explore • Click flowers for love quotes • Find the hidden
                    surprise!</span>
                <span class="sm:hidden">👆 Swipe to explore • Tap flowers • Find the surprise! 💕</span>
            </p>
        </div>

        <!-- Title -->
        <div class="absolute top-3 sm:top-4 left-1/2 -translate-x-1/2">
            <h1 class="text-pink-600/70 text-xs sm:text-lg font-light tracking-widest whitespace-nowrap">
                ✨ Garden of Love ✨
            </h1>
        </div>
    </div>
</template>

<style scoped>
.bounce-enter-active {
    animation: bounceIn 0.6s ease-out;
}

.bounce-leave-active {
    animation: bounceOut 0.3s ease-in;
}

@keyframes bounceIn {
    0% {
        transform: scale(0);
        opacity: 0;
    }

    50% {
        transform: scale(1.1);
    }

    100% {
        transform: scale(1);
        opacity: 1;
    }
}

@keyframes bounceOut {
    0% {
        transform: scale(1);
        opacity: 1;
    }

    100% {
        transform: scale(0);
        opacity: 0;
    }
}

.chat-enter-active {
    animation: chatIn 0.3s ease-out;
}

.chat-leave-active {
    animation: chatOut 0.2s ease-in;
}

@keyframes chatIn {
    0% {
        transform: translateX(-50%) scale(0) translateY(10px);
        opacity: 0;
    }

    100% {
        transform: translateX(-50%) scale(1) translateY(0);
        opacity: 1;
    }
}

@keyframes chatOut {
    0% {
        transform: translateX(-50%) scale(1) translateY(0);
        opacity: 1;
    }

    100% {
        transform: translateX(-50%) scale(0) translateY(10px);
        opacity: 0;
    }
}

.animate-bounce-slow {
    animation: bounce-slow 2s ease-in-out infinite;
}

@keyframes bounce-slow {

    0%,
    100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-10px);
    }
}
</style>
