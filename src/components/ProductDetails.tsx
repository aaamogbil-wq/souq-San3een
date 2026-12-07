import React, { useState, useEffect } from 'react';
import { Product, UserProfile, Review } from '../types';
import { 
  Star, ShoppingBag, ShieldCheck, Truck, RefreshCw, Send, BookOpen, 
  MessageSquare, AlertCircle, Sparkles, CheckCircle, Share2, Heart, 
  MapPin, Award, Play, ZoomIn, Check, Info, ArrowLeft, ArrowRight, UserCheck 
} from 'lucide-react';
import { Language, t, translateCategory, formatPrice, USER_AVATARS } from '../lib/translations';
import { db } from '../firebase';
import { collection, query, where, getDocs, doc, setDoc, updateDoc } from 'firebase/firestore';
import SocialShareButtons from './SocialShareButtons';
import VideoModal from './VideoModal';

interface ProductDetailsProps {
  product: Product;
  artisan: UserProfile | undefined;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow?: (product: Product, quantity: number) => void;
  onStartChat: (artisan: UserProfile, initialMessage?: string) => void;
  onViewArtisan: (artisan: UserProfile) => void;
  onToggleFavorite?: (product: Product) => void;
  isFavorite?: boolean;
  currentUser: UserProfile;
  lang?: Language;
  allProducts?: Product[];
  recentlyViewed?: Product[];
  onViewProduct?: (product: Product) => void;
}

export default function ProductDetails({
  product,
  artisan,
  onBack,
  onAddToCart,
  onBuyNow,
  onStartChat,
  onViewArtisan,
  onToggleFavorite,
  isFavorite = false,
  currentUser,
  lang = 'en',
  allProducts = [],
  recentlyViewed = [],
  onViewProduct
}: ProductDetailsProps) {
  const [quantity, setQuantity] = useState<number>(1);
  const [inquiryText, setInquiryText] = useState<string>('');
  const [addedToCartToast, setAddedToCartToast] = useState<boolean>(false);
  const [addGiftPackaging, setAddGiftPackaging] = useState<boolean>(false);
  const [giftNoteMessage, setGiftNoteMessage] = useState<string>('');
  const isRtl = lang === 'ar';

  const [displayProductRating, setDisplayProductRating] = useState<number>(product.rating);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(true);
  const [isVerifiedBuyer, setIsVerifiedBuyer] = useState<boolean>(false);
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  
  // Gallery & Video states
  const galleryImages = [product.imageUrl, ...(product.gallery || [])];
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [showVideoModal, setShowVideoModal] = useState<boolean>(false);

  // Review form state
  const [formRating, setFormRating] = useState<number>(5);
  const [formComment, setFormComment] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    setDisplayProductRating(product.rating);
    setFormSuccess(false);
    setFormComment('');
    setFormRating(5);
  }, [product.id, product.rating]);

  useEffect(() => {
    const fetchReviewsAndVerification = async () => {
      setLoadingReviews(true);
      try {
        // 1. Fetch reviews for this product
        const reviewsQuery = query(
          collection(db, 'reviews'),
          where('productId', '==', product.id)
        );
        const reviewsSnap = await getDocs(reviewsQuery);
        const fetchedReviews: Review[] = [];
        reviewsSnap.forEach(doc => {
          fetchedReviews.push({ id: doc.id, ...doc.data() } as Review);
        });
        
        // Sort reviews by date descending
        fetchedReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        // If Firestore fetched reviews is empty, try to match seeded ones locally or from Fallbacks
        if (fetchedReviews.length === 0) {
          const fallbackReviews = [
            {
              id: "rev_1",
              reviewerId: "user_buyer_1",
              reviewerName: "Sarah Al-Mogbil",
              artisanId: "artisan_elena",
              productId: "prod_mug_1",
              rating: 5,
              comment: "The Red Sea Wave mug is absolutely gorgeous and the handle is so robust and stable! You can feel the craftsmanship in the clay. Highly recommend!",
              createdAt: new Date().toISOString()
            },
            {
              id: "rev_2",
              reviewerId: "user_buyer_2",
              reviewerName: "Faisal Al-Sudairi",
              artisanId: "artisan_liam",
              productId: "prod_blanket_1",
              rating: 5,
              comment: "Abdulrahman's chunky Merino throw blanket is a masterpiece. It provides the perfect sensory weight, helping me sleep so much better. Worth every penny.",
              createdAt: new Date().toISOString()
            },
            {
              id: "rev_3",
              reviewerId: "user_buyer_3",
              reviewerName: "Nouf Al-Harbi",
              artisanId: "artisan_tariq",
              productId: "prod_board_1",
              rating: 5,
              comment: "The olive wood spoons are carved with such grace. Perfectly balanced and silky smooth. Tariq is an exceptional carver.",
              createdAt: new Date().toISOString()
            }
          ];
          const matched = fallbackReviews.filter(r => r.productId === product.id);
          if (matched.length > 0) {
            fetchedReviews.push(...matched);
          }
        }

        setReviews(fetchedReviews);

        if (fetchedReviews.length > 0) {
          const totalRating = fetchedReviews.reduce((sum, r) => sum + r.rating, 0);
          setDisplayProductRating(totalRating / fetchedReviews.length);
        }

        // 2. Check if current user is a verified buyer of this product
        if (currentUser && currentUser.uid) {
          let hasPurchased = false;

          // Check localStorage as a primary fallback (instant update & works offline)
          const localOrders = localStorage.getItem('local_orders');
          if (localOrders) {
            try {
              const parsed = JSON.parse(localOrders);
              if (Array.isArray(parsed)) {
                const hasLocalPurchase = parsed.some((order: any) => 
                  order.buyerId === currentUser.uid && 
                  order.items && 
                  order.items.some((item: any) => item.product.id === product.id)
                );
                if (hasLocalPurchase) {
                  hasPurchased = true;
                }
              }
            } catch (e) {
              console.warn(e);
            }
          }

          if (!hasPurchased) {
            // Check Firestore orders
            const ordersQuery = query(
              collection(db, 'orders'),
              where('buyerId', '==', currentUser.uid)
            );
            const ordersSnap = await getDocs(ordersQuery);
            ordersSnap.forEach(doc => {
              const orderData = doc.data();
              if (orderData.items && Array.isArray(orderData.items)) {
                const containsProduct = orderData.items.some((item: any) => item.product.id === product.id);
                if (containsProduct) {
                  hasPurchased = true;
                }
              }
            });
          }

          setIsVerifiedBuyer(hasPurchased);
        }
      } catch (err) {
        console.warn("Error fetching reviews/orders from Firestore:", err);
        // Local state fallbacks if database read fails or offline
        const localReviews = localStorage.getItem(`reviews_${product.id}`);
        if (localReviews) {
          try {
            const parsed = JSON.parse(localReviews);
            setReviews(parsed);
            if (parsed.length > 0) {
              const totalRating = parsed.reduce((sum: number, r: any) => sum + r.rating, 0);
              setDisplayProductRating(totalRating / parsed.length);
            }
          } catch (e) {}
        }
      } finally {
        setLoadingReviews(false);
      }
    };

    fetchReviewsAndVerification();
  }, [product.id, currentUser]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formComment.trim()) {
      setFormError(isRtl ? 'الرجاء كتابة تعليق' : 'Please enter a review comment');
      return;
    }

    setSubmittingReview(true);
    setFormError(null);

    const newReview: Review = {
      id: 'rev_' + Math.floor(100000 + Math.random() * 900000),
      reviewerId: currentUser.uid,
      reviewerName: currentUser.name,
      artisanId: product.artisanId,
      productId: product.id,
      rating: formRating,
      comment: formComment,
      createdAt: new Date().toISOString()
    };

    try {
      // 1. Save review to Firestore
      await setDoc(doc(db, 'reviews', newReview.id), newReview);

      // 2. Fetch all reviews for this product to recalculate the rating
      const reviewsQuery = query(
        collection(db, 'reviews'),
        where('productId', '==', product.id)
      );
      const reviewsSnap = await getDocs(reviewsQuery);
      const fetchedReviews: Review[] = [];
      reviewsSnap.forEach(doc => {
        fetchedReviews.push({ id: doc.id, ...doc.data() } as Review);
      });

      if (!fetchedReviews.some(r => r.id === newReview.id)) {
        fetchedReviews.push(newReview);
      }

      const totalRating = fetchedReviews.reduce((sum, r) => sum + r.rating, 0);
      const newAvgRating = fetchedReviews.length > 0 ? Number((totalRating / fetchedReviews.length).toFixed(1)) : formRating;

      // 3. Update product rating in Firestore
      const productRef = doc(db, 'products', product.id);
      await updateDoc(productRef, {
        rating: newAvgRating
      });

      // 4. Update local state
      setReviews(fetchedReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setDisplayProductRating(newAvgRating);
      setFormSuccess(true);
      setFormComment('');
      
      // Save local fallback
      localStorage.setItem(`reviews_${product.id}`, JSON.stringify(fetchedReviews));
    } catch (err) {
      console.warn("Could not save to Firestore, trying local storage fallback", err);
      // Local storage fallback for review submission
      try {
        const localReviewsKey = `reviews_${product.id}`;
        const existingLocalStr = localStorage.getItem(localReviewsKey) || '[]';
        const existingLocal = JSON.parse(existingLocalStr);
        existingLocal.push(newReview);
        localStorage.setItem(localReviewsKey, JSON.stringify(existingLocal));
        
        // Recalculate
        const totalRating = existingLocal.reduce((sum: number, r: any) => sum + r.rating, 0);
        const newAvg = existingLocal.length > 0 ? totalRating / existingLocal.length : formRating;
        
        setReviews(existingLocal.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        setDisplayProductRating(newAvg);
        setFormSuccess(true);
        setFormComment('');
      } catch (localErr) {
        setFormError(isRtl ? 'حدث خطأ أثناء إرسال التقييم' : 'Error sending review');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryText.trim() || !artisan) return;
    onStartChat(artisan, inquiryText);
    setInquiryText('');
  };

  const handleShare = async () => {
    // Generate a deep link query parameter ?product=productId
    const shareUrl = `${window.location.origin}${window.location.pathname}?product=${product.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: isRtl 
            ? `شاهد هذا المنتج الفريد من نوعه: ${product.title}` 
            : `Check out this unique handcrafted piece: ${product.title}`,
          url: shareUrl,
        });
        setShareFeedback(isRtl ? 'تمت المشاركة!' : 'Shared successfully!');
        setTimeout(() => setShareFeedback(null), 3000);
        return;
      } catch (err: any) {
        // If the user cancelled the share menu or it was blocked by iframe constraints, we fall back to clipboard
        console.warn("navigator.share failed, falling back to copy:", err);
      }
    }

    // Fallback: Clipboard copy
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback(isRtl ? 'تم نسخ الرابط!' : 'Link copied!');
      setTimeout(() => setShareFeedback(null), 3000);
    } catch (copyErr) {
      console.warn("Failed to copy link to clipboard:", copyErr);
      setShareFeedback(isRtl ? 'عذرًا، تعذر نسخ الرابط' : 'Failed to copy link');
      setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
    setAddedToCartToast(true);
    setTimeout(() => setAddedToCartToast(false), 3500);
  };

  // Delivery calculation (2-4 business days)
  const deliveryStartDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  const deliveryEndDate = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  
  // Real-time live viewing social proof
  const liveBrowsersCount = 9 + (product.title.length % 8);

  // Cross-sell items from same artisan and similar categories
  const otherArtisanProducts = (allProducts || []).filter(p => p.artisanId === product.artisanId && p.id !== product.id).slice(0, 3);
  const relatedCraftProducts = (allProducts || []).filter(p => p.id !== product.id && p.artisanId !== product.artisanId && (p.category === product.category || p.isHeritage)).slice(0, 3);
  const filteredRecentlyViewed = (recentlyViewed || []).filter(p => p.id !== product.id).slice(0, 4);

  return (
    <div id="product-details-container" className="max-w-5xl mx-auto pb-24 text-start">
      {/* Back link */}
      <button 
        onClick={onBack}
        className="text-natural-sage hover:text-natural-olive mb-6 flex items-center gap-1.5 text-sm font-semibold cursor-pointer py-1.5"
      >
        {isRtl ? '←' : '←'} {t('goBack', lang)}
      </button>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
        {/* Left Side: Image Gallery & Artisan Highlights */}
        <div className="md:col-span-6 space-y-4">
          {/* Main Photo Container */}
          <div className="bg-white rounded-3xl border border-natural-border overflow-hidden shadow-xs relative">
            <div 
              className={`aspect-square w-full relative group cursor-zoom-in ${isZoomed ? 'scale-125 transition-transform duration-300' : ''}`}
              onClick={() => setIsZoomed(!isZoomed)}
            >
              <img 
                src={galleryImages[activeImageIndex] || product.imageUrl} 
                alt={product.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {product.isHeritage && (
                <div className={`absolute top-4 ${isRtl ? 'right-4' : 'left-4'} bg-[#1b3d26]/90 backdrop-blur-md text-[#c9a84a] text-xs font-black px-3 py-1.5 rounded-full border border-[#c9a84a]/40 shadow-sm flex items-center gap-1.5 z-10`}>
                  <span>🇸🇦</span>
                  <span>{product.heritageCraftType || (isRtl ? 'صناعة تراثية سعودية' : 'Saudi Heritage Craft')}</span>
                </div>
              )}

              {/* Zoom hint badge */}
              <div className={`absolute bottom-4 ${isRtl ? 'left-4' : 'right-4'} bg-black/50 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10`}>
                <ZoomIn className="w-3 h-3 text-[#c9a84a]" />
                <span>{isRtl ? (isZoomed ? 'تصغير' : 'انقر للتكبير') : (isZoomed ? 'Reset' : 'Click to zoom')}</span>
              </div>
            </div>

            {/* Video Action Button ("See How It's Made") */}
            <div className="p-3 bg-natural-input/20 border-t border-natural-border flex items-center justify-between">
              <button
                onClick={() => setShowVideoModal(true)}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#1b3d26] hover:text-[#244f33] transition-colors cursor-pointer group"
              >
                <span className="w-6 h-6 rounded-full bg-[#1b3d26] text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </span>
                <span>{isRtl ? 'شاهد كيف صُنعت في الورشة' : 'See How It\'s Made in Studio'}</span>
              </button>

              <span className="text-[11px] text-gray-500 font-medium">
                {isRtl ? '١٠٠٪ صناعة يدوية موثقة' : '100% Verified Handmade'}
              </span>
            </div>
          </div>

          {/* Thumbnail Strip (if multiple photos) */}
          {galleryImages.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveImageIndex(idx);
                    setIsZoomed(false);
                  }}
                  className={`w-16 h-16 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer flex-shrink-0 ${
                    activeImageIndex === idx ? 'border-[#1b3d26] ring-2 ring-[#1b3d26]/20' : 'border-natural-border hover:border-gray-400'
                  }`}
                >
                  <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Dedicated Artisan Profile Card ("Made by [Artisan]") */}
          {artisan && (
            <div className="bg-white border border-natural-border rounded-3xl p-5 shadow-xs flex items-center justify-between gap-4 text-start">
              <div className="flex items-center gap-3.5 min-w-0">
                <img 
                  src={artisan.profileImage}
                  alt={artisan.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-2xl object-cover border border-natural-border ring-2 ring-natural-olive/20 flex-shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">
                    {isRtl ? 'صُنع بأيدي الحرفي' : 'Masterfully Crafted By'}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <h4 className="font-serif font-bold text-natural-sage text-sm truncate">
                      {artisan.name}
                    </h4>
                    {artisan.isVerified && (
                      <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md border border-emerald-100 flex-shrink-0">
                        <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" />
                        <span>{isRtl ? 'موثق' : 'Verified'}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                    <span className="flex items-center gap-0.5 text-amber-700 font-bold">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{artisan.rating || 5.0}</span>
                    </span>
                    <span>•</span>
                    <span className="truncate">{artisan.location}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onViewArtisan(artisan)}
                className="px-3.5 py-2 border border-natural-border text-natural-sage hover:bg-natural-input/30 text-xs font-bold rounded-xl transition-all cursor-pointer flex-shrink-0 active:scale-95"
              >
                {isRtl ? 'زيارة الورشة' : 'View Profile'}
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Info & Purchase */}
        <div className="md:col-span-6 flex flex-col space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="bg-natural-olive/15 text-natural-olive text-[10px] font-bold tracking-wider uppercase px-3 py-1 rounded-full border border-natural-olive/20">
                {translateCategory(product.category, lang)}
              </span>

              <div className="flex items-center gap-2">
                {shareFeedback && (
                  <span className="text-[11px] bg-emerald-50 text-emerald-800 font-bold px-2 py-1 rounded-lg border border-emerald-100 animate-fade-in">
                    {shareFeedback}
                  </span>
                )}
                {onToggleFavorite && (
                  <button
                    id="favorite-product-btn"
                    onClick={() => onToggleFavorite(product)}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer active:scale-95 border ${
                      isFavorite
                        ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100/80'
                        : 'bg-white border-natural-border text-natural-sage hover:text-white hover:bg-natural-sage hover:shadow-xs'
                    }`}
                    title={isFavorite ? t('removeFromFavorites', lang) : t('addToFavorites', lang)}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-natural-terracotta'}`} />
                    <span>{isFavorite ? (isRtl ? 'مفضلة' : 'Favorited') : (isRtl ? 'مفضلة' : 'Favorite')}</span>
                  </button>
                )}
                <button
                  id="share-product-btn"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 text-xs text-natural-sage hover:text-white hover:bg-natural-sage font-bold bg-white hover:shadow-xs border border-natural-border px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer active:scale-95"
                  title={isRtl ? 'مشاركة هذا المنتج مع الآخرين' : 'Share this product with others'}
                >
                  <Share2 className="w-3.5 h-3.5 text-natural-terracotta" />
                  <span>{isRtl ? 'مشاركة' : 'Share'}</span>
                </button>
              </div>
            </div>
            
            {product.isHeritage && (
              <div className="mt-3 p-3 bg-gradient-to-r from-amber-50 to-emerald-50/60 border border-amber-200/80 rounded-2xl flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🇸🇦</span>
                  <div>
                    <span className="text-xs font-bold text-natural-sage block">
                      {isRtl ? 'صناعة تراثية سعودية أصيلة' : 'Authentic Saudi Traditional Heritage Craft'}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
                      {product.heritageRegion && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#c9a84a]" />
                          <span>{product.heritageRegion}</span>
                        </span>
                      )}
                      {product.heritageCraftType && (
                        <span>• {product.heritageCraftType}</span>
                      )}
                    </div>
                  </div>
                </div>

                {product.unescoRecognized && (
                  <span className="inline-flex items-center gap-1 bg-[#1b3d26] text-[#c9a84a] text-[10px] font-extrabold px-2.5 py-1 rounded-full border border-[#c9a84a]/40 shadow-2xs">
                    <Award className="w-3 h-3 text-[#c9a84a]" />
                    <span>{isRtl ? 'مسجلة في قائمة اليونسكو' : 'UNESCO Intangible Heritage'}</span>
                  </span>
                )}
              </div>
            )}

            <h1 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight mt-3 mb-2 leading-tight">
              {product.title}
            </h1>

            <div className="flex items-center gap-4 text-sm mt-1">
              <div className="flex items-center gap-1 text-natural-olive font-semibold">
                <Star className="w-4 h-4 fill-natural-olive text-natural-olive" />
                <span>{displayProductRating.toFixed(1)}</span>
                <span className="text-xs text-gray-400 font-normal">({reviews.length} {isRtl ? 'تقييم موثق' : 'reviews'})</span>
              </div>
              <div className="w-1 h-1 bg-natural-border rounded-full"></div>
              <span className="text-xs text-gray-500 font-medium">
                {product.heritageRegion || (artisan ? artisan.location : (isRtl ? 'المملكة العربية السعودية' : 'Saudi Arabia'))}
              </span>
            </div>

            {/* Prominent "Made by [Artisan]" Link Block */}
            {artisan && (
              <div 
                onClick={() => onViewArtisan(artisan)}
                className="mt-3.5 p-3.5 bg-natural-input/35 hover:bg-natural-input/70 border border-natural-border rounded-2xl flex items-center justify-between gap-3 cursor-pointer group transition-all text-start"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={artisan.profileImage || "/src/assets/images/saudi_fatimah_1791145287282.jpg"}
                    alt={artisan.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-natural-border shadow-2xs group-hover:scale-105 transition-transform flex-shrink-0"
                  />
                  <div className="min-w-0 text-start">
                    <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider block">
                      {isRtl ? 'صُنع بأنامل الحرفي' : 'Made by Master Artisan'}
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="font-serif font-bold text-natural-dark text-sm group-hover:text-natural-olive transition-colors truncate">
                        {artisan.name}
                      </span>
                      {artisan.isVerified && (
                        <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md border border-emerald-200/60 flex-shrink-0">
                          <ShieldCheck className="w-2.5 h-2.5 text-emerald-700" />
                          <span>{isRtl ? 'موثق' : 'Verified'}</span>
                        </span>
                      )}
                    </div>
                    {artisan.location && (
                      <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-natural-terracotta" />
                        <span className="truncate">{artisan.location}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-bold text-natural-olive group-hover:underline flex-shrink-0">
                  <span>{isRtl ? 'عرض ملف الحرفي' : 'View Profile'}</span>
                  <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isRtl ? 'rotate-180' : ''}`} />
                </div>
              </div>
            )}
          </div>

          {/* Pricing and Stock */}
          <div className="bg-white border border-natural-border rounded-3xl p-5 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-400 block mb-0.5 font-medium uppercase tracking-wider">{t('price', lang)}</span>
              <span className="text-2xl md:text-3xl font-bold text-natural-terracotta">{formatPrice(product.price, lang)}</span>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] text-gray-400 block mb-0.5 font-medium uppercase tracking-wider">{isRtl ? 'حالة التوفر' : 'Availability'}</span>
              {product.stock > 0 ? (
                <span className="text-xs font-bold text-natural-olive bg-natural-olive/10 border border-natural-olive/20 px-3 py-1 rounded-full">
                  {t('onlyLeft', lang, { stock: String(product.stock) })}
                </span>
              ) : (
                <span className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 px-3 py-1 rounded-full">
                  {t('soldOut', lang)}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-serif font-bold text-natural-sage text-sm uppercase tracking-wider mb-2">{isRtl ? 'وصف القطعة اليدوية' : 'Product Description'}</h3>
            <p className="text-gray-600 font-light text-sm md:text-base leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Purchase Controller: Add to Cart + Buy Now */}
          {product.stock > 0 && (
            <div className="space-y-3 pt-2 border-t border-natural-border">
              <div className="flex items-center gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-natural-border rounded-xl bg-white p-1">
                  <button 
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(q => q - 1)}
                    className="w-8 h-8 flex items-center justify-center font-bold text-natural-sage hover:text-natural-olive hover:bg-natural-input rounded-lg disabled:opacity-30 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold text-natural-dark text-sm">{quantity}</span>
                  <button 
                    disabled={quantity >= product.stock}
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-8 h-8 flex items-center justify-center font-bold text-natural-sage hover:text-natural-olive hover:bg-natural-input rounded-lg disabled:opacity-30 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  id="add-to-cart-details-btn"
                  onClick={handleAddToCart}
                  className="flex-grow inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-white hover:bg-natural-input/40 border border-natural-border text-natural-dark rounded-2xl font-bold transition-all duration-200 active:scale-95 cursor-pointer text-xs md:text-sm"
                >
                  <ShoppingBag className="w-4 h-4 text-natural-terracotta" />
                  <span>{t('addToCart', lang)}</span>
                </button>

                {/* Buy Now (Direct Checkout) */}
                <button
                  id="buy-now-details-btn"
                  onClick={() => {
                    handleAddToCart();
                    if (onBuyNow) {
                      onBuyNow(product, quantity);
                    }
                  }}
                  className="flex-grow inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#1b3d26] hover:bg-[#244f33] text-white rounded-2xl font-bold transition-all duration-200 shadow-md active:scale-95 cursor-pointer text-xs md:text-sm"
                >
                  <Check className="w-4 h-4 text-[#c9a84a]" />
                  <span>{isRtl ? 'شراء فوري' : 'Buy Now'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Product Specifications & Dimensions Grid */}
          <div className="bg-natural-input/20 border border-natural-border rounded-3xl p-4 md:p-5 space-y-3 text-start">
            <h4 className="font-serif font-bold text-natural-sage text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4 h-4 text-natural-terracotta" />
              <span>{isRtl ? 'مواصفات القطعة وتفاصيل الصنع' : 'Handmade Specifications'}</span>
            </h4>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 bg-white border border-natural-border/70 rounded-xl">
                <span className="block text-gray-400 text-[10px] mb-0.5">{isRtl ? 'المواد والخامات' : 'Materials'}</span>
                <span className="font-bold text-natural-dark">
                  {product.materials?.join('، ') || (isRtl ? 'خامات طبيعية محلية ١٠٠٪' : '100% Native Natural Materials')}
                </span>
              </div>

              <div className="p-2.5 bg-white border border-natural-border/70 rounded-xl">
                <span className="block text-gray-400 text-[10px] mb-0.5">{isRtl ? 'الأبعاد والقياس' : 'Dimensions'}</span>
                <span className="font-bold text-natural-dark">
                  {product.dimensions || (isRtl ? 'صنع يدوي متفرد القياس' : 'Standard manual craft scale')}
                </span>
              </div>

              <div className="p-2.5 bg-white border border-natural-border/70 rounded-xl">
                <span className="block text-gray-400 text-[10px] mb-0.5">{isRtl ? 'وقت الإنجاز اليدوي' : 'Production Time'}</span>
                <span className="font-bold text-natural-dark">
                  {product.productionTime || (isRtl ? '٣ - ٥ أيام عمل يدوي' : '3 - 5 days handmaking')}
                </span>
              </div>

              <div className="p-2.5 bg-white border border-natural-border/70 rounded-xl">
                <span className="block text-gray-400 text-[10px] mb-0.5">{isRtl ? 'منطقة الصنع' : 'Origin Region'}</span>
                <span className="font-bold text-natural-dark">
                  {product.heritageRegion || product.originRegion || (isRtl ? 'المملكة العربية السعودية' : 'Saudi Arabia')}
                </span>
              </div>
            </div>

            {/* Care instructions */}
            <div className="p-2.5 bg-white border border-natural-border/70 rounded-xl text-xs">
              <span className="block text-gray-400 text-[10px] mb-0.5">{isRtl ? 'تعليمات العناية والحفظ' : 'Care Instructions'}</span>
              <p className="text-gray-600 font-light">
                {product.careInstructions || (isRtl ? 'تُنظف بقطعة قماش ناعمة وجافة وتُحفظ بعيداً عن الرطوبة المباشرة للحفاظ على لمعان الخامات الطبيعية.' : 'Wipe with soft dry cloth, store in dry ambient interior to preserve natural textures.')}
              </p>
            </div>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-3 gap-2.5 text-[10px] md:text-[11px] text-gray-500">
            <div className="flex flex-col items-center text-center p-3 bg-white border border-natural-border rounded-2xl">
              <ShieldCheck className="w-4 h-4 text-emerald-600 mb-1" />
              <span className="font-bold block text-natural-sage">{isRtl ? 'حرفي موثق' : 'Verified Artisan'}</span>
              {isRtl ? 'أصالة معتمدة' : 'Certified authentic'}
            </div>
            <div className="flex flex-col items-center text-center p-3 bg-white border border-natural-border rounded-2xl">
              <Truck className="w-4 h-4 text-natural-olive mb-1" />
              <span className="font-bold block text-natural-sage">{isRtl ? 'توصيل مأمون' : 'Careful Delivery'}</span>
              {isRtl ? 'شحن مغلف بعناية' : 'Bespoke packaging'}
            </div>
            <div className="flex flex-col items-center text-center p-3 bg-white border border-natural-border rounded-2xl">
              <RefreshCw className="w-4 h-4 text-natural-terracotta mb-1" />
              <span className="font-bold block text-natural-sage">{isRtl ? 'استبدال ٧ أيام' : '7-Day Return'}</span>
              {isRtl ? 'ضمان الرضا التام' : 'Guaranteed satisfaction'}
            </div>
          </div>

          {/* Dedicated Social Media Sharing Section */}
          <div className="pt-2">
            <SocialShareButtons 
              title={product.title}
              summary={product.description}
              lang={lang}
              variant="buttons"
              showLabel={true}
            />
          </div>

          {/* Real-time Inquiry */}
          {artisan && currentUser.uid !== artisan.uid && (
            <div className="bg-white rounded-3xl p-5 border border-natural-border mt-6">
              <div className="flex items-start gap-3.5 mb-4">
                <img 
                  src={artisan.profileImage} 
                  alt={artisan.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl object-cover border border-natural-border"
                />
                <div className="flex-grow">
                  <h4 className="font-serif font-bold text-natural-sage text-sm">{isRtl ? 'هل لديك استفسار حول هذه القطعة؟' : 'Have a question about this item?'}</h4>
                  <p className="text-xs text-gray-500">{isRtl ? `تواصل مع ${artisan.name} مباشرة، وستتلقى تنبيهاً بالرد في الرسائل.` : `Ask ${artisan.name} directly. You'll get notified in your Inbox.`}</p>
                </div>
              </div>
              
              <form onSubmit={handleSendInquiry} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={inquiryText}
                  onChange={(e) => setInquiryText(e.target.value)}
                  placeholder={t('customRequestPlaceholder', lang, { name: artisan.name.split(' ')[0] })}
                  className="flex-grow bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive"
                />
                <button
                  id={`send-inquiry-btn-${artisan.uid}`}
                  type="submit"
                  className="p-2.5 bg-natural-sage hover:bg-natural-olive text-white rounded-xl transition-colors active:scale-95 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Story Behind the Product (قصة المنتج وصناعته) */}
      <div id="craft-story-section" className="mt-12 bg-white rounded-3xl border border-natural-border p-6 md:p-8 shadow-xs space-y-6 text-start">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-natural-border pb-4">
          <div className="text-start">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-natural-terracotta" />
              <h2 className="text-xl md:text-2xl font-serif font-bold text-natural-dark tracking-tight">
                {isRtl ? 'قصة المنتج وصناعته | Story Behind the Product' : 'Story Behind the Product & Craftsmanship'}
              </h2>
            </div>
            <p className="text-xs text-gray-500 font-light mt-1">
              {isRtl 
                ? 'استكشف البعد الإنساني والثقافي وراء هذه القطعة الفنية المصنوعة يدوياً.' 
                : 'Explore the human touch, ancestral techniques, and cultural narrative behind this handcrafted piece.'}
            </p>
          </div>

          {artisan && (
            <button
              onClick={() => onViewArtisan(artisan)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-natural-input/40 hover:bg-natural-input/80 border border-natural-border text-natural-dark text-xs font-bold rounded-xl transition-all cursor-pointer self-start md:self-auto"
            >
              <span>{isRtl ? `استوديو ${artisan.name}` : `${artisan.name}'s Studio`}</span>
              <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        {/* Narrative Craft Story */}
        {product.craftStory && (
          <div className="bg-natural-input/25 border border-natural-border/70 rounded-2xl p-5 md:p-6 text-start">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-natural-olive block mb-2">
              {isRtl ? 'شهادة الحرفي وإلهام القطعة:' : 'Artisan Narrative & Vision:'}
            </span>
            <p className="text-gray-700 font-light text-sm md:text-base leading-relaxed whitespace-pre-line italic">
              "{product.craftStory}"
            </p>
          </div>
        )}

        {/* 6 Key Story Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-start">
          
          {/* 1. Who Made It */}
          <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-1.5 text-start shadow-2xs hover:border-natural-olive/30 transition-colors">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              {isRtl ? 'صانع القطعة (Who Made It)' : 'Who Made It'}
            </span>
            <h4 className="font-serif font-bold text-natural-dark text-sm">
              {product.artisanName}
            </h4>
            <p className="text-[11px] text-gray-500 font-light leading-relaxed">
              {artisan?.bio ? artisan.bio.slice(0, 110) + '...' : (isRtl ? 'حرفي سعودي موهوب متخصص في هذه الصنعة التراثية.' : 'Talented Saudi artisan dedicated to preserving this craft.')}
            </p>
          </div>

          {/* 2. Where It Was Made */}
          <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-1.5 text-start shadow-2xs hover:border-natural-olive/30 transition-colors">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              {isRtl ? 'مكان الصنع (Where It Was Made)' : 'Where It Was Made'}
            </span>
            <div className="flex items-center gap-1 text-natural-terracotta font-bold text-sm">
              <MapPin className="w-3.5 h-3.5" />
              <span>{product.heritageRegion || artisan?.location || (isRtl ? 'المملكة العربية السعودية' : 'Saudi Arabia')}</span>
            </div>
            <p className="text-[11px] text-gray-500 font-light leading-relaxed">
              {isRtl 
                ? 'تمت صناعتها بالكامل داخل ورشة الحرفي المحلية بأجواء مستوحاة من بيئة المنطقة.' 
                : 'Crafted entirely in local workshops deeply rooted in the regional geography and traditions.'}
            </p>
          </div>

          {/* 3. Materials Used */}
          <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-1.5 text-start shadow-2xs hover:border-natural-olive/30 transition-colors">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              {isRtl ? 'الخامات الطبيعية (Materials)' : 'Materials Used'}
            </span>
            <h4 className="font-bold text-natural-dark text-xs truncate">
              {product.materials?.join('، ') || (isRtl ? 'خامات محلية طبيعية ١٠٠٪' : '100% Native Natural Elements')}
            </h4>
            <p className="text-[11px] text-gray-500 font-light leading-relaxed">
              {isRtl 
                ? 'مواد مستدامة منتقاة يدوياً بعناية لضمان أصالة الملمس ورائحة الطبيعة العطرة.' 
                : 'Hand-selected organic fibers, native woods, and minerals harvested with care.'}
            </p>
          </div>

          {/* 4. Crafting Method */}
          <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-1.5 text-start shadow-2xs hover:border-natural-olive/30 transition-colors">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              {isRtl ? 'طريقة الصنع والتقنية (Crafting Method)' : 'Crafting Method'}
            </span>
            <h4 className="font-bold text-natural-dark text-xs">
              {product.heritageCraftType || product.category}
            </h4>
            <p className="text-[11px] text-gray-500 font-light leading-relaxed">
              {isRtl 
                ? 'صناعة يدوية بنسبة ١٠٠٪ باستخدام أدوات تكيفية وتقنيات متوارثة كالنول أو النحت أو التزجيج الحراري.' 
                : 'Executed 100% by hand using traditional spindles, wheels, chisels, or ground looms.'}
            </p>
          </div>

          {/* 5. Time Required */}
          <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-1.5 text-start shadow-2xs hover:border-natural-olive/30 transition-colors">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              {isRtl ? 'وقت الإنجاز اليدوي (Time Required)' : 'Production Time'}
            </span>
            <h4 className="font-bold text-natural-terracotta text-sm">
              {product.productionTime || (isRtl ? '٣ - ٥ أيام من العمل الحرفي الدقيق' : '3 - 5 days of manual labor')}
            </h4>
            <p className="text-[11px] text-gray-500 font-light leading-relaxed">
              {isRtl 
                ? 'كل قطعة تأخذ حقها الكامل من الصبر والتجفيف الطبيعي لتدوم كإرث عائلي.' 
                : 'Every piece is crafted with patient precision and slow curing to endure for generations.'}
            </p>
          </div>

          {/* 6. Cultural Significance */}
          <div className="p-4 bg-white border border-natural-border rounded-2xl space-y-1.5 text-start shadow-2xs hover:border-natural-olive/30 transition-colors">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              {isRtl ? 'البعد الثقافي والتراثي (Cultural Significance)' : 'Cultural Significance'}
            </span>
            <div className="flex items-center gap-1.5 text-natural-olive font-bold text-xs">
              <span>🇸🇦</span>
              <span>{product.unescoRecognized ? (isRtl ? 'تراث عالمي (يونسكو)' : 'UNESCO Heritage Craft') : (isRtl ? 'تراث وطني سعودي أصيل' : 'Authentic Saudi Heritage')}</span>
            </div>
            <p className="text-[11px] text-gray-500 font-light leading-relaxed">
              {isRtl 
                ? 'تحمل القطعة رموزاً وزخارف تعكس كرم الضيافة العربية وتاريخ المملكة العريق.' 
                : 'Infused with cultural motifs and historic traditions celebrating Arabian hospitality.'}
            </p>
          </div>

        </div>
      </div>

      {/* Product Reviews Section */}
      <div id="product-reviews-section" className="mt-12 bg-white rounded-3xl border border-natural-border p-6 md:p-8 shadow-xs text-start">
        <h2 className="text-xl font-serif font-bold text-natural-sage tracking-tight mb-6 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-natural-terracotta" />
          {isRtl ? 'تقييمات وآراء المشترين' : 'Buyer Reviews & Ratings'}
        </h2>

        {/* Reviews Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Column 1: Rating Summary & Review Form */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-natural-input/30 border border-natural-border rounded-2xl p-5 text-start">
              <h3 className="font-semibold text-natural-sage text-sm mb-3">
                {isRtl ? 'ملخص التقييمات' : 'Rating Summary'}
              </h3>
              
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-4xl font-serif font-bold text-natural-sage">{displayProductRating.toFixed(1)}</span>
                <span className="text-xs text-gray-400 font-medium">{isRtl ? `من 5 (بناءً على ${reviews.length} تقييم)` : `out of 5 (based on ${reviews.length} reviews)`}</span>
              </div>

              {/* Star Progress Bars */}
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = reviews.filter(r => r.rating === stars).length;
                  const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                  return (
                    <div key={stars} className="flex items-center gap-2 text-xs">
                      <span className="w-3 text-right font-medium text-gray-500">{stars}</span>
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 flex-shrink-0" />
                      <div className="flex-grow h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="w-8 text-right text-gray-400 font-medium">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Write a Review Block */}
            {currentUser && currentUser.role === 'buyer' && (
              <div className="bg-white border border-natural-border rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-natural-border pb-2.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <h3 className="font-serif font-bold text-natural-sage text-sm">
                    {isRtl ? 'اكتب تقييماً للمنتج' : 'Write a Verified Review'}
                  </h3>
                </div>

                {isVerifiedBuyer ? (
                  !formSuccess ? (
                    <form onSubmit={handleSubmitReview} className="space-y-3.5">
                      <p className="text-xs text-gray-500 leading-relaxed text-start">
                        {isRtl 
                          ? 'لقد قمت بشراء هذا المنتج سابقاً! شارك تجربتك الصادقة لمساعدة المشترين الآخرين ودعم الحرفي.'
                          : 'You purchased this item! Share your genuine experience to help other buyers and support this artisan.'}
                      </p>

                      <div>
                        <label className="text-xs font-bold text-gray-500 block mb-1">
                          {isRtl ? 'تقييمك بالنجوم:' : 'Your Star Rating:'}
                        </label>
                        <div className="flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setFormRating(star)}
                              className="cursor-pointer transition-transform hover:scale-110 p-0.5 focus:outline-hidden"
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  star <= formRating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-gray-200'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-gray-500 block mb-1 text-start">
                          {isRtl ? 'رأيك الصادق والملحوظات:' : 'Your Written Feedback:'}
                        </label>
                        <textarea
                          required
                          rows={4}
                          value={formComment}
                          onChange={(e) => setFormComment(e.target.value)}
                          placeholder={isRtl ? 'ما الذي أعجبك في المنتج؟ كيف كانت جودة الصنع اليدوي؟' : 'What did you like about this handcrafted piece? How was the finish and material?'}
                          className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                        />
                      </div>

                      {formError && (
                        <div className="bg-rose-50 text-rose-800 p-3 rounded-xl text-xs flex items-center gap-2 border border-rose-100">
                          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                          <span>{formError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="w-full py-2.5 bg-natural-sage hover:bg-natural-olive disabled:bg-gray-200 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer active:scale-98"
                      >
                        {submittingReview 
                          ? (isRtl ? 'جاري نشر التقييم...' : 'Publishing Review...') 
                          : (isRtl ? 'نشر التقييم المعتمد' : 'Publish Verified Review')}
                      </button>
                    </form>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center text-emerald-800 space-y-2">
                      <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                      <p className="text-sm font-bold">{isRtl ? 'تم نشر تقييمك بنجاح!' : 'Review Submitted Successfully!'}</p>
                      <p className="text-xs">{isRtl ? 'شكراً لمشاركتك رأيك الصادق لدعم مجتمعنا من الحرفيين.' : 'Thank you for sharing your genuine experience to support our artisan community.'}</p>
                      <button 
                        onClick={() => setFormSuccess(false)}
                        className="text-xs font-semibold text-emerald-900 underline mt-2 block mx-auto cursor-pointer"
                      >
                        {isRtl ? 'كتابة تقييم آخر' : 'Write another review'}
                      </button>
                    </div>
                  )
                ) : (
                  <div className="bg-natural-input/40 border border-natural-border/60 rounded-xl p-4 text-start">
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-natural-sage flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="font-bold text-xs text-natural-sage block">
                          {isRtl ? 'نظام التقييمات الموثقة' : 'Verified Purchase Policy'}
                        </span>
                        <p className="text-[11px] text-gray-500 leading-relaxed text-start">
                          {isRtl 
                            ? 'لضمان المصداقية التامة ومنع التقييمات المزيفة، يُسمح فقط للمشترين الفعليين الذين أتموا شراء هذا المنتج بترك تقييم ونجمات.'
                            : 'To maintain pristine trust and support real craftsmen, only verified buyers who have actually purchased this product can leave star ratings and written reviews.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Column 2: Reviews List */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-semibold text-natural-sage text-sm pb-2 border-b border-natural-border text-start">
              {isRtl ? `الآراء والتعليقات (${reviews.length})` : `Feedback & Comments (${reviews.length})`}
            </h3>

            {loadingReviews ? (
              <div className="py-12 text-center text-gray-400 text-xs">
                {isRtl ? 'جاري تحميل التقييمات الموثقة...' : 'Loading verified reviews...'}
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-xs bg-natural-input/20 rounded-2xl border border-dashed border-natural-border">
                {isRtl 
                  ? 'لا توجد تقييمات لهذا المنتج بعد. كن أول مشترٍ معتمد يترك رأيه!' 
                  : 'No reviews for this product yet. Be the first verified buyer to leave a review!'}
              </div>
            ) : (
              <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                {reviews.map((review) => {
                  const reviewerAvatar = USER_AVATARS[review.reviewerId] || (review.reviewerId === currentUser.uid ? currentUser.profileImage : undefined);
                  return (
                    <div key={review.id} className="bg-white border border-natural-border rounded-2xl p-4 space-y-2.5 shadow-2xs text-start">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2.5 text-start">
                          {reviewerAvatar ? (
                            <img
                              src={reviewerAvatar}
                              alt={review.reviewerName}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full object-cover border border-natural-border/80 shadow-2xs"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-natural-sage/10 text-natural-sage flex items-center justify-center font-bold text-xs">
                              {review.reviewerName.charAt(0)}
                            </div>
                          )}
                          <div className="text-start">
                            <span className="font-serif font-bold text-natural-sage text-sm block">
                              {review.reviewerName}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">
                              {new Date(review.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </span>
                          </div>
                        </div>

                        {/* Verified Badge */}
                        <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-extrabold px-2 py-1 rounded-md border border-emerald-100" title={isRtl ? 'شراء مؤكد من المنصة' : 'Verified Purchase'}>
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          <span>{isRtl ? 'شراء مؤكد' : 'Verified Purchase'}</span>
                        </span>
                      </div>

                    {/* Star rating display */}
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= review.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-200'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-xs text-gray-600 font-light leading-relaxed whitespace-pre-line text-start">
                      {review.comment}
                    </p>
                  </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Video Modal */}
      <VideoModal
        isOpen={showVideoModal}
        onClose={() => setShowVideoModal(false)}
        title={product.title}
        artisanName={artisan?.name}
        craftName={product.heritageCraftType || product.category}
        videoUrl={product.videoUrl}
        lang={lang}
      />
    </div>
  );
}
