import { useEffect, useRef } from 'react';

interface SparkleParticle {
  x: number;
  y: number;
  baseRadius: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
  color: string;
  isStar: boolean;
}

const PALETTE = [
  '245, 200, 66',  // Sparkling yellow gold
  '255, 232, 124', // Champagne yellow sparkle
  '235, 136, 161', // Rose blush glint
  '166, 177, 106', // Subtle sage shimmer
];

export default function BackgroundGlitterCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = Math.min(68, Math.max(32, Math.floor((width * height) / 26000)));
    const particles: SparkleParticle[] = Array.from({ length: count }, (_, idx) => {
      const colorRoll = Math.random();
      const color =
        colorRoll < 0.68
          ? PALETTE[idx % 2]
          : colorRoll < 0.88
            ? PALETTE[2]
            : PALETTE[3];

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        baseRadius: 1.1 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        speed: 0.9 + Math.random() * 1.8,
        driftX: (Math.random() - 0.5) * 0.16,
        driftY: -0.08 - Math.random() * 0.18,
        color,
        isStar: idx % 3 === 0,
      };
    });

    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;

    const onScroll = () => {
      const currentY = window.scrollY;
      const dy = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollImpulse = Math.max(-18, Math.min(18, scrollImpulse + dy * 0.08));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);

    let rafId = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      scrollImpulse *= 0.92;

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.driftX;
          p.y += p.driftY - scrollImpulse * 0.14;

          if (p.y < -16) p.y = height + 16;
          if (p.y > height + 16) p.y = -16;
          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
        }

        const twinkle = prefersReducedMotion
          ? 0.42
          : Math.pow(0.5 + 0.5 * Math.sin(elapsed * p.speed + p.phase), 2.4);

        const alpha = 0.08 + twinkle * 0.52;
        const r = p.baseRadius * (0.75 + twinkle * 0.65);

        // Soft luminous core
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.4);
        glow.addColorStop(0, `rgba(${p.color}, ${alpha})`);
        glow.addColorStop(0.45, `rgba(${p.color}, ${alpha * 0.35})`);
        glow.addColorStop(1, `rgba(${p.color}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 3.4, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point diamond star glint on peak twinkle
        if (p.isStar && twinkle > 0.48) {
          const arm = r * (2.6 + twinkle * 2.8);
          ctx.strokeStyle = `rgba(${p.color}, ${alpha * 0.95})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
}
