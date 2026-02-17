<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { getRandomQuote } from '../services/quoteService.js';

const props = defineProps({
    isOpen: {
        type: Boolean,
        default: false
    },
    tulipColor: {
        type: String,
        default: 'pink'
    }
});

const emit = defineEmits(['close']);

const quote = ref(null);
const isLoading = ref(false);
const showContent = ref(false);

// Color themes matching tulip colors
const colorThemes = {
    red: { bg: 'from-red-100 to-pink-100', border: 'border-red-300', text: 'text-red-700', button: 'bg-red-400 hover:bg-red-500' },
    pink: { bg: 'from-pink-100 to-rose-100', border: 'border-pink-300', text: 'text-pink-700', button: 'bg-pink-400 hover:bg-pink-500' },
    yellow: { bg: 'from-yellow-100 to-amber-100', border: 'border-yellow-300', text: 'text-yellow-700', button: 'bg-yellow-400 hover:bg-yellow-500' },
    purple: { bg: 'from-purple-100 to-violet-100', border: 'border-purple-300', text: 'text-purple-700', button: 'bg-purple-400 hover:bg-purple-500' },
    white: { bg: 'from-gray-50 to-pink-50', border: 'border-gray-300', text: 'text-gray-700', button: 'bg-gray-400 hover:bg-gray-500' },
    orange: { bg: 'from-orange-100 to-amber-100', border: 'border-orange-300', text: 'text-orange-700', button: 'bg-orange-400 hover:bg-orange-500' },
    coral: { bg: 'from-red-100 to-rose-100', border: 'border-red-300', text: 'text-red-600', button: 'bg-red-400 hover:bg-red-500' },
    lavender: { bg: 'from-purple-100 to-pink-100', border: 'border-purple-300', text: 'text-purple-600', button: 'bg-purple-400 hover:bg-purple-500' },
};

const theme = ref(colorThemes.pink);

// Fetch quote when modal opens
watch(() => props.isOpen, async (isOpen) => {
    if (isOpen) {
        theme.value = colorThemes[props.tulipColor] || colorThemes.pink;
        isLoading.value = true;
        showContent.value = false;

        try {
            quote.value = await getRandomQuote();
        } catch (e) {
            quote.value = { text: "Love is the flower you've got to let grow.", author: "John Lennon" };
        }

        isLoading.value = false;
        // Animate in content
        setTimeout(() => {
            showContent.value = true;
        }, 100);
    }
});

// Handle escape key
function handleKeydown(e) {
    if (e.key === 'Escape' && props.isOpen) {
        emit('close');
    }
}

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
});

function closeModal() {
    showContent.value = false;
    setTimeout(() => {
        emit('close');
    }, 200);
}

async function getNewQuote() {
    isLoading.value = true;
    showContent.value = false;

    try {
        quote.value = await getRandomQuote();
    } catch (e) {
        // Keep current quote
    }

    isLoading.value = false;
    setTimeout(() => {
        showContent.value = true;
    }, 100);
}
</script>

<template>
    <Teleport to="body">
        <Transition name="modal">
            <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4" @click.self="closeModal">
                <!-- Backdrop -->
                <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" />

                <!-- Modal Card -->
                <div class="relative w-full max-w-sm mx-auto transform transition-all duration-300"
                    :class="showContent ? 'scale-100 opacity-100' : 'scale-90 opacity-0'">
                    <!-- Decorative top flowers -->
                    <div class="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-1">
                        <span class="text-2xl animate-bounce" style="animation-delay: 0ms;">🌷</span>
                        <span class="text-3xl animate-bounce" style="animation-delay: 100ms;">🌸</span>
                        <span class="text-2xl animate-bounce" style="animation-delay: 200ms;">🌷</span>
                    </div>

                    <!-- Card -->
                    <div class="relative bg-gradient-to-br rounded-3xl border-2 shadow-2xl overflow-hidden"
                        :class="[theme.bg, theme.border]">
                        <!-- Decorative corner hearts -->
                        <div class="absolute top-3 left-3 text-pink-300/50 text-lg">💕</div>
                        <div class="absolute top-3 right-3 text-pink-300/50 text-lg">💕</div>

                        <!-- Close button -->
                        <button @click="closeModal"
                            class="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full bg-white/50 hover:bg-white/80 transition-colors text-gray-500 hover:text-gray-700 z-10"
                            aria-label="Close">
                            ✕
                        </button>

                        <!-- Content -->
                        <div class="p-6 pt-8">
                            <!-- Title -->
                            <div class="text-center mb-4">
                                <h2 class="text-xl font-bold text-pink-600 flex items-center justify-center gap-2">
                                    <span>✨</span>
                                    <span>Sweet Message</span>
                                    <span>✨</span>
                                </h2>
                            </div>

                            <!-- Quote -->
                            <div class="min-h-[120px] flex items-center justify-center">
                                <div v-if="isLoading" class="flex flex-col items-center gap-2">
                                    <div
                                        class="w-8 h-8 border-3 border-pink-300 border-t-pink-500 rounded-full animate-spin" />
                                    <span class="text-pink-400 text-sm">Finding a sweet quote...</span>
                                </div>

                                <div v-else-if="quote" class="text-center transition-all duration-300"
                                    :class="showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'">
                                    <p class="text-lg font-medium leading-relaxed mb-3" :class="theme.text">
                                        "{{ quote.text }}"
                                    </p>
                                    <p class="text-sm text-gray-500 italic">
                                        — {{ quote.author }}
                                    </p>
                                </div>
                            </div>

                            <!-- Decorative divider -->
                            <div class="flex items-center justify-center gap-2 my-4">
                                <div class="h-px w-12 bg-pink-200" />
                                <span class="text-pink-300">🌸</span>
                                <div class="h-px w-12 bg-pink-200" />
                            </div>

                            <!-- Actions -->
                            <div class="flex flex-col sm:flex-row gap-2">
                                <button @click="getNewQuote"
                                    class="flex-1 py-2.5 px-4 rounded-full text-white font-medium shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
                                    :class="theme.button" :disabled="isLoading">
                                    <span>🔄</span>
                                    <span>New Quote</span>
                                </button>

                                <button @click="closeModal"
                                    class="flex-1 py-2.5 px-4 rounded-full bg-white/70 hover:bg-white text-gray-600 font-medium shadow hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200">
                                    Back to Garden 🌷
                                </button>
                            </div>
                        </div>

                        <!-- Bottom decoration -->
                        <div class="h-2 bg-gradient-to-r from-pink-300 via-rose-300 to-pink-300" />
                    </div>

                    <!-- Decorative bottom sparkles -->
                    <div class="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
                        <span class="text-xl animate-pulse">✨</span>
                        <span class="text-xl animate-pulse" style="animation-delay: 150ms;">💖</span>
                        <span class="text-xl animate-pulse" style="animation-delay: 300ms;">✨</span>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
    transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
    transform: scale(0.9);
}

/* Custom spinner border */
.border-3 {
    border-width: 3px;
}
</style>
