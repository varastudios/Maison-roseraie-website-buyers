import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

export default function CraftSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Opposing smooth scroll parallax for the botanical lookbook photography
  const leftImgY = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const rightImgY = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  return (
    <section
      id="craftsmanship"
      ref={sectionRef}
      className="relative z-10 py-20 lg:py-28 bg-[#2C3316] text-[#FAF6EC] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Deep Olive Conservatory Narrative */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#F7CFD8]">
              Maison Roseraie Conservatory · Botanical Craft
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF6EC] leading-tight text-balance">
              Sweet garden prints, <span className="italic font-normal text-[#F7CFD8]">dainty</span> ribbons &amp; sunlit charm.
            </h2>
            <p className="text-base text-[#E6E8D8] leading-relaxed">
              Every silhouette pairs airy botanical cottons, pistachio polka canvas, and woven tweed with petal-pink grosgrain piping, sculpted ruffles, and cushioned insoles made for graceful everyday wear.
            </p>

            {/* Botanical Garden Palette Swatches */}
            <div className="pt-4 border-t border-[#FAF6EC]/15">
              <p className="text-xs font-medium text-[#FFE787] mb-3">
                Atelier Palette Harmony
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#E6E8D8]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#EB88A1] border border-[#FAF6EC]/35" />
                  <span>Rose Pink</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#F7CFD8] border border-[#FAF6EC]/35" />
                  <span>Blush Petal</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#A6B16A] border border-[#FAF6EC]/35" />
                  <span>Botanical Sage</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#FAF6EC] border border-[#FAF6EC]/45" />
                  <span>Warm Ivory</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#F3C84B] border border-[#FAF6EC]/35" />
                  <span>Yellow Glitter</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-[#FAF6EC]/15">
              <div>
                <p className="font-display text-2xl font-semibold text-[#FFE787] tabular-nums">
                  7 Garden Pairs
                </p>
                <p className="text-xs text-[#D4D9BE] mt-1">
                  Liberty florals, pleated polka ruffles, gingham &amp; chambray
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#F7CFD8] tabular-nums">
                  21 Finishes
                </p>
                <p className="text-xs text-[#D4D9BE] mt-1">
                  Three interchangeable piping &amp; fabric colorways per shoe
                </p>
              </div>
            </div>
          </div>

          {/* Opposing Parallax Lookbook Pair */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-6 items-center">
            <div className="rounded-2xl overflow-hidden border border-[#FAF6EC]/18 bg-[#38401D] shadow-[0_18px_40px_rgba(0,0,0,0.28)] aspect-[3/4]">
              <motion.img
                src="/assets/aistudio/dc89f9acd78208fe03e2c64fca997612_f72f8b20.jpg"
                alt="Roseraie Liberty Floral Ballet Flat with blush pink bow"
                referrerPolicy="no-referrer"
                style={prefersReducedMotion ? undefined : { y: leftImgY }}
                className="w-full h-full object-cover scale-[1.12]"
              />
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#FAF6EC]/18 bg-[#38401D] shadow-[0_18px_40px_rgba(0,0,0,0.28)] aspect-[3/4] mt-8 sm:mt-12">
              <motion.img
                src="/assets/aistudio/0b2bf87c3a99d06769952bb1c8021589_1210624f.jpg"
                alt="Pistache Polka Dot Ballet Flat with pastel pink ribbon bow"
                referrerPolicy="no-referrer"
                style={prefersReducedMotion ? undefined : { y: rightImgY }}
                className="w-full h-full object-cover scale-[1.12]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
