import { ref, onMounted, onUnmounted } from 'vue';

/**
 * Composable for tracking mouse position
 */
export function useMouseTracker() {
  const mousePosition = ref({ x: 0, y: 0 });
  const isMouseInWindow = ref(false);
  
  function handleMouseMove(event) {
    mousePosition.value = {
      x: event.clientX,
      y: event.clientY,
    };
    isMouseInWindow.value = true;
  }
  
  function handleMouseLeave() {
    isMouseInWindow.value = false;
  }

  function handleTouchMove(event) {
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      mousePosition.value = {
        x: touch.clientX,
        y: touch.clientY,
      };
      isMouseInWindow.value = true;
    }
  }

  function handleTouchEnd() {
    isMouseInWindow.value = false;
  }
  
  onMounted(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);
  });
  
  onUnmounted(() => {
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseleave', handleMouseLeave);
    window.removeEventListener('touchmove', handleTouchMove);
    window.removeEventListener('touchend', handleTouchEnd);
  });
  
  return {
    mousePosition,
    isMouseInWindow,
  };
}
