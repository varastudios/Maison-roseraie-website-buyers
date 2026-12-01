import { useState } from 'react';
import { Box, Check, Image as ImageIcon, ShoppingBag, X } from 'lucide-react';
import { FinishVariant, ShoeProduct } from '../data/products';
import LiveShoeStage from './LiveShoeStage';

interface ProductDetailModalProps {
  product: ShoeProduct;
  imageUrl?: string;
  initialVariant: FinishVariant;
  onClose: () => void;
  onAddToBag: (product: ShoeProduct, variant: FinishVariant, size: string) => void;
}

export default function ProductDetailModal({
  product,
  imageUrl,
  initialVariant,
  onClose,
  onAddToBag,
}: ProductDetailModalProps) {
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [selectedVariant, setSelectedVariant] = useState<FinishVariant>(initialVariant);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[2] ?? product.sizes[0]);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToBag(product, selectedVariant, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2C3316]/55"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#FAF6EC] border border-[#2C3316]/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-[#FFFDF8] border border-[#2C3316]/12 text-[#2C3316] hover:bg-[#FBECEF] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Sticky Gallery / 3D Viewer */}
          <div className="lg:col-span-7 p-4 sm:p-6 bg-[#F5EFE2]/60 border-b lg:border-b-0 lg:border-r border-[#2C3316]/10">
            <div className="flex items-center justify-between mb-3">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EEF1DF] border border-[#2C3316]/10">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === '3d'
                      ? 'bg-[#FFFDF8] text-[#2C3316] shadow-xs'
                      : 'text-[#5A623B] hover:text-[#2C3316]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-[#AC3B59]" />
                  <span>Interactive 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'photo'
                      ? 'bg-[#FFFDF8] text-[#2C3316] shadow-xs'
                      : 'text-[#5A623B] hover:text-[#2C3316]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#6C7537]" />
                  <span>Atelier Photo</span>
                </button>
              </div>
            </div>

            {viewMode === '3d' ? (
              <LiveShoeStage
                product={product}
                selectedVariant={selectedVariant}
                onSelectVariant={setSelectedVariant}
                fallbackImage={imageUrl}
                heightClass="h-[360px] sm:h-[430px]"
              />
            ) : (
              <div className="w-full h-[360px] sm:h-[430px] rounded-2xl overflow-hidden border border-[#2C3316]/12 bg-[#FFFDF8]">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#FBECEF] font-display text-xl text-[#2C3316]">
                    {product.name}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#5A623B]">{product.kicker}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2C3316] mt-1 leading-tight">
                {product.name}
              </h2>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-[#2C3316] tabular-nums">
                  ${product.price}.00
                </span>
                <span className="text-xs text-[#6C7537]">In Stock · Ready to Ship</span>
              </div>

              <p className="mt-4 text-sm text-[#5A623B] leading-relaxed">{product.description}</p>

              {/* Finish Swatches */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-[#2C3316]">Finish</span>
                  <span className="text-[#5A623B]">{selectedVariant.label}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {product.model3d.variants.map((variant) => {
                    const active = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#AC3B59] bg-[#FBECEF] text-[#2C3316]'
                            : 'border-[#2C3316]/12 bg-[#FFFDF8] text-[#5A623B] hover:border-[#2C3316]/30'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#2C3316]/25 shrink-0"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                        <span>{variant.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* EU Size Selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-[#2C3316]">Select Size</span>
                  <span className="text-[#5A623B]">{selectedSize}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {product.sizes.map((size) => {
                    const active = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`py-2 rounded-lg text-xs font-medium tabular-nums border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2C3316] text-[#FAF6EC] border-[#2C3316]'
                            : 'bg-[#FFFDF8] text-[#2C3316] border-[#2C3316]/12 hover:bg-[#EEF1DF]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Craft Details */}
              <div className="mt-6 pt-4 border-t border-[#2C3316]/10 space-y-1.5 text-xs text-[#5A623B]">
                <p>
                  <strong className="font-medium text-[#2C3316]">Materials:</strong> {product.materials}
                </p>
                <p>
                  <strong className="font-medium text-[#2C3316]">Profile:</strong> {product.heelHeight}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="mt-6 w-full py-3.5 px-6 rounded-xl bg-[#AC3B59] text-[#FFFDF8] text-sm font-semibold hover:bg-[#912E48] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 text-[#FFE787]" />
                  <span>Added to Your Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#FFE787]" />
                  <span className="tabular-nums">Add to Bag — ${product.price}.00</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
