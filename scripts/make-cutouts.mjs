import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

/**
 * Converts flat-background studio product photos into crisp transparent PNG cutouts
 * using border-seeded flood fill, optional inner-hole clearing, alpha feathering,
 * edge defringing (eliminates bright halos on dark matte black backgrounds), and tight trim.
 */
export async function makeCutout({
  input,
  output,
  tolerance = 36,
  softRange = 20,
  punchInner = false,
  innerTolerance = 16,
  maxWidth = 900,
  pad = 18,
  defringeStrength = 0.65,
}) {
  const { data, info } = await sharp(input)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const total = width * height;

  // Sample background color median from corners & border midpoints
  const samples = [];
  const stepX = Math.max(1, Math.floor(width / 24));
  const stepY = Math.max(1, Math.floor(height / 24));
  const pushPx = (x, y) => {
    const i = (y * width + x) * channels;
    samples.push([data[i], data[i + 1], data[i + 2]]);
  };
  for (let x = 0; x < width; x += stepX) {
    pushPx(x, 0);
    pushPx(x, height - 1);
  }
  for (let y = 0; y < height; y += stepY) {
    pushPx(0, y);
    pushPx(width - 1, y);
  }
  const med = (arr) => {
    const s = [...arr].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const bgR = med(samples.map((p) => p[0]));
  const bgG = med(samples.map((p) => p[1]));
  const bgB = med(samples.map((p) => p[2]));

  const colorDist = (r, g, b) => {
    const dr = r - bgR;
    const dg = g - bgG;
    const db = b - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  // Also check if pixel is neutral (low chroma) light gray/white studio shadow
  const isNeutralLight = (r, g, b) => {
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return sat < 22 && lum > 205;
  };

  // BFS flood fill from all border pixels
  const visited = new Uint8Array(total);
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (idx) => {
    if (visited[idx]) return;
    const o = idx * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const d = colorDist(r, g, b);
    if (d <= tolerance || isNeutralLight(r, g, b)) {
      visited[idx] = 1;
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x);
    trySeed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    trySeed(y * width);
    trySeed(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) trySeed(idx - 1);
    if (x < width - 1) trySeed(idx + 1);
    if (y > 0) trySeed(idx - width);
    if (y < height - 1) trySeed(idx + width);
  }

  // Optionally punch enclosed pure-background holes (e.g., handbag handle, between pants legs)
  if (punchInner) {
    const innerVisited = new Uint8Array(total);
    for (let start = 0; start < total; start++) {
      if (bgMask[start] || innerVisited[start]) continue;
      const o0 = start * channels;
      const d0 = colorDist(data[o0], data[o0 + 1], data[o0 + 2]);
      const lum0 = 0.299 * data[o0] + 0.587 * data[o0 + 1] + 0.114 * data[o0 + 2];
      if (d0 > innerTolerance || lum0 < 232) continue;

      // Flood this inner bright pocket and measure size
      const comp = [];
      let cHead = 0;
      innerVisited[start] = 1;
      comp.push(start);
      while (cHead < comp.length) {
        const idx = comp[cHead++];
        const x = idx % width;
        const y = (idx - x) / width;
        const neighbors = [
          x > 0 ? idx - 1 : -1,
          x < width - 1 ? idx + 1 : -1,
          y > 0 ? idx - width : -1,
          y < height - 1 ? idx + width : -1,
        ];
        for (const n of neighbors) {
          if (n < 0 || bgMask[n] || innerVisited[n]) continue;
          const on = n * channels;
          const dn = colorDist(data[on], data[on + 1], data[on + 2]);
          const lumn = 0.299 * data[on] + 0.587 * data[on + 1] + 0.114 * data[on + 2];
          if (dn <= innerTolerance && lumn >= 228) {
            innerVisited[n] = 1;
            comp.push(n);
          }
        }
      }
      // Only remove meaningful holes (avoids eating tiny metallic specular dots)
      if (comp.length >= 220) {
        for (const idx of comp) {
          bgMask[idx] = 1;
        }
      }
    }
  }

  // Remove tiny isolated background specks (e.g., stray bottom shadow fragments)
  const specVisited = new Uint8Array(total);
  for (let start = 0; start < total; start++) {
    if (bgMask[start] || specVisited[start]) continue;
    const comp = [];
    let cHead = 0;
    specVisited[start] = 1;
    comp.push(start);
    while (cHead < comp.length) {
      const idx = comp[cHead++];
      const x = idx % width;
      const y = (idx - x) / width;
      if (x > 0 && !bgMask[idx - 1] && !specVisited[idx - 1]) {
        specVisited[idx - 1] = 1;
        comp.push(idx - 1);
      }
      if (x < width - 1 && !bgMask[idx + 1] && !specVisited[idx + 1]) {
        specVisited[idx + 1] = 1;
        comp.push(idx + 1);
      }
      if (y > 0 && !bgMask[idx - width] && !specVisited[idx - width]) {
        specVisited[idx - width] = 1;
        comp.push(idx - width);
      }
      if (y < height - 1 && !bgMask[idx + width] && !specVisited[idx + width]) {
        specVisited[idx + width] = 1;
        comp.push(idx + width);
      }
    }
    if (comp.length < 320) {
      for (const idx of comp) {
        bgMask[idx] = 1;
      }
    }
  }

  // Apply alpha mask + 2-pass edge feather & defringe
  const alpha = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    alpha[i] = bgMask[i] ? 0 : 1;
  }

  // Smooth transition on 1px boundary directly adjacent to background
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (bgMask[idx]) continue;
      const touchingBg =
        bgMask[idx - 1] ||
        bgMask[idx + 1] ||
        bgMask[idx - width] ||
        bgMask[idx + width];
      if (!touchingBg) continue;

      const o = idx * channels;
      const d = colorDist(data[o], data[o + 1], data[o + 2]);
      if (d < tolerance + softRange) {
        const t = Math.max(0, Math.min(1, (d - tolerance * 0.65) / (softRange + tolerance * 0.35)));
        alpha[idx] = t;
      }

      // Color defringe: darken edge pixel slightly away from bright studio bg
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 140) {
        const factor = 1 - defringeStrength * Math.min(1, (lum - 140) / 115);
        data[o] = Math.round(r * factor);
        data[o + 1] = Math.round(g * factor);
        data[o + 2] = Math.round(b * factor);
      }
    }
  }

  // Also feather 2nd pixel ring slightly if bright halo remains
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const idx = y * width + x;
      if (bgMask[idx] || alpha[idx] < 1) continue;
      const nearEdge =
        alpha[idx - 1] < 0.7 ||
        alpha[idx + 1] < 0.7 ||
        alpha[idx - width] < 0.7 ||
        alpha[idx + width] < 0.7;
      if (!nearEdge) continue;
      const o = idx * channels;
      const d = colorDist(data[o], data[o + 1], data[o + 2]);
      if (d < tolerance + softRange * 0.45) {
        alpha[idx] = 0.62;
      }
    }
  }

  // Write final alpha into buffer & compute tight bounding box
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const aByte = Math.round(Math.max(0, Math.min(1, alpha[idx])) * 255);
      data[idx * channels + 3] = aByte;
      if (aByte > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    throw new Error(`Empty cutout for ${input}`);
  }

  const cropLeft = Math.max(0, minX - pad);
  const cropTop = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropLeft, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropTop, maxY - minY + 1 + pad * 2);

  await mkdir(path.dirname(output), { recursive: true });
  await sharp(data, { raw: { width, height, channels } })
    .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
    .png({ compressionLevel: 9 })
    .toFile(output);

  console.log(
    `Cutout saved: ${output} (${cropW}x${cropH}, bg=${bgR},${bgG},${bgB})`
  );
}

// Run CLI presets when executed directly
const isMain = process.argv[1]?.includes('make-cutouts');
if (isMain) {
  const args = process.argv.slice(2);
  if (args[0] === '--single') {
    const [, input, output, punchInnerFlag, tolArg] = args;
    await makeCutout({
      input,
      output,
      punchInner: punchInnerFlag === 'true',
      tolerance: tolArg ? Number(tolArg) : 34,
    });
  } else {
    const root = process.cwd();
    const outDir = path.join(root, 'public', 'images', 'rack');
    const jobs = [
      {
        input: path.join(root, 'public', 'images', 'products', 'moto-jacket.jpg'),
        output: path.join(outDir, 'moto-jacket.png'),
        tolerance: 36,
        softRange: 22,
        punchInner: false,
      },
      {
        input: path.join(root, 'public', 'images', 'products', 'cafe-racer-jacket.jpg'),
        output: path.join(outDir, 'cafe-racer-jacket.png'),
        tolerance: 36,
        softRange: 22,
        punchInner: false,
      },
      {
        input: path.join(root, 'public', 'images', 'products', 'bomber-jacket.jpg'),
        output: path.join(outDir, 'bomber-jacket.png'),
        tolerance: 36,
        softRange: 22,
        punchInner: false,
      },
    ];
    for (const job of jobs) {
      await makeCutout(job);
    }
  }
}
