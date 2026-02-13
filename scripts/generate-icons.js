// Generate simple SVG icons and convert to PNG
const fs = require('fs');
const path = require('path');

const sizes = [16, 48, 128];

const svgTemplate = (size) => `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#22c55e;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#16a34a;stop-opacity:1" />
    </linearGradient>
  </defs>
  <circle cx="64" cy="64" r="60" fill="url(#grad)"/>
  <text x="64" y="80" font-family="Arial, sans-serif" font-size="60" fill="white" text-anchor="middle">⛽</text>
</svg>`;

const iconsDir = path.join(__dirname, '..', 'src', 'icons');

// For simplicity, we'll create placeholder PNGs
// In production, you'd use canvas or sharp to generate actual PNGs
sizes.forEach(size => {
  const svg = svgTemplate(size);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.svg`), svg);
});

console.log('SVG icons generated. For PNG conversion, use a tool like sharp or ImageMagick.');
