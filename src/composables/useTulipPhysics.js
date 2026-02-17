import { ref } from 'vue';
import { getDistance, getHorizontalDirection, clamp, easeOutQuad } from '../utils/mathHelpers.js';

// Configuration constants
const MAX_INFLUENCE_DISTANCE = 250;  // Pixels - max distance cursor affects tulips
const MAX_SWAY_ANGLE = 25;           // Degrees - maximum sway angle
const MIN_SWAY_ANGLE = 2;            // Degrees - subtle idle movement

// Spring physics constants
const SPRING_STIFFNESS = 120;  // How quickly it moves toward target
const SPRING_DAMPING = 12;     // How quickly oscillation settles

/**
 * Composable for tulip physics simulation
 */
export function useTulipPhysics(tulips) {
  // Initialize state for each tulip
  const tulipStates = ref(
    new Map(tulips.map(t => [t.id, {
      currentAngle: (Math.random() - 0.5) * MIN_SWAY_ANGLE,
      targetAngle: 0,
      velocity: 0,
    }]))
  );
  
  /**
   * Calculate the target sway angle for a tulip based on cursor position
   */
  function calculateTargetAngle(tulipX, tulipY, mouseX, mouseY, isMouseActive) {
    if (!isMouseActive) {
      // Return to neutral with slight random sway
      return (Math.random() - 0.5) * MIN_SWAY_ANGLE;
    }
    
    const distance = getDistance(tulipX, tulipY, mouseX, mouseY);
    
    if (distance > MAX_INFLUENCE_DISTANCE) {
      // Too far - minimal effect
      return (Math.random() - 0.5) * MIN_SWAY_ANGLE;
    }
    
    // Calculate influence (1 at distance 0, 0 at max distance)
    const influence = 1 - (distance / MAX_INFLUENCE_DISTANCE);
    
    // Ease the influence for more natural falloff
    const easedInfluence = easeOutQuad(influence);
    
    // Direction: tulip bends AWAY from cursor (as if pushed by wind)
    const direction = getHorizontalDirection(mouseX, tulipX);
    
    // Calculate angle
    const angle = direction * easedInfluence * MAX_SWAY_ANGLE;
    
    return angle;
  }
  
  /**
   * Update all tulip target angles based on current mouse position
   */
  function updateTargetAngles(mouseX, mouseY, isMouseActive, getTulipPixelPosition) {
    tulips.forEach(tulip => {
      const state = tulipStates.value.get(tulip.id);
      if (!state) return;
      
      const { x, y } = getTulipPixelPosition(tulip);
      state.targetAngle = calculateTargetAngle(x, y, mouseX, mouseY, isMouseActive);
    });
  }
  
  /**
   * Update current angles using spring physics
   * Called every animation frame
   */
  function updateCurrentAngles(deltaTime) {
    tulipStates.value.forEach((state) => {
      // Spring force toward target
      const displacement = state.targetAngle - state.currentAngle;
      const springForce = displacement * SPRING_STIFFNESS;
      
      // Damping force (opposes velocity)
      const dampingForce = -state.velocity * SPRING_DAMPING;
      
      // Total acceleration
      const acceleration = springForce + dampingForce;
      
      // Update velocity and position (Euler integration)
      state.velocity += acceleration * deltaTime;
      state.currentAngle += state.velocity * deltaTime;
      
      // Clamp to prevent extreme values
      state.currentAngle = clamp(state.currentAngle, -MAX_SWAY_ANGLE * 1.2, MAX_SWAY_ANGLE * 1.2);
    });
  }
  
  return {
    tulipStates,
    updateTargetAngles,
    updateCurrentAngles,
  };
}
