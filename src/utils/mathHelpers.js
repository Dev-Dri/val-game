/**
 * Math utility functions for tulip physics
 */

/**
 * Calculate Euclidean distance between two points
 */
export function getDistance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculate the horizontal direction from point A to point B
 * Returns -1 (left), 0, or 1 (right)
 */
export function getHorizontalDirection(fromX, toX) {
  return Math.sign(toX - fromX);
}

/**
 * Map a value from one range to another
 */
export function mapRange(value, inMin, inMax, outMin, outMax) {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}

/**
 * Clamp a value between min and max
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Easing function for natural movement
 */
export function easeOutQuad(t) {
  return t * (2 - t);
}
