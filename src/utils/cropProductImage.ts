import { useEffect, useState } from 'react';
import { ShoeProduct } from '../data/products';

const cropCache = new Map<string, string>();
const imagePromiseCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imagePromiseCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  imagePromiseCache.set(src, promise);
  return promise;
}

function cropProductToDataUrl(img: HTMLImageElement, product: ShoeProduct): string {
  const cacheKey = `${product.id}_4x3`;
  const cached = cropCache.get(cacheKey);
  if (cached) return cached;

  const targetW = 640;
  const targetH = 480; // 4:3 product card aspect
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return product.photoSource;

  const sx = product.cropBox.x * img.naturalWidth;
  const sy = product.cropBox.y * img.naturalHeight;
  const sw = product.cropBox.w * img.naturalWidth;
  const sh = product.cropBox.h * img.naturalHeight;

  // Fill soft warm ivory margin if crop ratio differs slightly from 4:3
  ctx.fillStyle = '#F7F2E7';
  ctx.fillRect(0, 0, targetW, targetH);

  // Compute cover fit inside 4:3 frame
  const srcRatio = sw / sh;
  const dstRatio = targetW / targetH;
  let drawSx = sx;
  let drawSy = sy;
  let drawSw = sw;
  let drawSh = sh;

  if (srcRatio > dstRatio) {
    drawSw = sh * dstRatio;
    drawSx = sx + (sw - drawSw) * 0.5;
  } else {
    drawSh = sw / dstRatio;
    drawSy = sy + (sh - drawSh) * 0.5;
  }

  ctx.drawImage(img, drawSx, drawSy, drawSw, drawSh, 0, 0, targetW, targetH);
  const url = canvas.toDataURL('image/jpeg', 0.92);
  cropCache.set(cacheKey, url);
  return url;
}

export function useShoeThumbnails(products: ShoeProduct[]): Record<string, string> {
  const [thumbnails, setThumbnails] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const p of products) {
      const cached = cropCache.get(`${p.id}_4x3`);
      if (cached) initial[p.id] = cached;
    }
    return initial;
  });

  useEffect(() => {
    let active = true;
    const uniqueSources = Array.from(new Set(products.map((p) => p.photoSource)));

    Promise.all(
      uniqueSources.map(async (src) => {
        try {
          const img = await loadImage(src);
          return [src, img] as const;
        } catch {
          return null;
        }
      })
    ).then((results) => {
      if (!active) return;
      const imgMap = new Map<string, HTMLImageElement>();
      for (const entry of results) {
        if (entry) imgMap.set(entry[0], entry[1]);
      }

      const next: Record<string, string> = {};
      for (const p of products) {
        const img = imgMap.get(p.photoSource);
        if (img) {
          next[p.id] = cropProductToDataUrl(img, p);
        }
      }
      setThumbnails(next);
    });

    return () => {
      active = false;
    };
  }, [products]);

  return thumbnails;
}
