/**
 * Tulip type definitions (JSDoc for documentation)
 * 
 * @typedef {Object} TulipData
 * @property {string} id - Unique identifier
 * @property {number} x - Horizontal position (percentage 0-100)
 * @property {number} y - Vertical position from bottom (percentage 0-100)
 * @property {number} height - Tulip height in pixels (60-120)
 * @property {TulipColor} color - Flower color
 * @property {number} zIndex - Layering (further back = lower)
 * 
 * @typedef {'red' | 'pink' | 'yellow' | 'purple' | 'white' | 'orange'} TulipColor
 * 
 * @typedef {Object} TulipState
 * @property {number} currentAngle - Current sway angle in degrees
 * @property {number} targetAngle - Target angle based on cursor
 * @property {number} velocity - For smooth interpolation
 * 
 * @typedef {Object} MousePosition
 * @property {number} x
 * @property {number} y
 */

export const TulipColors = ['red', 'pink', 'yellow', 'purple', 'white', 'orange'];

