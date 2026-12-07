import React, { useState } from 'react';
import { Product } from '../types';
import { Language, t, formatPrice } from '../lib/translations';
import { Sparkles, MapPin, Award, ShoppingBag, Eye, BookOpen, X, Share2, Check, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import SocialShareButtons from './SocialShareButtons';

interface SaudiHeritageSectionProps {
  products: Product[];
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
  onToggleFavorite?: (product: Product, e: React.MouseEvent) => void;
  favorites?: string[];
  lang: Language;
}

export default function SaudiHeritageSection({
  products,
  onViewProduct,
  onAddToCart,
  onToggleFavorite,
  favorites = [],
  lang
}: SaudiHeritageSectionProps) {
  const isRtl = lang === 'ar';

  // Filter state for heritage crafts
  const [selectedCraftType, setSelectedCraftType] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [activeGuideCraft, setActiveGuideCraft] = useState<string>('sadu');

  // Filter heritage products
  const heritageProducts = products.filter(p => p.isHeritage || p.category === 'Saudi Heritage Crafts' || p.category === 'صناعات تراثية سعودية');

  const filteredHeritageProducts = heritageProducts.filter(p => {
    const matchCraft = selectedCraftType === 'all' || 
      (p.heritageCraftType && p.heritageCraftType.toLowerCase().includes(selectedCraftType.toLowerCase())) ||
      (selectedCraftType === 'sadu' && (p.title.includes('سدو') || p.title.toLowerCase().includes('sadu'))) ||
      (selectedCraftType === 'khous' && (p.title.includes('خوص') || p.title.toLowerCase().includes('palm') || p.title.toLowerCase().includes('khous'))) ||
      (selectedCraftType === 'qatt' && (p.title.includes('القط') || p.title.toLowerCase().includes('qatt'))) ||
      (selectedCraftType === 'bisht' && (p.title.includes('بشت') || p.title.includes('زري') || p.title.toLowerCase().includes('bisht') || p.title.toLowerCase().includes('zari'))) ||
      (selectedCraftType === 'pottery' && (p.title.includes('فخار') || p.title.includes('طين') || p.title.toLowerCase().includes('pottery') || p.title.toLowerCase().includes('clay'))) ||
      (selectedCraftType === 'wood' && (p.title.includes('خشب') || p.title.includes('سدر') || p.title.toLowerCase().includes('wood')));

    const matchRegion = selectedRegion === 'all' || 
      (p.heritageRegion && p.heritageRegion.includes(selectedRegion));

    return matchCraft && matchRegion;
  });

  // Craft types definitions
  const craftFilters = [
    { id: 'all', labelAr: 'جميع الحرف التراثية', labelEn: 'All Heritage Crafts', icon: '🏛️' },
    { id: 'sadu', labelAr: 'السدو والنسيج (اليونسكو)', labelEn: 'Al-Sadu Weaving (UNESCO)', icon: '🧶', unesco: true },
    { id: 'khous', labelAr: 'سف خوص النخيل', labelEn: 'Palm Fronds & Khous', icon: '🌴' },
    { id: 'qatt', labelAr: 'القط العسيري (اليونسكو)', labelEn: 'Al-Qatt Al-Asiri (UNESCO)', icon: '🎨', unesco: true },
    { id: 'bisht', labelAr: 'زري وبشوت الأحساء', labelEn: 'Al-Ahsa Bisht & Zari', icon: '✨' },
    { id: 'pottery', labelAr: 'الفخار والخزف الطيني', labelEn: 'Traditional Pottery', icon: '🏺' },
    { id: 'wood', labelAr: 'الأخشاب والتحف النجدية', labelEn: 'Najdi Woodwork', icon: '🪵' },
  ];

  // Saudi regions with heritage highlights
  const heritageRegions = [
    { id: 'نجد', nameAr: 'منطقة نجد والقصيم', nameEn: 'Najd & Qassim', craft: 'السدو والأبواب النجدية المحفورة', icon: '🏜️' },
    { id: 'الأحساء', nameAr: 'واحة الأحساء', nameEn: 'Al-Ahsa Oasis', craft: 'سف الخوص وحياكة البشوت الملكية', icon: '🌴' },
    { id: 'عسير', nameAr: 'منطقة عسير وجبال السروات', nameEn: 'Asir Region', craft: 'فن القط العسيري والتطريز الجنوبي', icon: '⛰️' },
    { id: 'حائل', nameAr: 'منطقة حائل والشمال', nameEn: 'Hail Region', craft: 'المباخر التراثية والفخار الطيني', icon: '🏺' },
    { id: 'الحجاز', nameAr: 'منطقة الحجاز وساحل الغرب', nameEn: 'Hejaz Region', craft: 'الروشان الخشبي والمشربيات', icon: '🌊' },
  ];

  // Craft guide encyclopedia
  const craftEncyclopedia = {
    sadu: {
      titleAr: 'حرفة السدو (منسوجات الصوف والوبر - اليونسكو)',
      titleEn: 'Al-Sadu Traditional Weaving (UNESCO)',
      originAr: 'صحراء نجد، القصيم، والبادية السعودية',
      originEn: 'Najd Desert, Qassim & Bedouin Lands',
      materialsAr: 'صوف النعيم والنجدي الطبيعي، وبر الإبل، شعر الماعز، أصباغ نباتية مستخلصة من العرفج والرمان.',
      materialsEn: 'Natural Naeemi wool, camel hair, goat hair, wild desert dyes (Pomegranate & Arfaj).',
      descAr: 'السدو هو أحد أهم الفنون التراثية العريقة في الجزيرة العربية، ومدرج رسمياً في قائمة التراث الثقافي غير المادي لمنظمة اليونسكو. يتم غزل الصوف بمغازل يدوية حجرية وخشبية، ثم يُنسج على "النول البدوي" بتشكيلات هندسية متناسقة كالمذخر والشجرة وحب الرمان وعين الذيب، لإنتاج بيوت الشعر، والسجاد، والمفارش الملكية.',
      descEn: 'Al-Sadu is an ancestral weaving art inscribed on UNESCOs Intangible Cultural Heritage list. Spun with handheld spindles and woven on horizontal ground looms, featuring iconic geometric patterns that reflect desert life and hospitality.'
    },
    khous: {
      titleAr: 'سف الخوص وسعف نخيل الأحساء (صناعة الحصير والمخارف)',
      titleEn: 'Al-Ahsa Palm Frond Weaving (Al-Khous)',
      originAr: 'واحة الأحساء والقطيف والقصيم والمدينة المنورة',
      originEn: 'Al-Ahsa Oasis, Qatif, Qassim & Medina',
      materialsAr: 'سعف نخلة الإخلاص، الخوص الأبيض الطري، ليف النخيل، خيوط القطن، صبغات الورس والكُركُم الطبيعية.',
      materialsEn: 'Khalas date palm fronds, soft inner core fibers, natural turmeric and saffron tints.',
      descAr: 'سف الخوص هو الفن الذي حول كرم نخيل الجزيرة العربية إلى أدوات حياة يومية فاخرة. تُنقع وريقات السعف في الماء لتليينها ثم تُجدل باليد (السف) لصناعة "المخرف" (سلة قطاف الرطب)، و"الزبيل" (سلال حمل المؤن)، و"المَهَفّة" (مروحة التبريد التراثية)، و"السفرة" المستديرة لتناول الطعام.',
      descEn: 'A master handicraft utilizing the date palm branches. Artisans soften and plait the fronds into durable, fragrant dining mats, storage baskets (Zabeel), and traditional hand fans.'
    },
    qatt: {
      titleAr: 'فن القط العسيري (الزخرفة الجدارية الجنوبية - اليونسكو)',
      titleEn: 'Al-Qatt Al-Asiri (UNESCO Heritage)',
      originAr: 'منطقة عسير (أبها، رجال ألمع، خميس مشيط، النماص)',
      originEn: 'Asir Region (Abha, Rijal Almaa, Al-Namas)',
      materialsAr: 'أصباغ ترابية وطبيعية (الجير الأبيض، النيلة الزرقاء، بودرة حجر الفحم الأسود، الزعفران الأصفر)، أخشاب العرعر والسدر.',
      materialsEn: 'Mineral pigments, natural limestone, indigo, mountain saffron, local Juniper and Sidr woods.',
      descAr: 'القط العسيري فن تشكيلي جداري عريق مسجل في قائمة اليونسكو للتراث الثقافي. ابتكرته نساء جبال عسير لتزيين صوامع وغرف الضيافة في المنازل الحجرية (المجلس والمبيت). تتألف النقوش من خطوط هندسية، ومثلثات (البنات)، والمشط، والبلسنة، متناغمة بألوان زاهية مبهجة تعكس شموخ جبال الجنوب.',
      descEn: 'An iconic spontaneous geometric mural art recognized by UNESCO, traditionally painted by southern Saudi women on traditional stone houses to welcome guests with vibrant spiritual colors.'
    },
    bisht: {
      titleAr: 'حياكة البشت الحساوي وتطريز الزري المذهب',
      titleEn: 'Al-Ahsa Royal Bisht & Gold Zari Embroidery',
      originAr: 'مدينة الهفوف التاريخية بالأحساء',
      originEn: 'Historic Hofuf, Al-Ahsa',
      materialsAr: 'صوف اللاما والغنم المغزول يدوياً، خيوط الزري الألمانية والفرنسية المطلية بماء الذهب الخالص عيار 24 والفضة.',
      materialsEn: 'Finest spun wool, 24k gold-plated German and French Zari metallic threads, silver threads.',
      descAr: 'يعد البشت الحساوي تاج الأزياء التقليدية الرجالية في الخليج والعالم العربي. تتم حياكته وتطريزه يدوياً بالكامل في ورش الهفوف العريقة على مدى أسابيع من قبل أستاذية الحرفة، عبر مراحل دقيقة تشمل "التركيب"، و"الطوق"، و"البروج"، و"المكسر"، وتطريز "الدربوية الملكية" التي تتوارثها الأسر جيلاً بعد جيل.',
      descEn: 'The pinnacle of Arabian traditional ceremonial attire. Hand-stitched with authentic gold-gilded threads through meticulous stages, representing prestige, honor, and peerless craftsmanship.'
    },
    pottery: {
      titleAr: 'الفخار والخزف الطيني التراثي (جرار ومباخر حائل والأحساء)',
      titleEn: 'Traditional Terracotta Pottery & Incense Burners',
      originAr: 'جبل القارة بالأحساء، حائل، وجازان',
      originEn: 'Al-Qarah Caves (Al-Ahsa), Hail & Jazan',
      materialsAr: 'طين العيون الرسوبي الطبيعي، طين حائل الأحمر، رمال الصحراء، طلاءات السيليكا والمينا الخزفية.',
      materialsEn: 'Natural spring clay from Al-Qarah, Hail red clay, desert quartz and mineral glazes.',
      descAr: 'من أقدم الصناعات في الجزيرة العربية. يستخدم الحرفيون عجلات الفخار القديمة وأفران الطين لحرق الأواني. تشتهر بتصنيع "الزير" لتبريد الماء طبيعياً، و"المبخرة" المحفورة بالزخارف الإسلامية لتطييب المجالس بالعود والبخور، والأباريق والمزهريات الطينية التي تحتفظ بنكهة الأصالة.',
      descEn: 'One of the earliest crafts in the Arabian Peninsula. Clay pots, water jars (Zeer), and ornate terracotta Mabkhara burners crafted to scent homes with Oud and Frankincense.'
    },
    wood: {
      titleAr: 'النجارة ونقش الأبواب النجدية والروشان الحجازي',
      titleEn: 'Traditional Wood Carving & Najdi Doors',
      originAr: 'الدرعية والرياض التاريخية (نجد)، وجدة التاريخية (البلد)',
      originEn: 'Historic Diriyah & Riyadh (Najd), and Historic Jeddah (Al-Balad)',
      materialsAr: 'أخشاب الأثل والسدر المحلية المتينة، أخشاب التيك والجاوي المستوردة عبر البحر الأحمر، صبغات طبيعية.',
      materialsEn: 'Native Sidr and Tamarisk (Athl) woods, teak wood, natural beeswax and mineral polishes.',
      descAr: 'صناعة تمتاز بحفر الزخارف النباتية والهندسية الإسلامية على أبواب المنازل النجدية العتيقة (الباب النجدي الملون) وصناعة النوافذ الخشبية المزخرفة (الروشان الحجازي) التي تسمح بدخول الهواء العليل مع الحفاظ على الخصوصية والجمال المعماري الفريد.',
      descEn: 'Intricate wood carving defining traditional Arabian architecture, featuring brightly pigmented geometric Najdi doors and Hejazi Roshan latticework that balance privacy and natural ventilation.'
    }
  };

  return (
    <section id="saudi-heritage-section" className="scroll-mt-24 space-y-6 text-start">
      {/* Heritage Main Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b3d26] via-[#245334] to-[#122819] text-white p-6 md:p-10 shadow-lg border-2 border-[#c9a84a]/30">
        {/* Cultural Sadu-inspired geometric border accent at top */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#c9a84a] via-[#e2c775] to-[#c9a84a] opacity-80" />
        
        {/* Background decorative subtle Islamic star / Sadu motif */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 opacity-10 pointer-events-none select-none">
          <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full text-[#c9a84a]">
            <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
          </svg>
        </div>

        <div className="relative z-10 max-w-4xl space-y-4 text-start">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-[#c9a84a] text-[#1b3d26] font-black text-[11px] md:text-xs px-3 py-1 rounded-full shadow-sm tracking-wide uppercase">
              <span>🇸🇦</span>
              <span>{isRtl ? 'كنوز التراث الوطني السعودي' : 'Saudi National Heritage Treasures'}</span>
            </span>
            <span className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-md text-emerald-100 font-bold text-[10px] md:text-[11px] px-3 py-1 rounded-full border border-white/20">
              <Award className="w-3.5 h-3.5 text-[#c9a84a]" />
              <span>{isRtl ? 'حرف مسجلة في اليونسكو وهيئة التراث' : 'UNESCO & Heritage Commission Listed'}</span>
            </span>
          </div>

          {/* Section Main Title */}
          <h2 className="text-2xl md:text-4xl font-serif font-extrabold text-[#fdfbf7] tracking-tight leading-tight">
            {isRtl ? 'قسم الصناعات والحرف التراثية السعودية' : 'Saudi Traditional & Heritage Crafts'}
          </h2>

          <p className="text-sm md:text-base text-emerald-100/90 font-light leading-relaxed max-w-2xl">
            {isRtl 
              ? 'مجموعة مختارة من أعرق الصناعات اليدوية في المملكة العربية السعودية، تصنعها بأنامل من ذهب كوادر وطنية مبدعة من ذوي الإعاقة (أصحاب الهمم)، متمسكين بالأصالة ومتوارثين أسرار الصنعة جيلاً بعد جيل.'
              : 'A curated showcase of Saudi Arabia’s most storied ancestral crafts, shaped by extraordinarily talented artisans with disabilities, preserving centuries of cultural pride.'}
          </p>

          {/* Quick Actions & Guide Trigger */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowGuideModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#c9a84a] hover:bg-[#d8b656] text-[#1b3d26] font-extrabold text-xs md:text-sm rounded-xl shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95"
            >
              <BookOpen className="w-4 h-4 text-[#1b3d26]" />
              <span>{isRtl ? 'استكشف موسوعة ودليل الحرف السعودية' : 'Explore Saudi Crafts Encyclopedia'}</span>
            </button>

            <span className="text-xs text-white/70 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#c9a84a]" />
              <span>{isRtl ? 'صناعة يدوية محلية 100% بخامات طبيعية' : '100% Handcrafted with native natural materials'}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Craft Category Filters */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-start">
          <span className="text-xs uppercase font-extrabold tracking-wider text-natural-sage flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#c9a84a]" />
            <span>{isRtl ? 'تصفح حسب نوع الحرفة التراثية:' : 'Filter by Heritage Craft:'}</span>
          </span>
          <span className="text-xs font-semibold text-gray-500">
            {filteredHeritageProducts.length} {isRtl ? 'تحف معروضة' : 'masterpieces'}
          </span>
        </div>

        {/* Scrollable Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none justify-start">
          {craftFilters.map((craft) => {
            const isSelected = selectedCraftType === craft.id;
            return (
              <button
                key={craft.id}
                onClick={() => setSelectedCraftType(craft.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                  isSelected
                    ? 'bg-[#1b3d26] text-white border-[#1b3d26] shadow-sm'
                    : 'bg-white text-natural-sage border-natural-border hover:border-[#c9a84a]/60 hover:bg-natural-input/20'
                }`}
              >
                <span>{craft.icon}</span>
                <span>{isRtl ? craft.labelAr : craft.labelEn}</span>
                {craft.unesco && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                    isSelected ? 'bg-[#c9a84a] text-[#1b3d26]' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {isRtl ? 'يونسكو' : 'UNESCO'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Regional Selector Pills */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-3 md:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-start">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#c9a84a] flex-shrink-0" />
          <span className="text-xs font-bold text-amber-950">
            {isRtl ? 'مناطق المملكة التراثية:' : 'Saudi Heritage Regions:'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedRegion('all')}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedRegion === 'all'
                ? 'bg-amber-800 text-white shadow-2xs'
                : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-100/50'
            }`}
          >
            {isRtl ? 'كافة المناطق' : 'All Regions'}
          </button>
          {heritageRegions.map((region) => {
            const isSelected = selectedRegion === region.id;
            return (
              <button
                key={region.id}
                onClick={() => setSelectedRegion(isSelected ? 'all' : region.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-800 text-white shadow-2xs'
                    : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-100/50'
                }`}
              >
                <span>{region.icon}</span>
                <span>{isRtl ? region.nameAr : region.nameEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Heritage Products Grid */}
      {filteredHeritageProducts.length === 0 ? (
        <div className="text-center py-16 bg-white border border-natural-border rounded-3xl p-6">
          <span className="text-3xl block mb-2">🌴</span>
          <h3 className="font-serif font-bold text-natural-sage text-base mb-1">
            {isRtl ? 'لا توجد قطع مطابقة لهذا الاختيار' : 'No heritage pieces matching this filter'}
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            {isRtl ? 'جرب اختيار فئة تراثية أخرى أو عرض جميع الحرف' : 'Try selecting another heritage category or viewing all'}
          </p>
          <button
            onClick={() => {
              setSelectedCraftType('all');
              setSelectedRegion('all');
            }}
            className="px-4 py-2 bg-natural-sage text-white text-xs font-bold rounded-xl hover:bg-natural-olive transition-colors cursor-pointer"
          >
            {isRtl ? 'عرض كل الحرف التراثية' : 'Show All Heritage Crafts'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-start">
          {filteredHeritageProducts.map((product) => {
            const isFav = favorites.includes(product.id);
            return (
              <div
                key={product.id}
                className="bg-white rounded-3xl border border-[#c9a84a]/30 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col group relative text-start hover:border-[#c9a84a]"
              >
                {/* Image Container */}
                <div 
                  className="relative aspect-4/3 overflow-hidden bg-natural-input cursor-pointer"
                  onClick={() => onViewProduct(product)}
                >
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Gradient overlay for badges */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

                  {/* Top Badges */}
                  <div className={`absolute top-3 ${isRtl ? 'right-3' : 'left-3'} flex flex-col gap-1.5 z-10`}>
                    <span className="bg-[#1b3d26]/95 backdrop-blur-md text-[#c9a84a] px-2.5 py-1 rounded-full text-[10px] font-extrabold border border-[#c9a84a]/40 shadow-xs flex items-center gap-1">
                      <span>🇸🇦</span>
                      <span>{product.heritageCraftType || (isRtl ? 'حرفة تراثية' : 'Heritage Craft')}</span>
                    </span>

                    {product.unescoRecognized && (
                      <span className="bg-amber-500/95 backdrop-blur-md text-stone-900 px-2 py-0.5 rounded-full text-[9px] font-black border border-amber-300 shadow-xs flex items-center gap-1">
                        <Award className="w-2.5 h-2.5" />
                        <span>{isRtl ? 'تراث عالمي (يونسكو)' : 'UNESCO Listed'}</span>
                      </span>
                    )}
                  </div>

                  {/* Region Pill */}
                  {product.heritageRegion && (
                    <div className={`absolute bottom-3 ${isRtl ? 'right-3' : 'left-3'} bg-black/70 backdrop-blur-md text-white px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 border border-white/20`}>
                      <MapPin className="w-3 h-3 text-[#c9a84a]" />
                      <span>{product.heritageRegion}</span>
                    </div>
                  )}

                  {/* Favorite Trigger */}
                  {onToggleFavorite && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(product, e);
                      }}
                      className="absolute top-3 right-3 md:top-3 md:right-3 p-2 bg-white/95 backdrop-blur-xs rounded-full border border-natural-border shadow-xs text-rose-500 hover:text-rose-600 transition-all cursor-pointer z-10 active:scale-90"
                      title={isFav ? t('removeFromFavorites', lang) : t('addToFavorites', lang)}
                    >
                      <span className={`text-base leading-none ${isFav ? 'text-rose-500' : 'text-gray-400'}`}>♥</span>
                    </button>
                  )}
                </div>

                {/* Content Body */}
                <div className="p-5 flex-grow flex flex-col justify-between space-y-3">
                  <div>
                    {/* Artisan line */}
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                      <span className="font-semibold text-natural-sage flex items-center gap-1">
                        <span>{isRtl ? 'صُنعت بأنامل:' : 'Handcrafted by:'}</span>
                        <span className="text-[#1b3d26] font-bold">{product.artisanName}</span>
                      </span>
                      <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-100">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        <span>{isRtl ? 'حرفي وطني' : 'Master'}</span>
                      </span>
                    </div>

                    {/* Title */}
                    <h3 
                      onClick={() => onViewProduct(product)}
                      className="font-serif font-extrabold text-natural-sage text-base md:text-lg line-clamp-2 hover:text-[#1b3d26] transition-colors cursor-pointer leading-snug"
                    >
                      {product.title}
                    </h3>

                    {/* Craft narrative snippet */}
                    <p className="text-xs text-gray-600 font-light mt-1.5 line-clamp-2 leading-relaxed">
                      {product.craftStory || product.description}
                    </p>
                  </div>

                  {/* Price & Action Controller */}
                  <div className="pt-3 border-t border-natural-border/70 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-gray-400 block uppercase font-bold tracking-wider leading-none mb-0.5">
                          {t('price', lang)}
                        </span>
                        <span className="text-xl font-extrabold text-[#c9a84a]">
                          {formatPrice(product.price, lang)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onViewProduct(product)}
                          className="px-3 py-2 bg-natural-input/60 hover:bg-natural-input text-natural-sage text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                          title={isRtl ? 'عرض القصة والتفاصيل' : 'View Craft Story'}
                        >
                          <Eye className="w-3.5 h-3.5 text-natural-terracotta" />
                          <span>{isRtl ? 'القصة' : 'Details'}</span>
                        </button>

                        <button
                          onClick={(e) => onAddToCart(product, e)}
                          className="px-3.5 py-2 bg-[#1b3d26] hover:bg-[#245334] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                          title={t('addToCart', lang)}
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-[#c9a84a]" />
                          <span>{t('addToCart', lang)}</span>
                        </button>
                      </div>
                    </div>

                    {/* Social Media Sharing ON EVERY PIECE */}
                    <div 
                      onClick={(e) => e.stopPropagation()} 
                      className="pt-2 border-t border-natural-input/80 flex items-center justify-between gap-1 text-[11px]"
                    >
                      <span className="text-[10px] text-gray-500 font-bold flex items-center gap-1">
                        <Share2 className="w-3 h-3 text-[#c9a84a]" />
                        <span>{isRtl ? 'مشاركة هذه القطعة التراثية:' : 'Share Heritage Piece:'}</span>
                      </span>
                      <SocialShareButtons
                        title={`${product.title} - ${isRtl ? 'صناعة تراثية سعودية' : 'Saudi Heritage Craft'}`}
                        summary={`${product.artisanName} | ${product.description}`}
                        lang={lang}
                        variant="compact"
                        showLabel={false}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cultural Guide Modal / Encyclopedia */}
      {showGuideModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowGuideModal(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#c9a84a]/40 shadow-2xl p-6 md:p-8 space-y-6 text-start"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-natural-border pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#1b3d26] text-[#c9a84a] flex items-center justify-center font-bold text-xl">
                  🌴
                </div>
                <div>
                  <h3 className="font-serif font-extrabold text-lg md:text-xl text-[#1b3d26]">
                    {isRtl ? 'دليل وموسوعة الحرف والصناعات التراثية السعودية' : 'Encyclopedia of Saudi Traditional Handicrafts'}
                  </h3>
                  <span className="text-xs text-gray-500 font-medium">
                    {isRtl ? 'توثيق أصالة الحرف الوطنية والمواد الطبيعية المستخدمة' : 'Documenting Saudi artisanal heritage & native raw materials'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowGuideModal(false)}
                className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Encyclopedia Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {Object.keys(craftEncyclopedia).map((key) => {
                const item = craftEncyclopedia[key as keyof typeof craftEncyclopedia];
                const isSelected = activeGuideCraft === key;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveGuideCraft(key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1b3d26] text-[#c9a84a] shadow-xs'
                        : 'bg-natural-input/40 text-natural-sage hover:bg-natural-input/80'
                    }`}
                  >
                    {isRtl ? item.titleAr.split('(')[0] : item.titleEn.split('(')[0]}
                  </button>
                );
              })}
            </div>

            {/* Active Craft Detailed Content */}
            {craftEncyclopedia[activeGuideCraft as keyof typeof craftEncyclopedia] && (() => {
              const active = craftEncyclopedia[activeGuideCraft as keyof typeof craftEncyclopedia];
              return (
                <div className="space-y-4 bg-amber-50/50 p-5 rounded-2xl border border-amber-200/60">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">✨</span>
                    <h4 className="font-serif font-extrabold text-base md:text-lg text-[#1b3d26]">
                      {isRtl ? active.titleAr : active.titleEn}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-amber-200/60">
                      <span className="text-[10px] text-gray-400 block font-bold uppercase mb-0.5">
                        {isRtl ? 'الموطن والمنطقة التراثية:' : 'Heritage Region:'}
                      </span>
                      <span className="font-bold text-natural-sage">
                        {isRtl ? active.originAr : active.originEn}
                      </span>
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-amber-200/60">
                      <span className="text-[10px] text-gray-400 block font-bold uppercase mb-0.5">
                        {isRtl ? 'الخامات والمواد الطبيعية:' : 'Natural Raw Materials:'}
                      </span>
                      <span className="font-bold text-natural-sage">
                        {isRtl ? active.materialsAr : active.materialsEn}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-amber-200/60">
                    <span className="text-[10px] text-gray-400 block font-bold uppercase mb-1">
                      {isRtl ? 'تاريخ الحرفة وأصالتها:' : 'Craft History & Technique:'}
                    </span>
                    <p className="text-xs md:text-sm text-gray-700 leading-relaxed font-light">
                      {isRtl ? active.descAr : active.descEn}
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* Modal Footer */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowGuideModal(false)}
                className="px-5 py-2.5 bg-[#1b3d26] text-white text-xs font-bold rounded-xl hover:bg-[#245334] transition-all cursor-pointer"
              >
                {isRtl ? 'إغلاق الدليل والعودة للتسوق' : 'Close Guide & Return to Shop'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
