'use strict';
/**
 * Drawings for blog post pictures (SEN-336). Each motif is drawn in a 200 x 200 box from a
 * palette { main, second, soft, paper, line, accent, leaf }. drawCover() places 2 or 3 motifs on a
 * 1200 x 630 picture in a site's look; the slug picks the layout and the small details, so a post
 * always gets the same picture and two posts rarely get the same one. No text is ever drawn.
 *
 * The same file is copied into senddigitalgift and sendvirtualgifts; only the look passed to
 * drawCover() differs between the three sites.
 */

function heart(cx, cy, s, fill, stroke = 'none', sw = 0) {
  return `<path d="M${cx} ${cy + s * 0.9} C${cx - s * 1.7} ${cy - s * 0.2} ${cx - s * 0.7} ${cy - s * 1.25} ${cx} ${cy - s * 0.4} C${cx + s * 0.7} ${cy - s * 1.25} ${cx + s * 1.7} ${cy - s * 0.2} ${cx} ${cy + s * 0.9} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

function flowerHead(cx, cy, r, petal, center, line, lw) {
  let out = '';
  for (let i = 0; i < 5; i += 1) {
    const a = (i * 72 - 90) * (Math.PI / 180);
    const px = cx + Math.cos(a) * r * 0.62;
    const py = cy + Math.sin(a) * r * 0.62;
    out += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.5).toFixed(1)}" ry="${(r * 0.62).toFixed(1)}" transform="rotate(${i * 72} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${petal}" stroke="${line}" stroke-width="${lw * 0.7}"/>`;
  }
  return `${out}<circle cx="${cx}" cy="${cy}" r="${(r * 0.36).toFixed(1)}" fill="${center}" stroke="${line}" stroke-width="${lw * 0.7}"/>`;
}

function star4(cx, cy, s, fill) {
  return `<path d="M${cx} ${cy - s} Q${cx + s * 0.18} ${cy - s * 0.18} ${cx + s} ${cy} Q${cx + s * 0.18} ${cy + s * 0.18} ${cx} ${cy + s} Q${cx - s * 0.18} ${cy + s * 0.18} ${cx - s} ${cy} Q${cx - s * 0.18} ${cy - s * 0.18} ${cx} ${cy - s} Z" fill="${fill}"/>`;
}

const MOTIFS = {
  envelope: (p, lw) => `
    <rect x="18" y="48" width="164" height="114" rx="14" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>
    <path d="M24 152 L84 104 M176 152 L116 104" fill="none" stroke="${p.line}" stroke-width="${lw}" stroke-linecap="round"/>
    <path d="M22 56 L100 116 L178 56" fill="${p.soft}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>
    ${heart(100, 112, 17, p.main, p.line, lw * 0.6)}`,
  letter: (p, lw) => `
    <rect x="46" y="20" width="108" height="160" rx="10" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}" transform="rotate(-6 100 100)"/>
    <g transform="rotate(-6 100 100)" stroke="${p.soft}" stroke-width="${lw * 1.1}" stroke-linecap="round">
      <path d="M64 56 H136"/><path d="M64 76 H136"/><path d="M64 96 H128"/><path d="M64 116 H136"/><path d="M64 136 H112"/>
    </g>
    ${heart(128, 150, 13, p.main, p.line, lw * 0.5)}`,
  flowers: (p, lw) => `
    <g stroke="${p.leaf}" stroke-width="${lw * 1.2}" stroke-linecap="round" fill="none">
      <path d="M100 178 Q92 120 62 74"/><path d="M100 178 Q100 110 100 50"/><path d="M100 178 Q110 122 140 80"/>
    </g>
    <ellipse cx="78" cy="132" rx="20" ry="9" transform="rotate(-35 78 132)" fill="${p.leaf}"/>
    <ellipse cx="122" cy="138" rx="20" ry="9" transform="rotate(35 122 138)" fill="${p.leaf}"/>
    ${flowerHead(62, 72, 28, p.soft, p.accent, p.line, lw)}
    ${flowerHead(140, 78, 26, p.soft, p.accent, p.line, lw)}
    ${flowerHead(100, 48, 32, p.main, p.accent, p.line, lw)}
    <path d="M72 150 L128 150 L112 190 L88 190 Z" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>
    ${heart(100, 168, 8, p.main)}`,
  rings: (p, lw) => `
    <circle cx="78" cy="118" r="46" fill="none" stroke="${p.line}" stroke-width="${lw * 4.4}"/>
    <circle cx="78" cy="118" r="46" fill="none" stroke="${p.accent}" stroke-width="${lw * 2.8}"/>
    <circle cx="124" cy="118" r="46" fill="none" stroke="${p.line}" stroke-width="${lw * 4.4}"/>
    <circle cx="124" cy="118" r="46" fill="none" stroke="${p.soft}" stroke-width="${lw * 2.8}"/>
    <path d="M78 118 m-46 0 a46 46 0 0 0 46 46" fill="none" stroke="${p.accent}" stroke-width="${lw * 2.8}"/>
    <path d="M62 64 L78 50 L94 64 L78 82 Z" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>
    <path d="M62 64 H94 M78 50 L72 64 L78 82 L84 64 Z" fill="none" stroke="${p.line}" stroke-width="${lw * 0.5}"/>`,
  invitation: (p, lw) => `
    <rect x="34" y="22" width="132" height="160" rx="12" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>
    <rect x="46" y="34" width="108" height="136" rx="6" fill="none" stroke="${p.accent}" stroke-width="${lw * 0.6}"/>
    <rect x="34" y="92" width="132" height="22" fill="${p.soft}"/>
    <circle cx="100" cy="103" r="22" fill="${p.main}" stroke="${p.line}" stroke-width="${lw}"/>
    ${heart(100, 102, 9, p.paper)}
    <g stroke="${p.soft}" stroke-width="${lw}" stroke-linecap="round"><path d="M72 140 H128"/><path d="M80 154 H120"/><path d="M76 58 H124"/></g>`,
  phone: (p, lw) => `
    <rect x="58" y="12" width="84" height="176" rx="18" fill="${p.line}"/>
    <rect x="66" y="28" width="68" height="144" rx="8" fill="${p.paper}"/>
    <rect x="74" y="40" width="40" height="16" rx="8" fill="${p.soft}"/>
    <rect x="88" y="62" width="38" height="16" rx="8" fill="${p.soft}"/>
    ${heart(100, 118, 20, p.main)}
    <rect x="88" y="18" width="24" height="4" rx="2" fill="${p.paper}" opacity="0.5"/>`,
  laptop: (p, lw) => `
    <rect x="30" y="38" width="140" height="98" rx="10" fill="${p.line}"/>
    <rect x="39" y="47" width="122" height="80" rx="4" fill="${p.paper}"/>
    <circle cx="72" cy="80" r="17" fill="${p.soft}"/><path d="M52 118 Q72 96 92 118 Z" fill="${p.soft}"/>
    <circle cx="128" cy="80" r="17" fill="${p.main}" opacity="0.85"/><path d="M108 118 Q128 96 148 118 Z" fill="${p.main}" opacity="0.85"/>
    ${heart(100, 70, 8, p.accent)}
    <path d="M14 142 H186 L172 162 H28 Z" fill="${p.soft}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>`,
  plane: (p, lw) => `
    <path d="M8 196 Q30 150 58 134" fill="none" stroke="${p.main}" stroke-width="${lw}" stroke-dasharray="${lw * 2} ${lw * 2.4}" stroke-linecap="round"/>
    <path d="M30 110 L182 36 L128 168 L102 122 Z" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>
    <path d="M102 122 L182 36 L88 132 Z" fill="${p.soft}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>`,
  globe: (p, lw) => `
    <circle cx="100" cy="104" r="72" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>
    <g fill="none" stroke="${p.soft}" stroke-width="${lw * 0.9}">
      <ellipse cx="100" cy="104" rx="34" ry="72"/><ellipse cx="100" cy="104" rx="72" ry="26"/><path d="M28 104 H172"/><path d="M100 32 V176"/>
    </g>
    <path d="M60 70 Q100 40 140 66" fill="none" stroke="${p.main}" stroke-width="${lw}" stroke-dasharray="${lw * 1.6} ${lw * 1.8}" stroke-linecap="round"/>
    ${heart(60, 74, 9, p.main)}${heart(140, 70, 9, p.main)}`,
  calendar: (p, lw) => {
    let dots = '';
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) {
      if (r === 1 && c === 2) continue;
      dots += `<circle cx="${62 + c * 26}" cy="${104 + r * 26}" r="${lw * 1.4}" fill="${p.soft}"/>`;
    }
    return `
    <rect x="34" y="38" width="132" height="138" rx="14" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>
    <path d="M34 72 V52 Q34 38 48 38 H152 Q166 38 166 52 V72 Z" fill="${p.main}" stroke="${p.line}" stroke-width="${lw}"/>
    <rect x="62" y="26" width="10" height="26" rx="5" fill="${p.line}"/><rect x="128" y="26" width="10" height="26" rx="5" fill="${p.line}"/>
    ${dots}${heart(114, 130, 11, p.main)}`;
  },
  gift: (p, lw) => `
    <rect x="40" y="94" width="120" height="86" rx="6" fill="${p.main}" stroke="${p.line}" stroke-width="${lw}"/>
    <rect x="30" y="70" width="140" height="30" rx="6" fill="${p.second}" stroke="${p.line}" stroke-width="${lw}"/>
    <rect x="91" y="70" width="18" height="110" fill="${p.accent}" stroke="${p.line}" stroke-width="${lw * 0.6}"/>
    <path d="M100 70 C80 40 52 46 60 64 C66 74 88 72 100 70 Z" fill="${p.accent}" stroke="${p.line}" stroke-width="${lw}"/>
    <path d="M100 70 C120 40 148 46 140 64 C134 74 112 72 100 70 Z" fill="${p.accent}" stroke="${p.line}" stroke-width="${lw}"/>`,
  heart: (p, lw) => `
    ${heart(100, 104, 62, p.main, p.line, lw)}
    <ellipse cx="72" cy="72" rx="14" ry="8" transform="rotate(-35 72 72)" fill="${p.paper}" opacity="0.55"/>`,
  mugs: (p, lw) => `
    <g fill="none" stroke="${p.soft}" stroke-width="${lw}" stroke-linecap="round">
      <path d="M62 62 q-8 -12 0 -24 q8 -12 0 -24"/><path d="M140 62 q-8 -12 0 -24 q8 -12 0 -24"/>
    </g>
    ${heart(101, 40, 10, p.main)}
    <path d="M34 78 H92 V150 Q92 170 72 170 H54 Q34 170 34 150 Z" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>
    <path d="M30 110 Q14 110 14 126 Q14 142 32 142" fill="none" stroke="${p.line}" stroke-width="${lw}"/>
    <path d="M110 78 H168 V150 Q168 170 148 170 H130 Q110 170 110 150 Z" fill="${p.main}" stroke="${p.line}" stroke-width="${lw}"/>
    <path d="M170 110 Q186 110 186 126 Q186 142 168 142" fill="none" stroke="${p.line}" stroke-width="${lw}"/>
    ${heart(63, 120, 11, p.main)}${heart(139, 120, 11, p.paper)}`,
  moon: (p, lw) => `
    <path d="M118 22 A78 78 0 1 0 182 140 A62 62 0 1 1 118 22 Z" fill="${p.accent}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>
    ${star4(150, 46, 12, p.soft)}${star4(176, 86, 8, p.soft)}${star4(132, 92, 6, p.soft)}`,
  pin: (p, lw) => `
    <ellipse cx="100" cy="186" rx="34" ry="8" fill="${p.soft}"/>
    <path d="M100 184 C66 138 48 114 48 84 A52 52 0 1 1 152 84 C152 114 134 138 100 184 Z" fill="${p.main}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>
    <circle cx="100" cy="84" r="28" fill="${p.paper}"/>${heart(100, 84, 13, p.main)}`,
  cake: (p, lw) => `
    <ellipse cx="100" cy="176" rx="80" ry="12" fill="${p.soft}" stroke="${p.line}" stroke-width="${lw}"/>
    <rect x="42" y="100" width="116" height="72" rx="10" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>
    <path d="M42 112 Q42 100 54 100 H146 Q158 100 158 112 V122 Q148 134 138 122 Q128 134 118 122 Q108 134 98 122 Q88 134 78 122 Q68 134 58 122 Q50 132 42 122 Z" fill="${p.main}" stroke="${p.line}" stroke-width="${lw * 0.8}"/>
    ${[70, 100, 130].map((x) => `<rect x="${x - 5}" y="66" width="10" height="34" rx="3" fill="${p.soft}" stroke="${p.line}" stroke-width="${lw * 0.6}"/><path d="M${x} 46 Q${x + 9} 58 ${x} 64 Q${x - 9} 58 ${x} 46 Z" fill="${p.accent}"/>`).join('')}
    ${heart(100, 148, 10, p.main)}`,
  tree: (p, lw) => `
    <rect x="90" y="160" width="20" height="26" rx="3" fill="${p.line}"/>
    <path d="M100 30 L150 100 H124 L162 160 H38 L76 100 H50 Z" fill="${p.leaf}" stroke="${p.line}" stroke-width="${lw}" stroke-linejoin="round"/>
    ${star4(100, 28, 16, p.accent)}
    <circle cx="82" cy="94" r="7" fill="${p.main}"/><circle cx="118" cy="122" r="7" fill="${p.accent}"/><circle cx="76" cy="140" r="7" fill="${p.soft}"/><circle cx="130" cy="146" r="7" fill="${p.main}"/>
    ${heart(100, 112, 8, p.paper)}`,
  photos: (p, lw) => `
    <g transform="rotate(-10 80 100)"><rect x="22" y="40" width="104" height="122" rx="6" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/><rect x="32" y="50" width="84" height="80" rx="3" fill="${p.soft}"/><circle cx="58" cy="78" r="10" fill="${p.paper}" opacity="0.8"/><path d="M32 130 L64 98 L86 118 L100 106 L116 122 V130 Z" fill="${p.main}" opacity="0.6"/></g>
    <g transform="rotate(9 128 104)"><rect x="76" y="38" width="104" height="122" rx="6" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/><rect x="86" y="48" width="84" height="80" rx="3" fill="${p.main}" opacity="0.9"/>${heart(128, 88, 16, p.paper)}</g>`,
  cards: (p, lw) => `
    <g transform="rotate(-14 84 104)"><rect x="34" y="30" width="96" height="140" rx="12" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>${heart(82, 100, 20, p.soft)}${heart(50, 50, 7, p.soft)}</g>
    <g transform="rotate(12 120 104)"><rect x="72" y="30" width="96" height="140" rx="12" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>${heart(120, 100, 24, p.main)}${heart(152, 152, 7, p.main)}</g>`,
  clock: (p, lw) => {
    let ticks = '';
    for (let i = 0; i < 12; i += 1) {
      const a = (i * 30) * (Math.PI / 180);
      ticks += `<path d="M${(100 + Math.sin(a) * 58).toFixed(1)} ${(104 - Math.cos(a) * 58).toFixed(1)} L${(100 + Math.sin(a) * 66).toFixed(1)} ${(104 - Math.cos(a) * 66).toFixed(1)}" stroke="${i % 3 === 0 ? p.line : p.soft}" stroke-width="${lw}" stroke-linecap="round"/>`;
    }
    return `
    <circle cx="100" cy="104" r="78" fill="${p.paper}" stroke="${p.line}" stroke-width="${lw}"/>${ticks}
    <path d="M100 104 L100 62 M100 104 L130 118" stroke="${p.line}" stroke-width="${lw * 1.3}" stroke-linecap="round"/>
    ${heart(100, 104, 10, p.main)}
    <path d="M44 26 L64 40 M156 26 L136 40" stroke="${p.soft}" stroke-width="${lw * 1.4}" stroke-linecap="round"/>`;
  },
};

/** Small seeded random numbers, so the same slug always gives the same picture. */
function seeded(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Slots: [x, y, size] of the motif centres for the first, second and third motif.
const LAYOUTS = [
  [[600, 318, 340], [292, 360, 210], [910, 288, 196]],
  [[440, 318, 360], [826, 214, 210], [930, 446, 176]],
  [[760, 318, 360], [372, 226, 210], [342, 456, 168]],
  [[600, 300, 320], [286, 252, 200], [918, 394, 210]],
];

const DISTANCE = new Set(['plane', 'globe', 'pin', 'phone', 'laptop', 'clock']);

function decoration(kind, x, y, s, color) {
  if (kind === 'plus') return `<path d="M${x - s} ${y} H${x + s} M${x} ${y - s} V${y + s}" stroke="${color}" stroke-width="${Math.max(3, s / 3)}" stroke-linecap="round"/>`;
  if (kind === 'dot') return `<circle cx="${x}" cy="${y}" r="${s / 2}" fill="${color}"/>`;
  return star4(x, y, s, color);
}

/**
 * The picture as an SVG string, 1200 x 630.
 * look: { background, blobs?: {color, opacity}, card?: {fill, stroke, radius}, halo?: {color, opacity},
 *         pattern?: 'dots'|'stars', patternColor?, sparkle: {kind, color}, trail, palette, lineWidth }
 */
function drawCover({ slug, motifs, look }) {
  const rnd = seeded(slug);
  const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];
  const layout = pick(LAYOUTS);
  const palette = { leaf: '#4C9A6A', ...look.palette };
  const lw = look.lineWidth || 5;
  const parts = [look.background];

  if (look.pattern === 'dots') {
    let dots = '';
    for (let y = 30; y < 630; y += 42) for (let x = 30; x < 1200; x += 42) dots += `<circle cx="${x}" cy="${y}" r="2.2"/>`;
    parts.push(`<g fill="${look.patternColor}" opacity="0.55">${dots}</g>`);
  }
  if (look.pattern === 'stars') {
    let stars = '';
    for (let i = 0; i < 70; i += 1) stars += `<circle cx="${(rnd() * 1200).toFixed(0)}" cy="${(rnd() * 630).toFixed(0)}" r="${(0.8 + rnd() * 1.8).toFixed(1)}" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
    parts.push(`<g fill="${look.patternColor}">${stars}</g>`);
  }
  if (look.blobs) {
    for (let i = 0; i < 3; i += 1) {
      parts.push(`<circle cx="${(rnd() * 1200).toFixed(0)}" cy="${(rnd() * 630).toFixed(0)}" r="${(140 + rnd() * 160).toFixed(0)}" fill="${look.blobs.color}" opacity="${look.blobs.opacity}"/>`);
    }
  }
  if (look.disc) {
    const [x, y, s] = layout[0];
    parts.push(`<circle cx="${x}" cy="${y}" r="${(s * 0.68).toFixed(0)}" fill="${look.disc.color}"/>`);
    if (look.disc.ring) parts.push(`<circle cx="${x}" cy="${y}" r="${(s * 0.8).toFixed(0)}" fill="none" stroke="${look.disc.ring}" stroke-width="3" stroke-dasharray="6 10"/>`);
  }

  if (motifs.some((m) => DISTANCE.has(m)) && motifs.length > 1) {
    const [[x1, y1], [x2, y2]] = layout;
    const mx = (x1 + x2) / 2;
    const my = Math.min(y1, y2) - 150;
    parts.push(`<path d="M${x2} ${y2} Q${mx} ${my} ${x1} ${y1}" fill="none" stroke="${look.trail}" stroke-width="5" stroke-dasharray="10 14" stroke-linecap="round" opacity="0.55"/>`);
  }

  motifs.forEach((name, i) => {
    const [x, y, size] = layout[i];
    const rot = ((rnd() - 0.5) * 12).toFixed(1);
    if (look.halo) parts.push(`<circle cx="${x}" cy="${y}" r="${(size * 0.62).toFixed(0)}" fill="${look.halo.color}" opacity="${look.halo.opacity}"/>`);
    if (look.card) {
      const c = size * 1.12;
      parts.push(`<rect x="${(x - c / 2).toFixed(0)}" y="${(y - c / 2).toFixed(0)}" width="${c.toFixed(0)}" height="${c.toFixed(0)}" rx="${look.card.radius}" fill="${look.card.fill}" stroke="${look.card.stroke}" stroke-width="3" transform="rotate(${(-rot / 2).toFixed(1)} ${x} ${y})"/>`);
    }
    const scale = size / 200;
    parts.push(`<g transform="translate(${x - size / 2} ${y - size / 2}) rotate(${rot} ${size / 2} ${size / 2}) scale(${scale.toFixed(3)})">${MOTIFS[name](palette, lw)}</g>`);
  });

  const count = 6 + Math.floor(rnd() * 4);
  for (let i = 0; i < count; i += 1) {
    const x = 40 + rnd() * 1120;
    const y = 36 + rnd() * 558;
    const near = layout.slice(0, motifs.length).some(([mx, my, s]) => Math.abs(x - mx) < s * 0.62 && Math.abs(y - my) < s * 0.62);
    if (near) continue;
    parts.push(decoration(look.sparkle.kind, Math.round(x), Math.round(y), Math.round(8 + rnd() * 12), look.sparkle.color));
  }
  for (let i = 0; i < 3; i += 1) {
    const x = 60 + rnd() * 1080;
    const y = 50 + rnd() * 530;
    const near = layout.slice(0, motifs.length).some(([mx, my, s]) => Math.abs(x - mx) < s * 0.62 && Math.abs(y - my) < s * 0.62);
    if (!near) parts.push(heart(Math.round(x), Math.round(y), 9 + rnd() * 7, palette.soft));
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">${parts.join('')}</svg>`;
}

module.exports = { MOTIFS, drawCover };
