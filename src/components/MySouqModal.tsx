import { useState } from 'react';
import { UserProfile, Product, Order } from '../types';
import { Language, formatPrice, translateProduct, translateArtisan } from '../lib/translations';
import { 
  X, User, Package, Heart, Users, History, Sparkles, Settings, 
  MapPin, CheckCircle2, ChevronRight, ExternalLink, ShieldCheck 
} from 'lucide-react';

interface MySouqModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  favoriteProducts: Product[];
  allArtisans: UserProfile[];
  followedArtisanIds: string[];
  onToggleFollowArtisan: (artisanId: string) => void;
  onViewProduct: (product: Product) => void;
  onViewArtisan: (artisan: UserProfile) => void;
  orders: Order[];
  recentlyViewed: Product[];
  lang: Language;
}

export default function MySouqModal({
  isOpen,
  onClose,
  currentUser,
  favoriteProducts,
  allArtisans,
  followedArtisanIds,
  onToggleFollowArtisan,
  onViewProduct,
  onViewArtisan,
  orders,
  recentlyViewed,
  lang
}: MySouqModalProps) {
  if (!isOpen) return null;
  const isRtl = lang === 'ar';
  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'artisans' | 'recent' | 'settings'>('orders');

  const followedArtisans = allArtisans.filter(a => followedArtisanIds.includes(a.uid));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div 
        className="bg-white rounded-3xl max-w-4xl w-full border border-natural-border shadow-2xl overflow-hidden animate-fade-in text-start relative max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Profile Summary */}
        <div className="p-6 bg-gradient-to-r from-[#1b3d26] via-[#244f33] to-[#1b3d26] text-white flex items-center justify-between border-b border-[#c9a84a]/30">
          <div className="flex items-center gap-4">
            <img 
              src={currentUser.profileImage || "/src/assets/images/saudi_admin_ahmad_1791145351806.jpg"} 
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#c9a84a]/60 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif font-bold text-[#f5ebd7]">{currentUser.name}</h2>
                <span className="text-[10px] bg-[#c9a84a] text-black font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {isRtl ? 'حساب العميل' : 'Buyer Account'}
                </span>
              </div>
              <p className="text-xs text-white/70 mt-0.5 flex items-center gap-1.5">
                <span>{currentUser.email}</span>
                <span>•</span>
                <span>{currentUser.location || (isRtl ? 'المملكة العربية السعودية' : 'Saudi Arabia')}</span>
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

        {/* Tab Navigation */}
        <div className="bg-natural-input/30 border-b border-natural-border px-4 flex gap-1 overflow-x-auto scrollbar-none text-xs font-bold text-natural-sage">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 px-3 border-b-2 flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'orders' ? 'border-[#1b3d26] text-[#1b3d26]' : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>{isRtl ? `طلباتي (${orders.length})` : `My Orders (${orders.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`py-3.5 px-3 border-b-2 flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'wishlist' ? 'border-[#1b3d26] text-[#1b3d26]' : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <Heart className="w-4 h-4 text-rose-500" />
            <span>{isRtl ? `المفضلة (${favoriteProducts.length})` : `Wishlist (${favoriteProducts.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('artisans')}
            className={`py-3.5 px-3 border-b-2 flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'artisans' ? 'border-[#1b3d26] text-[#1b3d26]' : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{isRtl ? `الحرفيون المتابعون (${followedArtisans.length})` : `Followed Artisans (${followedArtisans.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('recent')}
            className={`py-3.5 px-3 border-b-2 flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'recent' ? 'border-[#1b3d26] text-[#1b3d26]' : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{isRtl ? `شوهدت مؤخراً (${recentlyViewed.length})` : `Recently Viewed (${recentlyViewed.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`py-3.5 px-3 border-b-2 flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'settings' ? 'border-[#1b3d26] text-[#1b3d26]' : 'border-transparent text-gray-500 hover:text-natural-dark'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>{isRtl ? 'إعدادات الحساب' : 'Account Settings'}</span>
          </button>
        </div>

        {/* Tab Panels */}
        <div className="p-6 overflow-y-auto flex-grow max-h-[65vh]">
          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-4 animate-fade-in">
              {orders.length === 0 ? (
                <div className="text-center py-16 bg-natural-input/20 border border-natural-border rounded-3xl p-6">
                  <div className="w-14 h-14 bg-natural-input rounded-2xl flex items-center justify-center mx-auto mb-3 text-natural-sage">
                    <Package className="w-6 h-6" />
                  </div>
                  <h4 className="font-serif font-bold text-natural-sage text-base mb-1">
                    {isRtl ? 'لا توجد طلبات سابقة حتى الآن' : 'No previous orders yet'}
                  </h4>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                    {isRtl ? 'استكشف إبداعات الحرفيين المعتمدين وادعم التراث السعودي بطلبك الأول.' : 'Explore verified artisan goods and support Saudi heritage with your first order.'}
                  </p>
                  <button
                    onClick={onClose}
                    className="px-5 py-2.5 bg-[#1b3d26] hover:bg-[#244f33] text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                  >
                    {isRtl ? 'ابدأ التسوق في السوق' : 'Start Shopping in Souq'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {orders.map((order) => (
                    <div 
                      key={order.id}
                      className="p-4 rounded-2xl border border-natural-border bg-white hover:shadow-xs transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-xs text-natural-dark">
                            #{order.id.slice(0, 10)}
                          </span>
                          <span className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full border border-emerald-200">
                            {isRtl ? 'مكتمل ومؤكد' : 'Completed'}
                          </span>
                          <span className="text-[11px] text-gray-400">
                            {new Date(order.createdAt).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          {order.items.map((it, idx) => (
                            <img
                              key={idx}
                              src={it.product.imageUrl}
                              alt={it.product.title}
                              className="w-10 h-10 rounded-lg object-cover border border-natural-border"
                              title={`${it.product.title} (x${it.quantity})`}
                            />
                          ))}
                          <span className="text-xs text-gray-600 font-medium">
                            {order.items.length} {isRtl ? 'قطع يدوية' : 'handmade items'}
                          </span>
                        </div>
                      </div>

                      <div className="text-start md:text-end">
                        <span className="block text-xs text-gray-400">{isRtl ? 'المجموع المدفوع' : 'Total Paid'}</span>
                        <span className="font-bold text-base text-natural-dark">
                          {formatPrice(order.totalAmount, lang)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Wishlist Tab */}
          {activeTab === 'wishlist' && (
            <div className="space-y-4 animate-fade-in">
              {favoriteProducts.length === 0 ? (
                <div className="text-center py-16 bg-natural-input/20 border border-natural-border rounded-3xl p-6">
                  <Heart className="w-10 h-10 text-rose-400 mx-auto mb-3" />
                  <h4 className="font-serif font-bold text-natural-sage text-base mb-1">
                    {isRtl ? 'قائمتك المفضلة فارغة حالياً' : 'Your wishlist is empty'}
                  </h4>
                  <p className="text-xs text-gray-500 mb-4">
                    {isRtl ? 'انقر على رمز القلب لحفظ القطع الحرفية التي تنال إعجابك.' : 'Click the heart icon on any product to save it for later.'}
                  </p>
                  <button
                    onClick={onClose}
                    className="px-5 py-2.5 bg-[#1b3d26] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    {isRtl ? 'تصفح التحف' : 'Browse Items'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {favoriteProducts.map((p) => {
                    const localized = translateProduct(p, lang);
                    return (
                      <div 
                        key={p.id}
                        className="bg-white border border-natural-border rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col justify-between group"
                      >
                        <div 
                          className="aspect-square relative cursor-pointer overflow-hidden bg-natural-input"
                          onClick={() => {
                            onViewProduct(localized);
                            onClose();
                          }}
                        >
                          <img 
                            src={localized.imageUrl} 
                            alt={localized.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-3">
                          <span className="text-[10px] text-gray-400 block">{localized.artisanName}</span>
                          <h4 className="font-serif font-bold text-natural-sage text-xs line-clamp-1 mb-2">{localized.title}</h4>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-natural-dark">{formatPrice(localized.price, lang)}</span>
                            <button
                              onClick={() => {
                                onViewProduct(localized);
                                onClose();
                              }}
                              className="px-2.5 py-1 bg-natural-sage hover:bg-natural-olive text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                            >
                              {isRtl ? 'عرض القطعة' : 'View'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Followed Artisans Tab */}
          {activeTab === 'artisans' && (
            <div className="space-y-4 animate-fade-in">
              {followedArtisans.length === 0 ? (
                <div className="text-center py-16 bg-natural-input/20 border border-natural-border rounded-3xl p-6">
                  <Users className="w-10 h-10 text-natural-sage mx-auto mb-3" />
                  <h4 className="font-serif font-bold text-natural-sage text-base mb-1">
                    {isRtl ? 'لم تقم بمتابعة أي حرفي حتى الآن' : 'You are not following any artisans yet'}
                  </h4>
                  <p className="text-xs text-gray-500 mb-4">
                    {isRtl ? 'تابع حرفييك المفضلين لتصلك أحدث ابتكاراتهم وقصص ورشهم مباشرة.' : 'Follow your favorite creators to stay updated on their workshops and latest pieces.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {followedArtisans.map((artisan) => {
                    const localizedArt = translateArtisan(artisan, lang);
                    return (
                      <div 
                        key={artisan.uid}
                        className="p-4 rounded-2xl border border-natural-border bg-white flex items-center justify-between gap-3 hover:shadow-xs transition-shadow"
                      >
                        <div 
                          className="flex items-center gap-3 cursor-pointer flex-grow min-w-0"
                          onClick={() => {
                            onViewArtisan(localizedArt);
                            onClose();
                          }}
                        >
                          <img 
                            src={localizedArt.profileImage}
                            alt={localizedArt.name}
                            className="w-12 h-12 rounded-xl object-cover border border-natural-border"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-bold text-natural-sage text-xs truncate">{localizedArt.name}</h4>
                              <ShieldCheck className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                            </div>
                            <span className="text-[10px] text-gray-400 block truncate">{localizedArt.location}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => onToggleFollowArtisan(artisan.uid)}
                          className="px-3 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-bold rounded-xl transition-colors cursor-pointer flex-shrink-0"
                        >
                          {isRtl ? 'إلغاء المتابعة' : 'Unfollow'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Recently Viewed Tab */}
          {activeTab === 'recent' && (
            <div className="space-y-4 animate-fade-in">
              {recentlyViewed.length === 0 ? (
                <div className="text-center py-16 bg-natural-input/20 border border-natural-border rounded-3xl p-6">
                  <History className="w-10 h-10 text-natural-sage mx-auto mb-3" />
                  <h4 className="font-serif font-bold text-natural-sage text-base mb-1">
                    {isRtl ? 'سجل المشاهدات فارغ' : 'No recently viewed items'}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {isRtl ? 'القطع التي تتصفحها في المتجر ستظهر هنا تلقائياً لسهولة الرجوع إليها.' : 'Pieces you explore in the marketplace will automatically appear here.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {recentlyViewed.map((prod) => {
                    const localized = translateProduct(prod, lang);
                    return (
                      <div 
                        key={prod.id}
                        className="bg-white border border-natural-border rounded-2xl overflow-hidden hover:shadow-xs transition-shadow cursor-pointer group"
                        onClick={() => {
                          onViewProduct(localized);
                          onClose();
                        }}
                      >
                        <div className="aspect-square relative bg-natural-input overflow-hidden">
                          <img 
                            src={localized.imageUrl} 
                            alt={localized.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-2.5">
                          <h5 className="font-bold text-natural-sage text-xs line-clamp-1">{localized.title}</h5>
                          <span className="font-bold text-natural-dark text-[11px] block mt-1">{formatPrice(localized.price, lang)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-4 animate-fade-in text-start max-w-xl">
              <div className="p-4 rounded-2xl border border-natural-border bg-white space-y-3">
                <h4 className="font-serif font-bold text-natural-sage text-sm">{isRtl ? 'معلومات التوصيل والاتصال' : 'Shipping & Contact Details'}</h4>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">{isRtl ? 'الاسم الكامل' : 'Full Name'}</label>
                  <input 
                    type="text" 
                    defaultValue={currentUser.name}
                    className="w-full bg-natural-input/30 border border-natural-border rounded-xl px-3 py-2 text-xs text-natural-dark font-medium"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">{isRtl ? 'البريد الإلكتروني' : 'Email Address'}</label>
                  <input 
                    type="email" 
                    defaultValue={currentUser.email}
                    className="w-full bg-natural-input/30 border border-natural-border rounded-xl px-3 py-2 text-xs text-natural-dark font-medium"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">{isRtl ? 'المدينة / المنطقة' : 'City / Region'}</label>
                  <input 
                    type="text" 
                    defaultValue={currentUser.location || (isRtl ? 'الرياض، المملكة العربية السعودية' : 'Riyadh, Saudi Arabia')}
                    className="w-full bg-natural-input/30 border border-natural-border rounded-xl px-3 py-2 text-xs text-natural-dark font-medium"
                    readOnly
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-natural-border bg-amber-50/50 flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-xs text-amber-950">{isRtl ? 'انضم إلى مجتمع الحرفيين كصانع' : 'Become a Certified Artisan'}</h5>
                  <p className="text-[11px] text-amber-800 mt-0.5">{isRtl ? 'هل تصنع تحفاً يدوية أصيلة؟ اعرض إبداعاتك في سوق السنعين.' : 'Do you craft authentic handmade goods? Sell on Souq Al-Sana\'een.'}</p>
                </div>
                <button 
                  onClick={onClose}
                  className="px-3.5 py-1.5 bg-amber-900 text-white rounded-xl text-xs font-bold hover:bg-amber-950 transition-colors cursor-pointer"
                >
                  {isRtl ? 'تقديم طلب توثيق' : 'Apply Now'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
