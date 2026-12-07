import { useState } from 'react';
import { Product } from '../types';
import { Language, formatPrice, translateProduct } from '../lib/translations';
import { Gift, X, ArrowRight, ArrowLeft, Sparkles, Check, ShoppingBag, Eye, Bot, Copy, CheckCheck, Lightbulb } from 'lucide-react';

/**
 * AI-Powered Recommendation Architecture Interface
 * Prepared for plug-and-play integration with Google Gemini / Server-Side AI API endpoints.
 */
export interface AiRecommendationInsight {
  productId: string;
  culturalFitScore: number; // e.g. 98%
  recipientMatchReason: string;
  occasionSignificance: string;
  suggestedGiftNote: string;
}

export interface AiGiftAdvisorConfig {
  modelVersion: string;
  temperature: number;
  recipientContext: string;
  occasionContext: string;
  budgetCap: number;
}

interface GiftFinderModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  lang: Language;
}

export default function GiftFinderModal({
  isOpen,
  onClose,
  products,
  onViewProduct,
  onAddToCart,
  lang
}: GiftFinderModalProps) {
  const isRtl = lang === 'ar';
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [recipient, setRecipient] = useState<string>('father');
  const [occasion, setOccasion] = useState<string>('national_day');
  const [budget, setBudget] = useState<string>('medium');
  const [selectedAiInsightProdId, setSelectedAiInsightProdId] = useState<string | null>(null);
  const [copiedGiftNote, setCopiedGiftNote] = useState<boolean>(false);

  if (!isOpen) return null;

  const recipients = [
    { id: 'father', labelAr: 'الوالد والأب', labelEn: 'Father', icon: '👔', hintAr: 'مقتنيات خشبية، مباخر، وتطريز بشت' },
    { id: 'mother', labelAr: 'الوالدة والأم', labelEn: 'Mother', icon: '🌸', hintAr: 'بطانيات صوف دافئة، أوشحة كشمير، وخزفيات' },
    { id: 'husband', labelAr: 'الزوج', labelEn: 'Husband', icon: '💼', hintAr: 'أدوات خشب سدر، أكواب سيراميك، وتذكارات' },
    { id: 'wife', labelAr: 'الزوجة', labelEn: 'Wife', icon: '✨', hintAr: 'صناديق قط عسيري، شالات فاخرة، ولوحات فنية' },
    { id: 'friend', labelAr: 'صديق مقرب', labelEn: 'Close Friend', icon: '🤝', hintAr: 'أكواب قهوة بحرية، بطاقات، وألواح تقديم' },
    { id: 'colleague', labelAr: 'زميل / تكريم عمل', labelEn: 'Colleague / Corporate', icon: '🏆', hintAr: 'مقتنيات وطنية رسمية وتطريز زري' },
    { id: 'couple', labelAr: 'زوجين / منزل جديد', labelEn: 'Couple / New Home', icon: '🏡', hintAr: 'سفر خوص، مباخر حائلية، وأواني فخارية' }
  ];

  const occasions = [
    { id: 'national_day', labelAr: 'اليوم الوطني والتأسيس', labelEn: 'National / Founding Day', icon: '🇸🇦' },
    { id: 'ramadan', labelAr: 'شهر رمضان المبارك', labelEn: 'Holy Ramadan', icon: '🌙' },
    { id: 'eid', labelAr: 'عيد الفطر والأضحى', labelEn: 'Eid Celebrations', icon: '🎉' },
    { id: 'wedding', labelAr: 'زواج ومباركة منزل', labelEn: 'Wedding / Housewarming', icon: '💍' },
    { id: 'birthday', labelAr: 'عيد ميلاد ومناسبة خاصة', labelEn: 'Birthday / Special Day', icon: '🎂' },
    { id: 'thank_you', labelAr: 'شكر وتقدير ووفاء', labelEn: 'Thank You & Gratitude', icon: '🙏' },
    { id: 'corporate', labelAr: 'إنجاز رسمي وتكريم VIP', labelEn: 'VIP Corporate Honor', icon: '🎖️' }
  ];

  const budgets = [
    { id: 'under_100', labelAr: 'أقل من 100 ر.س', labelEn: 'Under SAR 100', max: 100, min: 0, descAr: 'هدايا رمزية دافئة وعالية الذوق' },
    { id: 'medium', labelAr: '100 – 250 ر.س', labelEn: 'SAR 100 – 250', max: 250, min: 100, descAr: 'أفضل توازن بين الفخامة والعملية' },
    { id: 'premium', labelAr: '250 – 500 ر.س', labelEn: 'SAR 250 – 500', max: 500, min: 250, descAr: 'تحف يدوية مميزة ومتقنة الصنع' },
    { id: 'luxury', labelAr: 'أكثر من 500 ر.س', labelEn: 'SAR 500+', max: 9999, min: 500, descAr: 'مقتنيات ملكية وقطع تراثية نادرة' }
  ];

  // Filtering recommendation engine with scoring architecture
  const getRecommendedProducts = (): Product[] => {
    const selectedBudgetObj = budgets.find(b => b.id === budget) || budgets[1];
    
    return products.filter(p => {
      // Budget matching
      const matchesBudget = p.price >= selectedBudgetObj.min && (selectedBudgetObj.max >= 9999 ? true : p.price <= selectedBudgetObj.max);
      return matchesBudget;
    }).sort((a, b) => {
      // Prioritize heritage for national day / father / corporate
      if (occasion === 'national_day' || occasion === 'corporate' || recipient === 'father') {
        if (a.isHeritage && !b.isHeritage) return -1;
        if (!a.isHeritage && b.isHeritage) return 1;
      }
      return b.rating - a.rating;
    }).slice(0, 6);
  };

  const recommended = getRecommendedProducts();

  // AI-Assisted Recommendation Generation (Architecture hook ready for Gemini)
  const generateAiInsight = (prod: Product): AiRecommendationInsight => {
    const recipientObj = recipients.find(r => r.id === recipient);
    const occasionObj = occasions.find(o => o.id === occasion);
    const recName = isRtl ? recipientObj?.labelAr : recipientObj?.labelEn;
    const occName = isRtl ? occasionObj?.labelAr : occasionObj?.labelEn;

    const baseScore = Math.floor(94 + (prod.rating * 1.1) % 6);

    let matchReason = isRtl
      ? `تحفة منتقاة خصيصاً لـ (${recName}) حيث تعكس الأصالة والتقدير الرفيع عبر خامات طبيعية يدوية ملموسة.`
      : `Tailored specifically for ${recName}, conveying timeless respect through natural handcrafted materials.`;

    let occasionReason = isRtl
      ? `تلائم أجواء (${occName}) لارتباطها بروح الضيافة والتراث السعودي العريق، ومصنوعة لتدوم كذكرى عائلية.`
      : `Harmonizes with ${occName} as a lasting emblem of Arabian hospitality and heritage pride.`;

    let giftNote = isRtl
      ? `إلى الغالي/الغالية، بمناسبة ${occName} المبارك.. أهديك هذه التحفة السعودية المصنوعة يدوياً بكل فخر، متمنياً لك دوام السعادة والرفعة.`
      : `To my cherished ${recName}, on the special occasion of ${occName}.. wishing you enduring joy with this handcrafted Saudi heirloom.`;

    return {
      productId: prod.id,
      culturalFitScore: Math.min(99, baseScore),
      recipientMatchReason: matchReason,
      occasionSignificance: occasionReason,
      suggestedGiftNote: giftNote
    };
  };

  const handleCopyGiftNote = (note: string) => {
    navigator.clipboard.writeText(note);
    setCopiedGiftNote(true);
    setTimeout(() => setCopiedGiftNote(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-3xl max-w-3xl w-full border border-natural-border shadow-2xl overflow-hidden animate-fade-in text-start relative max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#1b3d26] via-[#244f33] to-[#1b3d26] text-white flex items-center justify-between border-b border-[#c9a84a]/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#c9a84a]/20 border border-[#c9a84a]/50 flex items-center justify-center text-xl shadow-xs">
              🎁
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-serif font-bold text-[#f5ebd7] flex items-center gap-2">
                <span>{isRtl ? 'دليلك لاختيار الهدية المثالية' : 'Find the Perfect Gift'}</span>
                <span className="text-xs bg-[#c9a84a] text-black font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Bot className="w-3 h-3" />
                  <span>{isRtl ? 'مساعد الذكاء الاصطناعي' : 'AI Gift Advisor'}</span>
                </span>
              </h2>
              <p className="text-xs text-white/80 font-light mt-0.5">
                {isRtl ? '3 خطوات ميسرة لاكتشاف أنسب تحفة مصنوعة يدوياً تسعد من تحب بدعم الحرفيين' : '3 simple guided steps to discover the ideal handcrafted keepsake with AI insights'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="bg-natural-input/40 px-6 py-2.5 border-b border-natural-border flex items-center justify-between text-xs font-bold text-natural-sage">
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${currentStep >= 1 ? 'bg-natural-olive text-white' : 'bg-gray-200 text-gray-600'}`}>1</span>
            <span className={currentStep === 1 ? 'text-natural-dark font-extrabold' : 'text-gray-400'}>{isRtl ? 'لمن الهدية؟' : 'Recipient'}</span>
          </div>
          <div className="w-8 h-0.5 bg-gray-300"></div>
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${currentStep >= 2 ? 'bg-natural-olive text-white' : 'bg-gray-200 text-gray-600'}`}>2</span>
            <span className={currentStep === 2 ? 'text-natural-dark font-extrabold' : 'text-gray-400'}>{isRtl ? 'المناسبة' : 'Occasion'}</span>
          </div>
          <div className="w-8 h-0.5 bg-gray-300"></div>
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${currentStep >= 3 ? 'bg-natural-olive text-white' : 'bg-gray-200 text-gray-600'}`}>3</span>
            <span className={currentStep === 3 ? 'text-natural-dark font-extrabold' : 'text-gray-400'}>{isRtl ? 'الميزانية والترشيحات' : 'Budget & Results'}</span>
          </div>
        </div>

        {/* Body content */}
        <div className="p-6 overflow-y-auto flex-grow">
          {/* Step 1: Recipient */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div className="text-start">
                <h3 className="font-serif font-bold text-natural-sage text-base">
                  {isRtl ? 'الخطوة 1: لمن تختار هذه الهدية اليدوية المميزة؟' : 'Step 1: Who is this handcrafted gift for?'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {isRtl ? 'اختر الشخص لنقترح لك ما يلائم ذوقه وهيبته من الحرف السعودية الأصيلة.' : 'Select the recipient to filter items tailored to their personal taste.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {recipients.map((r) => {
                  const isSelected = recipient === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => setRecipient(r.id)}
                      className={`p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-start gap-3.5 ${
                        isSelected 
                          ? 'border-[#1b3d26] bg-[#1b3d26]/5 ring-2 ring-[#1b3d26]/20 shadow-xs' 
                          : 'border-natural-border bg-white hover:bg-natural-input/40'
                      }`}
                    >
                      <div className="text-2xl p-2 bg-natural-input/60 rounded-xl flex-shrink-0">
                        {r.icon}
                      </div>
                      <div className="flex-grow">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-natural-dark text-sm">{isRtl ? r.labelAr : r.labelEn}</span>
                          {isSelected && <Check className="w-4 h-4 text-[#1b3d26]" />}
                        </div>
                        <span className="text-[11px] text-gray-500 block mt-1 leading-relaxed">
                          {isRtl ? r.hintAr : ''}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Occasion */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div className="text-start">
                <h3 className="font-serif font-bold text-natural-sage text-base">
                  {isRtl ? 'الخطوة 2: ما هي المناسبة المباركة؟' : 'Step 2: What is the special occasion?'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {isRtl ? 'تحديد المناسبة يساعدنا في مواءمة رمزية التحفة والرمز الثقافي للقطعة.' : 'Choosing the occasion matches the cultural narrative and spirit of the gift.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {occasions.map((o) => {
                  const isSelected = occasion === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => setOccasion(o.id)}
                      className={`p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center gap-3.5 ${
                        isSelected 
                          ? 'border-[#1b3d26] bg-[#1b3d26]/5 ring-2 ring-[#1b3d26]/20 shadow-xs' 
                          : 'border-natural-border bg-white hover:bg-natural-input/40'
                      }`}
                    >
                      <div className="text-2xl p-2 bg-natural-input/60 rounded-xl flex-shrink-0">
                        {o.icon}
                      </div>
                      <div className="flex-grow flex items-center justify-between">
                        <span className="font-bold text-natural-dark text-sm">{isRtl ? o.labelAr : o.labelEn}</span>
                        {isSelected && <Check className="w-4 h-4 text-[#1b3d26]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Budget & Recommendations */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-start">
                <h3 className="font-serif font-bold text-natural-sage text-base">
                  {isRtl ? 'الخطوة 3: حدد نطاق الميزانية واستكشف ترشيحات السنعين' : 'Step 3: Select Budget & View Recommendations'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {isRtl ? 'ترشيحات ذكية تضمن لك هدية متقنة تفخر بتقديمها وتدعم حرفياً مبدعاً.' : 'Handpicked recommendations directly matching your occasion and budget.'}
                </p>
              </div>

              {/* Budget selector buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {budgets.map((b) => {
                  const isSelected = budget === b.id;
                  return (
                    <button
                      key={b.id}
                      onClick={() => setBudget(b.id)}
                      className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#c9a84a] bg-[#1b3d26] text-white shadow-xs'
                          : 'border-natural-border bg-white text-natural-sage hover:bg-natural-input/30'
                      }`}
                    >
                      <span className="block font-bold text-xs">{isRtl ? b.labelAr : b.labelEn}</span>
                      <span className={`block text-[10px] mt-0.5 ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                        {isRtl ? b.descAr : ''}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Matching Products Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-natural-sage border-b border-natural-border pb-2">
                  <span className="flex items-center gap-1.5 text-natural-dark">
                    <Sparkles className="w-4 h-4 text-[#c9a84a]" />
                    {isRtl ? `الترشيحات المقترحة (${recommended.length} تحف)` : `Curated Recommendations (${recommended.length} items)`}
                  </span>
                  <span className="text-[11px] text-gray-500">
                    {isRtl ? 'صُنعت بحب بواسطة حرفيين سعوديين' : 'Handcrafted by Saudi master artisans'}
                  </span>
                </div>

                {recommended.length === 0 ? (
                  <div className="p-8 text-center bg-natural-input/30 rounded-2xl border border-dashed border-gray-300">
                    <p className="text-sm text-gray-500">
                      {isRtl ? 'جرّب توسيع نطاق الميزانية لعرض المزيد من التحف الفاخرة.' : 'Try expanding your budget to explore more masterworks.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {recommended.map((prod) => {
                      const localizedProd = translateProduct(prod, lang);
                      const insight = generateAiInsight(prod);
                      const isAiExpanded = selectedAiInsightProdId === prod.id;

                      return (
                        <div 
                          key={prod.id}
                          className="bg-white border border-natural-border rounded-2xl overflow-hidden hover:border-[#c9a84a] hover:shadow-md transition-all flex flex-col justify-between group"
                        >
                          <div 
                            className="aspect-square relative overflow-hidden bg-natural-input cursor-pointer"
                            onClick={() => {
                              onViewProduct(localizedProd);
                              onClose();
                            }}
                          >
                            <img 
                              src={localizedProd.imageUrl} 
                              alt={localizedProd.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            
                            {/* Match Score Badge */}
                            <span className="absolute top-2 left-2 bg-[#1b3d26]/90 backdrop-blur-xs text-[#c9a84a] text-[10px] font-black px-2 py-0.5 rounded-full border border-[#c9a84a]/40 shadow-xs flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5 text-[#c9a84a]" />
                              <span>{insight.culturalFitScore}% {isRtl ? 'توافق ذكي' : 'Fit'}</span>
                            </span>

                            {localizedProd.isHeritage && (
                              <span className="absolute top-2 right-2 bg-[#1b3d26]/90 text-[#c9a84a] text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-[#c9a84a]/40 shadow-xs">
                                🇸🇦 {isRtl ? 'تراثي أصيل' : 'Heritage'}
                              </span>
                            )}
                          </div>

                          <div className="p-3 flex flex-col justify-between flex-grow">
                            <div>
                              <span className="text-[10px] text-gray-400 block mb-0.5">
                                {localizedProd.artisanName}
                              </span>
                              <h4 className="font-serif font-bold text-natural-sage text-xs line-clamp-2 leading-tight">
                                {localizedProd.title}
                              </h4>
                            </div>

                            {/* AI Cultural Advisor Trigger */}
                            <button
                              onClick={() => setSelectedAiInsightProdId(isAiExpanded ? null : prod.id)}
                              className="mt-2 text-[10px] font-bold text-natural-olive hover:text-[#1b3d26] flex items-center gap-1 cursor-pointer bg-natural-olive/10 hover:bg-natural-olive/15 px-2 py-1 rounded-lg transition-colors text-start"
                            >
                              <Lightbulb className="w-3 h-3 text-[#c9a84a] flex-shrink-0" />
                              <span>{isRtl ? 'تحليل المستشار الذكي لاختيار الهدية' : 'AI Gift Advisor Reasoning'}</span>
                            </button>

                            {/* AI Reason Drawer */}
                            {isAiExpanded && (
                              <div className="mt-2 p-2.5 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[10px] text-gray-700 space-y-1.5 animate-fade-in text-start">
                                <div>
                                  <span className="font-extrabold text-amber-900 block">{isRtl ? 'لماذا تناسب الشخص؟' : 'Why it matches:'}</span>
                                  <p className="text-gray-600 leading-relaxed">{insight.recipientMatchReason}</p>
                                </div>
                                <div className="pt-1 border-t border-amber-200/50">
                                  <span className="font-extrabold text-amber-900 block">{isRtl ? 'رسالة مقترحة لبطاقة الإهداء:' : 'Suggested Card Note:'}</span>
                                  <p className="italic text-gray-700 font-light mt-0.5">"{insight.suggestedGiftNote}"</p>
                                  <button
                                    onClick={() => handleCopyGiftNote(insight.suggestedGiftNote)}
                                    className="mt-1 text-[9px] font-bold text-[#1b3d26] inline-flex items-center gap-1 hover:underline cursor-pointer"
                                  >
                                    {copiedGiftNote ? <CheckCheck className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                    <span>{copiedGiftNote ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ نص الإهداء' : 'Copy message')}</span>
                                  </button>
                                </div>
                              </div>
                            )}

                            <div className="mt-2.5 pt-2 border-t border-natural-border/50 flex items-center justify-between">
                              <span className="font-bold text-natural-dark text-xs">
                                {formatPrice(localizedProd.price, lang)}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onViewProduct(localizedProd);
                                    onClose();
                                  }}
                                  className="p-1.5 text-natural-sage hover:bg-natural-input/50 rounded-lg transition-colors cursor-pointer"
                                  title={isRtl ? 'معاينة التحفة' : 'View Item'}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    onAddToCart(localizedProd, 1);
                                  }}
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
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 bg-gray-50 border-t border-natural-border flex items-center justify-between">
          {currentStep > 1 ? (
            <button
              onClick={() => setCurrentStep(prev => prev - 1)}
              className="px-4 py-2 border border-natural-border rounded-xl text-xs font-bold text-natural-sage hover:bg-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              {isRtl ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span>{isRtl ? 'السابق' : 'Previous'}</span>
            </button>
          ) : <div></div>}

          {currentStep < 3 ? (
            <button
              onClick={() => setCurrentStep(prev => prev + 1)}
              className="px-5 py-2.5 bg-[#1b3d26] hover:bg-[#244f33] text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <span>{isRtl ? 'التالي' : 'Next'}</span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-[#1b3d26] hover:bg-[#244f33] text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
            >
              {isRtl ? 'تم، تصفح المتجر' : 'Done, Explore Souq'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
