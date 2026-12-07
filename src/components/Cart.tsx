import { useState } from 'react';
import { CartItem, Product } from '../types';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, Truck, RefreshCw, Sparkles, Tag, Check, Plus } from 'lucide-react';
import { Language, t, formatPrice } from '../lib/translations';

interface CartProps {
  cartItems: CartItem[];
  allProducts?: Product[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onAddToCart?: (product: Product, quantity: number) => void;
  onCheckout: () => void;
  onClose: () => void;
  lang?: Language;
}

export default function Cart({
  cartItems,
  allProducts = [],
  onUpdateQuantity,
  onRemoveItem,
  onAddToCart,
  onCheckout,
  onClose,
  lang = 'ar'
}: CartProps) {
  const isRtl = lang === 'ar';
  const [promoCode, setPromoCode] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  
  // Free shipping threshold at 150 SAR
  const freeShippingThreshold = 150;
  const isFreeShipping = subtotal >= freeShippingThreshold || subtotal === 0;
  const shipping = isFreeShipping ? 0 : 25;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  // Discount calculation
  const discountPercent = appliedPromo === 'SANAEEN10' ? 0.10 : (appliedPromo === 'WELCOME' ? 0.05 : 0);
  const discountAmount = subtotal * discountPercent;

  const tax = (subtotal - discountAmount) * 0.15; // 15% VAT standard in Saudi
  const total = (subtotal - discountAmount) + shipping + tax;

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Quick cross-sell items not currently in cart
  const currentItemIds = cartItems.map(i => i.product.id);
  const crossSellProducts = allProducts
    .filter(p => !currentItemIds.includes(p.id) && p.stock > 0)
    .slice(0, 2);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    const cleaned = promoCode.trim().toUpperCase();
    if (cleaned === 'SANAEEN10' || cleaned === 'WELCOME') {
      setAppliedPromo(cleaned);
      setPromoCode('');
    } else {
      setPromoError(isRtl ? 'كود الخصم غير صالح. جرب SANAEEN10' : 'Invalid coupon code. Try SANAEEN10');
    }
  };

  return (
    <div id="cart-container" className="max-w-2xl mx-auto pb-28 text-start animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-natural-border mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-serif font-bold text-natural-sage tracking-tight flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-natural-olive" />
            <span>{isRtl ? `سلة المشتريات (${cartCount} قطع)` : `Shopping Cart (${cartCount} items)`}</span>
          </h1>
          <p className="text-xs text-gray-500 font-light mt-0.5">
            {isRtl ? 'جميع القطع محاكة أو مصنوعة يدوياً مباشرة من الحرفيين المعتمدين' : 'All items are handcrafted directly by verified local artisans'}
          </p>
        </div>

        <button 
          onClick={onClose}
          className="text-natural-sage hover:text-natural-olive text-xs font-semibold uppercase tracking-wider cursor-pointer font-sans px-3 py-1.5 rounded-xl border border-natural-border hover:bg-natural-input/50 transition-colors"
        >
          {isRtl ? 'العودة للتسوق' : 'Keep Browsing'}
        </button>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-natural-border p-6 shadow-xs">
          <div className="w-16 h-16 bg-natural-input rounded-2xl flex items-center justify-center shadow-xs mx-auto mb-4">
            <ShoppingBag className="w-6 h-6 text-natural-sage" />
          </div>
          <h3 className="font-serif font-bold text-natural-sage text-base mb-1">
            {isRtl ? 'سلتك فارغة حالياً' : 'Your cart is empty'}
          </h3>
          <p className="text-gray-500 text-xs max-w-sm mx-auto mb-6 leading-relaxed">
            {isRtl 
              ? 'اكتشف إبداعات الحرفيين السعوديين، وأضف لمسات التراث والأصالة لمجلسك ومنزلك.' 
              : 'Discover authentic creations from Saudi artisans and support living cultural heritage.'}
          </p>
          <button 
            onClick={onClose}
            className="px-6 py-3 bg-natural-olive text-white rounded-xl text-xs font-bold hover:bg-[#16311d] transition-colors cursor-pointer shadow-xs"
          >
            {isRtl ? 'استكشف روائع الحرف' : 'Explore Handcrafted Items'}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Free Shipping Progress Bar Reassurance */}
          <div className="bg-white border border-natural-border rounded-2xl p-4 shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold flex items-center gap-1.5 text-natural-dark">
                <Truck className="w-4 h-4 text-natural-olive" />
                {isFreeShipping 
                  ? (isRtl ? '🎉 تهانينا! حصلت على شحن مجاني لكافة مدن المملكة' : '🎉 You unlocked FREE shipping across Saudi Arabia!')
                  : (isRtl 
                      ? `أضف بقيمة ${formatPrice(remainingForFreeShipping, lang)} للحصول على شحن مجاني!`
                      : `Add ${formatPrice(remainingForFreeShipping, lang)} more to unlock FREE shipping!`)}
              </span>
              <span className="font-bold text-natural-olive">{progressPercent}%</span>
            </div>
            
            {/* Progress bar line */}
            <div className="w-full bg-natural-input/80 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-[#1f4528] to-[#c9a84a] h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Cart Item List */}
          <div className="space-y-3.5">
            {cartItems.map((item) => (
              <div 
                key={item.product.id}
                className="bg-white border border-natural-border rounded-2xl p-4 flex items-center gap-4 hover:shadow-2xs transition-shadow"
              >
                <div className="w-18 h-18 rounded-xl overflow-hidden bg-natural-input flex-shrink-0 border border-natural-border/70">
                  <img 
                    src={item.product.imageUrl} 
                    alt={item.product.title} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-grow min-w-0 text-start">
                  <h4 className="font-serif font-bold text-natural-sage text-sm truncate">{item.product.title}</h4>
                  <span className="text-[11px] text-gray-400 block mb-1">
                    {t('by', lang)} {item.product.artisanName}
                    {item.product.artisanVerified && <span className="text-emerald-700 font-bold mr-1"> ✓</span>}
                  </span>
                  <span className="text-xs font-bold text-natural-terracotta">{formatPrice(item.product.price, lang)}</span>
                </div>

                <div className="flex flex-col items-end justify-between self-stretch flex-shrink-0">
                  <button 
                    onClick={() => onRemoveItem(item.product.id)}
                    className="text-gray-400 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    title={isRtl ? 'إزالة من السلة' : 'Remove item'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex items-center border border-natural-border rounded-lg bg-natural-input p-0.5 mt-2">
                    <button 
                      disabled={item.quantity <= 1}
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                      className="w-6 h-6 flex items-center justify-center text-xs font-bold text-natural-sage hover:text-natural-olive disabled:opacity-35 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-natural-dark">{item.quantity}</span>
                    <button 
                      disabled={item.quantity >= item.product.stock}
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                      className="w-6 h-6 flex items-center justify-center text-xs font-bold text-natural-sage hover:text-natural-olive disabled:opacity-35 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Cross-sell Additions (AOV Optimization) */}
          {crossSellProducts.length > 0 && onAddToCart && (
            <div className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-4 text-start space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-natural-sage flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-natural-terracotta" />
                  {isRtl ? 'أضف لمسة تكميلية مميزة لطلبك:' : 'Add a complementary finishing touch:'}
                </span>
                <span className="text-[10px] text-gray-400 uppercase font-semibold">{isRtl ? 'ترشيحات خاصة' : 'Special Add-on'}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {crossSellProducts.map((crossProduct) => (
                  <div 
                    key={crossProduct.id}
                    className="bg-white border border-amber-200/60 rounded-xl p-2.5 flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img 
                        src={crossProduct.imageUrl} 
                        alt={crossProduct.title}
                        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-natural-dark truncate block">{crossProduct.title}</span>
                        <span className="text-[11px] font-bold text-natural-terracotta">{formatPrice(crossProduct.price, lang)}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onAddToCart(crossProduct, 1)}
                      className="px-2.5 py-1.5 bg-natural-olive hover:bg-[#16311d] text-white rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isRtl ? 'إضافة' : 'Add'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Promo code form */}
          <div className="bg-white border border-natural-border rounded-2xl p-4 text-start">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-grow">
                <input
                  type="text"
                  placeholder={isRtl ? 'كود الخصم (مثال: SANAEEN10)' : 'Promo code (e.g. SANAEEN10)'}
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="w-full bg-natural-input/40 border border-natural-border rounded-xl px-3.5 py-2 text-xs text-natural-dark focus:outline-hidden focus:ring-1 focus:ring-natural-olive"
                />
                <Tag className={`w-3.5 h-3.5 text-gray-400 absolute top-2.5 ${isRtl ? 'left-3' : 'right-3'}`} />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-natural-input hover:bg-natural-border text-natural-dark rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                {isRtl ? 'تطبيق' : 'Apply'}
              </button>
            </form>

            {appliedPromo && (
              <div className="mt-2 text-xs text-emerald-800 font-bold flex items-center justify-between bg-emerald-50 p-2 rounded-lg border border-emerald-200/60">
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  {isRtl ? `تم تطبيق كود ${appliedPromo} بنجاح (-${discountPercent * 100}%)` : `Code ${appliedPromo} applied (-${discountPercent * 100}%)`}
                </span>
                <button 
                  onClick={() => setAppliedPromo(null)} 
                  className="text-rose-500 hover:underline text-[11px] cursor-pointer"
                >
                  {isRtl ? 'إلغاء' : 'Remove'}
                </button>
              </div>
            )}

            {promoError && (
              <p className="mt-1.5 text-xs text-rose-600 font-medium">{promoError}</p>
            )}
          </div>

          {/* Pricing Breakdown */}
          <div className="bg-white border border-natural-border rounded-2xl p-5 space-y-2.5 text-sm text-start">
            <div className="flex justify-between text-gray-500 text-xs">
              <span>{isRtl ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <span className="font-semibold text-natural-dark">{formatPrice(subtotal, lang)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-800 text-xs font-bold">
                <span>{isRtl ? `الخصم المطبق (${appliedPromo})` : `Discount (${appliedPromo})`}</span>
                <span>-{formatPrice(discountAmount, lang)}</span>
              </div>
            )}

            <div className="flex justify-between text-gray-500 text-xs">
              <span>{isRtl ? 'الشحن التقديري (توصيل سريع)' : 'Fast Shipping'}</span>
              <span className="font-semibold text-natural-dark">
                {shipping === 0 ? <span className="text-natural-olive font-bold">{isRtl ? 'مجاني' : 'FREE'}</span> : formatPrice(shipping, lang)}
              </span>
            </div>

            <div className="flex justify-between text-gray-500 text-xs">
              <span>{isRtl ? 'ضريبة القيمة المضافة (١٥٪)' : 'VAT (15%)'}</span>
              <span className="font-semibold text-natural-dark">{formatPrice(tax, lang)}</span>
            </div>

            <div className="flex justify-between text-base font-bold text-natural-sage pt-3 border-t border-natural-border">
              <span>{isRtl ? 'المجموع الإجمالي' : 'Total Amount'}</span>
              <span className="text-natural-terracotta text-lg">{formatPrice(total, lang)}</span>
            </div>
          </div>

          {/* Trust badges strip */}
          <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-500 text-center">
            <div className="p-2 bg-white rounded-xl border border-natural-border flex flex-col items-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 mb-1" />
              <span className="font-bold text-natural-dark">{isRtl ? 'أصالة معتمدة' : '100% Authentic'}</span>
            </div>
            <div className="p-2 bg-white rounded-xl border border-natural-border flex flex-col items-center">
              <RefreshCw className="w-3.5 h-3.5 text-natural-olive mb-1" />
              <span className="font-bold text-natural-dark">{isRtl ? 'استرجاع ٧ أيام' : '7-Day Return'}</span>
            </div>
            <div className="p-2 bg-white rounded-xl border border-natural-border flex flex-col items-center">
              <Truck className="w-3.5 h-3.5 text-natural-terracotta mb-1" />
              <span className="font-bold text-natural-dark">{isRtl ? 'توصيل مأمون' : 'Secure Transit'}</span>
            </div>
          </div>

          {/* Checkout button */}
          <button
            id="proceed-to-checkout-btn"
            onClick={onCheckout}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-natural-olive hover:bg-[#16311d] text-white rounded-2xl font-bold text-sm transition-all shadow-md hover:shadow-lg cursor-pointer active:scale-98"
          >
            <span>{isRtl ? 'الذهاب لإنهاء الشراء بأمان' : 'Proceed to Secure Checkout'}</span>
            <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          </button>

          {/* Supported Saudi Payments: Apple Pay & MADA */}
          <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-gray-400">
            <span>{isRtl ? 'وسائل الدفع السعودية المعتمدة:' : 'Accepted Saudi Payments:'}</span>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 bg-black text-white rounded text-[10px] font-bold">Pay</span>
              <span className="px-2 py-0.5 bg-[#00A349] text-white rounded text-[10px] font-bold">mada</span>
              <span className="px-1.5 py-0.5 bg-blue-600 text-white rounded text-[9px] font-bold">VISA</span>
              <span className="px-1.5 py-0.5 bg-amber-600 text-white rounded text-[9px] font-bold">Mastercard</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
