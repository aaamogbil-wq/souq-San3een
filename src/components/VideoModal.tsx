import { Language } from '../lib/translations';
import { X, Play, Sparkles, Volume2, ShieldCheck } from 'lucide-react';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  artisanName?: string;
  craftName?: string;
  videoUrl?: string;
  lang: Language;
}

export default function VideoModal({
  isOpen,
  onClose,
  title,
  artisanName,
  craftName,
  videoUrl,
  lang
}: VideoModalProps) {
  if (!isOpen) return null;
  const isRtl = lang === 'ar';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div 
        className="bg-natural-dark text-white rounded-3xl max-w-2xl w-full border border-white/10 shadow-2xl overflow-hidden animate-fade-in text-start relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-black/40 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#c9a84a]/20 border border-[#c9a84a]/50 flex items-center justify-center text-[#c9a84a]">
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </span>
            <div>
              <h3 className="font-serif font-bold text-sm text-[#f5ebd7] truncate max-w-md">
                {isRtl ? 'شاهد كيف صُنعت بيد الحرفي' : 'See How It\'s Made in the Studio'}
              </h3>
              <p className="text-[11px] text-gray-400">
                {artisanName ? `${artisanName} • ` : ''}{craftName || (isRtl ? 'صناعة يدوية أصيلة' : 'Authentic Craft')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Canvas Presentation */}
        <div className="relative aspect-16/9 bg-black flex items-center justify-center overflow-hidden">
          {videoUrl ? (
            <video 
              src={videoUrl} 
              controls 
              autoPlay 
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="text-center p-6 space-y-4 max-w-md">
              <div className="w-16 h-16 rounded-3xl bg-[#c9a84a]/20 border border-[#c9a84a]/50 flex items-center justify-center mx-auto text-3xl animate-pulse">
                📽️
              </div>
              <h4 className="font-serif font-bold text-base text-[#f5ebd7]">
                {title}
              </h4>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                {isRtl
                  ? 'توثيق بصري مباشر لخطوات تشكيل الطين، ونحت الخشب، وسف السعف، وتطريز زري البشت في ورشة الحرفي السعودي.'
                  : 'Documenting the manual steps of clay throwing, wood sculpting, and royal gold embroidery in the artisan studio.'}
              </p>
              <div className="inline-flex items-center gap-1.5 bg-[#1b3d26] text-[#c9a84a] text-xs font-bold px-3 py-1.5 rounded-full border border-[#c9a84a]/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isRtl ? 'صناعة يدوية 100% موثقة بالفيديو' : '100% Verified Handmade Process'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/30 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
          <span>{isRtl ? 'سوق السنعين • توثيق الحرف الوطنية' : 'Souq Al-Sana\'een • Living Heritage'}</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            {isRtl ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
