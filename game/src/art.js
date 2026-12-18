// AETHERFALL ARCHIVE — layered SVG art. Every card gets a distinct
// silhouette from its house shape + role, readable at thumbnail size;
// heroes and rivals are big expressive portraits drawn from primitives.
import { HOUSE_BY_ID } from './cards.js';

function rngFrom(seed) {
  let s = (seed * 2654435761) >>> 0 || 7;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

const BODY_PATHS = {
  Sprite: 'M50 18 C66 18 74 34 72 52 C70 72 60 84 50 84 C40 84 30 72 28 52 C26 34 34 18 50 18 Z',
  Knight: 'M50 12 L66 24 L70 58 L60 86 L40 86 L30 58 L34 24 Z',
  Archer: 'M50 14 C62 26 64 44 58 62 L66 86 L34 86 L42 62 C36 44 38 26 50 14 Z',
  Warden: 'M28 30 L50 16 L72 30 L76 86 L24 86 Z',
  Duelist: 'M50 12 C60 22 62 36 58 50 L70 84 L30 84 L42 50 C38 36 40 22 50 12 Z',
  Titan: 'M22 34 L38 18 L62 18 L78 34 L74 86 L26 86 Z',
  Archivist: 'M50 14 C64 14 70 28 68 44 L74 86 L26 86 L32 44 C30 28 36 14 50 14 Z',
  Colossus: 'M18 40 L34 16 L66 16 L82 40 L78 88 L22 88 Z',
  Dancer: 'M50 12 C58 24 56 38 62 52 C68 66 64 80 72 88 L28 88 C36 80 32 66 38 52 C44 38 42 24 50 12 Z',
  Herald: 'M50 10 L62 30 L76 34 L64 52 L68 86 L32 86 L36 52 L24 34 L38 30 Z',
  Spell: 'M50 8 L58 38 L90 42 L64 60 L72 90 L50 70 L28 90 L36 60 L10 42 L42 38 Z',
};

const HOUSE_MARKS = {
  solar: '<circle cx="50" cy="46" r="13" fill="#fff7d6"/><g stroke="#fff7d6" stroke-width="4" stroke-linecap="round"><path d="M50 22v-8M50 78v-8M26 46h-8M82 46h-8M33 29l-6-6M73 69l-6-6M67 29l6-6M27 69l6-6"/></g>',
  moon: '<path d="M64 24a26 26 0 1 0 12 34A30 30 0 0 1 64 24Z" fill="#eef3ff"/><circle cx="72" cy="30" r="4" fill="#fff"/>',
  verdant: '<path d="M50 78C34 62 30 40 50 20c20 20 16 42 0 58Z" fill="#eaffef"/><path d="M50 78V34" stroke="#0d4d26" stroke-width="4"/>',
  storm: '<path d="M56 12L30 54h16L40 88l30-46H52Z" fill="#eaffff"/>',
  grave: '<path d="M34 66c0-22 6-34 16-34s16 12 16 34l6 8H28Z" fill="#f4eaff"/><circle cx="50" cy="80" r="6" fill="#f4eaff"/>',
  crystal: '<path d="M50 14l20 26-20 46L30 40Z" fill="#ffe6f7"/><path d="M30 40h40M50 14v72" stroke="#5e1145" stroke-width="3" fill="none"/>',
};

export function creatureArt(card, big = false) {
  const house = HOUSE_BY_ID[card.house];
  const rnd = rngFrom(card.seed || 1);
  const stars = Array.from({ length: big ? 26 : 12 }, () => {
    const x = Math.round(rnd() * 100), y = Math.round(rnd() * 70), r = (rnd() * 1.6 + 0.6).toFixed(1);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
  }).join('');
  const hills = `<path d="M0 78 Q25 ${62 + rnd() * 10} 50 76 T100 72 V100 H0Z" fill="${house.deep}" opacity="0.55"/>
    <path d="M0 88 Q30 76 55 86 T100 84 V100 H0Z" fill="${house.deep}" opacity="0.8"/>`;
  const body = BODY_PATHS[card.role] || BODY_PATHS.Sprite;
  const eyes = card.kind === 'spell' ? '' :
    `<circle cx="42" cy="40" r="4.5" fill="#14102a"/><circle cx="58" cy="40" r="4.5" fill="#14102a"/>
     <circle cx="43.5" cy="38.5" r="1.6" fill="#fff"/><circle cx="59.5" cy="38.5" r="1.6" fill="#fff"/>
     <path d="M43 52 Q50 ${card.rarity === 'legendary' ? 60 : 57} 57 52" stroke="#14102a" stroke-width="3" fill="none" stroke-linecap="round"/>
     <circle cx="34" cy="49" r="4" fill="#ff9db0" opacity="0.75"/><circle cx="66" cy="49" r="4" fill="#ff9db0" opacity="0.75"/>`;
  const wings = (card.role === 'Herald' || card.role === 'Titan' || card.rarity === 'legendary')
    ? `<path d="M30 44 Q6 30 4 12 Q24 16 34 34Z" fill="${house.sky}" opacity="0.9"/><path d="M70 44 Q94 30 96 12 Q76 16 66 34Z" fill="${house.sky}" opacity="0.9"/>` : '';
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    <defs><linearGradient id="g${card.seed}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${house.color}"/><stop offset="1" stop-color="${house.deep}"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="url(#g${card.seed})"/>${stars}${hills}${wings}
    <path d="${body}" fill="${house.sky}" stroke="${house.deep}" stroke-width="3"/>
    <g transform="translate(19,40) scale(0.62)">${HOUSE_MARKS[card.house]}</g>${eyes}
  </svg>`;
}

// The Sky Archivist: big expressive hero, centre-frame on title/cover.
export function heroPortrait(size = 320) {
  return `<svg viewBox="0 0 300 340" width="${size}" aria-label="The Sky Archivist">
    <defs><linearGradient id="heroSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b1b5e"/><stop offset="0.6" stop-color="#6d28a8"/><stop offset="1" stop-color="#ff7ad9"/>
    </linearGradient></defs>
    <circle cx="150" cy="160" r="142" fill="url(#heroSky)"/>
    <circle cx="150" cy="160" r="142" fill="none" stroke="#ffd166" stroke-width="6"/>
    ${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 73) % 300}" cy="${(i * 47) % 220}" r="${1 + (i % 3)}" fill="#fff" opacity="0.8"/>`).join('')}
    <path d="M60 340 Q70 240 118 218 L182 218 Q230 240 240 340Z" fill="#173a7a"/>
    <path d="M118 218 L150 300 L182 218 L196 340 L104 340Z" fill="#ffb52e"/>
    <path d="M96 150 Q92 60 150 52 Q208 60 204 150 Q202 196 182 214 L118 214 Q98 196 96 150Z" fill="#5b2a86"/>
    <ellipse cx="150" cy="150" rx="46" ry="54" fill="#ffd9b3"/>
    <path d="M104 138 Q104 84 150 80 Q196 84 196 138 Q178 104 150 106 Q122 104 104 138Z" fill="#2b1b5e"/>
    <circle cx="132" cy="148" r="7" fill="#1b1035"/><circle cx="168" cy="148" r="7" fill="#1b1035"/>
    <circle cx="134.5" cy="145.5" r="2.4" fill="#fff"/><circle cx="170.5" cy="145.5" r="2.4" fill="#fff"/>
    <path d="M120 132 Q132 126 144 132M156 132 Q168 126 180 132" stroke="#2b1b5e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M136 176 Q150 188 164 176" stroke="#a34a2a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="116" cy="168" r="9" fill="#ff9db0" opacity="0.8"/><circle cx="184" cy="168" r="9" fill="#ff9db0" opacity="0.8"/>
    <path d="M150 52 L162 78 L150 92 L138 78Z" fill="#38e1ff" stroke="#fff" stroke-width="3"/>
    <g><rect x="196" y="226" width="72" height="56" rx="8" fill="#7a3d00" transform="rotate(8 232 254)"/>
    <rect x="204" y="234" width="56" height="40" rx="5" fill="#fff3cf" transform="rotate(8 232 254)"/>
    <path d="M214 246h36M214 258h28" stroke="#7a3d00" stroke-width="4" transform="rotate(8 232 254)"/></g>
    <g><ellipse cx="66" cy="210" rx="26" ry="32" fill="#38e1ff"/><circle cx="57" cy="200" r="8" fill="#fff"/><circle cx="75" cy="200" r="8" fill="#fff"/>
    <circle cx="57" cy="201" r="4" fill="#14102a"/><circle cx="75" cy="201" r="4" fill="#14102a"/>
    <path d="M60 214h12l-6 8Z" fill="#ffb52e"/><path d="M44 186l10-14 6 12M88 186l-10-14-6 12" fill="#38e1ff"/></g>
    <path d="M36 96l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#ffd166"/>
    <path d="M252 70l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="#fff"/>
  </svg>`;
}

export function rivalPortrait(rival, size = 200) {
  const house = HOUSE_BY_ID[rival.house];
  const seed = rival.id.charCodeAt(1) * 37;
  const horn = seed % 2 === 0;
  return `<svg viewBox="0 0 300 340" width="${size}" aria-label="${rival.name}">
    <defs><linearGradient id="rv${rival.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${house.deep}"/><stop offset="1" stop-color="${house.color}"/>
    </linearGradient></defs>
    <circle cx="150" cy="160" r="142" fill="url(#rv${rival.id})"/>
    <circle cx="150" cy="160" r="142" fill="none" stroke="${house.color}" stroke-width="6"/>
    ${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 89 + seed) % 300}" cy="${(i * 53) % 200}" r="${1 + (i % 3)}" fill="#fff" opacity="0.7"/>`).join('')}
    <path d="M52 340 Q64 236 116 214 L184 214 Q236 236 248 340Z" fill="${house.deep}"/>
    <path d="M116 214 L150 296 L184 214 L200 340 L100 340Z" fill="${house.color}"/>
    ${horn ? '<path d="M104 96 Q74 60 84 26 Q112 52 120 84Z" fill="#f4eaff"/><path d="M196 96 Q226 60 216 26 Q188 52 180 84Z" fill="#f4eaff"/>' : `<path d="M96 120 L150 40 L204 120 L188 96 L150 66 L112 96Z" fill="${house.color}" stroke="#fff" stroke-width="3"/>`}
    <ellipse cx="150" cy="150" rx="48" ry="56" fill="#f2c49b"/>
    <path d="M102 140 Q104 82 150 78 Q196 82 198 140 Q180 102 150 104 Q120 102 102 140Z" fill="${house.deep}"/>
    <path d="M118 140 L144 148M182 140 L156 148" stroke="#1b1035" stroke-width="6" stroke-linecap="round"/>
    <circle cx="132" cy="156" r="7" fill="#1b1035"/><circle cx="168" cy="156" r="7" fill="#1b1035"/>
    <circle cx="134" cy="153" r="2.2" fill="#fff"/><circle cx="170" cy="153" r="2.2" fill="#fff"/>
    <path d="M132 192 Q150 182 168 192" stroke="#7a2a1a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="114" cy="176" r="8" fill="#ff9db0" opacity="0.65"/><circle cx="186" cy="176" r="8" fill="#ff9db0" opacity="0.65"/>
    <g transform="translate(105,238) scale(0.9)">${HOUSE_MARKS[rival.house]}</g>
  </svg>`;
}

export function houseBadge(houseId) {
  const h = HOUSE_BY_ID[houseId];
  return `<span class="house-badge" style="--hc:${h.color};--hd:${h.deep}" title="${h.name}">${h.glyph}</span>`;
}
