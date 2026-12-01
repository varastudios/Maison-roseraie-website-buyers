import { useMemo, useRef, useState } from 'react';
import { Box, ShoppingBag, Sparkles } from 'lucide-react';
import BackgroundGlitterCanvas from './components/BackgroundGlitterCanvas';
import BagDrawer, { BagItem } from './components/BagDrawer';
import { BotanicalVineDivider } from './components/BotanicalOrnament';
import CraftSection from './components/CraftSection';
import Footer from './components/Footer';
import Header from './components/Header';
import LiveShoeStage from './components/LiveShoeStage';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import { FinishVariant, SHOE_PRODUCTS, ShoeCategory, ShoeProduct } from './data/products';
import { useShoeThumbnails } from './utils/cropProductImage';

type FilterTab = 'All' | ShoeCategory;
type SortOption = 'curated' | 'price-asc' | 'price-desc';

export default function App() {
  const thumbnails = useShoeThumbnails(SHOE_PRODUCTS);
  const stageSectionRef = useRef<HTMLElement | null>(null);

  const [featuredProduct, setFeaturedProduct] = useState<ShoeProduct>(SHOE_PRODUCTS[0]);
  const [featuredVariant, setFeaturedVariant] = useState<FinishVariant>(
    SHOE_PRODUCTS[0].model3d.variants[0]
  );
  const [burstTrigger, setBurstTrigger] = useState(0);

  const [filterTab, setFilterTab] = useState<FilterTab>('All');
  const [sortBy, setSortBy] = useState<SortOption>('curated');

  const [detailProduct, setDetailProduct] = useState<ShoeProduct | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const base =
      filterTab === 'All'
        ? SHOE_PRODUCTS
        : SHOE_PRODUCTS.filter((p) => p.category === filterTab);

    if (sortBy === 'price-asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [filterTab, sortBy]);

  const bagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const selectFeaturedShoe = (product: ShoeProduct, scrollToStage = false) => {
    setFeaturedProduct(product);
    setFeaturedVariant(product.model3d.variants[0]);
    setBurstTrigger((n) => n + 1);
    if (scrollToStage) {
      stageSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddToBag = (product: ShoeProduct, variant: FinishVariant, size: string) => {
    const key = `${product.id}__${variant.id}__${size}`;
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, product, variant, size, quantity: 1 }];
    });
    setAddedFeedback(`${product.name} (${size}) added to bag`);
    window.setTimeout(() => setAddedFeedback(null), 2600);
  };

  const handleQuickAdd = (product: ShoeProduct) => {
    const defaultVariant =
      product.id === featuredProduct.id ? featuredVariant : product.model3d.variants[0];
    const defaultSize = product.sizes.includes('EU 37') ? 'EU 37' : product.sizes[0];
    handleAddToBag(product, defaultVariant, defaultSize);
    setBagOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const spotlightRose = SHOE_PRODUCTS[0];
  const spotlightPistache = SHOE_PRODUCTS[1];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EC] text-[#2C3316] relative">
      {/* Subtle sitewide yellow-gold, blush & sage glitter background animation */}
      <BackgroundGlitterCanvas />

      {/* Hairline champagne-gold top shimmer accent */}
      <div className="h-[3px] w-full gold-shimmer-line relative z-40" aria-hidden="true" />

      <Header bagCount={bagCount} onOpenBag={() => setBagOpen(true)} />

      <main className="flex-1 relative z-10">
        {/* SECTION 1: Full-Width Interactive 3D Botanical Conservatory Carousel */}
        <section id="atelier-stage" ref={stageSectionRef} className="relative w-full">
          <LiveShoeStage
            mode="carousel"
            product={featuredProduct}
            selectedVariant={featuredVariant}
            onSelectProduct={(p) => selectFeaturedShoe(p, false)}
            onSelectVariant={setFeaturedVariant}
            onQuickAddActive={handleQuickAdd}
            fallbackImage={thumbnails[featuredProduct.id]}
            heightClass="h-[580px] sm:h-[640px] lg:h-[700px]"
            burstTrigger={burstTrigger}
          />
        </section>

        {/* SECTION 2: Asymmetric Editorial Botanical Spotlight (Breaks Grid Monotony) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Wide Blush Feature Card */}
            <div className="lg:col-span-7 rounded-2xl bg-[#FBECEF] border border-[#EB88A1]/35 p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-full sm:w-56 aspect-[4/3] rounded-xl overflow-hidden bg-[#FFFDF8] border border-[#2C3316]/10 shrink-0">
                {thumbnails[spotlightRose.id] && (
                  <img
                    src={thumbnails[spotlightRose.id]}
                    alt={spotlightRose.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 space-y-2.5">
                <p className="text-xs font-medium text-[#AC3B59]">
                  Botanical Spotlight · Liberty Rosebuds
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#2C3316] leading-snug">
                  {spotlightRose.name}
                </h2>
                <p className="text-sm text-[#5A623B] leading-relaxed">
                  {spotlightRose.description}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => selectFeaturedShoe(spotlightRose, true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFDF8] border border-[#2C3316]/15 text-xs font-medium text-[#2C3316] hover:bg-[#EEF1DF] transition-colors cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5 text-[#6C7537]" />
                    <span>Center in 3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(spotlightRose)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#AC3B59] text-[#FFFDF8] text-xs font-semibold hover:bg-[#912E48] transition-colors cursor-pointer tabular-nums"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#FFE787]" />
                    <span>Buy — ${spotlightRose.price}.00</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Sage Garden Feature Card */}
            <div className="lg:col-span-5 rounded-2xl bg-[#EEF1DF] border border-[#9FA85D]/40 p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#5A623B]">
                    Garden Duo · Pistachio &amp; Pink
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#2C3316] mt-1 leading-snug">
                    {spotlightPistache.name}
                  </h2>
                </div>
                <span className="text-base font-semibold text-[#2C3316] tabular-nums shrink-0">
                  ${spotlightPistache.price}.00
                </span>
              </div>
              <p className="text-sm text-[#5A623B] mt-3 leading-relaxed">
                {spotlightPistache.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => selectFeaturedShoe(spotlightPistache, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFDF8] border border-[#2C3316]/15 text-xs font-medium text-[#2C3316] hover:bg-[#FBECEF] transition-colors cursor-pointer"
                >
                  <Box className="w-3.5 h-3.5 text-[#AC3B59]" />
                  <span>Center in 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDetailProduct(spotlightPistache)}
                  className="px-4 py-2 rounded-lg bg-[#2C3316] text-[#FAF6EC] text-xs font-semibold hover:bg-[#3F4821] transition-colors cursor-pointer"
                >
                  Choose EU Size
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <BotanicalVineDivider />
        </div>

        {/* SECTION 3: Interactive 3D-Tilt Botanical Collection Grid */}
        <section
          id="collection"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#AC3B59]">
                Curated Botanical Archive
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2C3316] mt-1">
                Shop All Seven Ballet Flats
              </h2>
            </div>

            {/* Functional Filter Tabs + Sort */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1DF] border border-[#2C3316]/10">
                {(['All', 'Botanical Prints', 'Gingham & Polka', 'Woven & Denim'] as FilterTab[]).map(
                  (tab) => {
                    const active = filterTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setFilterTab(tab)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#FFFDF8] text-[#2C3316] shadow-xs'
                            : 'text-[#5A623B] hover:text-[#2C3316]'
                        }`}
                      >
                        {tab === 'All' ? 'All Pairs (7)' : tab}
                      </button>
                    );
                  }
                )}
              </div>

              <select
                aria-label="Sort footwear collection"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#2C3316]/12 text-xs font-medium text-[#2C3316] focus:outline-none focus:border-[#AC3B59] cursor-pointer"
              >
                <option value="curated">Curated Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                imageUrl={thumbnails[product.id]}
                isActiveIn3D={product.id === featuredProduct.id}
                index={idx}
                onInspect3D={(p) => selectFeaturedShoe(p, true)}
                onOpenDetail={(p) => setDetailProduct(p)}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>
        </section>

        {/* SECTION 4: Deep Botanical Olive Conservatory Band */}
        <CraftSection />
      </main>

      <Footer />

      {/* Subtle Added-to-Bag Notification */}
      {addedFeedback && !bagOpen && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#2C3316] text-[#FAF6EC] text-xs font-medium shadow-xl border border-[#FFE787]/30">
          <Sparkles className="w-4 h-4 text-[#FFE787]" />
          <span>{addedFeedback}</span>
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="ml-2 underline text-[#FFE787] hover:text-white cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}

      {/* Product Detail + Embedded Solo 3D Inspector Modal */}
      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          imageUrl={thumbnails[detailProduct.id]}
          initialVariant={
            detailProduct.id === featuredProduct.id
              ? featuredVariant
              : detailProduct.model3d.variants[0]
          }
          onClose={() => setDetailProduct(null)}
          onAddToBag={handleAddToBag}
        />
      )}

      {/* Slide-Over Shopping Bag & Checkout Drawer */}
      <BagDrawer
        open={bagOpen}
        items={bagItems}
        thumbnails={thumbnails}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
      />
    </div>
  );
}
