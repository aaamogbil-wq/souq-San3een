import { useState } from 'react';
import { CuratedCollection, Product } from '../types';
import { Language, formatPrice, translateProduct } from '../lib/translations';
import { CURATED_COLLECTIONS_DATA } from '../lib/marketplaceData';
import { Sparkles, ArrowRight, ArrowLeft, Eye, ShoppingBag } from 'lucide-react';

interface CuratedCollectionsSectionProps {
  products: Product[];
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  lang: Language;
}

export default function CuratedCollectionsSection({
  products,
  onViewProduct,
  onAddToCart,
  lang
}: CuratedCollectionsSectionProps) {
  const isRtl = lang === 'ar';
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(CURATED_COLLECTIONS_DATA[0].id);

  const activeCollection = CURATED_COLLECTIONS_DATA.find(c => c.id === selectedCollectionId) || CURATED_COLLECTIONS_DATA[0];

  const collectionProducts = products.filter(p => activeCollection.productIds.includes(p.id));

  return (
    <section id="curated-collections-section" className="space-y-6 text-start">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-natural-border pb-4 text-start">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-natural-terracotta uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 text-[#c9a84a]" />
            <span>{isRtl ? 'مختارات منسقة بعناية' : 'Curated Masterpiece Collections'}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight">
            {isRtl ? 'مجموعات السنعين المختارة' : 'Curated Souq Collections'}
          </h2>
          <p className="text-xs md:text-sm text-gray-500 font-light mt-1 max-w-xl">
            {isRtl
              ? 'مجموعات استثنائية منسقة لتناسب كافة المناسبات الرسمية، والهدايا، وتزيين المجالس السعودية.'
              : 'Thematic editorial collections crafted for authentic gifting, majlis interiors, and royal keepsakes.'}
          </p>
        </div>
      </div>

      {/* Collection Tab Selector */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none justify-start">
        {CURATED_COLLECTIONS_DATA.map((col) => {
          const isSelected = selectedCollectionId === col.id;
          return (
            <button
              key={col.id}
              onClick={() => setSelectedCollectionId(col.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border flex items-center gap-2 ${
                isSelected
                  ? 'bg-[#1b3d26] text-[#f5ebd7] border-[#1b3d26] shadow-sm'
                  : 'bg-white text-natural-sage border-natural-border hover:bg-natural-input/30'
              }`}
            >
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${isSelected ? 'bg-[#c9a84a] text-black font-extrabold' : 'bg-natural-input text-gray-500'}`}>
                {isRtl ? col.badgeAr : col.badgeEn}
              </span>
              <span>{isRtl ? col.titleAr : col.titleEn}</span>
            </button>
          );
        })}
      </div>

      {/* Active Collection Showcase Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#244f33] to-[#1b3d26] p-6 md:p-8 text-white relative overflow-hidden border border-[#c9a84a]/30 shadow-md">
        <div className="relative z-10 max-w-xl text-start space-y-2">
          <span className="text-[10px] font-extrabold uppercase tracking-widest bg-[#c9a84a] text-black px-2.5 py-0.5 rounded-full inline-block">
            {isRtl ? activeCollection.badgeAr : activeCollection.badgeEn}
          </span>
          <h3 className="text-xl md:text-2xl font-serif font-bold text-[#f5ebd7]">
            {isRtl ? activeCollection.titleAr : activeCollection.titleEn}
          </h3>
          <p className="text-xs md:text-sm text-white/80 leading-relaxed font-light">
            {isRtl ? activeCollection.descriptionAr : activeCollection.descriptionEn}
          </p>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute top-0 right-0 w-64 h-full opacity-15 overflow-hidden pointer-events-none">
          <img 
            src={activeCollection.bannerImage} 
            alt="Collection preview" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Collection Products Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {collectionProducts.map((rawProd) => {
          const product = translateProduct(rawProd, lang);
          return (
            <div
              key={product.id}
              className="bg-white border border-natural-border rounded-3xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between group hover:border-[#c9a84a] text-start"
            >
              <div 
                className="aspect-square relative overflow-hidden bg-natural-input cursor-pointer"
                onClick={() => onViewProduct(product)}
              >
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {product.isHeritage && (
                  <div className="absolute top-2.5 right-2.5 bg-[#1b3d26]/90 backdrop-blur-xs text-[#c9a84a] text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-[#c9a84a]/40 shadow-xs">
                    🇸🇦 {isRtl ? 'تراثي' : 'Heritage'}
                  </div>
                )}
              </div>

              <div className="p-4 flex flex-col justify-between flex-grow">
                <div>
                  <span className="text-[10px] text-gray-400 font-medium block mb-1">
                    {product.artisanName}
                  </span>
                  <h4 className="font-serif font-bold text-natural-sage text-xs line-clamp-2 leading-snug group-hover:text-natural-olive transition-colors">
                    {product.title}
                  </h4>
                </div>

                <div className="mt-3 pt-2.5 border-t border-natural-border/50 flex items-center justify-between">
                  <span className="font-bold text-natural-dark text-xs">
                    {formatPrice(product.price, lang)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onViewProduct(product)}
                      className="p-1.5 text-natural-sage hover:bg-natural-input rounded-lg transition-colors cursor-pointer"
                      title={isRtl ? 'عرض التفاصيل' : 'View Details'}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onAddToCart(product, 1)}
                      className="px-2.5 py-1 bg-[#1b3d26] hover:bg-[#244f33] text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 active:scale-95"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>{isRtl ? 'إضافة' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
