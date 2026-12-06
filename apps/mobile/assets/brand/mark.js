// The ToughLove mark: a padlock whose shackle is a heart. Keyhole is cut out (mask).
const BG = 'oklch(0.96 0.007 80)', BG2 = 'oklch(0.93 0.012 80)', INK = 'oklch(0.38 0.045 155)';
function mark({ bg = true, color = INK, scale = 1 } = {}) {
  const t = (512 * (1 - scale)).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BG}"/><stop offset="1" stop-color="${BG2}"/></linearGradient>
    <mask id="k" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <rect width="1024" height="1024" fill="#fff"/>
      <circle cx="512" cy="604" r="40" fill="#000"/><rect x="492" y="614" width="40" height="92" rx="20" fill="#000"/>
    </mask>
  </defs>
  ${bg ? '<rect width="1024" height="1024" fill="url(#g)"/>' : ''}
  <g transform="translate(${t} ${t}) scale(${scale})" mask="url(#k)">
    <path d="M512 574 C 330 464, 300 294, 418 264 C 470 251, 506 286, 512 324 C 518 286, 554 251, 606 264 C 724 294, 694 464, 512 574 Z"
      fill="none" stroke="${color}" stroke-width="64" stroke-linejoin="round"/>
    <rect x="292" y="464" width="440" height="330" rx="86" fill="${color}"/>
  </g></svg>`;
}
module.exports = { mark, BG, INK };
