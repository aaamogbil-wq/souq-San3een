import { Language } from '../lib/translations';
import { Home, Compass, Search, Heart, User, ShoppingBag } from 'lucide-react';

interface MobileBottomNavProps {
  currentView: string;
  onNavigate: (view: any) => void;
  onOpenSearch: () => void;
  onOpenMySouq: () => void;
  favoritesCount: number;
  cartCount: number;
  lang: Language;
}

export default function MobileBottomNav({
  currentView,
  onNavigate,
  onOpenSearch,
  onOpenMySouq,
  favoritesCount,
  cartCount,
  lang
}: MobileBottomNavProps) {
  const isRtl = lang === 'ar';

  return (
    <nav 
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-natural-border px-3 py-2 flex items-center justify-around shadow-lg"
    >
      {/* Home */}
      <button
        onClick={() => onNavigate('browse')}
        className={`flex flex-col items-center gap-0.5 cursor-pointer py-1 px-2 rounded-xl transition-colors ${
          currentView === 'browse' ? 'text-[#1b3d26] font-bold' : 'text-gray-400 hover:text-natural-sage'
        }`}
      >
        <Home className={`w-5 h-5 ${currentView === 'browse' ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px]">{isRtl ? 'الرئيسية' : 'Home'}</span>
      </button>

      {/* Directory / Explore Artisans */}
      <button
        onClick={() => onNavigate('artisans-directory')}
        className={`flex flex-col items-center gap-0.5 cursor-pointer py-1 px-2 rounded-xl transition-colors ${
          currentView === 'artisans-directory' ? 'text-[#1b3d26] font-bold' : 'text-gray-400 hover:text-natural-sage'
        }`}
      >
        <Compass className={`w-5 h-5 ${currentView === 'artisans-directory' ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px]">{isRtl ? 'الحرفيون' : 'Artisans'}</span>
      </button>

      {/* Search trigger */}
      <button
        onClick={onOpenSearch}
        className="flex flex-col items-center gap-0.5 cursor-pointer py-1 px-2 text-gray-400 hover:text-natural-sage transition-colors"
      >
        <Search className="w-5 h-5" />
        <span className="text-[10px]">{isRtl ? 'البحث الذكي' : 'Search'}</span>
      </button>

      {/* Wishlist */}
      <button
        onClick={() => onNavigate('favorites')}
        className={`flex flex-col items-center gap-0.5 cursor-pointer py-1 px-2 rounded-xl transition-colors relative ${
          currentView === 'favorites' ? 'text-rose-600 font-bold' : 'text-gray-400 hover:text-rose-500'
        }`}
      >
        <Heart className={`w-5 h-5 ${currentView === 'favorites' ? 'fill-rose-500 text-rose-500' : ''}`} />
        <span className="text-[10px]">{isRtl ? 'المفضلة' : 'Wishlist'}</span>
        {favoritesCount > 0 && (
          <span className="absolute top-0 right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {favoritesCount}
          </span>
        )}
      </button>

      {/* My Souq (Account) */}
      <button
        onClick={onOpenMySouq}
        className="flex flex-col items-center gap-0.5 cursor-pointer py-1 px-2 text-gray-400 hover:text-natural-sage transition-colors"
      >
        <User className="w-5 h-5" />
        <span className="text-[10px]">{isRtl ? 'سوقي' : 'My Souq'}</span>
      </button>
    </nav>
  );
}
