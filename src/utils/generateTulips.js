/**
 * Generate random tulip data with romantic Valentine colors
 */

// More romantic color palette with Valentine vibes
const TULIP_COLORS = [
  'pink', 'pink', 'pink',      // More pinks for Valentine
  'coral', 'coral',            // Coral tones
  'red', 'red',                // Classic red
  'lavender',                  // Soft purple
  'white',                     // Pure white
  'yellow',                    // Sunny yellow
  'purple',                    // Rich purple
  'orange',                    // Warm orange
];

export function generateTulips(count) {
  const tulips = [];
  
  for (let i = 0; i < count; i++) {
    tulips.push(generateSingleTulip(i));
  }
  
  // Sort by Y so further tulips render first (proper layering)
  return tulips.sort((a, b) => a.y - b.y);
}

export function generateSingleTulip(index) {
  // Distribute tulips with clustering for natural look
  const baseX = (index / 60) * 100; // Spread across width
  const clusterOffset = Math.sin(index * 0.7) * 8; // Create subtle clusters
  const x = baseX + (Math.random() - 0.5) * 20 + clusterOffset;
  
  // Position in bottom 45% of screen, with depth-based Y
  // Add some variance for natural grouping
  const rowVariance = Math.sin(index * 0.5) * 5;
  const y = 3 + Math.random() * 38 + rowVariance;
  
  // Height varies by depth (closer = taller) with more variance
  const depthFactor = 1 - (y / 45);
  const sizeVariance = 0.8 + Math.random() * 0.4; // 80-120% size variance
  const height = (55 + depthFactor * 70 + Math.random() * 25) * sizeVariance;
  
  return {
    id: `tulip-${index}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    x: Math.max(1, Math.min(99, x)),
    y: Math.max(3, y),
    height: Math.max(50, Math.min(150, height)),
    color: TULIP_COLORS[Math.floor(Math.random() * TULIP_COLORS.length)],
    zIndex: Math.floor(y),
  };
}
