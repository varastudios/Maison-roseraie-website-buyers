import * as THREE from 'three';
import { InsoleStyle, ShoePattern } from '../data/products';

function makeCanvas(size = 1024): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function drawRoseCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  rot: number,
  roseHex: string,
  leafHex: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Delicate botanical sage leaves
  ctx.fillStyle = leafHex;
  const leaves = [
    [-14, 4, -0.5],
    [13, -6, 0.6],
    [4, 14, 1.3],
  ];
  for (const [lx, ly, la] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(la);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Mini multi-petal garden rosebuds
  const buds = [
    [0, 0, 7.5],
    [-8, -7, 5.5],
    [9, 6, 5.2],
  ];
  for (const [bx, by, br] of buds) {
    ctx.fillStyle = roseHex;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();

    // Soft blush highlight petal
    ctx.fillStyle = 'rgba(255, 224, 232, 0.65)';
    ctx.beginPath();
    ctx.arc(bx - br * 0.22, by - br * 0.22, br * 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Tiny darker rose center
    ctx.fillStyle = 'rgba(135, 22, 48, 0.55)';
    ctx.beginPath();
    ctx.arc(bx + br * 0.1, by + br * 0.1, br * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function createUpperPatternTexture(
  pattern: ShoePattern,
  baseHex: string,
  accentHex: string,
  anisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = makeCanvas(size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'liberty-floral') {
    // Subtle cotton poplin weave
    ctx.fillStyle = 'rgba(180, 165, 145, 0.08)';
    for (let y = 0; y < size; y += 6) ctx.fillRect(0, y, size, 1);
    for (let x = 0; x < size; x += 6) ctx.fillRect(x, 0, 1, size);

    // Dense all-over Liberty rosebud clusters
    const cols = 10;
    const step = size / cols;
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        const seed = r * 17 + c * 31;
        const jx = ((seed * 19) % 36) - 18;
        const jy = ((seed * 29) % 36) - 18;
        const cx = c * step + step * 0.5 + jx;
        const cy = r * step + step * 0.5 + jy;
        const sc = 0.85 + (seed % 5) * 0.14;
        const rot = (seed % 12) * 0.52;
        drawRoseCluster(ctx, cx, cy, sc, rot, accentHex, '#6D8576');
      }
    }
    return finalizeColorTexture(canvas, anisotropy, 2.2, 2.2);
  }

  if (pattern === 'blue-gingham') {
    const check = size / 16; // 64px crisp woven checks
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, size, size);

    // Horizontal & vertical translucent bands for authentic yarn-dyed gingham overlap
    ctx.fillStyle = baseHex;
    ctx.globalAlpha = 0.48;
    for (let y = 0; y < size; y += check * 2) {
      ctx.fillRect(0, y, size, check);
    }
    for (let x = 0; x < size; x += check * 2) {
      ctx.fillRect(x, 0, check, size);
    }
    ctx.globalAlpha = 1;

    // Fine cotton thread grain
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < size; i += 4) {
      ctx.fillRect(i, 0, 1, size);
    }
    return finalizeColorTexture(canvas, anisotropy, 2.0, 2.0);
  }

  if (pattern === 'noir-embroidered') {
    // Rich black woven hopsack / linen texture
    for (let y = 0; y < size; y += 5) {
      for (let x = 0; x < size; x += 5) {
        const alt = ((x + y) / 5) % 2 === 0;
        ctx.fillStyle = alt ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.22)';
        ctx.fillRect(x, y, 3, 3);
      }
    }

    // Scattered delicate embroidered rose & sage sprigs
    const cols = 6;
    const step = size / cols;
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        const seed = r * 23 + c * 41;
        if (seed % 3 === 0) continue; // airy organic spacing like original black flat
        const cx = c * step + step * 0.5 + ((seed * 13) % 40) - 20;
        const cy = r * step + step * 0.5 + ((seed * 17) % 40) - 20;
        drawRoseCluster(ctx, cx, cy, 1.35, (seed % 8) * 0.78, accentHex, '#7F9962');
      }
    }
    return finalizeColorTexture(canvas, anisotropy, 1.8, 1.8);
  }

  if (pattern === 'ivory-ruffle-polka') {
    // Smooth creamy leather grain + crisp ink polka dots
    for (let i = 0; i < 4500; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.15)' : 'rgba(120,105,85,0.04)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
    const cols = 9;
    const step = size / cols;
    const radius = 15;
    ctx.fillStyle = accentHex;
    for (let row = 0; row <= cols; row++) {
      for (let col = 0; col <= cols; col++) {
        const ox = row % 2 === 0 ? 0 : step * 0.5;
        const cx = (col * step + ox) % size;
        const cy = row * step;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        if (cx + radius > size) {
          ctx.beginPath();
          ctx.arc(cx - size, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    return finalizeColorTexture(canvas, anisotropy, 2.0, 2.0);
  }

  if (pattern === 'buttercup-jacquard') {
    // Soft luminous yellow-cream base with painterly floral brocade & feathered threads
    const motifs = 56;
    for (let i = 0; i < motifs; i++) {
      const cx = ((i * 173.3) % (size - 80)) + 40;
      const cy = ((i * 251.7) % (size - 80)) + 40;
      const r = 24 + (i % 4) * 9;

      // Soft botanical petal swirls
      ctx.fillStyle = i % 3 === 0 ? '#E4A84E' : i % 3 === 1 ? accentHex : '#FAF4CE';
      ctx.globalAlpha = 0.65;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + i;
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.cos(a) * r * 0.48,
          cy + Math.sin(a) * r * 0.48,
          r * 0.44,
          r * 0.24,
          a,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Fine feathery fringed textile filaments matching the fuzzy brocade texture
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 8 + Math.random() * 14;
      const ang = (Math.random() - 0.5) * 1.4;
      ctx.strokeStyle =
        Math.random() > 0.4 ? 'rgba(255, 249, 214, 0.45)' : 'rgba(216, 178, 70, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    return finalizeColorTexture(canvas, anisotropy, 2.0, 2.0);
  }

  if (pattern === 'pistachio-polka') {
    // Woven lime-sage canvas texture
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const checker = ((x + y) / 4) % 2 === 0;
        ctx.fillStyle = checker ? 'rgba(255,255,255,0.08)' : 'rgba(90,105,25,0.08)';
        ctx.fillRect(x, y, 2, 2);
      }
    }
    // Crisp soft-ivory polka dots
    const cols = 8;
    const step = size / cols;
    const radius = 18;
    ctx.fillStyle = accentHex;
    for (let row = 0; row <= cols; row++) {
      for (let col = 0; col <= cols; col++) {
        const ox = row % 2 === 0 ? 0 : step * 0.5;
        const cx = (col * step + ox) % size;
        const cy = row * step;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        if (cx + radius > size) {
          ctx.beginPath();
          ctx.arc(cx - size, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    return finalizeColorTexture(canvas, anisotropy, 1.8, 1.8);
  }

  if (pattern === 'denim-twill') {
    // Authentic 45-degree diagonal chambray denim twill weave
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2.2;
    for (let i = -size; i < size * 2; i += 7) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1.8;
    for (let i = -size + 3; i < size * 2; i += 7) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return finalizeColorTexture(canvas, anisotropy, 2.4, 2.4);
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

export function createFabricBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const lum = ((x + y) / 4) % 2 === 0 ? 156 : 104;
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createInsoleTexture(
  style: InsoleStyle,
  insoleHex: string,
  upperHex: string,
  accentHex: string,
  anisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);

  if (style === 'matching-floral') {
    ctx.fillStyle = upperHex;
    ctx.fillRect(0, 0, size, size);
    const cols = 6;
    const step = size / cols;
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        drawRoseCluster(
          ctx,
          c * step + step * 0.5,
          r * step + step * 0.5,
          0.75,
          (r + c) * 0.9,
          accentHex,
          '#6D8576'
        );
      }
    }
  } else if (style === 'matching-gingham') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    const check = size / 14;
    ctx.fillStyle = upperHex;
    ctx.globalAlpha = 0.48;
    for (let y = 0; y < size; y += check * 2) ctx.fillRect(0, y, size, check);
    for (let x = 0; x < size; x += check * 2) ctx.fillRect(x, 0, check, size);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = insoleHex;
    ctx.fillRect(0, 0, size, size);

    if (style === 'quilted-tan') {
      ctx.strokeStyle = 'rgba(110, 82, 56, 0.32)';
      ctx.lineWidth = 2;
      const step = 52;
      for (let i = -size; i < size * 2; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + size, size);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(i + size, 0);
        ctx.lineTo(i, size);
        ctx.stroke();
      }
    } else if (style === 'perforated-tan') {
      ctx.fillStyle = 'rgba(95, 68, 42, 0.48)';
      for (let y = 130; y < 380; y += 22) {
        for (let x = 180; x < 332; x += 22) {
          ctx.beginPath();
          ctx.arc(x + ((y / 22) % 2) * 10, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (style === 'stitched-tan') {
      ctx.strokeStyle = 'rgba(105, 76, 52, 0.35)';
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.strokeRect(120, 48, 272, 416);
      ctx.setLineDash([]);
    }
  }

  // Signature woven atelier heel tag
  if (style !== 'ebony-smooth') {
    const isLightTag = style === 'ivory-tag';
    ctx.fillStyle = isLightTag ? '#FAF6EC' : 'rgba(34, 38, 22, 0.88)';
    ctx.fillRect(size * 0.34, size * 0.72, size * 0.32, size * 0.11);
    ctx.strokeStyle = isLightTag ? '#C8BEA4' : '#E8C55B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(size * 0.35, size * 0.73, size * 0.30, size * 0.09);

    ctx.fillStyle = isLightTag ? '#2C3316' : '#FAF6EC';
    ctx.font = 'italic 600 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Roseraie', size * 0.5, size * 0.775);
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

export function createTravertineTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);

  const grad = ctx.createRadialGradient(
    size * 0.45,
    size * 0.4,
    20,
    size * 0.5,
    size * 0.5,
    size * 0.65
  );
  grad.addColorStop(0, '#FCF9F2');
  grad.addColorStop(1, '#EBE2D0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 16; i++) {
    ctx.strokeStyle = `rgba(175, 156, 125, ${0.06 + (i % 4) * 0.02})`;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    const y0 = (i / 16) * size;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(
      size * 0.33,
      y0 + Math.sin(i) * 26,
      size * 0.66,
      y0 - Math.cos(i) * 22,
      size,
      y0 + (i % 2 === 0 ? 12 : -12)
    );
    ctx.stroke();
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

export function createRadialContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.05,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(38, 44, 20, 0.46)');
  grad.addColorStop(0.55, 'rgba(38, 44, 20, 0.18)');
  grad.addColorStop(1, 'rgba(38, 44, 20, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
