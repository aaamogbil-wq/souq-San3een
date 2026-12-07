import React, { useState, useEffect } from 'react';
import { UserProfile, Product, Review } from '../types';
import { 
  Star, MapPin, Award, ArrowLeft, Send, ShieldCheck, Heart, 
  Share2, UserPlus, UserCheck, Sparkles, Wrench, Package, MessageSquare, CheckCircle2 
} from 'lucide-react';
import { db } from '../firebase';
import { collection, query, where, getDocs, addDoc, doc, updateDoc } from 'firebase/firestore';
import { Language, t, formatPrice } from '../lib/translations';
import SocialShareButtons from './SocialShareButtons';

interface ArtisanProfileProps {
  artisan: UserProfile;
  products: Product[];
  onBack: () => void;
  onViewProduct: (product: Product) => void;
  onStartChat: (artisan: UserProfile) => void;
  followedArtisanIds?: string[];
  onToggleFollowArtisan?: (artisanId: string) => void;
  currentUser: UserProfile;
  lang?: Language;
}

export default function ArtisanProfile({
  artisan,
  products,
  onBack,
  onViewProduct,
  onStartChat,
  followedArtisanIds = [],
  onToggleFollowArtisan,
  currentUser,
  lang = 'en'
}: ArtisanProfileProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'story' | 'products' | 'workshop' | 'reviews'>('story');
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const isRtl = lang === 'ar';

  const isFollowed = followedArtisanIds.includes(artisan.uid);

  // Filter products for this specific artisan
  const artisanProducts = products.filter(p => p.artisanId === artisan.uid);

  useEffect(() => {
    fetchReviews();
  }, [artisan.uid]);

  const handleShareArtisan = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: artisan.name,
          text: `${artisan.name} - ${artisan.bio || ''}`,
          url: shareUrl
        });
        return;
      } catch (err) {
        // Fallback
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback(isRtl ? 'تم نسخ الرابط!' : 'Link copied!');
      setTimeout(() => setShareFeedback(null), 3000);
    } catch {
      setShareFeedback(isRtl ? 'تعذر النسخ' : 'Failed to copy');
      setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  const fetchReviews = async () => {
    try {
      const q = query(collection(db, 'reviews'), where('artisanId', '==', artisan.uid));
      const snap = await getDocs(q);
      const fetchedReviews: Review[] = [];
      snap.forEach(doc => {
        fetchedReviews.push({ id: doc.id, ...doc.data() } as Review);
      });
      
      // Sort reviews by date descending (safely using string compare)
      fetchedReviews.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setReviews(fetchedReviews.length > 0 ? fetchedReviews : []);
    } catch (error) {
      console.warn("Could not load reviews from Firestore, using mock reviews:", error);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingReview(true);
    const reviewData: Omit<Review, 'id'> = {
      reviewerId: currentUser.uid,
      reviewerName: currentUser.name,
      artisanId: artisan.uid,
      rating: newRating,
      comment: newComment,
      createdAt: new Date().toISOString()
    };

    try {
      // 1. Add review to Firestore
      const docRef = await addDoc(collection(db, 'reviews'), reviewData);
      
      // 2. Update local reviews state
      const createdReview: Review = { id: docRef.id, ...reviewData };
      const updatedReviews = [createdReview, ...reviews];
      setReviews(updatedReviews);

      // 3. Update artisan profile ratings in Firestore (Optional/Best effort)
      const currentReviewsCount = updatedReviews.length;
      const currentAverageRating = updatedReviews.reduce((sum, r) => sum + r.rating, 0) / currentReviewsCount;
      
      const profileRef = doc(db, 'profiles', artisan.uid);
      await updateDoc(profileRef, {
        rating: parseFloat(currentAverageRating.toFixed(1)),
        reviewCount: currentReviewsCount
      });

      // Update the active artisan prop (simulated locally)
      artisan.rating = parseFloat(currentAverageRating.toFixed(1));
      artisan.reviewCount = currentReviewsCount;

      setNewComment('');
      setNewRating(5);
    } catch (error) {
      console.error("Error adding review: ", error);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div id="artisan-profile-container" className="max-w-4xl mx-auto pb-24 text-start">
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-natural-sage hover:text-natural-olive mb-6 p-2 rounded-xl hover:bg-natural-input/30 transition-colors cursor-pointer text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('goBack', lang)}
      </button>

      {/* Profile Header with Cover Banner */}
      <div className="bg-white rounded-3xl border border-natural-border overflow-hidden shadow-xs mb-8">
        {/* Cover Banner */}
        <div className="h-44 md:h-52 bg-gradient-to-r from-[#1b3d26] via-[#244f33] to-[#1b3d26] relative overflow-hidden flex items-end p-6">
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#c9a84a_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <div className="relative z-10 flex items-center justify-between w-full">
            <span className="text-[10px] bg-[#c9a84a] text-black font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
              🇸🇦 {isRtl ? 'حرفي سعودي أصيل معتمد' : 'Certified Saudi Master Artisan'}
            </span>

            {shareFeedback && (
              <span className="text-xs bg-white text-emerald-800 font-bold px-3 py-1 rounded-full shadow-sm animate-fade-in">
                {shareFeedback}
              </span>
            )}
          </div>
        </div>

        {/* Profile Details Container */}
        <div className="p-6 md:p-8 pt-0 relative">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end justify-between -mt-16 md:-mt-20 mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
              <div className="relative">
                <img 
                  src={artisan.profileImage || "/src/assets/images/saudi_fatimah_1791145287282.jpg"} 
                  alt={artisan.name}
                  referrerPolicy="no-referrer"
                  className="w-28 h-28 md:w-36 md:h-36 rounded-3xl object-cover ring-4 ring-white shadow-xl bg-white"
                />
                {artisan.isVerified && (
                  <div className="absolute -bottom-2 -right-2 bg-emerald-600 text-white p-2 rounded-2xl shadow-md border-2 border-white" title={isRtl ? 'حساب حرفي موثق معتمد' : 'Officially Verified Artisan'}>
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight">
                    {artisan.name}
                  </h1>
                </div>

                <p className="text-gray-500 font-medium text-xs md:text-sm flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-natural-terracotta" />
                  <span>{artisan.location || (isRtl ? 'المملكة العربية السعودية' : 'Saudi Arabia')}</span>
                </p>

                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1 bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-lg border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{artisan.rating ? artisan.rating.toFixed(1) : '5.0'}</span>
                    <span className="text-gray-400 font-normal">({artisan.reviewCount || 0})</span>
                  </div>

                  <span className="text-gray-300">•</span>

                  <span className="text-gray-600 font-medium">
                    {artisanProducts.length} {isRtl ? 'تحف معروضة' : 'masterpieces'}
                  </span>

                  <span className="text-gray-300">•</span>

                  <span className="text-natural-olive font-bold">
                    {artisan.followersCount || 128} {isRtl ? 'متابع' : 'followers'}
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              {onToggleFollowArtisan && (
                <button
                  onClick={() => onToggleFollowArtisan(artisan.uid)}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95 border ${
                    isFollowed
                      ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                      : 'bg-white border-natural-border text-natural-sage hover:bg-natural-input/40'
                  }`}
                >
                  {isFollowed ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>{isRtl ? 'مُتابع' : 'Following'}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 text-natural-terracotta" />
                      <span>{isRtl ? 'متابعة الحرفي' : 'Follow Artisan'}</span>
                    </>
                  )}
                </button>
              )}

              <button
                onClick={handleShareArtisan}
                className="p-2.5 bg-white border border-natural-border hover:bg-natural-input/40 rounded-2xl text-natural-sage transition-all cursor-pointer shadow-2xs"
                title={isRtl ? 'مشاركة ملف الحرفي' : 'Share Artisan'}
              >
                <Share2 className="w-4 h-4 text-natural-terracotta" />
              </button>

              {currentUser.uid !== artisan.uid && (
                <button
                  id={`message-artisan-btn-${artisan.uid}`}
                  onClick={() => onStartChat(artisan)}
                  className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1b3d26] text-white hover:bg-[#244f33] rounded-2xl font-bold text-xs transition-all duration-200 active:scale-95 shadow-xs cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t('askArtisan', lang)}</span>
                </button>
              )}
            </div>
          </div>

          {/* Specialties Tags */}
          {artisan.specialties && artisan.specialties.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-natural-border/60">
              {artisan.specialties.map((spec, idx) => (
                <span key={idx} className="text-xs text-natural-sage bg-natural-input/40 border border-natural-border/70 px-3 py-1 rounded-xl font-medium">
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Profile Tabs Navigation */}
        <div className="border-t border-natural-border bg-gray-50/70 px-6 flex gap-2 overflow-x-auto scrollbar-none text-xs font-bold">
          <button
            onClick={() => setActiveTab('story')}
            className={`py-3.5 px-4 border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'story'
                ? 'border-[#1b3d26] text-[#1b3d26]'
                : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-natural-terracotta" />
            <span>{isRtl ? 'القصة ومسيرة الإلهام' : 'Story & Inspiration'}</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`py-3.5 px-4 border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'products'
                ? 'border-[#1b3d26] text-[#1b3d26]'
                : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>{isRtl ? `معروضات الحرفي (${artisanProducts.length})` : `Artisan Creations (${artisanProducts.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('workshop')}
            className={`py-3.5 px-4 border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'workshop'
                ? 'border-[#1b3d26] text-[#1b3d26]'
                : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <Wrench className="w-3.5 h-3.5 text-natural-terracotta" />
            <span>{isRtl ? 'كواليس الورشة والصنع' : 'Workshop & Materials'}</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`py-3.5 px-4 border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'reviews'
                ? 'border-[#1b3d26] text-[#1b3d26]'
                : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>{isRtl ? `آراء المقتنين (${reviews.length})` : `Collector Reviews (${reviews.length})`}</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {activeTab === 'workshop' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-natural-border shadow-xs space-y-8 text-start animate-fade-in">
            {/* Workshop Overview & Banner */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-extrabold tracking-wider bg-natural-olive/15 text-natural-olive px-3 py-1 rounded-full uppercase border border-natural-olive/20">
                  🇸🇦 {isRtl ? 'استوديو وورشة العمل الحرفية' : 'Authentic Artisan Workshop'}
                </span>
              </div>
              <h3 className="text-xl font-serif font-bold text-natural-sage tracking-tight">
                {isRtl ? `كواليس الصنع وأسرار الحرفة مع ${artisan.name}` : `Inside the Studio & Crafting Journey with ${artisan.name}`}
              </h3>
              <p className="text-sm text-gray-600 font-light mt-1 max-w-2xl leading-relaxed">
                {isRtl 
                  ? 'تعرّف على مساحة العمل والأدوات التكيفية والخامات الطبيعية التي تحول المواد الخام التراثية إلى تحف فنية متفردة تعكس ثقافة المملكة.'
                  : 'Explore the workspace, adaptive tools, and raw native materials that transform centuries of Saudi craft tradition into living heirlooms.'}
              </p>
            </div>

            {/* Workshop Feature Photography */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-natural-border shadow-xs group">
                <img 
                  src={
                    artisan.uid === 'artisan_elena' 
                      ? '/src/assets/images/workshop_pottery_1791234974477.jpg'
                      : artisan.uid === 'artisan_tariq'
                      ? '/src/assets/images/workshop_woodcraft_1791234984740.jpg'
                      : artisan.uid === 'artisan_hasan'
                      ? '/src/assets/images/workshop_palm_khous_1791235003431.jpg'
                      : '/src/assets/images/workshop_sadu_loom_1791234993946.jpg'
                  }
                  alt={artisan.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-4">
                  <span className="text-xs text-white font-bold">
                    {isRtl ? 'بيئة العمل والورشة التراثية' : 'Traditional Studio Environment'}
                  </span>
                </div>
              </div>

              <div className="bg-natural-input/30 border border-natural-border rounded-2xl p-5 flex flex-col justify-between text-start">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs uppercase tracking-wider font-extrabold text-natural-terracotta mb-1 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5" />
                      <span>{isRtl ? 'الأدوات التكيفية والعتاد الحرفي' : 'Adaptive Hand Tools & Gear'}</span>
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed font-light">
                      {artisan.uid === 'artisan_elena' && (isRtl ? 'عجلة فخار كهربائية مخصصة بمقبض يدوي تكيفي، أزاميل تشكيل طينية، وأفران حرق عالية الحرارة.' : 'Custom hand-throttle electric pottery wheel, stainless trimming tools, and ceramic kilns.')}
                      {artisan.uid === 'artisan_liam' && (isRtl ? 'إبر خشبية عضوية ملساء، عدّادات غرز بارزة بحروف برايل، ونول أرضي متنقل.' : 'Smooth wooden sensory knitting needles, tactile Braille-notched stitch guides, and portable loom.')}
                      {artisan.uid === 'artisan_tariq' && (isRtl ? 'أزاميل حفر يابانية مقوسة، فؤوس نحت مريحة ومعدلة لتخفيف إجهاد المفاصل، ومبارد تنعيم حريرية.' : 'Curved gouge chisels, lightweight carving adzes adapted for joint comfort, and fine finishing rasps.')}
                      {artisan.uid === 'artisan_sadu' && (isRtl ? 'نول أرضي بدوي مزود بروافع خشبية لتخفيف الجهد العضلي، ومغزل يدوي حجري موروث.' : 'Traditional Bedouin ground loom with tension levers and ancestral stone spindle.')}
                      {artisan.uid === 'artisan_hasan' && (isRtl ? 'مخارز نحاسية دقيقة، سكاكين تشذيب خوص رقيقة، وأحواض ترطيب ألياف النخيل الطبيعية.' : 'Fine brass plaiting awls, palm frond splitting blades, and herbal soaking basins.')}
                      {artisan.uid === 'artisan_chloe' && (isRtl ? 'فرش شعر سنجاب يدوية، مساطر هندسية دقيقة، وألواح خشب عرعر طبيعية.' : 'Handmade squirrel-hair wash brushes, precision geometric rulers, and native Juniper boards.')}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs uppercase tracking-wider font-extrabold text-natural-olive mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isRtl ? 'الخامات الطبيعية والمصادر المحلية' : 'Native Natural Materials'}</span>
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed font-light">
                      {artisan.uid === 'artisan_elena' && (isRtl ? 'طين حائل والأحساء الرسوبي الطبيعي، طلاءات السيليكا الآمنة غذائياً، وماء نقي.' : 'Natural sedimentary red clay from Hail & Al-Ahsa, food-safe silica glazes.')}
                      {artisan.uid === 'artisan_liam' && (isRtl ? 'صوف النعيم والنجدي الطبيعي، كشمير نقي، وأصباغ الرمان والعرفج الطبيعية.' : '100% natural Saudi Naeemi sheep wool, pure cashmere, and desert pomegranate dyes.')}
                      {artisan.uid === 'artisan_tariq' && (isRtl ? 'أخشاب السدر والزيتون والأثل المستصلحة محلياً، شمع عسل طبيعي وزيت بذور الكتان.' : 'Reclaimed native Sidr and olive wood from Al-Ahsa, organic beeswax polish.')}
                      {artisan.uid === 'artisan_sadu' && (isRtl ? 'صوف النعيم، وبر الإبل، شعر الماعز، أصباغ نباتات الرمث والشيح التراثية.' : 'Pure desert camel hair, sheep wool, and wild desert herbal dyes.')}
                      {artisan.uid === 'artisan_hasan' && (isRtl ? 'سعف نخلة الإخلاص الحساوية، الخوص الأبيض المجدول، وخيوط قطنية عضوية.' : 'Fresh Khalas date palm fronds from historic Al-Ahsa groves, natural cotton cord.')}
                      {artisan.uid === 'artisan_chloe' && (isRtl ? 'أصباغ ترابية مستخلصة من صخور عسير (النيلة، الكركم، الفحم الأسود)، ورق قطني فاخر.' : 'Mineral stone pigments from Asir mountains (Indigo, turmeric, limestone), heavy cotton stock.')}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-natural-border/70 flex items-center justify-between text-[11px] text-gray-500">
                  <span className="flex items-center gap-1 font-bold text-natural-dark">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isRtl ? 'ورشة فنية مرخصة وموثقة' : 'Licensed Artisan Studio'}</span>
                  </span>
                  <span>{artisan.location}</span>
                </div>
              </div>
            </div>

            {/* Step-by-Step Crafting Process */}
            <div className="space-y-4 text-start">
              <h4 className="font-serif font-bold text-natural-sage text-base">
                {isRtl ? 'مراحل الصنع والإنتاج اليدوي المتقن' : 'Meticulous Step-by-Step Crafting Process'}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-2 text-start shadow-2xs">
                  <div className="w-7 h-7 rounded-xl bg-natural-olive/15 text-natural-olive font-extrabold text-xs flex items-center justify-center">
                    01
                  </div>
                  <h5 className="font-bold text-natural-dark text-xs">
                    {isRtl ? 'انتقاء الخامات وإعدادها' : 'Harvesting & Preparing Raw Elements'}
                  </h5>
                  <p className="text-[11px] text-gray-500 leading-relaxed font-light">
                    {isRtl 
                      ? 'فرز المواد الطبيعية، تنقيتها، نقع الألياف أو تليين الطين أو ضبط رطوبة الخشب لضمان متانة القطعة لعشرات السنين.' 
                      : 'Selecting native raw materials, purifying clay, sorting wool fibers or balancing wood moisture for lasting endurance.'}
                  </p>
                </div>

                <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-2 text-start shadow-2xs">
                  <div className="w-7 h-7 rounded-xl bg-natural-terracotta/15 text-natural-terracotta font-extrabold text-xs flex items-center justify-center">
                    02
                  </div>
                  <h5 className="font-bold text-natural-dark text-xs">
                    {isRtl ? 'التشكيل والنسج/النحت اليدوي' : 'Hand Shaping, Weaving & Sculpting'}
                  </h5>
                  <p className="text-[11px] text-gray-500 leading-relaxed font-light">
                    {isRtl 
                      ? 'مرحلة الصنعة الدقيقة التي تتطلب ساعات من التركيز والصبر لبناء التكوين والزخارف الهندسية المميزة لكل حرفة.' 
                      : 'Intricate manual labor shaping the geometric patterns, curves, and textures with dedicated sensory focus.'}
                  </p>
                </div>

                <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-2 text-start shadow-2xs">
                  <div className="w-7 h-7 rounded-xl bg-[#c9a84a]/25 text-amber-900 font-extrabold text-xs flex items-center justify-center">
                    03
                  </div>
                  <h5 className="font-bold text-natural-dark text-xs">
                    {isRtl ? 'المعالجة، التلميع والفحص' : 'Curing, Natural Polish & Inspection'}
                  </h5>
                  <p className="text-[11px] text-gray-500 leading-relaxed font-light">
                    {isRtl 
                      ? 'التجفيف الطبيعي أو الحرق المتقن، يلي ذلك التلميع بزيوت النخيل أو شمع العسل والتأكد من استيفاء معايير الجودة التراثية.' 
                      : 'Ambient curing or kiln firing, followed by organic beeswax/oil finishing and heritage quality verification.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'story' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-natural-border leading-relaxed text-natural-dark text-start">
            <h3 className="text-lg font-serif font-bold text-natural-sage mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-natural-terracotta" />
              {isRtl ? 'صناعة وإبداع يتجاوز الحدود' : 'Crafting Beyond Boundaries'}
            </h3>
            <p className="text-sm md:text-base text-gray-600 mb-6 font-light whitespace-pre-line">
              {artisan.bio}
            </p>
            <div className="border-t border-natural-border pt-6">
              <h4 className="font-serif font-bold text-natural-sage mb-2.5 text-sm uppercase tracking-wider">{t('myStoryAdaptive', lang)}</h4>
              <p className="text-sm md:text-base text-gray-600 italic">
                "{artisan.disabilityStory}"
              </p>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {artisanProducts.length === 0 ? (
              <div className="col-span-full py-12 text-center text-gray-400">
                {isRtl ? 'لم يتم إضافة أي منتجات بعد.' : 'No products listed yet.'}
              </div>
            ) : (
              artisanProducts.map(product => (
                <div 
                  key={product.id}
                  onClick={() => onViewProduct(product)}
                  className="bg-white border border-natural-border rounded-2xl overflow-hidden shadow-xs hover:shadow-sm cursor-pointer group transition-all text-start"
                >
                  <div className="aspect-square bg-natural-input overflow-hidden relative">
                    <img 
                      src={product.imageUrl} 
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3">
                    <h4 className="font-bold text-xs text-natural-sage truncate">{product.title}</h4>
                    <span className="text-sm font-extrabold text-natural-terracotta mt-1 block">{formatPrice(product.price, lang)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {/* Write a Review */}
            {currentUser.uid !== artisan.uid && (
              <form onSubmit={handleAddReview} className="bg-white rounded-3xl border border-natural-border p-6 shadow-xs text-start">
                <h3 className="font-serif font-bold text-natural-sage mb-4">{isRtl ? 'اكتب تقييماً معبراً' : 'Write a Review'}</h3>
                <div className="flex items-center gap-1.5 mb-4">
                  <span className="text-sm text-gray-500 font-medium">{isRtl ? 'التقييم:' : 'Rating:'}</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="cursor-pointer text-natural-olive"
                    >
                      <Star className={`w-6 h-6 ${newRating >= star ? 'fill-natural-olive text-natural-olive' : 'text-gray-200'}`} />
                    </button>
                  ))}
                </div>
                <div className="mb-4">
                  <textarea
                    rows={3}
                    required
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder={isRtl ? 'صف تجربة شرائك وجودة القطعة المصنوعة يدوياً...' : 'Describe your purchase experience and the product quality...'}
                    className="w-full bg-natural-input/50 text-natural-dark border border-natural-border rounded-2xl px-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-natural-olive focus:bg-white transition-all text-start"
                  />
                </div>
                <button
                  id="submit-review-btn"
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-5 py-2.5 bg-natural-sage text-white hover:bg-natural-olive font-semibold text-sm rounded-xl flex items-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {isSubmittingReview ? (isRtl ? 'جاري الإرسال...' : 'Submitting...') : (isRtl ? 'إرسال التقييم' : 'Submit Review')}
                </button>
              </form>
            )}

            {/* Review List */}
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center py-12 text-gray-400 text-sm">
                  {isRtl ? 'كن أول من يكتب تقييماً لهذا الحرفي المبدع!' : 'Be the first to review this artisan!'}
                </div>
              ) : (
                reviews.map(review => (
                  <div key={review.id} className="bg-white rounded-2xl border border-natural-border p-5 shadow-xs text-start">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div>
                        <span className="font-bold text-natural-sage text-sm">{review.reviewerName}</span>
                        <span className="text-[10px] text-gray-400 ml-2 mr-2">
                          {new Date(review.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 text-natural-olive">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star 
                            key={star} 
                            className={`w-3.5 h-3.5 ${review.rating >= star ? 'fill-natural-olive text-natural-olive' : 'text-gray-200'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 font-light leading-relaxed">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
