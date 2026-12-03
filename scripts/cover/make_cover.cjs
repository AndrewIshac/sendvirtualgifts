#!/usr/bin/env node
/**
 * Draw a blog post's picture: 1200 x 630 JPEG, an illustration with no words.
 * Called by scripts/add_post.py (you don't need to run it yourself):
 *
 *   node scripts/cover/make_cover.cjs <slug> <motif,motif[,motif]> <output.jpg>
 *
 * Each of the three sites has its own look (SEN-336, Andrew, November 2026): this file holds the
 * looks of senddigitalgift.com and sendvirtualgifts.com, picked from the site's canonical URL.
 * motifs.cjs is the same drawing library as on sendlove.io.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { MOTIFS, drawCover } = require('./motifs.cjs');

const ROOT = path.resolve(__dirname, '../..');

const LOOKS = {
  // Cream paper, a dotted grid, a mint disc with an orange dashed ring, teal ink and orange accents.
  senddigitalgift: {
    background: '<rect width="1200" height="630" fill="#F4F1EA"/>',
    pattern: 'dots',
    patternColor: '#C9D8D2',
    disc: { color: '#E1ECE6', ring: '#F08A4B' },
    palette: { main: '#F08A4B', second: '#0F3D3E', soft: '#9CC9BB', paper: '#FFFDF9', line: '#12302F', accent: '#F2C14E', leaf: '#2F7D6D' },
    sparkle: { kind: 'plus', color: '#0F3D3E' },
    trail: '#0F3D3E',
    lineWidth: 5,
  },
  // Night sky: deep purple, small stars, a soft raspberry glow behind each motif.
  sendvirtualgifts: {
    background: `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2A1B3D"/><stop offset="1" stop-color="#4A2B66"/></linearGradient></defs>
      <rect width="1200" height="630" fill="url(#bg)"/>`,
    pattern: 'stars',
    patternColor: '#FFFFFF',
    halo: { color: '#E0457B', opacity: 0.22 },
    palette: { main: '#E0457B', second: '#8B5CF6', soft: '#F7B6CF', paper: '#FFFFFF', line: '#2A1B3D', accent: '#FFD166', leaf: '#5FB38A' },
    sparkle: { kind: 'star', color: '#FFD166' },
    trail: '#FFD166',
    lineWidth: 5,
  },
};

function site() {
  const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const base = home.match(/<link rel="canonical" href="https:\/\/([^/."]+)/);
  return base && base[1];
}

async function main() {
  const [slug, list, out] = process.argv.slice(2);
  const motifs = String(list || '').split(',').map((m) => m.trim()).filter(Boolean);
  const key = site();
  const errors = [];
  if (!LOOKS[key]) errors.push(`no picture look for site "${key}"`);
  if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errors.push('give the post slug');
  if (motifs.length < 2 || motifs.length > 3) errors.push('give 2 or 3 motifs, comma-separated');
  for (const m of motifs) if (!MOTIFS[m]) errors.push(`unknown motif "${m}"`);
  if (!out) errors.push('give the output file');
  if (errors.length) {
    console.error(`Picture not made:\n- ${errors.join('\n- ')}\nMotifs: ${Object.keys(MOTIFS).join(' ')}`);
    process.exit(1);
  }
  const svg = drawCover({ slug, motifs, look: LOOKS[key] });
  // Playwright is installed globally on the machines that run the blog task.
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`);
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    await page.screenshot({ path: out, type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  } finally {
    await browser.close();
  }
  console.log(`${out} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
