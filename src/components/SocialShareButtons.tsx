import React, { useState } from 'react';
import { Copy, Check, Share2 } from 'lucide-react';
import { Language } from '../lib/translations';

interface SocialShareButtonsProps {
  url?: string;
  title: string;
  summary?: string;
  lang?: Language;
  variant?: 'inline' | 'buttons' | 'compact';
  showLabel?: boolean;
}

export default function SocialShareButtons({
  url,
  title,
  summary = '',
  lang = 'ar',
  variant = 'buttons',
  showLabel = true
}: SocialShareButtonsProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const isRtl = lang === 'ar';

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : 'https://souqalsanaeen.sa');
  const fullShareText = `${title}${summary ? ` - ${summary}` : ''}\n${isRtl ? 'سوق السنعين - منصة الحرفيين المبدعين من ذوي الإعاقة' : 'Souq Al-Sana\'een - Empowering Talented Artisans'}`;

  // Encoded URL & text
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(fullShareText);

  // Social Links
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const telegramUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = shareUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.warn("Failed to copy link: ", err);
    }
  };

  const handleNativeShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: fullShareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        console.warn("Native share cancelled or failed: ", err);
      }
    }
    // Fallback to copy
    handleCopyLink(e);
  };

  const openShareWindow = (shareLink: string, e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(shareLink, '_blank', 'noopener,noreferrer,width=600,height=500');
  };

  // Compact circular version (e.g. For card headers or floating bars)
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        {/* WhatsApp */}
        <button
          onClick={(e) => openShareWindow(whatsappUrl, e)}
          className="w-7 h-7 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-transform hover:scale-110 shadow-xs cursor-pointer"
          title={isRtl ? 'مشاركة عبر واتساب' : 'Share on WhatsApp'}
          aria-label="WhatsApp"
        >
          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
          </svg>
        </button>

        {/* X (Twitter) */}
        <button
          onClick={(e) => openShareWindow(xUrl, e)}
          className="w-7 h-7 rounded-full bg-black hover:bg-neutral-800 text-white flex items-center justify-center transition-transform hover:scale-110 shadow-xs cursor-pointer"
          title={isRtl ? 'مشاركة على منصة إكس' : 'Share on X'}
          aria-label="X"
        >
          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        </button>

        {/* Copy Link */}
        <button
          onClick={handleCopyLink}
          className={`w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 shadow-xs cursor-pointer ${
            copied ? 'bg-natural-olive text-white' : 'bg-natural-input hover:bg-natural-border text-natural-sage'
          }`}
          title={copied ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ الرابط' : 'Copy link')}
          aria-label="Copy Link"
        >
          {copied ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-natural-bg/70 border border-natural-border/70 rounded-2xl p-3.5 md:p-4 text-start">
      {showLabel && (
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-natural-sage">
            <Share2 className="w-4 h-4 text-natural-terracotta" />
            <span>{isRtl ? 'مشاركة عبر وسائل التواصل الاجتماعي' : 'Share via Social Media'}</span>
          </div>
          {copied && (
            <span className="text-[11px] font-bold text-natural-olive flex items-center gap-1 animate-fade-in bg-natural-olive/10 px-2 py-0.5 rounded-full">
              <Check className="w-3 h-3 stroke-[2.5]" />
              {isRtl ? 'تم نسخ الرابط!' : 'Link copied!'}
            </span>
          )}
        </div>
      )}

      {/* Button Row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* WhatsApp */}
        <button
          onClick={(e) => openShareWindow(whatsappUrl, e)}
          className="flex items-center gap-2 px-3 py-2 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] dark:text-[#25D366] border border-[#25D366]/30 rounded-xl text-xs font-bold transition-all hover:scale-[1.02] cursor-pointer shadow-xs active:scale-95"
          title="WhatsApp"
        >
          <svg className="w-4 h-4 fill-current text-[#25D366]" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
          </svg>
          <span>{isRtl ? 'واتساب' : 'WhatsApp'}</span>
        </button>

        {/* X (formerly Twitter) */}
        <button
          onClick={(e) => openShareWindow(xUrl, e)}
          className="flex items-center gap-2 px-3 py-2 bg-black/5 hover:bg-black/10 text-neutral-900 border border-neutral-300 rounded-xl text-xs font-bold transition-all hover:scale-[1.02] cursor-pointer shadow-xs active:scale-95"
          title="X (Twitter)"
        >
          <svg className="w-3.5 h-3.5 fill-current text-black" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          <span>{isRtl ? 'منصة إكس' : 'X (Twitter)'}</span>
        </button>

        {/* Facebook */}
        <button
          onClick={(e) => openShareWindow(facebookUrl, e)}
          className="flex items-center gap-2 px-3 py-2 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] border border-[#1877F2]/30 rounded-xl text-xs font-bold transition-all hover:scale-[1.02] cursor-pointer shadow-xs active:scale-95"
          title="Facebook"
        >
          <svg className="w-4 h-4 fill-current text-[#1877F2]" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          <span>{isRtl ? 'فيسبوك' : 'Facebook'}</span>
        </button>

        {/* Telegram */}
        <button
          onClick={(e) => openShareWindow(telegramUrl, e)}
          className="flex items-center gap-2 px-3 py-2 bg-[#229ED9]/10 hover:bg-[#229ED9]/20 text-[#229ED9] border border-[#229ED9]/30 rounded-xl text-xs font-bold transition-all hover:scale-[1.02] cursor-pointer shadow-xs active:scale-95"
          title="Telegram"
        >
          <svg className="w-4 h-4 fill-current text-[#229ED9]" viewBox="0 0 24 24">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.198 1.006.128.832.942z"/>
          </svg>
          <span>{isRtl ? 'تيليجرام' : 'Telegram'}</span>
        </button>

        {/* Copy Link */}
        <button
          onClick={handleCopyLink}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:scale-[1.02] cursor-pointer shadow-xs active:scale-95 border ${
            copied
              ? 'bg-natural-olive text-white border-natural-olive shadow-sm'
              : 'bg-white hover:bg-natural-input/80 text-natural-sage border-natural-border'
          }`}
          title={isRtl ? 'نسخ الرابط المباشر' : 'Copy direct link'}
        >
          {copied ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Copy className="w-4 h-4 text-natural-sage" />}
          <span>{copied ? (isRtl ? 'تم نسخ الرابط!' : 'Copied!') : (isRtl ? 'نسخ الرابط' : 'Copy Link')}</span>
        </button>

        {/* System share if available */}
        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <button
            onClick={handleNativeShare}
            className="flex items-center gap-1.5 px-3 py-2 bg-natural-sage text-white hover:bg-natural-olive rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            title={isRtl ? 'مزيد من الخيارات' : 'More sharing options'}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{isRtl ? 'مشاركة عبر النظام' : 'More'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
