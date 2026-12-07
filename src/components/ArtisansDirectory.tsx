import React, { useState, useMemo } from 'react';
import { UserProfile, Product } from '../types';
import { 
  Star, MapPin, Award, ShieldCheck, Heart, Share2, 
  UserPlus, UserCheck, MessageSquare, Search, Filter, 
  ArrowRight, Sparkles, Check, Package
} from 'lucide-react';
import { Language, t, formatPrice } from '../lib/translations';

interface ArtisansDirectoryProps {
  artisans: UserProfile[];
  products: Product[];
  onSelectArtisan: (artisan: UserProfile) => void;
  onViewProduct: (product: Product) => void;
  onStartChat: (artisan: UserProfile) => void;
  followedArtisanIds?: string[];
  onToggleFollowArtisan?: (artisanId: string) => void;
  currentUser: UserProfile;
  lang?: Language;
  onBackToBrowse?: () => void;
}

export default function ArtisansDirectory({
  artisans,
  products,
  onSelectArtisan,
  onViewProduct,
  onStartChat,
  followedArtisanIds = [],
  onToggleFollowArtisan,
  currentUser,
  lang = 'ar',
  onBackToBrowse
}: ArtisansDirectoryProps) {
  const isRtl = lang === 'ar';

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter artisans list
  const filteredArtisans = useMemo(() => {
    return artisans.filter(artisan => {
      // Only include artisan profiles
      if (artisan.role !== 'artisan') return false;

      // Verification filter
      if (verifiedOnly && !artisan.isVerified) return false;

      // Search match
      const queryLower = searchQuery.toLowerCase().trim();
      const matchSearch = !queryLower || 
        artisan.name.toLowerCase().includes(queryLower) ||
        (artisan.bio && artisan.bio.toLowerCase().includes(queryLower)) ||
        (artisan.location && artisan.location.toLowerCase().includes(queryLower)) ||
        (artisan.specialties && artisan.specialties.some(s => s.toLowerCase().includes(queryLower)));

      // Region match
      const matchRegion = selectedRegion === 'all' || 
        (artisan.location && artisan.location.includes(selectedRegion));

      // Specialty match
      const matchSpecialty = selectedSpecialty === 'all' || 
        (artisan.specialties && artisan.specialties.some(s => s.includes(selectedSpecialty)));

      return matchSearch && matchRegion && matchSpecialty;
    });
  }, [artisans, searchQuery, selectedRegion, selectedSpecialty, verifiedOnly]);

  const handleShare = async (artisan: UserProfile, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}?artisan=${artisan.uid}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: artisan.name,
          text: `${artisan.name} - ${artisan.bio}`,
          url
        });
        return;
      } catch (err) {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(artisan.uid);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Ignored
    }
  };

  const regionsList = [
    { id: 'all', labelAr: 'جميع المناطق', labelEn: 'All Regions' },
    { id: 'نجد', labelAr: 'الرياض ونجد', labelEn: 'Riyadh & Najd' },
    { id: 'جدة', labelAr: 'جدة ومكة المكرمة', labelEn: 'Jeddah & Makkah' },
    { id: 'الأحساء', labelAr: 'واحة الأحساء', labelEn: 'Al-Ahsa Oasis' },
    { id: 'عسير', labelAr: 'عسير وأبها', labelEn: 'Asir & Abha' },
    { id: 'القصيم', labelAr: 'منطقة القصيم', labelEn: 'Al-Qassim' }
  ];

  const specialtiesList = [
    { id: 'all', labelAr: 'جميع الحرف', labelEn: 'All Crafts' },
    { id: 'فخار', labelAr: 'الخزفيات والفخار', labelEn: 'Ceramics & Pottery' },
    { id: 'سدو', labelAr: 'السدو وحياكة الصوف', labelEn: 'Al-Sadu & Weaving' },
    { id: 'خشب', labelAr: 'نحت الأخشاب التراثية', labelEn: 'Woodcarving' },
    { id: 'خوص', labelAr: 'سف خوص النخيل', labelEn: 'Palm Fronds (Khous)' },
    { id: 'عسيري', labelAr: 'القط العسيري والألوان', labelEn: 'Al-Qatt & Art' }
  ];

  return (
    <div id="artisans-directory-container" className="max-w-7xl mx-auto pb-24 text-start animate-fade-in space-y-8">
      
      {/* Directory Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b3d26] via-[#245334] to-[#14291a] text-white p-7 md:p-10 shadow-md border border-[#c9a84a]/30">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 opacity-10 pointer-events-none select-none">
          <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full text-[#c9a84a]">
            <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
          </svg>
        </div>

        <div className="relative z-10 max-w-3xl space-y-3 text-start">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold tracking-wider bg-[#c9a84a] text-[#1b3d26] px-3 py-1 rounded-full uppercase shadow-xs">
              🇸🇦 {isRtl ? 'دليل الحرفيين والحرفيات المعتمدين' : 'Official Saudi Artisans Directory'}
            </span>
          </div>

          <h1 className="text-2xl md:text-4xl font-serif font-extrabold tracking-tight leading-tight text-[#fdfbf7]">
            {isRtl ? 'تعرّف على روّاد الحرف التراثية السعودية' : 'Meet the Master Artisans of Saudi Arabia'}
          </h1>

          <p className="text-sm md:text-base text-emerald-100/90 font-light leading-relaxed">
            {isRtl 
              ? 'اكتشف نخبة الحرفيين والمبدعين من مختلف أرجاء المملكة، وتعرّف على قصص صمودهم، وتقنيات ورشهم، ومقتنياتهم اليدوية الأصيلة المصنوعة بعناية فائقة.'
              : 'Discover master craftspeople across the Kingdom of Saudi Arabia. Explore their studio stories, ancestral techniques, and handcrafted pieces made with cultural pride.'}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-emerald-100/80">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#c9a84a]" />
              <span>{isRtl ? 'توثيق معتمد وترخيص حرفي وطني' : 'Government & Commission Verified'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#c9a84a]" />
              <span>{isRtl ? 'دعم مباشر للحرفيين وأصحاب الهمم' : 'Direct Support to Talented Artisans'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="bg-white rounded-3xl border border-natural-border p-5 shadow-xs space-y-4 text-start">
        
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          {/* Search Input */}
          <div className="relative flex-grow md:max-w-md">
            <input
              type="text"
              placeholder={isRtl ? 'ابحث باسم الحرفي، المنطقة، أو نوع الحرفة...' : 'Search by artisan name, region, or craft...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full bg-natural-input/40 border border-natural-border rounded-2xl py-2.5 text-sm text-natural-dark focus:outline-hidden focus:ring-2 focus:ring-natural-olive/20 focus:border-natural-olive placeholder-gray-400 text-start transition-all ${
                isRtl ? 'pr-10 pl-8' : 'pl-10 pr-8'
              }`}
            />
            <Search className={`w-4 h-4 text-gray-400 absolute top-3.5 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`absolute top-3 text-xs text-gray-400 hover:text-gray-600 ${isRtl ? 'left-3' : 'right-3'}`}
              >
                ✕
              </button>
            )}
          </div>

          {/* Verified Toggle Filter */}
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-natural-dark hover:text-natural-olive">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="w-4 h-4 rounded text-natural-olive focus:ring-natural-olive border-gray-300"
            />
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{isRtl ? 'الحرفيون الموثقون فقط' : 'Verified Artisans Only'}</span>
          </label>
        </div>

        {/* Region Filter Buttons */}
        <div className="space-y-1.5 text-start">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
            {isRtl ? 'تصفية حسب المنطقة:' : 'Filter by Region:'}
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none justify-start">
            {regionsList.map(reg => (
              <button
                key={reg.id}
                onClick={() => setSelectedRegion(reg.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                  selectedRegion === reg.id
                    ? 'bg-natural-olive text-white border-natural-olive shadow-xs font-bold'
                    : 'bg-white text-natural-dark border-natural-border hover:border-natural-olive/40'
                }`}
              >
                {isRtl ? reg.labelAr : reg.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Specialty Filter Buttons */}
        <div className="space-y-1.5 text-start border-t border-natural-border/50 pt-3">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
            {isRtl ? 'تصفية حسب التخصص الحرفي:' : 'Filter by Craft Specialty:'}
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none justify-start">
            {specialtiesList.map(spec => (
              <button
                key={spec.id}
                onClick={() => setSelectedSpecialty(spec.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                  selectedSpecialty === spec.id
                    ? 'bg-[#c9a84a] text-[#1b3d26] border-[#c9a84a] shadow-xs font-extrabold'
                    : 'bg-white text-natural-dark border-natural-border hover:border-natural-olive/40'
                }`}
              >
                {isRtl ? spec.labelAr : spec.labelEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Directory Results Count & Header */}
      <div className="flex items-center justify-between text-start">
        <div>
          <h2 className="text-base font-serif font-bold text-natural-dark">
            {isRtl ? 'قائمة الحرفيين والمبدعين' : 'Artisans List'}
          </h2>
          <p className="text-xs text-gray-500">
            {isRtl 
              ? `تم العثور على ${filteredArtisans.length} حرفي وحرفية مطابقين لاختيارك` 
              : `Found ${filteredArtisans.length} artisans matching your criteria`}
          </p>
        </div>

        {(searchQuery || selectedRegion !== 'all' || selectedSpecialty !== 'all' || verifiedOnly) && (
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedRegion('all');
              setSelectedSpecialty('all');
              setVerifiedOnly(false);
            }}
            className="text-xs font-bold text-natural-terracotta hover:underline cursor-pointer"
          >
            {isRtl ? 'إلغاء التصفية' : 'Clear All Filters'}
          </button>
        )}
      </div>

      {/* Artisans Cards Grid */}
      {filteredArtisans.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-natural-border p-6 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-natural-input text-natural-dark flex items-center justify-center mx-auto text-2xl">
            🧑‍🎨
          </div>
          <h3 className="font-serif font-bold text-natural-dark text-base">
            {isRtl ? 'لم نجد حرفيين مطابقين لمعايير البحث' : 'No artisans matched your search'}
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            {isRtl 
              ? 'يرجى تجربة البحث باسم آخر أو إزالة التصفية لاكتشاف كافة حرفيي المنصة.' 
              : 'Try relaxing your filters or search terms to browse our full artisan community.'}
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedRegion('all');
              setSelectedSpecialty('all');
              setVerifiedOnly(false);
            }}
            className="px-4 py-2 bg-natural-olive text-white text-xs font-bold rounded-xl shadow-xs hover:bg-[#16311d] transition-colors cursor-pointer"
          >
            {isRtl ? 'عرض جميع الحرفيين' : 'View All Artisans'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-start">
          {filteredArtisans.map((artisan) => {
            const isFollowed = followedArtisanIds.includes(artisan.uid);
            const artisanProducts = products.filter(p => p.artisanId === artisan.uid);
            const isCopied = copiedId === artisan.uid;

            return (
              <div 
                key={artisan.uid}
                className="bg-white rounded-3xl border border-natural-border/80 p-6 flex flex-col justify-between hover:shadow-md hover:border-natural-olive/30 transition-all duration-300 group text-start relative"
              >
                <div>
                  {/* Top Artisan Info Header */}
                  <div className="flex items-start gap-4">
                    <div className="relative flex-shrink-0">
                      <img 
                        src={artisan.profileImage || "/src/assets/images/saudi_fatimah_1791145287282.jpg"} 
                        alt={artisan.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-2xl object-cover border border-natural-border ring-2 ring-natural-olive/15"
                      />
                      {artisan.isVerified && (
                        <div 
                          className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-1 rounded-lg border-2 border-white shadow-2xs" 
                          title={isRtl ? 'حساب حرفي موثق معتمد' : 'Officially Verified Artisan'}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    <div className="flex-grow min-w-0 text-start">
                      <div className="flex items-center justify-between gap-1">
                        <h3 
                          onClick={() => onSelectArtisan(artisan)}
                          className="font-serif font-bold text-natural-dark text-base group-hover:text-natural-olive transition-colors truncate cursor-pointer hover:underline"
                        >
                          {artisan.name}
                        </h3>

                        {/* Quick Share Button */}
                        <button
                          onClick={(e) => handleShare(artisan, e)}
                          className="p-1.5 text-gray-400 hover:text-natural-dark hover:bg-natural-input/50 rounded-lg transition-colors cursor-pointer"
                          title={isRtl ? 'مشاركة ملف الحرفي' : 'Share Artisan'}
                        >
                          {isCopied ? (
                            <span className="text-[10px] text-emerald-600 font-bold">{isRtl ? 'تم النسخ!' : 'Copied!'}</span>
                          ) : (
                            <Share2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {artisan.location && (
                        <div className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5 text-start">
                          <MapPin className="w-3.5 h-3.5 text-natural-terracotta flex-shrink-0" />
                          <span className="truncate">{artisan.location}</span>
                        </div>
                      )}

                      {/* Rating & Product Count */}
                      <div className="flex items-center gap-3 text-xs mt-1.5 text-start">
                        <div className="flex items-center gap-1 font-bold text-natural-dark">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{artisan.rating ? artisan.rating.toFixed(1) : '5.0'}</span>
                          <span className="text-[10px] text-gray-400 font-normal">({artisan.reviewCount || 12})</span>
                        </div>
                        <span className="text-gray-300">•</span>
                        <div className="text-gray-500 text-xs">
                          {artisanProducts.length} {isRtl ? 'تحف معروضة' : 'pieces'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Specialties Pills */}
                  {artisan.specialties && artisan.specialties.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {artisan.specialties.map((spec, sidx) => (
                        <span 
                          key={sidx}
                          className="bg-natural-input/70 text-natural-dark text-[10px] font-bold px-2.5 py-1 rounded-lg border border-natural-border/40"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Bio Excerpt */}
                  {artisan.bio && (
                    <p className="text-xs text-gray-600 leading-relaxed mt-3 line-clamp-3 text-start font-light">
                      {artisan.bio}
                    </p>
                  )}

                  {/* Sample Artisan Creations Mini Strip */}
                  {artisanProducts.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-natural-input/80">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 block mb-2 text-start">
                        {isRtl ? 'أبرز إبداعات الحرفي:' : 'Signature Creations:'}
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {artisanProducts.slice(0, 3).map((prod) => (
                          <div 
                            key={prod.id}
                            onClick={() => onViewProduct(prod)}
                            className="bg-natural-input/30 hover:bg-natural-input/70 border border-natural-border/60 rounded-xl overflow-hidden cursor-pointer group/item transition-all"
                            title={prod.title}
                          >
                            <div className="aspect-square overflow-hidden bg-natural-input">
                              <img 
                                src={prod.imageUrl} 
                                alt={prod.title} 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-300"
                              />
                            </div>
                            <div className="p-1 text-center">
                              <span className="text-[9px] font-bold text-natural-terracotta block truncate">
                                {formatPrice(prod.price, lang)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Actions: Follow + Message + Profile */}
                <div className="mt-5 pt-4 border-t border-natural-border/70 flex items-center gap-2">
                  {onToggleFollowArtisan && (
                    <button
                      onClick={() => onToggleFollowArtisan(artisan.uid)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 border ${
                        isFollowed 
                          ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100' 
                          : 'bg-white border-natural-border text-natural-dark hover:bg-natural-input/40'
                      }`}
                    >
                      {isFollowed ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-rose-600" />
                          <span>{isRtl ? 'مُتابع' : 'Following'}</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5 text-natural-terracotta" />
                          <span>{isRtl ? 'متابعة' : 'Follow'}</span>
                        </>
                      )}
                    </button>
                  )}

                  {currentUser.uid !== artisan.uid && (
                    <button
                      onClick={() => onStartChat(artisan)}
                      className="p-2.5 bg-white border border-natural-border text-natural-dark hover:text-natural-olive hover:bg-natural-input/30 rounded-xl transition-all cursor-pointer"
                      title={isRtl ? 'محادثة واستفسار' : 'Message Artisan'}
                    >
                      <MessageSquare className="w-4 h-4 text-natural-olive" />
                    </button>
                  )}

                  <button
                    onClick={() => onSelectArtisan(artisan)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 bg-natural-olive hover:bg-[#16311d] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                  >
                    <span>{isRtl ? 'الملف التعريفي' : 'View Profile'}</span>
                    <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
