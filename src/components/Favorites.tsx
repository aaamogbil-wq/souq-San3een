import React from 'react';
import { Product } from '../types';
import { Heart, ArrowLeft, ShoppingBag } from 'lucide-react';
import { Language, t } from '../lib/translations';
import ProductCard from './ProductCard';

interface FavoritesProps {
  favoriteIds: string[];
  products: Product[];
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
  onToggleFavorite: (product: Product, e: React.MouseEvent) => void;
  onClose: () => void;
  lang?: Language;
}

export default function Favorites({
  favoriteIds,
  products,
  onViewProduct,
  onAddToCart,
  onToggleFavorite,
  onClose,
  lang = 'en'
}: FavoritesProps) {
  const isRtl = lang === 'ar';

  // Find all favorite products and translate/decorate them
  const favoriteProducts = products.filter(p => favoriteIds.includes(p.id));

  return (
    <div id="favorites-container" className="max-w-5xl mx-auto pb-24 text-start animate-fade-in">
      {/* Header section with elegant title and back button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-natural-border mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 hover:bg-natural-input rounded-xl border border-natural-border/30 transition-all text-natural-sage hover:text-natural-olive cursor-pointer"
            title={isRtl ? 'رجوع' : 'Back'}
          >
            <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          </button>
          <div className="text-start">
            <h1 className="text-xl md:text-2xl font-serif font-bold text-natural-sage tracking-tight flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <span>{t('myFavorites', lang)}</span>
            </h1>
            <p className="text-[11px] text-gray-500 font-medium mt-0.5">
              {isRtl 
                ? `لديك ${favoriteProducts.length} تحف محفوظة في معرضك الشخصي` 
                : `You have ${favoriteProducts.length} handcrafted masterpieces saved`}
            </p>
          </div>
        </div>
        
        <button 
          onClick={onClose}
          className="text-natural-sage hover:text-natural-olive text-xs font-bold uppercase tracking-wider cursor-pointer font-sans bg-white hover:bg-natural-input border border-natural-border px-4 py-2 rounded-xl transition-all self-start md:self-auto"
        >
          {isRtl ? 'مواصلة التسوق' : 'Keep Shopping'}
        </button>
      </div>

      {favoriteProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-natural-border shadow-xs max-w-xl mx-auto">
          <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100 mx-auto mb-4 animate-pulse">
            <Heart className="w-6 h-6 text-rose-500" />
          </div>
          <h3 className="font-serif font-bold text-base text-natural-sage mb-2">
            {isRtl ? 'قائمتك المفضلة فارغة حالياً' : 'No saved masterpieces'}
          </h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto mb-6 leading-relaxed px-4">
            {t('noFavoritesYet', lang)}
          </p>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-natural-olive hover:bg-natural-sage text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{t('browseMasterpieces', lang)}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 text-start">
          {favoriteProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              isFavorite={true}
              onViewDetails={onViewProduct}
              onAddToCart={onAddToCart}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
