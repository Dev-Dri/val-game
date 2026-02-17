<script setup>
import { computed } from 'vue';

const props = defineProps({
    tulip: {
        type: Object,
        required: true
    },
    swayAngle: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['click']);

// Position styles
const positionStyle = computed(() => ({
    left: `${props.tulip.x}%`,
    bottom: `${props.tulip.y}%`,
    zIndex: props.tulip.zIndex,
    height: `${props.tulip.height}px`,
}));

// Transform for sway - pivot from bottom (stem base)
const swayStyle = computed(() => ({
    transform: `rotate(${props.swayAngle}deg)`,
    transformOrigin: 'bottom center',
}));

// Cuter color mapping with softer, more romantic tones
const flowerColors = {
    red: { primary: '#f87171', secondary: '#ef4444', highlight: '#fca5a5', center: '#fcd34d' },
    pink: { primary: '#f9a8d4', secondary: '#f472b6', highlight: '#fbcfe8', center: '#fde047' },
    yellow: { primary: '#fde047', secondary: '#facc15', highlight: '#fef08a', center: '#fb923c' },
    purple: { primary: '#c4b5fd', secondary: '#a78bfa', highlight: '#ddd6fe', center: '#fbbf24' },
    white: { primary: '#fdf4ff', secondary: '#fae8ff', highlight: '#ffffff', center: '#fcd34d' },
    orange: { primary: '#fdba74', secondary: '#fb923c', highlight: '#fed7aa', center: '#fde047' },
    coral: { primary: '#fda4af', secondary: '#fb7185', highlight: '#fecdd3', center: '#fef08a' },
    lavender: { primary: '#e9d5ff', secondary: '#d8b4fe', highlight: '#f3e8ff', center: '#fbbf24' },
};

const colors = computed(() => flowerColors[props.tulip.color] || flowerColors.pink);

// Computed dimensions - made slightly larger and cuter proportions
const flowerWidth = computed(() => props.tulip.height * 0.4);
const flowerHeight = computed(() => props.tulip.height * 0.35);
const stemHeight = computed(() => props.tulip.height * 0.65);
const leafWidth = computed(() => props.tulip.height * 0.55);
const leafHeight = computed(() => props.tulip.height * 0.4);
const leafBottom = computed(() => props.tulip.height * 0.18);

function handleClick() {
    emit('click', props.tulip);
}
</script>

<template>
    <div class="absolute flex flex-col items-center will-change-transform cursor-pointer group" :style="positionStyle"
        @click="handleClick">
        <div class="flex flex-col items-center transition-transform duration-150 group-hover:scale-110 group-active:scale-95"
            :style="swayStyle">
            <!-- Cuter flower head (SVG) with rounder petals -->
            <svg :width="flowerWidth" :height="flowerHeight" viewBox="0 0 50 45" class="drop-shadow-sm"
                style="filter: drop-shadow(0 2px 3px rgba(0,0,0,0.1));">
                <!-- Back petals -->
                <ellipse cx="12" cy="22" rx="11" ry="18" :fill="colors.secondary" />
                <ellipse cx="38" cy="22" rx="11" ry="18" :fill="colors.secondary" />

                <!-- Middle petals -->
                <ellipse cx="8" cy="20" rx="9" ry="16" :fill="colors.primary" />
                <ellipse cx="42" cy="20" rx="9" ry="16" :fill="colors.primary" />

                <!-- Center petal (front) -->
                <ellipse cx="25" cy="18" rx="13" ry="20" :fill="colors.primary" />

                <!-- Highlight/shine on center petal -->
                <ellipse cx="22" cy="14" rx="6" ry="10" :fill="colors.highlight" opacity="0.6" />

                <!-- Cute center detail -->
                <ellipse cx="25" cy="26" rx="4" ry="3" :fill="colors.center" opacity="0.8" />

                <!-- Tiny sparkle -->
                <circle cx="20" cy="10" r="1.5" fill="white" opacity="0.7" />
            </svg>

            <!-- Stem with slight curve -->
            <svg :width="8" :height="stemHeight" :viewBox="`0 0 8 ${stemHeight}`" class="overflow-visible">
                <defs>
                    <linearGradient id="stemGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" style="stop-color:#16a34a" />
                        <stop offset="50%" style="stop-color:#22c55e" />
                        <stop offset="100%" style="stop-color:#15803d" />
                    </linearGradient>
                </defs>
                <path :d="`M4 0 Q6 ${stemHeight * 0.5} 4 ${stemHeight}`" stroke="url(#stemGradient)" stroke-width="3"
                    fill="none" stroke-linecap="round" />
            </svg>

            <!-- Cuter leaves with curves -->
            <svg class="absolute" :style="{ bottom: `${leafBottom}px` }" :width="leafWidth" :height="leafHeight"
                viewBox="0 0 60 45">
                <defs>
                    <linearGradient id="leftLeafGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#4ade80" />
                        <stop offset="100%" style="stop-color:#22c55e" />
                    </linearGradient>
                    <linearGradient id="rightLeafGradient" x1="100%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style="stop-color:#4ade80" />
                        <stop offset="100%" style="stop-color:#16a34a" />
                    </linearGradient>
                </defs>
                <!-- Left leaf - curved and cute -->
                <path d="M30 40 Q8 32 12 8 Q18 18 30 40" fill="url(#leftLeafGradient)" />
                <!-- Left leaf vein -->
                <path d="M28 38 Q14 28 16 12" stroke="#15803d" stroke-width="0.5" fill="none" opacity="0.3" />
                <!-- Right leaf - curved and cute -->
                <path d="M30 40 Q52 32 48 8 Q42 18 30 40" fill="url(#rightLeafGradient)" />
                <!-- Right leaf vein -->
                <path d="M32 38 Q46 28 44 12" stroke="#15803d" stroke-width="0.5" fill="none" opacity="0.3" />
            </svg>
        </div>
    </div>
</template>
