import { useState } from 'react';
import { ArtisanStory, Product, UserProfile } from '../types';
import { Language } from '../lib/translations';
import { ARTISAN_STORIES_DATA } from '../lib/marketplaceData';
import { BookOpen, Sparkles, Clock, ArrowRight, ArrowLeft, Quote, X, ExternalLink } from 'lucide-react';

interface ArtisanStoriesSectionProps {
  onViewProduct?: (productId: string) => void;
  onViewArtisan?: (artisanId: string) => void;
  lang: Language;
}

export default function ArtisanStoriesSection({
  onViewProduct,
  onViewArtisan,
  lang
}: ArtisanStoriesSectionProps) {
  const isRtl = lang === 'ar';
  const [activeStory, setActiveStory] = useState<ArtisanStory | null>(null);

  return (
    <section id="artisan-stories-section" className="space-y-6 text-start">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-natural-border pb-4 text-start">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-natural-olive uppercase tracking-wider mb-1">
            <BookOpen className="w-4 h-4 text-natural-terracotta" />
            <span>{isRtl ? 'قصص وحرف الأجداد' : 'Cultural Stories & Heritage'}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight">
            {isRtl ? 'حكايات الصانع والورشة' : 'Behind the Craft: Artisan Stories'}
          </h2>
          <p className="text-xs md:text-sm text-gray-500 font-light mt-1 max-w-xl">
            {isRtl
              ? 'رحلة في عمق الورش الحرفية بالمملكة؛ اكتشف كيف تُنسج خيوط السدو، وتُصقل أخشاب السدر، ويُحاك زري البشت الملكي.'
              : 'Immerse yourself in authentic studios across Saudi Arabia; discover the human dedication behind every masterpiece.'}
          </p>
        </div>
      </div>

      {/* Editorial Story Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {ARTISAN_STORIES_DATA.map((story) => (
          <article
            key={story.id}
            className="bg-white border border-natural-border rounded-3xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:border-[#c9a84a]"
            onClick={() => setActiveStory(story)}
          >
            <div>
              {/* Story Banner Image */}
              <div className="relative aspect-16/10 overflow-hidden bg-natural-input">
                <img
                  src={story.imageUrl}
                  alt={isRtl ? story.titleAr : story.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#c9a84a]" />
                  <span>{isRtl ? story.readTimeAr : story.readTimeEn}</span>
                </div>
                <div className="absolute bottom-3 left-3 bg-[#1b3d26]/90 backdrop-blur-xs text-[#c9a84a] text-[10px] font-extrabold px-2.5 py-1 rounded-full border border-[#c9a84a]/40 shadow-xs">
                  {isRtl ? story.craftAr : story.craftEn}
                </div>
              </div>

              {/* Story Summary */}
              <div className="p-5 space-y-2 text-start">
                <span className="text-[11px] font-bold text-natural-olive block">
                  {isRtl ? `${story.artisanNameAr} • ${story.regionAr}` : `${story.artisanNameEn} • ${story.regionEn}`}
                </span>

                <h3 className="font-serif font-bold text-natural-sage text-base group-hover:text-natural-olive transition-colors leading-snug line-clamp-2">
                  {isRtl ? story.titleAr : story.titleEn}
                </h3>

                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-light">
                  {isRtl ? story.subtitleAr : story.subtitleEn}
                </p>

                {/* Blockquote snippet */}
                <div className="pt-2 border-t border-natural-border/50 text-[11px] italic text-gray-600 flex items-start gap-1.5">
                  <Quote className="w-3.5 h-3.5 text-[#c9a84a] flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{isRtl ? story.quoteAr : story.quoteEn}</span>
                </div>
              </div>
            </div>

            {/* Read Story Action */}
            <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs font-bold text-natural-sage group-hover:text-natural-olive">
              <span>{isRtl ? 'اقرأ القصة كاملة' : 'Read Full Story'}</span>
              <span className="p-2 rounded-full bg-natural-input/40 group-hover:bg-[#1b3d26] group-hover:text-white transition-colors">
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Story Detail Modal */}
      {activeStory && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div 
            className="bg-white rounded-3xl max-w-3xl w-full border border-natural-border shadow-2xl overflow-hidden animate-fade-in text-start relative max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Image Header */}
            <div className="relative aspect-21/9 overflow-hidden bg-natural-input flex-shrink-0">
              <img
                src={activeStory.imageUrl}
                alt={isRtl ? activeStory.titleAr : activeStory.titleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              
              <button
                onClick={() => setActiveStory(null)}
                className="absolute top-4 left-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer z-10"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 right-4 left-4 text-white text-start">
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-[#c9a84a] text-black px-2.5 py-0.5 rounded-full inline-block mb-1.5">
                  {isRtl ? activeStory.craftAr : activeStory.craftEn}
                </span>
                <h2 className="text-lg md:text-2xl font-serif font-bold text-white leading-tight">
                  {isRtl ? activeStory.titleAr : activeStory.titleEn}
                </h2>
              </div>
            </div>

            {/* Story Modal Content */}
            <div className="p-6 md:p-8 space-y-6 overflow-y-auto flex-grow text-start">
              {/* Meta row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-natural-border text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-natural-sage">
                    {isRtl ? activeStory.artisanNameAr : activeStory.artisanNameEn}
                  </span>
                  <span>•</span>
                  <span>{isRtl ? activeStory.regionAr : activeStory.regionEn}</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-natural-olive">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{isRtl ? activeStory.readTimeAr : activeStory.readTimeEn}</span>
                </div>
              </div>

              {/* Quote callout */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border-r-4 border-l-0 rtl:border-r-4 rtl:border-l-0 ltr:border-l-4 ltr:border-r-0 border-[#c9a84a] text-amber-950 font-serif italic text-sm md:text-base leading-relaxed">
                "{isRtl ? activeStory.quoteAr : activeStory.quoteEn}"
              </div>

              {/* Story Narrative */}
              <div className="text-gray-700 text-xs md:text-sm leading-relaxed space-y-4">
                <p>{isRtl ? activeStory.storyAr : activeStory.storyEn}</p>
                <div className="p-4 rounded-2xl bg-natural-input/20 border border-natural-border text-xs text-natural-sage font-medium flex items-start gap-2.5">
                  <span className="text-lg">🏛️</span>
                  <div>
                    <strong className="block text-natural-dark font-bold mb-0.5">
                      {isRtl ? 'الأصالة والتوثيق التراثي:' : 'Cultural Inscription:'}
                    </strong>
                    <span>{isRtl ? activeStory.culturalHeritageAr : activeStory.culturalHeritageEn}</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-natural-border flex flex-wrap items-center justify-between gap-3">
                {activeStory.relatedProductId && onViewProduct && (
                  <button
                    onClick={() => {
                      onViewProduct(activeStory.relatedProductId!);
                      setActiveStory(null);
                    }}
                    className="px-5 py-2.5 bg-[#1b3d26] hover:bg-[#244f33] text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-xs active:scale-95"
                  >
                    <span>{isRtl ? 'استكشف التحفة المصنوعة في هذه القصة' : 'Explore the Featured Piece'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  onClick={() => setActiveStory(null)}
                  className="px-4 py-2 border border-natural-border text-natural-sage hover:bg-natural-input/30 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {isRtl ? 'إغلاق القصة' : 'Close Story'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
