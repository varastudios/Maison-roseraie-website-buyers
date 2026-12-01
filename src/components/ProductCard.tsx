import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Box, Plus } from 'lucide-react';
import { ShoeProduct } from '../data/products';

interface ProductCardProps {
  product: ShoeProduct;
  imageUrl?: string;
  isActiveIn3D: boolean;
  index: number;
  onInspect3D: (product: ShoeProduct) => void;
  onOpenDetail: (product: ShoeProduct) => void;
  onQuickAdd: (product: ShoeProduct) => void;
}

const CARD_THEMES = [
  'bg-[#FFFDF8] border-[#2C3316]/12',
  'bg-[#FBECEF]/65 border-[#EB88A1]/30',
  'bg-[#EEF1DF]/75 border-[#9FA85D]/35',
];

export default function ProductCard({
  product,
  imageUrl,
  isActiveIn3D,
  index,
  onInspect3D,
  onOpenDetail,
  onQuickAdd,
}: ProductCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  const driftRange = index % 3 === 1 ? [-14, 14] : [-8, 8];
  const parallaxY = useTransform(scrollYProgress, [0, 1], driftRange);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7.5,
      ry: (px - 0.5) * 9.0,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  const themeClass = CARD_THEMES[index % CARD_THEMES.length];

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
              transition: tilt.hovering ? 'transform 120ms ease-out' : 'transform 380ms cubic-bezier(0.16,1,0.3,1)',
            }
      }
      className={`group relative flex flex-col rounded-2xl border overflow-hidden will-change-transform ${
        isActiveIn3D
          ? 'border-[#AC3B59] bg-[#FFFDF8] shadow-[0_18px_38px_rgba(172,59,89,0.16)]'
          : `${themeClass} hover:shadow-[0_20px_42px_rgba(44,51,22,0.12)]`
      }`}
    >
      {/* Subtle golden-yellow interactive hover gleam */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
          style={{
            opacity: tilt.hovering ? 0.55 : 0,
            background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 231, 135, 0.28), transparent 70%)`,
          }}
        />
      )}

      {/* 4:3 Product Photography with Smooth Scroll Parallax */}
      <div
        onClick={() => onOpenDetail(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetail(product);
          }
        }}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EFE2] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#AC3B59]"
      >
        {imageUrl ? (
          <motion.img
            src={imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            style={prefersReducedMotion ? undefined : { y: parallaxY }}
            className="w-full h-full object-cover scale-[1.09] transition-transform duration-500 ease-out group-hover:scale-[1.15]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#FBECEF] via-[#FAF6EC] to-[#EEF1DF] p-6 text-center">
            <span className="font-display italic text-lg text-[#2C3316]">{product.name}</span>
            <span className="text-xs text-[#5A623B] mt-1">{product.category}</span>
          </div>
        )}

        {isActiveIn3D && (
          <div className="absolute top-3 left-3 bg-[#2C3316]/94 text-[#FFE787] text-[11px] font-medium px-2.5 py-1 rounded-md">
            Centered in 3D Garden
          </div>
        )}
      </div>

      {/* Uniform Editorial Card Body */}
      <div className="relative z-10 flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 text-xs text-[#5A623B]">
          <span>{product.category}</span>
          {product.editionNote && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#AC3B59] font-medium">{product.editionNote}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="text-left mt-1.5 cursor-pointer"
        >
          <h3 className="font-display text-lg font-semibold text-[#2C3316] group-hover:text-[#AC3B59] transition-colors leading-snug">
            {product.name}
          </h3>
        </button>

        <p className="text-xs text-[#5A623B] mt-1 line-clamp-2 leading-relaxed">
          {product.materials}
        </p>

        {/* Bottom Price & Action Row */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#2C3316]/10">
          <span className="text-[15px] font-semibold text-[#2C3316] tabular-nums">
            ${product.price}.00
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onInspect3D(product)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#2C3316]/15 bg-[#FFFDF8] text-[#2C3316] text-xs font-medium hover:bg-[#EEF1DF] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Box className="w-3.5 h-3.5 text-[#6C7537]" />
              <span>Spin 3D</span>
            </button>

            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#AC3B59] text-[#FFFDF8] text-xs font-medium hover:bg-[#912E48] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#FFE787]" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
