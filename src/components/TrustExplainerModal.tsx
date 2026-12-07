import { Language } from '../lib/translations';
import { TRUST_PILLARS } from '../lib/marketplaceData';
import { X, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface TrustExplainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export default function TrustExplainerModal({
  isOpen,
  onClose,
  lang
}: TrustExplainerModalProps) {
  if (!isOpen) return null;
  const isRtl = lang === 'ar';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full border border-natural-border shadow-2xl overflow-hidden animate-fade-in text-start relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#1b3d26] to-[#244f33] text-white flex items-center justify-between border-b border-[#c9a84a]/30">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#c9a84a]/20 border border-[#c9a84a]/50 flex items-center justify-center text-2xl shadow-xs">
              🛡️
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-[#f5ebd7] flex items-center gap-2">
                <span>{isRtl ? 'ميثاق الموثوقية في سوق السنعين' : 'Trust Charter at Souq Al-Sana\'een'}</span>
              </h2>
              <p className="text-xs text-white/80 font-light mt-0.5">
                {isRtl ? 'كيف نضمن لك أصالة التحفة اليدوية ومصداقية الحرفي المعتمد' : 'How we safeguard authenticity, human craftsmanship, and fair trade'}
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

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-800 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-900 leading-relaxed font-medium">
              {isRtl
                ? 'في سوق السنعين، لا نعتبر الحرفة مجرد بضاعة وسعر؛ بل هي عهد إنساني بينك وبين صانعها. تخضع كل ورشة وحرفي لبروتوكول تدقيق وتحقق صارم لضمان الجودة والصناعة اليدوية 100% دون تدخل الآلات التجارية.'
                : 'At Souq Al-Sana\'een, craftsmanship is not merely an item and a price tag. It is a human covenant. Every artisan and studio undergoes thorough verification to ensure 100% genuine manual craftsmanship.'}
            </p>
          </div>

          <div className="space-y-3">
            {TRUST_PILLARS.map((pillar) => (
              <div 
                key={pillar.id}
                className="p-4 rounded-2xl border border-natural-border bg-white hover:border-[#c9a84a]/50 hover:bg-natural-input/10 transition-all flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-natural-olive/15 text-natural-olive font-extrabold flex items-center justify-center text-lg flex-shrink-0">
                  {pillar.icon}
                </div>
                <div className="min-w-0 flex-grow text-start">
                  <h4 className="font-serif font-bold text-natural-sage text-sm mb-1 flex items-center gap-1.5">
                    <span>{isRtl ? pillar.titleAr : pillar.titleEn}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline" />
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {isRtl ? pillar.descriptionAr : pillar.descriptionEn}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 text-center">
            <button
              onClick={onClose}
              className="w-full py-3 bg-[#1b3d26] hover:bg-[#244f33] text-white rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-98"
            >
              {isRtl ? 'فهمت، متابعة التسوق الآمن' : 'Understood, Continue Secure Shopping'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
