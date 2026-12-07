import React, { useState } from 'react';
import { Product } from '../types';
import { Star, ShoppingBag, ShieldCheck, Heart, Share2, MapPin } from 'lucide-react';
import { Language, t, translateCategory, formatPrice } from '../lib/translations';
import SocialShareButtons from './SocialShareButtons';

interface ProductCardProps {
  key?: React.Key;
  product: Product;
  onViewDetails: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
  onToggleFavorite?: (product: Product, e: React.MouseEvent) => void;
  isFavorite?: boolean;
  artisanLocation?: string;
  lang?: Language;
}

export default function ProductCard({ product, onViewDetails, onAddToCart, onToggleFavorite, isFavorite = false, artisanLocation, lang = 'en' }: ProductCardProps) {
  const isRtl = lang === 'ar';
  const [showShareMenu, setShowShareMenu] = useState<boolean>(false);
  
  return (
    <div 
      id={`product-card-${product.id}`}
      className="bg-white rounded-2xl border border-natural-border/80 hover:border-natural-olive/40 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col cursor-pointer group text-start relative"
      onClick={() => onViewDetails(product)}
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-natural-input/40">
        <img 
          src={product.imageUrl} 
          alt={product.title} 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        
        {/* Subtle Category & Heritage Tags on Image */}
        <div className={`absolute top-3 ${isRtl ? 'right-3' : 'left-3'} flex flex-col gap-1.5 z-10`}>
          <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-natural-dark tracking-wide border border-natural-border/60 shadow-2xs">
            {translateCategory(product.category, lang)}
          </div>
          {product.isHeritage && (
            <div className="bg-[#1b3d26]/95 backdrop-blur-md text-[#c9a84a] px-2 py-0.5 rounded-lg text-[9px] font-extrabold tracking-wide border border-[#c9a84a]/40 shadow-xs flex items-center gap-1">
              <span>🇸🇦</span>
              <span>{product.unescoRecognized ? (isRtl ? 'تراث اليونسكو' : 'UNESCO') : (isRtl ? 'تراث أصيل' : 'Heritage')}</span>
            </div>
          )}
        </div>

        {/* Quick Actions (Share & Favorite) on Image */}
        <div className={`absolute top-3 ${isRtl ? 'left-3' : 'right-3'} flex items-center gap-1.5 z-10`}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowShareMenu(!showShareMenu);
            }}
            className="w-8 h-8 bg-white/95 backdrop-blur-md rounded-xl border border-natural-border/80 shadow-xs text-natural-dark hover:text-natural-olive flex items-center justify-center transition-all cursor-pointer active:scale-90 hover:scale-105"
            title={isRtl ? 'مشاركة عبر وسائل التواصل' : 'Share on Social Media'}
          >
            <Share2 className="w-3.5 h-3.5 text-natural-terracotta" />
          </button>

          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(product, e);
              }}
              className="w-8 h-8 bg-white/95 backdrop-blur-md rounded-xl border border-natural-border/80 shadow-xs flex items-center justify-center transition-all cursor-pointer active:scale-90 hover:scale-105"
              title={isFavorite ? t('removeFromFavorites', lang) : t('addToFavorites', lang)}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-400'}`} />
            </button>
          )}
        </div>

        {/* Quick Share Floating Popover */}
        {showShareMenu && (
          <div 
            onClick={(e) => e.stopPropagation()}
            className={`absolute top-12 ${isRtl ? 'left-3' : 'right-3'} z-20 bg-white border border-natural-border rounded-2xl p-2.5 shadow-xl animate-fade-in`}
          >
            <SocialShareButtons
              title={product.title}
              summary={product.description}
              lang={lang}
              variant="compact"
              showLabel={false}
            />
          </div>
        )}

        {/* Stock warning */}
        {product.stock <= 2 && product.stock > 0 && (
          <div className={`absolute bottom-3 ${isRtl ? 'right-3' : 'left-3'} bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md text-[10px] font-bold border border-rose-200/80 shadow-2xs`}>
            {t('onlyLeft', lang, { stock: String(product.stock) })}
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-white text-gray-900 px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm">
              {t('soldOut', lang)}
            </span>
          </div>
        )}
      </div>

      {/* Product Content */}
      <div className="p-4 flex-grow flex flex-col justify-between text-start">
        <div>
          {/* Artisan & Rating Row */}
          <div className="flex items-center justify-between gap-1 mb-1.5 text-start">
            <div className="flex flex-wrap items-center gap-1.5 text-start min-w-0">
              <span className="text-xs text-gray-500 font-medium truncate max-w-[130px]">
                {product.artisanName}
              </span>
              {product.artisanVerified && (
                <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md border border-emerald-200/60" title={isRtl ? 'حرفي موثق معتمد' : 'Officially Verified Artisan'}>
                  <ShieldCheck className="w-2.5 h-2.5 text-emerald-700" />
                  <span>{isRtl ? 'موثق' : 'Verified'}</span>
                </span>
              )}
              {product.heritageRegion && (
                <span className="text-[10px] text-gray-400">· {product.heritageRegion.split(' ')[0]}</span>
              )}
            </div>

            <div className="flex items-center gap-1 text-natural-olive flex-shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold text-natural-dark">{product.rating.toFixed(1)}</span>
            </div>
          </div>
          
          {/* Title */}
          <h3 className="font-serif font-bold text-natural-dark text-sm md:text-base line-clamp-2 leading-snug group-hover:text-natural-olive transition-colors text-start">
            {product.title}
          </h3>
        </div>

        {/* Price & Action Row */}
        <div className="mt-3.5 pt-3 border-t border-natural-input/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-gray-400 block uppercase tracking-wider leading-none mb-0.5">{t('price', lang)}</span>
            <span className="text-base md:text-lg font-bold text-natural-terracotta tabular-nums">{formatPrice(product.price, lang)}</span>
          </div>
          
          <button
            id={`add-to-cart-btn-${product.id}`}
            disabled={product.stock === 0}
            onClick={(e) => onAddToCart(product, e)}
            className="w-9 h-9 bg-natural-olive text-white hover:bg-[#16311d] disabled:bg-gray-100 disabled:text-gray-400 rounded-xl transition-all shadow-xs duration-200 cursor-pointer active:scale-95 flex items-center justify-center"
            title={t('addToCart', lang)}
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
