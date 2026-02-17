import { ref, onMounted, onUnmounted } from 'vue';

/**
 * Composable for managing the animation loop with requestAnimationFrame
 */
export function useAnimationLoop(callback) {
  const isAnimating = ref(false);
  let animationFrameId = null;
  let lastTimestamp = 0;
  
  function animate(timestamp) {
    if (!isAnimating.value) return;
    
    // Calculate delta time in seconds
    const deltaTime = lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0.016;
    lastTimestamp = timestamp;
    
    // Cap delta time to prevent large jumps (e.g., tab was inactive)
    const cappedDelta = Math.min(deltaTime, 0.1);
    
    // Execute the callback
    callback(cappedDelta);
    
    // Schedule next frame
    animationFrameId = requestAnimationFrame(animate);
  }
  
  function start() {
    if (isAnimating.value) return;
    isAnimating.value = true;
    lastTimestamp = 0;
    animationFrameId = requestAnimationFrame(animate);
  }
  
  function stop() {
    isAnimating.value = false;
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }
  
  onMounted(() => {
    start();
  });
  
  onUnmounted(() => {
    stop();
  });
  
  return {
    isAnimating,
    start,
    stop,
  };
}
