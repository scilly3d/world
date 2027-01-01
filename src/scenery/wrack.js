// The ropes of dead weed the tides leave along a beach. ground.js paints them and stones.js stands tufts of weed in them, and both ask here, so that the two agree.
// From P2060, P2137, P2146 and P2074: two to four dark ropes side by side, each half a metre to a metre across and a stride or two apart, running on for tens of metres;
// on other stretches of sand only thin broken ones, or scraps. P2060 and P2137 show beaches with much of it, P2138 and P2146
// with some, P2043, P2070 and P2110 with hardly any: the sum for a beach's share is set to come out so there, and is made up everywhere else.

/** Where a tide turned, in metres above mean sea level. */
export const HIGH = [1.32, 1.75, 2.2];
/** How far up or down the beach from there, in metres along the ground, its weed can lie: blocks.js puts tufts no further. */
export const SPREAD = 2.9;

// off: metres up the beach, along the ground, from mean sea level; rise: how steep it is. How thick the weed lies there, 0 to 1.
const rope = (high, aside, width, share, n) => `rope = smoothstep(${share} - 0.34 * full, ${share} + 0.14 - 0.34 * full, ${n}); lines = max(lines, rope * (1.0 - smoothstep(0.25, 1.6, abs(off - ${high.toFixed(2)} / rise - (${aside.toFixed(1)})) / (${width} * (0.55 + 0.75 * full) * (0.7 + 0.6 * close.r)))));`;
export const WRACK_GLSL = `
  // how much weed this stretch of beach gets: some beaches are roped with it and others nearly bare, and the amount comes and goes along each
  float wrackFull(vec4 mid, vec4 broad, vec2 xz) { float beach = 0.5 + 0.5 * sin(xz.x * 0.01182 + 1.7 * sin(xz.y * 0.003036 + 6.123)) * cos(xz.y * 0.00981 + 1.7 * sin(xz.x * 0.003643 + 1.78)); return smoothstep(0.60, 0.90, broad.g * 0.6 + mid.g * 0.4 + 0.5 * (beach - 0.5)); }
  float wrackOff(float high, float rise, vec4 close, vec4 mid) { return high / rise + (mid.b - 0.5) * 1.5 + (close.r - 0.5) * 0.25; } // each rope wanders a little up and down the beach
  float wrack(float off, float rise, float full, vec4 close, vec4 mid) {
    float lines = 0.0, rope;
    ${rope(HIGH[0], 0, 0.30, '0.50', 'close.b * 0.4 + mid.r * 0.6')}
    ${rope(HIGH[0], 1.7, 0.25, '0.60', 'close.g * 0.4 + mid.g * 0.6')}
    ${rope(HIGH[1], 0, 0.27, '0.54', 'close.b * 0.35 + mid.g * 0.65')}
    ${rope(HIGH[1], -1.6, 0.20, '0.66', 'close.g * 0.5 + mid.b * 0.5')}
    ${rope(HIGH[2], 0, 0.30, '0.58', 'close.g * 0.4 + mid.r * 0.6')}
    return lines;
  }`;
