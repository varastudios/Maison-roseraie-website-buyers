export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#2C3316]/12 bg-[#FAF6EC] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-display text-xl font-semibold text-[#2C3316]">
            Maison <span className="italic font-normal text-[#AC3B59]">Roseraie</span>
          </p>
          <p className="text-xs text-[#5A623B] mt-1">
            Botanical ballet flats, embroidered garden weaves &amp; ruffled ribbons · Paris &amp; Kyoto Atelier
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#5A623B]">
          <a href="#atelier-stage" className="hover:text-[#2C3316] transition-colors whitespace-nowrap">
            3D Atelier
          </a>
          <a href="#collection" className="hover:text-[#2C3316] transition-colors whitespace-nowrap">
            Botanical Prints
          </a>
          <a href="#collection" className="hover:text-[#2C3316] transition-colors whitespace-nowrap">
            Gingham &amp; Polka
          </a>
          <a href="#craftsmanship" className="hover:text-[#2C3316] transition-colors whitespace-nowrap">
            Our Garden
          </a>
        </nav>

        <p className="text-xs text-[#5A623B] tabular-nums">
          © 2026 Maison Roseraie. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
