import React, { useState, useEffect } from 'react';
import { UserProfile, VerificationApplication } from '../types';
import { db } from '../firebase';
import { collection, onSnapshot, doc, updateDoc, setDoc } from 'firebase/firestore';
import { ShieldCheck, Check, X, FileText, Clock, AlertCircle, ExternalLink, RefreshCw } from 'lucide-react';
import { Language, ARTISAN_AVATARS } from '../lib/translations';

interface AdminDashboardProps {
  admin: UserProfile;
  lang?: Language;
}

export default function AdminDashboard({ admin, lang = 'en' }: AdminDashboardProps) {
  const [applications, setApplications] = useState<VerificationApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedApp, setSelectedApp] = useState<VerificationApplication | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'approved' | 'denied'>('pending');

  const isRtl = lang === 'ar';

  useEffect(() => {
    // Listen to verification applications in real-time
    const unsub = onSnapshot(collection(db, 'verifications'), (snapshot) => {
      const appsList: VerificationApplication[] = [];
      snapshot.forEach((docSnap) => {
        appsList.push({ id: docSnap.id, ...docSnap.data() } as VerificationApplication);
      });
      // Sort: newest first
      appsList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setApplications(appsList);
      setLoading(false);
    }, (error) => {
      console.warn("Firestore listener error for verifications:", error);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const handleAction = async (app: VerificationApplication, status: 'approved' | 'denied') => {
    setIsSubmitting(true);
    try {
      // 1. Update verification application status
      const appRef = doc(db, 'verifications', app.id);
      await updateDoc(appRef, {
        status,
        adminNotes: feedback,
        reviewedAt: new Date().toISOString()
      });

      // 2. Update artisan profile isVerified flag
      const profileRef = doc(db, 'profiles', app.artisanId);
      await updateDoc(profileRef, {
        isVerified: status === 'approved'
      });

      // Reset feedback and close modal/details
      setFeedback('');
      setSelectedApp(null);
    } catch (err) {
      console.error("Error executing application action:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredApps = applications.filter((app) => {
    if (activeFilter === 'all') return true;
    return app.status === activeFilter;
  });

  return (
    <div id="admin-dashboard-container" className="max-w-6xl mx-auto pb-24 font-sans text-start">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-natural-border mb-8 gap-4">
        <div className="text-start">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-natural-terracotta/10 rounded-lg flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-natural-terracotta" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-natural-sage tracking-tight">
              {isRtl ? 'لوحة توثيق الحرفيين المشرفين' : 'Artisan Verification Admin Panel'}
            </h1>
          </div>
          <p className="text-xs text-natural-olive mt-1 font-semibold uppercase tracking-wider">
            {isRtl ? `مرحباً بالمسؤول، ${admin.name}` : `Welcome Administrator, ${admin.name}`}
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex bg-white p-1 rounded-xl border border-natural-border shadow-xs gap-1">
          {(['pending', 'approved', 'denied', 'all'] as const).map((filter) => {
            const labelMap = {
              pending: isRtl ? 'قيد المراجعة' : 'Pending',
              approved: isRtl ? 'مقبول / موثق' : 'Approved',
              denied: isRtl ? 'مرفوض' : 'Denied',
              all: isRtl ? 'الكل' : 'All'
            };
            return (
              <button
                key={filter}
                onClick={() => {
                  setActiveFilter(filter);
                  setSelectedApp(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  activeFilter === filter
                    ? 'bg-natural-sage text-white shadow-xs'
                    : 'text-gray-500 hover:bg-natural-input/50'
                }`}
              >
                {labelMap[filter]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Applications List */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-serif font-bold text-natural-sage text-sm uppercase tracking-wider mb-2">
            {isRtl ? `الطلبات المتاحة (${filteredApps.length})` : `Available Applications (${filteredApps.length})`}
          </h3>

          {loading ? (
            <div className="text-center py-12 bg-white border border-natural-border rounded-3xl flex flex-col items-center gap-2">
              <RefreshCw className="w-6 h-6 text-natural-sage animate-spin" />
              <p className="text-xs text-gray-400 font-medium">{isRtl ? 'جاري تحميل الطلبات...' : 'Loading applications...'}</p>
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-natural-border">
              <FileText className="w-12 h-12 text-natural-olive/25 mx-auto mb-3" />
              <h4 className="font-serif font-bold text-natural-sage mb-1">
                {isRtl ? 'لا توجد طلبات مطابقة' : 'No applications found'}
              </h4>
              <p className="text-xs text-gray-400 max-w-xs mx-auto">
                {isRtl 
                  ? 'لا توجد طلبات توثيق تتوافق مع التصفية الحالية.' 
                  : 'There are no verification applications matching your active filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredApps.map((app) => {
                const isSelected = selectedApp?.id === app.id;
                return (
                  <div
                    key={app.id}
                    onClick={() => {
                      setSelectedApp(app);
                      setFeedback(app.adminNotes || '');
                    }}
                    className={`bg-white border p-4 rounded-2xl cursor-pointer hover:border-natural-olive/60 transition-all text-start relative overflow-hidden ${
                      isSelected ? 'ring-2 ring-natural-sage border-transparent shadow-xs' : 'border-natural-border'
                    }`}
                  >
                    {/* Status ribbon */}
                    <div className="absolute top-4 right-4 flex items-center gap-1">
                      {app.status === 'pending' && (
                        <span className="bg-amber-100 text-amber-800 text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" />
                          {isRtl ? 'قيد المراجعة' : 'Pending'}
                        </span>
                      )}
                      {app.status === 'approved' && (
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" />
                          {isRtl ? 'موثق' : 'Approved'}
                        </span>
                      )}
                      {app.status === 'denied' && (
                        <span className="bg-rose-100 text-rose-800 text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-rose-200 flex items-center gap-0.5">
                          <X className="w-2.5 h-2.5" />
                          {isRtl ? 'مرفوض' : 'Denied'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-3">
                      <img
                        src={ARTISAN_AVATARS[app.artisanId] || "/src/assets/images/saudi_tariq_1791145310894.jpg"}
                        alt={app.artisanName}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover border border-natural-border flex-shrink-0"
                      />
                      <div className="space-y-1.5 pr-16 text-start flex-grow min-w-0">
                        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                          {app.craftType}
                        </span>
                        <h4 className="font-serif font-bold text-sm text-natural-sage truncate">
                          {app.artisanName}
                        </h4>
                        <p className="text-xs text-gray-500 truncate max-w-sm">
                          {app.documentType}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {isRtl ? 'تاريخ التقديم: ' : 'Submitted: '} {new Date(app.createdAt).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US')}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Detailed Review Area */}
        <div className="lg:col-span-5">
          {selectedApp ? (
            <div className="bg-white border border-natural-border rounded-3xl p-6 shadow-xs space-y-6 text-start">
              <div className="border-b border-natural-border pb-3 text-start">
                <span className="text-[10px] uppercase tracking-wider bg-natural-terracotta text-white font-extrabold px-2.5 py-1 rounded-full">
                  {selectedApp.status === 'pending' ? (isRtl ? 'مراجعة نشطة' : 'Active Review') : (isRtl ? 'سجل الطلب' : 'Archived Application')}
                </span>
                <div className="flex items-center gap-3 mt-3">
                  <img
                    src={ARTISAN_AVATARS[selectedApp.artisanId] || "/src/assets/images/saudi_tariq_1791145310894.jpg"}
                    alt={selectedApp.artisanName}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-2xl object-cover border border-natural-border shadow-2xs"
                  />
                  <div>
                    <h3 className="font-serif font-bold text-natural-sage text-base">
                      {selectedApp.artisanName}
                    </h3>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">{selectedApp.artisanEmail}</p>
                  </div>
                </div>
              </div>

              {/* Application details */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1">
                    {isRtl ? 'نوع الحرفة والتخصص' : 'Craft Type & Specialties'}
                  </h4>
                  <p className="text-xs text-natural-sage font-semibold">{selectedApp.craftType}</p>
                </div>

                <div>
                  <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1">
                    {isRtl ? 'نوع وثيقة الإثبات المقدمة' : 'Submitted Proof Document'}
                  </h4>
                  <p className="text-xs text-natural-sage font-semibold">{selectedApp.documentType}</p>
                </div>

                <div>
                  <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1">
                    {isRtl ? 'وصف أو تفاصيل الإثبات' : 'Proof Description / Details'}
                  </h4>
                  <p className="text-xs text-gray-600 bg-natural-input/30 p-3 rounded-xl border border-natural-border/30 leading-relaxed font-light">
                    {selectedApp.proofDescription}
                  </p>
                </div>

                {selectedApp.documentUrl && (
                  <div>
                    <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-1.5">
                      {isRtl ? 'المرفقات / صورة الوثيقة المعروضة' : 'Attached Document / Image Preview'}
                    </h4>
                    <div className="aspect-video bg-natural-input/20 border border-natural-border rounded-xl overflow-hidden relative group">
                      <img
                        src={selectedApp.documentUrl}
                        alt="Proof document"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <a
                        href={selectedApp.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute bottom-2.5 right-2.5 bg-white/90 p-1.5 rounded-lg border border-natural-border hover:bg-white text-natural-sage shadow-xs flex items-center gap-1 text-[10px] font-bold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isRtl ? 'عرض بالحجم الكامل' : 'Full Screen'}</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions Section */}
              {selectedApp.status === 'pending' ? (
                <div className="pt-4 border-t border-natural-border space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1.5">
                      {isRtl ? 'ملاحظات المشرف والتغذية الراجعة' : 'Administrator Feedback / Notes'}
                    </label>
                    <textarea
                      rows={3}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder={isRtl 
                        ? 'أدخل سبباً للرفض أو تهنئة للقبول والتوثيق هنا...' 
                        : 'Enter details for approval, or reason for denial to guide the artisan...'}
                      className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-xs px-3 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleAction(selectedApp, 'approved')}
                      disabled={isSubmitting}
                      className="py-2.5 bg-natural-olive hover:bg-natural-sage text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-gray-200"
                    >
                      <Check className="w-4 h-4" />
                      <span>{isRtl ? 'توثيق الحرفي' : 'Approve & Verify'}</span>
                    </button>

                    <button
                      onClick={() => handleAction(selectedApp, 'denied')}
                      disabled={isSubmitting}
                      className="py-2.5 bg-natural-terracotta hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-gray-200"
                    >
                      <X className="w-4 h-4" />
                      <span>{isRtl ? 'رفض الطلب' : 'Deny Application'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-natural-border text-start space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">
                    {isRtl ? 'قرار المراجعة النهائي' : 'Review Decision'}
                  </span>
                  <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                    selectedApp.status === 'approved' 
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                      : 'bg-rose-50 border-rose-100 text-rose-800'
                  }`}>
                    {selectedApp.status === 'approved' ? (
                      <Check className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="text-xs">
                      <p className="font-bold">
                        {selectedApp.status === 'approved' 
                          ? (isRtl ? 'تم قبول هذا الحرفي وتوثيقه' : 'Verified Artisan Approved') 
                          : (isRtl ? 'تم رفض طلب التوثيق' : 'Application Denied')}
                      </p>
                      {selectedApp.adminNotes && (
                        <p className="mt-1 font-light opacity-90 italic">
                          "{selectedApp.adminNotes}"
                        </p>
                      )}
                      <p className="text-[10px] mt-2 opacity-60">
                        {isRtl ? 'تاريخ المراجعة: ' : 'Reviewed on: '} {selectedApp.reviewedAt ? new Date(selectedApp.reviewedAt).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US') : ''}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-natural-input/10 border border-dashed border-natural-border rounded-3xl py-16 px-6 text-center">
              <AlertCircle className="w-10 h-10 text-natural-olive/30 mx-auto mb-2" />
              <h4 className="font-serif font-bold text-natural-sage text-sm">
                {isRtl ? 'مراجعة طلبات التوثيق' : 'Verification Review Workspace'}
              </h4>
              <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                {isRtl 
                  ? 'اختر أي طلب حرفي من القائمة الجانبية لعرض وثائقه وتفاصيل إثباتات حرفته والموافقة عليها.' 
                  : 'Select an application from the list to inspect credentials, read their craft story, and decide verification status.'}
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
