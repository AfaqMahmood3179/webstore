import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();

/**
 * 1) Builds a photorealistic VERTICALLY HANGING leather belt PNG
 *    using real leather grain & brushed-brass hardware texture sampled
 *    from public/images/rack/leather-belt.png (no rolled/coiled oval!).
 */
async function buildHangingBelt() {
  const beltSrc = path.join(root, 'public', 'images', 'rack', 'leather-belt.png');
  const outPath = path.join(root, 'public', 'images', 'rack', 'leather-belt-hanging.png');

  const meta = await sharp(beltSrc).metadata();
  const sampleLeft = Math.min(280, Math.floor((meta.width || 776) * 0.35));
  const sampleTop = Math.min(48, Math.floor((meta.height || 364) * 0.14));
  const sampleW = Math.min(180, (meta.width || 776) - sampleLeft - 10);
  const sampleH = Math.min(46, (meta.height || 364) - sampleTop - 10);

  // Extract a clean leather grain swatch from the wide mid-strap of the real belt photo
  const rawPatch = await sharp(beltSrc)
    .extract({ left: sampleLeft, top: sampleTop, width: sampleW, height: sampleH })
    .png()
    .toBuffer();

  const strapPatch = await sharp(rawPatch)
    .rotate(90) // vertical grain direction
    .resize({ width: 96, height: 260, fit: 'cover' })
    .toBuffer();

  // Tile smoothly down to form a continuous 96x760 vertical leather strap
  const tile1 = strapPatch;
  const tile2 = await sharp(strapPatch).flip().toBuffer();
  const tile3 = strapPatch;
  const rawStrap = await sharp({
    create: { width: 96, height: 760, channels: 4, background: { r: 62, g: 37, b: 22, alpha: 1 } },
  })
    .composite([
      { input: tile1, top: 0, left: 0 },
      { input: tile2, top: 250, left: 0 },
      { input: tile3, top: 500, left: 0 },
    ])
    .png()
    .toBuffer();

  // Build vertical silhouette mask with tapered English pointed tip
  const maskSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="760">
    <path d="M4,0 L92,0 L92,692 Q92,712 48,756 Q4,712 4,692 Z" fill="white"/>
  </svg>`);

  const shapedStrap = await sharp(rawStrap)
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  // Crisp realistic overlay: bevelled dark edge burnish, saddle stitching, punched holes, keeper loop, brass buckle at top
  const detailSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="900" fill="none">
    <defs>
      <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F2D99B"/>
        <stop offset="32%" stop-color="#CCA052"/>
        <stop offset="68%" stop-color="#8C672A"/>
        <stop offset="100%" stop-color="#563D15"/>
      </linearGradient>
      <linearGradient id="strapShade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0D0704" stop-opacity="0.62"/>
        <stop offset="18%" stop-color="#FFFFFF" stop-opacity="0.06"/>
        <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.09"/>
        <stop offset="82%" stop-color="#000000" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#0D0704" stop-opacity="0.68"/>
      </linearGradient>
      <linearGradient id="keeperGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#22130B"/>
        <stop offset="28%" stop-color="#5E3820"/>
        <stop offset="55%" stop-color="#76482B"/>
        <stop offset="88%" stop-color="#2A170D"/>
        <stop offset="100%" stop-color="#140B06"/>
      </linearGradient>
      <linearGradient id="holeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#070403"/>
        <stop offset="100%" stop-color="#25160E"/>
      </linearGradient>
      <filter id="softSh" x="-20%" y="-10%" width="140%" height="125%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity="0.65"/>
      </filter>
    </defs>

    <!-- Back leather loop behind buckle (folded hanging top end) -->
    <rect x="74" y="88" width="72" height="58" rx="10" fill="#2A170C" stroke="#160B06" stroke-width="2"/>

    <!-- Strap edge shading on top of real leather texture (positioned at x=62, y=130) -->
    <path d="M66,130 L154,130 L154,822 Q154,842 110,886 Q66,842 66,822 Z" fill="url(#strapShade)"/>

    <!-- Fine tonal saddle stitching down both edges & around pointed tip -->
    <path d="M75,134 L75,820 Q75,836 110,872 Q145,836 145,820 L145,134"
          stroke="#B37D4D" stroke-opacity="0.58" stroke-width="1.8" stroke-dasharray="6 4.5" stroke-linecap="round"/>

    <!-- Outer burnished dark leather border -->
    <path d="M66,130 L154,130 L154,822 Q154,842 110,886 Q66,842 66,822 Z"
          stroke="#190D07" stroke-width="3"/>

    <!-- 5 vertically aligned adjustment holes -->
    <g>
      ${[585, 635, 685, 735, 785]
        .map(
          (cy) =>
            `<ellipse cx="110" cy="${cy}" rx="6.5" ry="9" fill="url(#holeGrad)" stroke="#0B0603" stroke-width="1.5"/>
             <ellipse cx="110" cy="${cy + 1.5}" rx="4.5" ry="6.5" fill="#000000" fill-opacity="0.55"/>`
        )
        .join('\n')}
    </g>

    <!-- Brushed-brass buckle frame at top hanging cleanly over hook -->
    <g filter="url(#softSh)">
      <!-- Buckle tongue resting vertically across leather fold -->
      <rect x="104" y="18" width="12" height="82" rx="5" fill="url(#brass)" stroke="#3D2A0D" stroke-width="1.2"/>
      <!-- Outer heavy cast brass frame -->
      <rect x="52" y="10" width="116" height="96" rx="18" stroke="url(#brass)" stroke-width="16" fill="none"/>
      <!-- Inner highlight bevel -->
      <rect x="52" y="10" width="116" height="96" rx="18" stroke="#FCE8B6" stroke-opacity="0.35" stroke-width="1.5" fill="none"/>
      <!-- Lower crossbar securing leather fold -->
      <rect x="56" y="96" width="108" height="14" rx="5" fill="url(#brass)" stroke="#3D2A0D" stroke-width="1"/>
    </g>

    <!-- Folded leather buckle attachment tab with two rivets -->
    <g filter="url(#softSh)">
      <path d="M66,104 L154,104 L154,196 L66,196 Z" fill="url(#keeperGrad)" stroke="#180C06" stroke-width="2.5"/>
      <path d="M75,112 L75,188 M145,112 L145,188" stroke="#B37D4D" stroke-opacity="0.55" stroke-width="1.8" stroke-dasharray="6 4"/>
      <circle cx="88" cy="144" r="5.5" fill="url(#brass)" stroke="#2A1C08" stroke-width="1"/>
      <circle cx="132" cy="144" r="5.5" fill="url(#brass)" stroke="#2A1C08" stroke-width="1"/>
    </g>

    <!-- Stitched leather keeper loop -->
    <g filter="url(#softSh)">
      <rect x="58" y="210" width="104" height="32" rx="5" fill="url(#keeperGrad)" stroke="#160B06" stroke-width="2.2"/>
      <line x1="64" y1="217" x2="156" y2="217" stroke="#B37D4D" stroke-opacity="0.5" stroke-width="1.4" stroke-dasharray="5 3.5"/>
      <line x1="64" y1="235" x2="156" y2="235" stroke="#B37D4D" stroke-opacity="0.5" stroke-width="1.4" stroke-dasharray="5 3.5"/>
    </g>
  </svg>`);

  await sharp({
    create: { width: 220, height: 900, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      { input: shapedStrap, left: 62, top: 130 },
      { input: detailSvg, left: 0, top: 0 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  console.log('Saved vertically hanging belt:', outPath);
}

/**
 * 2) Clean residual neutral gray floor shadow from wallet & shearling bomber cutouts
 */
async function cleanNeutralShadow(filePath, minLum = 135, maxSat = 20) {
  const { data, info } = await sharp(filePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const total = width * height;
  const bgMask = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (data[i * channels + 3] < 40) bgMask[i] = 1;
  }

  // Flood-remove neutral gray shadow pixels connected to transparent edge
  const queue = [];
  const visited = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (!bgMask[i]) continue;
    const x = i % width;
    const y = (i - x) / width;
    for (const n of [
      x > 0 ? i - 1 : -1,
      x < width - 1 ? i + 1 : -1,
      y > 0 ? i - width : -1,
      y < height - 1 ? i + width : -1,
    ]) {
      if (n >= 0 && !bgMask[n] && !visited[n]) {
        const o = n * channels;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (sat <= maxSat && lum >= minLum) {
          visited[n] = 1;
          queue.push(n);
        }
      }
    }
  }

  let head = 0;
  while (head < queue.length) {
    const idx = queue[head++];
    bgMask[idx] = 1;
    data[idx * channels + 3] = 0;
    const x = idx % width;
    const y = (idx - x) / width;
    for (const n of [
      x > 0 ? idx - 1 : -1,
      x < width - 1 ? idx + 1 : -1,
      y > 0 ? idx - width : -1,
      y < height - 1 ? idx + width : -1,
    ]) {
      if (n >= 0 && !bgMask[n] && !visited[n]) {
        const o = n * channels;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (sat <= maxSat && lum >= minLum) {
          visited[n] = 1;
          queue.push(n);
        }
      }
    }
  }

  // Write to temp buffer then overwrite
  const outBuf = await sharp(data, { raw: { width, height, channels } })
    .trim({ threshold: 10 })
    .png({ compressionLevel: 9 })
    .toBuffer();
  await sharp(outBuf).toFile(filePath);
  console.log('Cleaned shadow:', filePath);
}

await buildHangingBelt();
await cleanNeutralShadow(path.join(root, 'public', 'images', 'rack', 'leather-wallet.png'), 145, 16);
