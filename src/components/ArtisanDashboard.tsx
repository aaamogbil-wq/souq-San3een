import React, { useState, useEffect } from 'react';
import { UserProfile, Product, VerificationApplication } from '../types';
import { db } from '../firebase';
import { collection, addDoc, doc, setDoc, query, where, onSnapshot } from 'firebase/firestore';
import { PlusCircle, Edit3, Store, Check, ShieldCheck, AlertCircle, Clock, Send, FileCheck } from 'lucide-react';
import { Language, translateCategory, formatPrice } from '../lib/translations';

interface ArtisanDashboardProps {
  artisan: UserProfile;
  products: Product[];
  onUpdateProfile: (updatedProfile: UserProfile) => void;
  onAddProduct: (newProduct: Product) => void;
  lang?: Language;
}

export default function ArtisanDashboard({
  artisan,
  products,
  onUpdateProfile,
  onAddProduct,
  lang = 'en'
}: ArtisanDashboardProps) {
  const [activeTab, setActiveTab] = useState<'listings' | 'new-listing' | 'edit-profile' | 'verification'>('listings');

  // Verification Application States
  const [verificationApp, setVerificationApp] = useState<VerificationApplication | null>(null);
  const [vCraftType, setVCraftType] = useState<string>(artisan.specialties?.[0] || 'Ceramics');
  const [vDocType, setVDocType] = useState<string>('National Heritage Craft License');
  const [vProof, setVProof] = useState<string>('');
  const [vDocUrl, setVDocUrl] = useState<string>('');
  const [isSubmittingVerification, setIsSubmittingVerification] = useState<boolean>(false);
  const [verificationSuccess, setVerificationSuccess] = useState<string>('');

  // Real-time listener for this artisan's verification application
  useEffect(() => {
    const q = query(collection(db, 'verifications'), where('artisanId', '==', artisan.uid));
    const unsub = onSnapshot(q, (snap) => {
      if (!snap.empty) {
        const apps: VerificationApplication[] = [];
        snap.forEach(doc => {
          apps.push({ id: doc.id, ...doc.data() } as VerificationApplication);
        });
        // Sort by newest
        apps.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setVerificationApp(apps[0]);
      } else {
        setVerificationApp(null);
      }
    }, (error) => {
      console.warn("Error listening to verification status:", error);
    });

    return () => unsub();
  }, [artisan.uid]);

  // New Listing State
  const [title, setTitle] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [category, setCategory] = useState<string>('Ceramics');
  const [stock, setStock] = useState<string>('5');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [craftStory, setCraftStory] = useState<string>('');
  const [isSubmittingProduct, setIsSubmittingProduct] = useState<boolean>(false);

  // Profile Editor State
  const [editName, setEditName] = useState<string>(artisan.name);
  const [editLocation, setEditLocation] = useState<string>(artisan.location || '');
  const [editBio, setEditBio] = useState<string>(artisan.bio || '');
  const [editDisabilityStory, setEditDisabilityStory] = useState<string>(artisan.disabilityStory || '');
  const [editSpecialties, setEditSpecialties] = useState<string>((artisan.specialties || []).join(', '));
  const [isSubmittingProfile, setIsSubmittingProfile] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');

  const artisanProducts = products.filter(p => p.artisanId === artisan.uid);
  const isRtl = lang === 'ar';

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !description || !imageUrl) return;

    setIsSubmittingProduct(true);
    const productPrice = parseFloat(price);
    const productStock = parseInt(stock, 10);

    const productData: Omit<Product, 'id'> = {
      title,
      description,
      craftStory,
      price: productPrice,
      imageUrl,
      category,
      artisanId: artisan.uid,
      artisanName: artisan.name,
      rating: 5.0,
      stock: productStock,
      createdAt: new Date().toISOString()
    };

    try {
      const docRef = await addDoc(collection(db, 'products'), productData);
      const createdProduct: Product = { id: docRef.id, ...productData };
      onAddProduct(createdProduct);

      // Reset
      setTitle('');
      setPrice('');
      setStock('5');
      setImageUrl('');
      setDescription('');
      setCraftStory('');
      setCategory('Ceramics');
      setActiveTab('listings');
    } catch (error) {
      console.error("Error creating product: ", error);
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingProfile(true);
    setSuccessMessage('');

    const specialtiesArray = editSpecialties
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const updatedProfile: UserProfile = {
      ...artisan,
      name: editName,
      location: editLocation,
      bio: editBio,
      disabilityStory: editDisabilityStory,
      specialties: specialtiesArray
    };

    try {
      await setDoc(doc(db, 'profiles', artisan.uid), updatedProfile);
      onUpdateProfile(updatedProfile);
      setSuccessMessage(isRtl ? 'تم تحديث الملف الشخصي بنجاح!' : 'Profile updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error("Error updating profile: ", error);
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vProof) return;

    setIsSubmittingVerification(true);
    setVerificationSuccess('');

    const appId = `ver_${artisan.uid}_${Date.now()}`;
    const newApp: VerificationApplication = {
      id: appId,
      artisanId: artisan.uid,
      artisanName: artisan.name,
      artisanEmail: artisan.email,
      craftType: vCraftType,
      documentType: vDocType,
      proofDescription: vProof,
      documentUrl: vDocUrl || undefined,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'verifications', appId), newApp);
      setVerificationSuccess(isRtl ? 'تم تقديم طلب التوثيق بنجاح!' : 'Verification application submitted successfully!');
      setVProof('');
      setVDocUrl('');
      setTimeout(() => setVerificationSuccess(''), 3000);
    } catch (error) {
      console.error("Error submitting verification: ", error);
    } finally {
      setIsSubmittingVerification(false);
    }
  };

  const sampleImages = [
    { name: isRtl ? "كوب خزفي" : "Clay Pottery Mug", url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80" },
    { name: isRtl ? "بطانية صوف محبوكة" : "Hand-knit Blanket", url: "https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=500&q=80" },
    { name: isRtl ? "لوح تقطيع خشبي" : "Wood Carving board", url: "https://images.unsplash.com/photo-1610432244252-e083a216f5fa?auto=format&fit=crop&w=500&q=80" },
    { name: isRtl ? "لوحة مائية" : "Watercolor Print", url: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=500&q=80" }
  ];

  const verificationPresets = [
    { name: isRtl ? "رخصة الحرف الوطنية" : "National Craft License", url: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80" },
    { name: isRtl ? "رابط المحفظة الفنية" : "Portfolio Showcase Preview", url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80" },
    { name: isRtl ? "إثبات مهارة تقليدية" : "Traditional Skill Certificate", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80" }
  ];

  return (
    <div id="artisan-dashboard-container" className="max-w-4xl mx-auto pb-24 font-sans text-start">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-natural-border mb-8 gap-4">
        <div className="text-start">
          <h1 className="text-2xl font-serif font-bold text-natural-sage tracking-tight">
            {isRtl ? 'لوحة تحكم استوديو الحرفي' : 'Artisan Studio Dashboard'}
          </h1>
          <p className="text-xs text-natural-olive mt-1 font-semibold uppercase tracking-wider flex items-center gap-1.5">
            <span>{isRtl ? `مرحباً بعودتك، ${artisan.name}` : `Welcome back, ${artisan.name}`}</span>
            {artisan.isVerified && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] bg-emerald-100 text-emerald-800 font-extrabold border border-emerald-200">
                <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" />
                {isRtl ? 'حساب موثق' : 'Verified Artisan'}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('listings')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'listings' ? 'bg-natural-sage text-white shadow-xs' : 'bg-natural-input text-natural-sage hover:bg-natural-border/50'
            }`}
          >
            <Store className="w-4 h-4" />
            {isRtl ? `منتجاتي المعروضة (${artisanProducts.length})` : `My Listings (${artisanProducts.length})`}
          </button>
          <button
            id="new-listing-btn"
            onClick={() => setActiveTab('new-listing')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'new-listing' ? 'bg-natural-sage text-white shadow-xs' : 'bg-natural-input text-natural-sage hover:bg-natural-border/50'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            {isRtl ? 'إضافة قطعة يدوية جديدة' : 'Add Handmade Item'}
          </button>
          <button
            id="edit-profile-btn"
            onClick={() => setActiveTab('edit-profile')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'edit-profile' ? 'bg-natural-sage text-white shadow-xs' : 'bg-natural-input text-natural-sage hover:bg-natural-border/50'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            {isRtl ? 'تعديل الملف الشخصي والقصة' : 'Edit Profile & Story'}
          </button>
          <button
            id="verification-tab-btn"
            onClick={() => setActiveTab('verification')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all relative ${
              activeTab === 'verification' ? 'bg-natural-sage text-white shadow-xs' : 'bg-natural-input text-natural-sage hover:bg-natural-border/50'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-natural-terracotta" />
            <span>{isRtl ? 'توثيق الحساب' : 'Account Verification'}</span>
            {!artisan.isVerified && !verificationApp && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-natural-terracotta opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-natural-terracotta"></span>
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tabs content */}
      <div className="mt-4">
        {/* Listings tab */}
        {activeTab === 'listings' && (
          <div className="space-y-6 text-start">
            <h3 className="font-serif font-bold text-natural-sage text-sm uppercase tracking-wider">
              {isRtl ? 'المنتجات المعروضة النشطة في الاستوديو' : 'Active Studio Listings'}
            </h3>
            
            {artisanProducts.length === 0 ? (
              <div className="text-center py-16 bg-natural-input/20 rounded-3xl border border-natural-border">
                <Store className="w-12 h-12 text-natural-olive/30 mx-auto mb-3" />
                <h4 className="font-serif font-bold text-natural-sage mb-1">
                  {isRtl ? 'لا توجد منتجات معروضة بعد' : 'No products listed yet'}
                </h4>
                <p className="text-xs text-gray-500 max-w-xs mx-auto mb-4 font-light">
                  {isRtl ? 'أضف أولى ابتكاراتك المصنوعة يدوياً لتشارك أعمالك الرائعة مع المشترين المحتملين.' : 'Add your first handmade creation to share your work with potential buyers.'}
                </p>
                <button
                  onClick={() => setActiveTab('new-listing')}
                  className="px-4 py-2 bg-natural-sage hover:bg-natural-olive text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  {isRtl ? 'إنشاء منتج معروض' : 'Create Listing'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-start">
                {artisanProducts.map((product) => (
                  <div key={product.id} className="bg-white border border-natural-border rounded-2xl overflow-hidden shadow-xs hover:shadow-sm transition-all group">
                    <div className="aspect-square bg-natural-input/10 overflow-hidden relative border-b border-natural-border">
                      <img 
                        src={product.imageUrl} 
                        alt={product.title} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 bg-white/95 px-2.5 py-0.5 rounded-full text-[9px] font-bold text-natural-sage border border-natural-border">
                        {isRtl ? `${product.stock} متبقي` : `${product.stock} left`}
                      </span>
                    </div>
                    <div className="p-3 text-start">
                      <h4 className="font-serif font-bold text-xs text-natural-sage truncate">{product.title}</h4>
                      <div className="flex items-center justify-between mt-1.5 pt-2 border-t border-natural-input">
                        <span className="text-xs font-extrabold text-natural-terracotta">{formatPrice(product.price, lang)}</span>
                        <span className="text-[10px] font-medium text-gray-400">{translateCategory(product.category, lang)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* New Listing Form */}
        {activeTab === 'new-listing' && (
          <form onSubmit={handleAddProductSubmit} className="bg-white rounded-3xl border border-natural-border p-6 md:p-8 shadow-xs space-y-5 text-start">
            <h3 className="font-serif font-bold text-natural-sage text-base">
              {isRtl ? 'عرض تحفة فنية يدوية جديدة' : 'List a New Handcrafted Masterpiece'}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">
                    {isRtl ? 'عنوان القطعة / المنتج' : 'Item Title'}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={isRtl ? 'مثال: كوب خشبي مريح مصنوع يدوياً' : 'e.g. Ergonomic Hand-Turned Walnut Mug'}
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">
                      {isRtl ? 'السعر ($)' : 'Price ($)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 45"
                      className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">
                      {isRtl ? 'كمية المخزون المتاحة' : 'Stock Level'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      placeholder="e.g. 5"
                      className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">
                    {isRtl ? 'فئة المنتج' : 'Product Category'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start font-sans"
                  >
                    <option value="Ceramics">{isRtl ? 'الخزف والفخار' : 'Ceramics'}</option>
                    <option value="Fiber Arts">{isRtl ? 'المنسوجات والألياف' : 'Fiber Arts'}</option>
                    <option value="Woodcarving">{isRtl ? 'النحت على الخشب' : 'Woodcarving'}</option>
                    <option value="Art Prints">{isRtl ? 'اللوحات المطبوعة' : 'Art Prints'}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">
                    {isRtl ? 'رابط صورة المنتج' : 'Image URL'}
                  </label>
                  <input
                    type="url"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder={isRtl ? 'أدخل رابط صورة منتج عالية الجودة' : 'Provide a high-quality product photo URL'}
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  />
                  <div className="mt-2.5">
                    <span className="text-[10px] text-gray-400 block mb-1 font-semibold uppercase tracking-wider text-start">
                      {isRtl ? 'روابط صور جاهزة سريعة لمقترحات المنتجات:' : 'Quick Sample Presets:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5 justify-start">
                      {sampleImages.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setImageUrl(img.url)}
                          className="bg-natural-input hover:bg-natural-border/50 text-natural-sage text-[10px] font-semibold px-2 py-1 rounded-md transition-colors cursor-pointer border border-natural-border/30"
                        >
                          {img.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">
                {isRtl ? 'وصف القطعة / المنتج بالتفصيل' : 'Item Description'}
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={isRtl 
                  ? 'يرجى تفصيل المواد المستخدمة، الأبعاد، فوائد تيسير الوصول، وإرشادات العناية...' 
                  : 'Detail the materials used, sizing, comfort, accessibility benefits, and care guidelines...'}
                className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-3 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">
                {isRtl ? 'القصة وراء الحرفة والإلهام' : 'Story Behind the Craft'}
              </label>
              <span className="text-[10px] text-gray-400 block mb-1.5 leading-normal text-start">
                {isRtl 
                  ? 'شارك نصاً قصيراً (من ١٠٠ إلى ٢٠٠ كلمة) تروي فيه إلهامك، وتقنياتك، والمعنى العميق وراء هذه القطعة الفريدة.' 
                  : 'Share a short narrative (100-200 words) about your inspiration, techniques, or the deep meaning behind this handmade creation.'}
              </span>
              <textarea
                rows={4}
                value={craftStory}
                onChange={(e) => setCraftStory(e.target.value)}
                placeholder={isRtl 
                  ? 'جاء الإلهام لهذه القطعة من جولاتي الصباحية... استخدمت تقنية تقليدية لإبراز هذا الجمال الطبيعي...' 
                  : 'The inspiration for this piece came from my morning walks... I used a traditional technique and custom glaze to reflect that natural beauty...'}
                className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-3 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
              />
            </div>

            <button
              id="submit-product-btn"
              type="submit"
              disabled={isSubmittingProduct}
              className="w-full py-3.5 bg-natural-sage text-white font-bold rounded-2xl text-sm hover:bg-natural-olive hover:shadow-md transition-all active:scale-98 disabled:bg-natural-input disabled:text-gray-400 cursor-pointer"
            >
              {isSubmittingProduct 
                ? (isRtl ? 'جاري إنشاء العرض الجديد...' : 'Creating Listing...') 
                : (isRtl ? 'اعرض القطعة اليدوية الآن' : 'List Handmade Item')}
            </button>
          </form>
        )}

        {/* Edit Profile */}
        {activeTab === 'edit-profile' && (
          <form onSubmit={handleUpdateProfileSubmit} className="bg-white rounded-3xl border border-natural-border p-6 md:p-8 shadow-xs space-y-5 text-start">
            <div className="flex items-center justify-between border-b border-natural-border pb-3">
              <h3 className="font-serif font-bold text-natural-sage text-base">
                {isRtl ? 'تعديل الملف الشخصي السردي للحرفي' : 'Edit Artisan Narrative Profile'}
              </h3>
              {successMessage && (
                <span className="bg-natural-olive/10 text-natural-olive text-xs font-bold px-3 py-1 rounded-full border border-natural-olive/20 flex items-center gap-1 animate-pulse">
                  <Check className="w-3 h-3" />
                  {successMessage}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">
                    {isRtl ? 'الاسم العام المعروض للجمهور' : 'Public Display Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">
                    {isRtl ? 'الموقع / المدينة' : 'Location'}
                  </label>
                  <input
                    type="text"
                    required
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    placeholder="e.g. Portland, Oregon"
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">
                    {isRtl ? 'التخصصات الحرفية (مفصولة بفواصل)' : 'Specialties (comma separated)'}
                  </label>
                  <input
                    type="text"
                    value={editSpecialties}
                    onChange={(e) => setEditSpecialties(e.target.value)}
                    placeholder="Ceramics, Hand-glazing, Stoneware"
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">
                  {isRtl ? 'سيرة ذاتية وجيزة' : 'Short Biography'}
                </label>
                <textarea
                  rows={6}
                  required
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder={isRtl 
                    ? 'أخبر المشترين عن رؤيتك الفنية، ومنتجاتك، وتخصصاتك الإبداعية الفريدة...' 
                    : 'Tell buyers about your artistic vision, products, and specialties...'}
                  className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-3 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive h-[190px] text-start"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">
                {isRtl ? 'رحلتي وقصتي مع الإعاقة (اختياري ولكنه مُمكّن وملهم للغاية)' : 'My Journey & Disability Story (Optional but deeply empowering)'}
              </label>
              <textarea
                rows={4}
                required
                value={editDisabilityStory}
                onChange={(e) => setEditDisabilityStory(e.target.value)}
                placeholder={isRtl 
                  ? 'شارك قصتك الشخصية في تجاوز التحديات، أو أدوات استوديو العمل التكيفية الخاصة بك، أو ما يعنيه صنع الفن لرحلتك التمكينية...' 
                  : 'Share your personal narrative of overcoming boundaries, your adaptive studio tools, or what creating art means to your accessibility journey...'}
                className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-3 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
              />
            </div>

            <button
              id="update-profile-submit-btn"
              type="submit"
              disabled={isSubmittingProfile}
              className="w-full py-3.5 bg-natural-sage text-white font-bold rounded-2xl text-sm hover:bg-natural-olive hover:shadow-md transition-all active:scale-98 disabled:bg-natural-input disabled:text-gray-400 cursor-pointer"
            >
              {isSubmittingProfile 
                ? (isRtl ? 'جاري حفظ التعديلات...' : 'Saving Changes...') 
                : (isRtl ? 'حفظ الملف الشخصي السردي' : 'Save Narrative Profile')}
            </button>
          </form>
        )}

        {/* Verification Tab */}
        {activeTab === 'verification' && (
          <div className="bg-white rounded-3xl border border-natural-border p-6 md:p-8 shadow-xs space-y-6 text-start">
            <div className="border-b border-natural-border pb-3 flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-natural-sage text-base">
                  {isRtl ? 'توثيق حساب الحرفي المحترف' : 'Official Artisan Seller Verification'}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {isRtl ? 'أثبت أصالة حرفتك اليدوية لتنال شارة التوثيق والتميز' : 'Validate your authentic trade to display the Verified badge on your items'}
                </p>
              </div>
              {verificationSuccess && (
                <span className="bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-100 flex items-center gap-1 animate-pulse">
                  <Check className="w-3.5 h-3.5" />
                  {verificationSuccess}
                </span>
              )}
            </div>

            {/* Case 1: Already Verified */}
            {artisan.isVerified ? (
              <div className="bg-emerald-50/40 border border-emerald-200/60 rounded-2xl p-6 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100/80 rounded-full flex items-center justify-center mx-auto border border-emerald-200 shadow-xs">
                  <ShieldCheck className="w-10 h-10 text-emerald-600 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-emerald-800 text-lg">
                    {isRtl ? 'حسابك حرفي معتمد وموثق!' : 'Your Artisan Status is Fully Verified!'}
                  </h4>
                  <p className="text-xs text-gray-600 max-w-lg mx-auto leading-relaxed">
                    {isRtl 
                      ? 'مرحباً، لقد أتممت توثيق استوديو الحرف بنجاح. شارة "حرفي موثق" الفضية تظهر الآن بفخر على ملفك الشخصي وجميع المنتجات الحرفية المعروضة في المتجر، مما يعزز ثقة المشترين.' 
                      : 'Congratulations! Your profile has been thoroughly verified by our platform administrators. The "Verified Artisan" gold badge is now active across your catalog and narrative profile, reinforcing absolute consumer trust.'}
                  </p>
                </div>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-600 text-white shadow-xs">
                    <FileCheck className="w-3.5 h-3.5" />
                    {isRtl ? 'شارة التوثيق مفعلة' : 'Verified Badge Active'}
                  </span>
                </div>
              </div>
            ) : verificationApp?.status === 'pending' ? (
              /* Case 2: Verification Pending Review */
              <div className="bg-amber-50/30 border border-amber-200/50 rounded-2xl p-6 text-center space-y-4">
                <div className="w-16 h-16 bg-amber-100/50 rounded-full flex items-center justify-center mx-auto border border-amber-200">
                  <Clock className="w-10 h-10 text-amber-600" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-amber-800 text-lg">
                    {isRtl ? 'طلب التوثيق قيد المراجعة حالياً' : 'Verification Under Active Review'}
                  </h4>
                  <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                    {isRtl 
                      ? 'لقد استلمنا مستندات إثبات الحرفة الخاصة بك. يقوم مشرفو المنصة بمراجعة التفاصيل وسنقوم بتحديث حالة حسابك بمجرد الموافقة.' 
                      : 'Your application has been logged and is in our admin verification queue. We will check your licenses/portfolio and update your account badge status shortly.'}
                  </p>
                </div>
                
                {/* Submitted Data Preview */}
                <div className="max-w-md mx-auto bg-white border border-natural-border rounded-xl p-4 text-start space-y-2">
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                    {isRtl ? 'ملخص الطلب المقدم:' : 'Submitted Details:'}
                  </p>
                  <div className="text-xs space-y-1 text-gray-600">
                    <p><strong>{isRtl ? 'الفئة الحرفية:' : 'Craft Type:'}</strong> {verificationApp.craftType}</p>
                    <p><strong>{isRtl ? 'نوع الوثيقة:' : 'Document Type:'}</strong> {verificationApp.documentType}</p>
                    <p className="mt-1.5 italic line-clamp-2">"{verificationApp.proofDescription}"</p>
                  </div>
                </div>
              </div>
            ) : (
              /* Case 3 & 4: Not Verified (No app or denied) */
              <div className="space-y-6">
                
                {/* Denied feedback alert if applicable */}
                {verificationApp?.status === 'denied' && (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 items-start">
                    <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-rose-800 space-y-1">
                      <p className="font-bold">{isRtl ? 'تم رفض طلب التوثيق السابق' : 'Previous Verification Denied'}</p>
                      {verificationApp.adminNotes ? (
                        <p className="italic">"{verificationApp.adminNotes}"</p>
                      ) : (
                        <p>{isRtl ? 'يرجى تقديم إثبات إضافي أو تعديل تفاصيل الحرفة وإعادة التقديم.' : 'Please provide additional details or active links/IDs and submit again.'}</p>
                      )}
                      <p className="text-[10px] opacity-75 mt-1.5">
                        {isRtl ? 'تاريخ المراجعة: ' : 'Reviewed: '} {verificationApp.reviewedAt ? new Date(verificationApp.reviewedAt).toLocaleDateString() : ''}
                      </p>
                    </div>
                  </div>
                )}

                <div className="bg-natural-input/10 p-5 rounded-2xl border border-natural-border text-start">
                  <h4 className="font-serif font-bold text-natural-sage text-sm mb-1.5">
                    {isRtl ? 'مزايا الحصول على توثيق الحرفي:' : 'Why get verified?'}
                  </h4>
                  <ul className="text-xs text-gray-600 space-y-1.5 list-disc list-inside font-light">
                    <li>{isRtl ? 'الحصول على شارة "حرفي موثق" مميزة تظهر بجوار اسمك ومنتجاتك.' : 'Unlock the "Verified Artisan" badge on your public listings.'}</li>
                    <li>{isRtl ? 'تحسين ترتيب ظهور منتجاتك الحرفية في نتائج البحث والتصفح.' : 'Increase prominence in search and discovery filters.'}</li>
                    <li>{isRtl ? 'بناء ثقة تامة مع هواة جمع التحف والمشترين من خلال إثبات أصالة عملك.' : 'Build absolute trust with buyers seeking genuine handmade crafts.'}</li>
                  </ul>
                </div>

                <form onSubmit={handleVerificationSubmit} className="space-y-5 text-start">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-500 block mb-1">
                        {isRtl ? 'تخصص الحرفة الرئيسي للتوثيق' : 'Primary Craft Specialization'}
                      </label>
                      <select
                        value={vCraftType}
                        onChange={(e) => setVCraftType(e.target.value)}
                        className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive"
                      >
                        <option value="Ceramics">{isRtl ? 'الخزف والفخار' : 'Ceramics'}</option>
                        <option value="Fiber Arts">{isRtl ? 'المنسوجات والألياف' : 'Fiber Arts'}</option>
                        <option value="Woodcarving">{isRtl ? 'النحت على الخشب' : 'Woodcarving'}</option>
                        <option value="Art Prints">{isRtl ? 'اللوحات المطبوعة' : 'Art Prints'}</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-500 block mb-1">
                        {isRtl ? 'نوع المستند المقدم كإثبات' : 'Proof Document Type'}
                      </label>
                      <select
                        value={vDocType}
                        onChange={(e) => setVDocType(e.target.value)}
                        className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive"
                      >
                        <option value="National Heritage Craft License">{isRtl ? 'رخصة الحرفيين الوطنية (منصة بارع / هيئة التراث)' : 'National Heritage Craft License (Bare`e)'}</option>
                        <option value="Traditional Guild Membership">{isRtl ? 'عضوية جمعية حرفية معتمدة' : 'Traditional Guild Membership'}</option>
                        <option value="Artistic Portfolio Link">{isRtl ? 'موقع معرض أعمال حرفية شخصية' : 'Artistic Portfolio / Work Showcase'}</option>
                        <option value="Disability Support Craft Proof">{isRtl ? 'إثبات مهارة لبرامج تمكين ذوي الإعاقة' : 'Disability Support Craft Proof'}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">
                      {isRtl ? 'رابط ملف أو صورة الإثبات' : 'Proof Attachment URL'}
                    </label>
                    <input
                      type="url"
                      required
                      value={vDocUrl}
                      onChange={(e) => setVDocUrl(e.target.value)}
                      placeholder={isRtl ? 'أدخل رابط المستند أو استخدم أحد النماذج السريعة بالأسفل' : 'Provide document URL or choose a preset below'}
                      className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5 items-center justify-start">
                      <span className="text-[10px] text-gray-400 font-semibold block mr-1.5">
                        {isRtl ? 'مستندات جاهزة للتجربة السريعة:' : 'Quick Demo Presets:'}
                      </span>
                      {verificationPresets.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setVDocUrl(preset.url)}
                          className="bg-natural-input hover:bg-natural-border/50 text-natural-sage text-[10px] font-bold px-2 py-1 rounded-md transition-colors cursor-pointer border border-natural-border/30"
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">
                      {isRtl ? 'تفاصيل إثبات الحرفة ورقم الرخصة' : 'Proof Description & Registration ID'}
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={vProof}
                      onChange={(e) => setVProof(e.target.value)}
                      placeholder={isRtl 
                        ? 'يرجى تقديم تفاصيل إضافية، مثل رقم رخصة الحرفي، سنة التأسيس، أو تدوين روابط حسابات أعمالك لنسرع عملية التوثيق...' 
                        : 'Explain your professional setup, register license ID, years of handcraft trade, or reference social proofs to expedite verification...'}
                      className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-3 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingVerification}
                    className="w-full py-3.5 bg-natural-terracotta hover:bg-red-700 text-white font-bold rounded-2xl text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-gray-300"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmittingVerification ? (isRtl ? 'جاري تقديم الطلب...' : 'Submitting Application...') : (isRtl ? 'تقديم طلب التوثيق والتحقق' : 'Submit Verification Request')}</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
