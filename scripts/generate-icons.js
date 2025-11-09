/**
 * Icon Generator Script
 * Creates PNG icons from SVG with color spectrum theme
 */

import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sizes = [16, 32, 48, 128];

// SVG template with color spectrum (grayscale to color transition)
const createSVG = (size) => `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="colorGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#888;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="1" stdDeviation="2" flood-opacity="0.3"/>
    </filter>
  </defs>

  <!-- Background circle -->
  <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 2}" fill="url(#colorGradient)" filter="url(#shadow)"/>

  <!-- Inner circle with gradient -->
  <circle cx="${size/2}" cy="${size/2}" r="${size/2 - size/8}" fill="white" opacity="0.2"/>

  <!-- Saturation symbol (S letter) -->
  <text x="${size/2}" y="${size/2 + size/6}"
        font-family="Arial, sans-serif"
        font-size="${size/2}"
        font-weight="bold"
        text-anchor="middle"
        fill="white">S</text>
</svg>`;

// Generate SVG files
console.log('Generating SVG icon files...');
sizes.forEach(size => {
  const svg = createSVG(size);
  const outputPath = join(__dirname, '..', 'public', 'icons', `icon${size}.svg`);
  writeFileSync(outputPath, svg);
  console.log(`✓ Created icon${size}.svg`);
});

console.log('\n✅ SVG icons generated successfully!');
console.log('\nTo convert to PNG, you can use:');
console.log('- Online: https://cloudconvert.com/svg-to-png');
console.log('- CLI: Install librsvg-bin and run: rsvg-convert -w SIZE -h SIZE input.svg -o output.png');
console.log('- Or manually convert using Inkscape, GIMP, or similar tools\n');
