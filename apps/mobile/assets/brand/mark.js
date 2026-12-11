// The ToughLove mark, "Way out": a ring with an opening, and a dot that has
// stepped out through it. Freedom from the loop, not a lock.
const BG = 'oklch(0.96 0.007 80)', BG2 = 'oklch(0.93 0.012 80)', INK = 'oklch(0.38 0.045 155)';
const CX = 488, CY = 540, R = 256, STROKE = 72, DOT_R = 54, DOT_D = 372;
const at = (deg, r = R) => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)].map((v) => +v.toFixed(1));
// Ring from -8° clockwise round to -82°; the dot sits outside the gap at -45°.
function shapes(color) {
  const [x1, y1] = at(-8), [x2, y2] = at(-82), [dx, dy] = at(-45, DOT_D);
  return `<path d="M${x1} ${y1} A${R} ${R} 0 1 1 ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${STROKE}" stroke-linecap="round"/>
    <circle cx="${dx}" cy="${dy}" r="${DOT_R}" fill="${color}"/>`;
}
function mark({ bg = true, color = INK, scale = 1 } = {}) {
  const t = (512 * (1 - scale)).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BG}"/><stop offset="1" stop-color="${BG2}"/></linearGradient></defs>
  ${bg ? '<rect width="1024" height="1024" fill="url(#g)"/>' : ''}
  <g transform="translate(${t} ${t}) scale(${scale})">${shapes(color)}</g></svg>`;
}
module.exports = { mark, shapes, BG, INK };
