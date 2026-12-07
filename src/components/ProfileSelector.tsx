import { UserProfile } from '../types';
import { Users, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Language, t } from '../lib/translations';

interface ProfileSelectorProps {
  currentUser: UserProfile;
  allArtisans: UserProfile[];
  buyerUser: UserProfile;
  adminUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
  lang?: Language;
  onGoogleSignIn?: () => void;
  onGoogleSignOut?: () => void;
  isGoogleAuthenticated?: boolean;
}

export default function ProfileSelector({
  currentUser,
  allArtisans,
  buyerUser,
  adminUser,
  onSelectUser,
  lang = 'en',
  onGoogleSignIn,
  onGoogleSignOut,
  isGoogleAuthenticated = false
}: ProfileSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isRtl = lang === 'ar';

  const getRoleBadgeLabel = () => {
    if (currentUser.role === 'artisan') return t('artisanBadge', lang);
    if (currentUser.role === 'admin') return isRtl ? 'المسؤول' : 'Admin';
    return t('buyerMode', lang);
  };

  return (
    <div className="relative">
      <button
        id="profile-selector-dropdown-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-natural-input hover:bg-natural-border/60 text-natural-sage rounded-xl text-xs font-semibold cursor-pointer border border-natural-border transition-all"
      >
        <Users className="w-3.5 h-3.5 text-natural-terracotta" />
        <span>
          {t('roleLabel', lang)}: <strong className="font-bold text-natural-dark">{currentUser.name}</strong> ({getRoleBadgeLabel()})
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-natural-sage" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className={`absolute ${isRtl ? 'left-0' : 'right-0'} mt-2 w-64 bg-white border border-natural-border rounded-2xl shadow-xl z-50 p-2.5 space-y-1 text-start`}>
            {/* Google Sign-In / Sign-Out */}
            <div className="px-3 py-2 border-b border-natural-border mb-2">
              {isGoogleAuthenticated ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    {currentUser.profileImage ? (
                      <img src={currentUser.profileImage} alt={currentUser.name} className="w-5 h-5 rounded-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-natural-olive text-white flex items-center justify-center font-bold text-[9px]">G</div>
                    )}
                    <div className="min-w-0 flex-grow text-start">
                      <p className="text-xs font-bold text-natural-sage truncate">{currentUser.name}</p>
                      <p className="text-[9px] text-gray-400 truncate">{currentUser.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (onGoogleSignOut) onGoogleSignOut();
                      setIsOpen(false);
                    }}
                    className="w-full text-center py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-[10px] rounded-lg border border-rose-100 cursor-pointer transition-colors"
                  >
                    {isRtl ? 'تسجيل الخروج من Google' : 'Sign Out of Google'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (onGoogleSignIn) onGoogleSignIn();
                    setIsOpen(false);
                  }}
                  className="w-full py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 font-bold text-[10px] rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.53-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-8.82z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.11-6.68-4.96H1.21v3.15C3.18 21.88 7.31 24 12 24z" />
                    <path fill="#FBBC05" d="M5.32 14.24A7.16 7.16 0 0 1 5 12c0-.79.13-1.57.32-2.34V6.51H1.21A11.94 11.94 0 0 0 0 12c0 1.92.45 3.74 1.21 5.34l4.11-3.1z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.18 2.12 1.21 5.34l4.11 3.15c.94-2.85 3.57-4.96 6.68-4.96z" />
                  </svg>
                  <span>{isRtl ? 'تسجيل الدخول بـ Google' : 'Sign in with Google'}</span>
                </button>
              )}
            </div>

            <p className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 px-3 mb-1.5">
              {t('switchPerspective', lang)}
            </p>
            
            {/* Buyer Profile */}
            <button
              onClick={() => {
                onSelectUser(buyerUser);
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                currentUser.uid === buyerUser.uid
                  ? 'bg-natural-olive/10 text-natural-sage border border-natural-olive/20'
                  : 'hover:bg-natural-input/35 text-gray-700'
              }`}
            >
              {buyerUser.profileImage ? (
                <img 
                  src={buyerUser.profileImage} 
                  alt={buyerUser.name}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-lg object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-lg bg-natural-sage/10 text-natural-sage flex items-center justify-center font-bold text-[10px]">
                  S
                </div>
              )}
              <div className="min-w-0 flex-grow text-start">
                <span className="block font-bold text-natural-sage truncate">{buyerUser.name}</span>
                <span className="block text-[9px] text-gray-400">{t('buyerMode', lang)}</span>
              </div>
            </button>

            {/* Admin Profile */}
            <button
              onClick={() => {
                onSelectUser(adminUser);
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                currentUser.uid === adminUser.uid
                  ? 'bg-natural-olive/10 text-natural-sage border border-natural-olive/20'
                  : 'hover:bg-natural-input/35 text-gray-700'
              }`}
            >
              {adminUser.profileImage ? (
                <img 
                  src={adminUser.profileImage} 
                  alt={adminUser.name}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-lg object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-lg bg-natural-terracotta/10 text-natural-terracotta flex items-center justify-center font-bold text-[10px]">
                  A
                </div>
              )}
              <div className="min-w-0 flex-grow text-start">
                <span className="block font-bold text-natural-terracotta truncate">{adminUser.name}</span>
                <span className="block text-[9px] text-gray-400">{isRtl ? 'مشرف المنصة والتوثيق' : 'Platform & Verification Lead'}</span>
              </div>
            </button>

            <div className="border-t border-natural-border my-1.5"></div>

            <p className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 px-3 mb-1">
              {t('actAsArtisans', lang)}
            </p>
            {allArtisans.map((artisan) => (
              <button
                key={artisan.uid}
                onClick={() => {
                  onSelectUser(artisan);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                  currentUser.uid === artisan.uid
                    ? 'bg-natural-olive/10 text-natural-sage border border-natural-olive/20'
                    : 'hover:bg-natural-input/35 text-gray-700'
                }`}
              >
                <img 
                  src={artisan.profileImage} 
                  alt={artisan.name}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-grow text-start">
                  <span className="block font-bold text-natural-sage truncate">{artisan.name}</span>
                  <span className="block text-[9px] text-gray-400">{t('artisanBadge', lang)} ({artisan.location?.split(',')[0]})</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
