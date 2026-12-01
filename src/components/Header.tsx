import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
}

export default function Header({ bagCount, onOpenBag }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF6EC]/96 border-b border-[#2C3316]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#atelier-stage"
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#2C3316] whitespace-nowrap shrink-0"
        >
          Maison <span className="italic font-normal text-[#AC3B59]">Roseraie</span>
        </a>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A623B]">
          <a
            href="#atelier-stage"
            className="hover:text-[#2C3316] hover:underline underline-offset-4 decoration-[#D19D22] transition-colors whitespace-nowrap shrink-0"
          >
            3D Atelier
          </a>
          <a
            href="#collection"
            className="hover:text-[#2C3316] hover:underline underline-offset-4 decoration-[#D19D22] transition-colors whitespace-nowrap shrink-0"
          >
            Botanical Flats
          </a>
          <a
            href="#collection"
            className="hover:text-[#2C3316] hover:underline underline-offset-4 decoration-[#D19D22] transition-colors whitespace-nowrap shrink-0"
          >
            Gingham &amp; Polka
          </a>
          <a
            href="#craftsmanship"
            className="hover:text-[#2C3316] hover:underline underline-offset-4 decoration-[#D19D22] transition-colors whitespace-nowrap shrink-0"
          >
            Our Garden
          </a>
        </nav>

        {/* Zone 3: 1 primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2C3316] text-[#FAF6EC] text-xs sm:text-sm font-medium hover:bg-[#3F4821] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AC3B59]"
          >
            <ShoppingBag className="w-4 h-4 text-[#FFE787]" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
