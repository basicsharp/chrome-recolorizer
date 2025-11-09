/**
 * SVG to PNG Converter
 * Converts SVG icons to PNG format using sharp
 */

import sharp from 'sharp';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sizes = [16, 32, 48, 128];
const iconsDir = join(__dirname, '..', 'public', 'icons');

console.log('Converting SVG icons to PNG...\n');

async function convertIcons() {
  for (const size of sizes) {
    const svgPath = join(iconsDir, `icon${size}.svg`);
    const pngPath = join(iconsDir, `icon${size}.png`);

    try {
      const svgBuffer = readFileSync(svgPath);

      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(pngPath);

      console.log(`✓ Converted icon${size}.svg → icon${size}.png`);
    } catch (error) {
      console.error(`✗ Failed to convert icon${size}.svg:`, error.message);
    }
  }

  console.log('\n✅ Icon conversion complete!');
}

convertIcons();
