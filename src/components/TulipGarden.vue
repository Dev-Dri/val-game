<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import Tulip from './Tulip.vue';
import QuoteModal from './QuoteModal.vue';
import { useMouseTracker } from '../composables/useMouseTracker.js';
import { useTulipPhysics } from '../composables/useTulipPhysics.js';
import { useAnimationLoop } from '../composables/useAnimationLoop.js';
import { generateTulips, generateSingleTulip } from '../utils/generateTulips.js';

// Configuration - more flowers!
const INITIAL_TULIP_COUNT = 50;
const MAX_TULIPS = 100;

// Generate tulips once
const tulips = ref(generateTulips(INITIAL_TULIP_COUNT));

// Modal state
const isModalOpen = ref(false);
const selectedTulip = ref(null);

// Floating hearts
const hearts = ref([]);
const heartId = ref(0);

// Mouse tracking
const { mousePosition, isMouseInWindow } = useMouseTracker();

// Physics simulation - needs to be reactive to tulip changes
const physicsState = ref(null);

function initPhysics() {
    const { tulipStates, updateTargetAngles, updateCurrentAngles } = useTulipPhysics(tulips.value);
    physicsState.value = { tulipStates, updateTargetAngles, updateCurrentAngles };
}

initPhysics();

// Container ref for position calculations
const gardenRef = ref(null);

// Convert percentage position to pixels
function getTulipPixelPosition(tulip) {
    if (!gardenRef.value) return { x: 0, y: 0 };
    const rect = gardenRef.value.getBoundingClientRect();
    return {
        x: (tulip.x / 100) * rect.width,
        y: rect.height - (tulip.y / 100) * rect.height - tulip.height / 2,
    };
}

// Animation loop
useAnimationLoop((deltaTime) => {
    if (!physicsState.value) return;

    // Update target angles based on mouse position
    physicsState.value.updateTargetAngles(
        mousePosition.value.x,
        mousePosition.value.y,
        isMouseInWindow.value,
        getTulipPixelPosition
    );

    // Animate toward target angles with spring physics
    physicsState.value.updateCurrentAngles(deltaTime);
});

// Get current angle for a tulip
function getTulipAngle(id) {
    if (!physicsState.value) return 0;
    return physicsState.value.tulipStates.value.get(id)?.currentAngle ?? 0;
}

// Handle tulip click - open modal
function handleTulipClick(tulip) {
    selectedTulip.value = tulip;
    isModalOpen.value = true;
}

// Close modal
function closeModal() {
    isModalOpen.value = false;
    selectedTulip.value = null;
}

// Add new flower
function addFlower() {
    if (tulips.value.length >= MAX_TULIPS) return;

    const newTulip = generateSingleTulip(tulips.value.length);
    tulips.value.push(newTulip);

    // Add physics state for new tulip
    if (physicsState.value) {
        physicsState.value.tulipStates.value.set(newTulip.id, {
            currentAngle: (Math.random() - 0.5) * 2,
            targetAngle: 0,
            velocity: 0,
        });
    }

    // Sort by y for proper layering
    tulips.value.sort((a, b) => a.y - b.y);
}

// Check if can add more flowers
const canAddMore = computed(() => tulips.value.length < MAX_TULIPS);
const flowerCount = computed(() => tulips.value.length);

// Spawn floating hearts periodically
function spawnHeart() {
    const id = heartId.value++;
    hearts.value.push({
        id,
        x: 10 + Math.random() * 80,
        size: 12 + Math.random() * 16,
        duration: 8 + Math.random() * 6,
        delay: Math.random() * 2,
        opacity: 0.15 + Math.random() * 0.25,
    });

    // Remove heart after animation
    setTimeout(() => {
        hearts.value = hearts.value.filter(h => h.id !== id);
    }, 16000);
}

let heartInterval;
onMounted(() => {
    // Spawn initial hearts
    for (let i = 0; i < 5; i++) {
        setTimeout(() => spawnHeart(), i * 1500);
    }
    // Continue spawning
    heartInterval = setInterval(spawnHeart, 3000);
});

onUnmounted(() => {
    clearInterval(heartInterval);
});
</script>

<template>
    <div ref="gardenRef" class="relative w-full h-screen overflow-hidden select-none"
        style="background: linear-gradient(to bottom, #fce7f3 0%, #fdf2f8 15%, #fff1f2 30%, #fecdd3 60%, #fda4af 100%);">
        <!-- Soft sun with romantic glow -->
        <div class="absolute top-8 right-20 w-28 h-28 rounded-full"
            style="background: radial-gradient(circle, #fef08a 0%, #fde047 40%, #facc15 100%); box-shadow: 0 0 80px 30px rgba(253, 224, 71, 0.4), 0 0 120px 60px rgba(254, 202, 202, 0.3);" />

        <!-- Distant hills/mountains -->
        <div class="absolute bottom-[30%] left-0 right-0 h-[20%] opacity-30"
            style="background: linear-gradient(to bottom, transparent 0%, #86efac 100%); border-radius: 50% 60% 0 0 / 100% 100% 0 0;" />
        <div class="absolute bottom-[28%] left-[-10%] right-[40%] h-[18%] opacity-20"
            style="background: linear-gradient(to bottom, transparent 0%, #4ade80 100%); border-radius: 60% 80% 0 0 / 100% 100% 0 0;" />
        <div class="absolute bottom-[26%] left-[30%] right-[-10%] h-[22%] opacity-25"
            style="background: linear-gradient(to bottom, transparent 0%, #22c55e 100%); border-radius: 70% 50% 0 0 / 100% 100% 0 0;" />

        <!-- Soft clouds -->
        <div class="absolute top-16 left-[5%] w-40 h-16 bg-white/50 rounded-full blur-md" />
        <div class="absolute top-12 left-[10%] w-28 h-12 bg-white/40 rounded-full blur-md" />
        <div class="absolute top-20 left-[8%] w-20 h-10 bg-white/30 rounded-full blur-md" />

        <div class="absolute top-24 left-[50%] w-48 h-18 bg-white/50 rounded-full blur-md" />
        <div class="absolute top-20 left-[55%] w-32 h-14 bg-white/40 rounded-full blur-md" />
        <div class="absolute top-28 left-[52%] w-24 h-10 bg-white/30 rounded-full blur-md" />

        <div class="absolute top-36 left-[75%] w-36 h-14 bg-white/45 rounded-full blur-md" />
        <div class="absolute top-32 left-[80%] w-24 h-10 bg-white/35 rounded-full blur-md" />

        <!-- Floating hearts (Valentine subtle touch) -->
        <svg v-for="heart in hearts" :key="heart.id" class="absolute pointer-events-none animate-float-up" :style="{
            left: `${heart.x}%`,
            bottom: '-5%',
            width: `${heart.size}px`,
            height: `${heart.size}px`,
            opacity: heart.opacity,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
        }" viewBox="0 0 24 24" fill="currentColor">
            <path class="text-pink-400"
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>

        <!-- Ground with multiple layers for depth -->
        <div class="absolute bottom-0 left-0 right-0 h-[38%]"
            style="background: linear-gradient(to top, #15803d 0%, #16a34a 30%, #22c55e 60%, #4ade80 100%); border-radius: 50% 50% 0 0 / 20% 20% 0 0;" />

        <!-- Ground highlight layer -->
        <div class="absolute bottom-0 left-0 right-0 h-[35%] opacity-40"
            style="background: linear-gradient(to top, #14532d 0%, transparent 50%); border-radius: 50% 50% 0 0 / 20% 20% 0 0;" />

        <!-- Grass texture -->
        <div class="absolute bottom-0 left-0 right-0 h-[32%] opacity-20 pointer-events-none" style="background: repeating-linear-gradient(
        85deg,
        transparent,
        transparent 3px,
        rgba(34, 197, 94, 0.5) 3px,
        rgba(34, 197, 94, 0.5) 5px
      );" />

        <!-- Small decorative flowers in grass -->
        <div class="absolute bottom-[8%] left-[15%] w-2 h-2 bg-white rounded-full opacity-60" />
        <div class="absolute bottom-[10%] left-[25%] w-1.5 h-1.5 bg-pink-200 rounded-full opacity-50" />
        <div class="absolute bottom-[6%] left-[35%] w-2 h-2 bg-yellow-200 rounded-full opacity-60" />
        <div class="absolute bottom-[12%] left-[45%] w-1.5 h-1.5 bg-white rounded-full opacity-50" />
        <div class="absolute bottom-[7%] left-[55%] w-2 h-2 bg-pink-200 rounded-full opacity-60" />
        <div class="absolute bottom-[9%] left-[65%] w-1.5 h-1.5 bg-white rounded-full opacity-50" />
        <div class="absolute bottom-[11%] left-[75%] w-2 h-2 bg-yellow-200 rounded-full opacity-60" />
        <div class="absolute bottom-[8%] left-[85%] w-1.5 h-1.5 bg-pink-200 rounded-full opacity-50" />

        <!-- Tulips -->
        <Tulip v-for="tulip in tulips" :key="tulip.id" :tulip="tulip" :sway-angle="getTulipAngle(tulip.id)"
            @click="handleTulipClick" />

        <!-- Quote Modal -->
        <QuoteModal :is-open="isModalOpen" :tulip-color="selectedTulip?.color || 'pink'" @close="closeModal" />

        <!-- Add Flower Button - Fixed position, mobile friendly -->
        <button v-if="canAddMore" @click="addFlower"
            class="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2 font-medium text-sm sm:text-base">
            <span class="text-lg">🌷</span>
            <span class="hidden sm:inline">Add Flower</span>
            <span class="sm:hidden">+</span>
        </button>

        <!-- Flower counter badge -->
        <div
            class="fixed bottom-20 sm:bottom-6 left-4 sm:left-6 z-40 bg-white/80 backdrop-blur-sm px-3 sm:px-4 py-2 rounded-full shadow-lg text-xs sm:text-sm font-medium text-pink-600 flex items-center gap-2">
            <span>🌸</span>
            <span>{{ flowerCount }} / {{ MAX_TULIPS }}</span>
        </div>

        <!-- Subtle Valentine message -->
        <div
            class="absolute top-4 sm:top-6 left-1/2 -translate-x-1/2 text-pink-600/40 text-xs sm:text-sm font-light tracking-widest text-center px-4">
            ✨ A garden of love ✨
        </div>

        <!-- Instruction text - responsive -->
        <div
            class="absolute bottom-6 sm:bottom-4 left-1/2 -translate-x-1/2 text-green-800/50 text-xs sm:text-sm font-medium flex items-center gap-2 text-center px-4">
            <span class="hidden sm:inline">Move your mouse to create a gentle breeze</span>
            <span class="sm:hidden">Tap flowers for sweet messages</span>
            <span class="text-pink-400">💕</span>
        </div>
    </div>
</template>

<style>
@keyframes float-up {
    0% {
        transform: translateY(0) translateX(0) scale(0.8);
        opacity: 0;
    }

    10% {
        opacity: var(--tw-opacity, 0.3);
    }

    90% {
        opacity: var(--tw-opacity, 0.3);
    }

    100% {
        transform: translateY(-100vh) translateX(20px) scale(1);
        opacity: 0;
    }
}

.animate-float-up {
    animation: float-up linear forwards;
}
</style>
