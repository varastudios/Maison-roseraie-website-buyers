import { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FinishVariant, ShoeProduct } from '../data/products';

export interface BagItem {
  key: string;
  product: ShoeProduct;
  variant: FinishVariant;
  size: string;
  quantity: number;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  thumbnails: Record<string, string>;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

const FREE_SHIPPING_THRESHOLD = 250;

export default function BagDrawer({
  open,
  items,
  thumbnails,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [orderNumber, setOrderNumber] = useState('MR-4082');

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 18;
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const code = `MR-${Math.floor(2000 + Math.random() * 7500)}`;
    setOrderNumber(code);
    onClearBag();
    setStep('confirmed');
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2C3316]/50"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAF6EC] border-l border-[#2C3316]/15 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#2C3316]/10 flex items-center justify-between bg-[#FFFDF8]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#AC3B59]" />
            <h2 className="font-display text-xl font-semibold text-[#2C3316]">
              {step === 'bag'
                ? 'Your Atelier Bag'
                : step === 'checkout'
                  ? 'Shipping & Payment'
                  : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="p-2 rounded-lg text-[#5A623B] hover:text-[#2C3316] hover:bg-[#EEF1DF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Bag Contents */}
        {step === 'bag' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#EEF1DF]/75 border-b border-[#2C3316]/10">
                <p className="text-xs text-[#2C3316] font-medium">
                  {remainingForFreeShipping === 0
                    ? 'Complimentary insured courier shipping unlocked.'
                    : `Add $${remainingForFreeShipping}.00 more for complimentary courier shipping.`}
                </p>
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#2C3316]/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#8D9651] via-[#F2C94C] to-[#AC3B59] transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#9FA85D] mb-3" />
                  <p className="font-display text-lg text-[#2C3316]">Your atelier bag is empty</p>
                  <p className="text-sm text-[#5A623B] mt-1 max-w-xs">
                    Select any Mary Jane mule or ballet flat from the collection to preview in 3D and reserve your pair.
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  const thumb = thumbnails[item.product.id];
                  return (
                    <div
                      key={item.key}
                      className="flex gap-4 p-3.5 rounded-xl bg-[#FFFDF8] border border-[#2C3316]/10"
                    >
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F5EFE2] shrink-0">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-[#2C3316] truncate">
                            {item.product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.product.name}`}
                            className="text-[#5A623B] hover:text-[#AC3B59] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-xs text-[#5A623B] mt-0.5">
                          {item.variant.label} · {item.size}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#2C3316]/15 rounded-lg bg-[#FAF6EC]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 text-[#2C3316] hover:bg-[#EEF1DF] rounded-l-lg cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums text-[#2C3316]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 text-[#2C3316] hover:bg-[#EEF1DF] rounded-r-lg cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#2C3316] tabular-nums">
                            ${item.product.price * item.quantity}.00
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#2C3316]/10 bg-[#FFFDF8] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5A623B]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">${subtotal}.00</span>
                  </div>
                  <div className="flex justify-between text-[#5A623B]">
                    <span>Courier Shipping</span>
                    <span className="tabular-nums">
                      {shipping === 0 ? 'Complimentary' : `$${shipping}.00`}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-base text-[#2C3316] pt-2 border-t border-[#2C3316]/10">
                    <span>Total</span>
                    <span className="tabular-nums">${total}.00</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#AC3B59] text-[#FFFDF8] text-sm font-semibold hover:bg-[#912E48] transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-y-auto p-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#2C3316] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Clara Beaumont"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFDF8] border border-[#2C3316]/15 text-sm text-[#2C3316] focus:outline-none focus:border-[#AC3B59]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C3316] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="clara@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFDF8] border border-[#2C3316]/15 text-sm text-[#2C3316] focus:outline-none focus:border-[#AC3B59]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C3316] mb-1">Delivery Address</label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="24 Rue des Rosiers, Suite 4B, Paris"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFDF8] border border-[#2C3316]/15 text-sm text-[#2C3316] focus:outline-none focus:border-[#AC3B59]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#2C3316] mb-2">Payment Method</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-[#2C3316] text-[#FAF6EC] border-[#2C3316]'
                      : 'bg-[#FFFDF8] text-[#2C3316] border-[#2C3316]/15'
                  }`}
                >
                  Card Express
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'bg-[#2C3316] text-[#FAF6EC] border-[#2C3316]'
                      : 'bg-[#FFFDF8] text-[#2C3316] border-[#2C3316]/15'
                  }`}
                >
                  Cash on Delivery
                </button>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-[#2C3316]/10 space-y-3">
              <div className="flex justify-between font-semibold text-sm text-[#2C3316]">
                <span>Order Total</span>
                <span className="tabular-nums">${total}.00</span>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 rounded-xl border border-[#2C3316]/15 bg-[#FFFDF8] text-xs font-semibold text-[#2C3316] hover:bg-[#EEF1DF] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-6 rounded-xl bg-[#AC3B59] text-[#FFFDF8] text-sm font-semibold hover:bg-[#912E48] cursor-pointer"
                >
                  Confirm Atelier Order
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Step 3: Confirmed Receipt */}
        {step === 'confirmed' && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#6C7537] mb-4" />
            <p className="text-xs text-[#AC3B59] font-medium">
              Order #{orderNumber} Confirmed — Preparing Atelier Box
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#2C3316] mt-2">
              Thank you{customerName ? `, ${customerName}` : ''}
            </h3>
            <p className="text-sm text-[#5A623B] mt-2 max-w-xs leading-relaxed">
              Your handcrafted pairs are being wrapped in rose-blush tissue and sealed with champagne-gold ribbon.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-8 px-6 py-3 rounded-xl bg-[#2C3316] text-[#FAF6EC] text-sm font-medium hover:bg-[#3F4821] cursor-pointer"
            >
              Continue Exploring
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
