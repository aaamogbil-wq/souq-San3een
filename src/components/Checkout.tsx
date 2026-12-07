import React, { useState } from 'react';
import { CartItem, Order, UserProfile } from '../types';
import { ShieldCheck, CreditCard, Lock, Calendar, Key, CheckCircle, Loader2, Smartphone, ArrowRight, X, AlertCircle } from 'lucide-react';
import { db } from '../firebase';
import { doc, updateDoc, increment, setDoc } from 'firebase/firestore';
import { Language, t, formatPrice } from '../lib/translations';

interface CheckoutProps {
  cartItems: CartItem[];
  currentUser: UserProfile;
  onSuccess: (order: Order) => void;
  onCancel: () => void;
  lang?: Language;
}

export default function Checkout({
  cartItems,
  currentUser,
  onSuccess,
  onCancel,
  lang = 'ar'
}: CheckoutProps) {
  // Form State
  const [fullName, setFullName] = useState<string>(currentUser.name || 'سارة المقبل');
  const [addressLine1, setAddressLine1] = useState<string>('حي النخيل، طريق الملك فهد');
  const [city, setCity] = useState<string>('الرياض');
  const [state, setState] = useState<string>('منطقة الرياض');
  const [zipCode, setZipCode] = useState<string>('12382');
  const [country, setCountry] = useState<string>('المملكة العربية السعودية');

  // Selected Payment Method: 'apple_pay' | 'mada' | 'card'
  const [paymentMethod, setPaymentMethod] = useState<'apple_pay' | 'mada' | 'card'>('apple_pay');

  // Card Payment States (Mada / Credit Card)
  const [cardNumber, setCardNumber] = useState<string>('5888 4500 1234 5678');
  const [cardExpiry, setCardExpiry] = useState<string>('12/28');
  const [cardCVC, setCardCVC] = useState<string>('321');
  const [cardName, setCardName] = useState<string>(currentUser.name || 'سارة المقبل');

  // Modals & Interactive Flow States
  const [showApplePaySheet, setShowApplePaySheet] = useState<boolean>(false);
  const [showMadaOtpModal, setShowMadaOtpModal] = useState<boolean>(false);
  const [madaOtpCode, setMadaOtpCode] = useState<string>('123456');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);

  // Flow State
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isDone, setIsDone] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;
  const isRtl = lang === 'ar';

  // Format Card Number (adds spaces every 4 digits)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted);
  };

  // Format Expiry (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setCardExpiry(value);
  };

  // Format CVC
  const handleCVCChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    setCardCVC(value);
  };

  // Detect card type or Saudi bank for Mada
  const getCardInfo = () => {
    const rawNumber = cardNumber.replace(/\s+/g, '');
    if (paymentMethod === 'mada' || rawNumber.startsWith('5888') || rawNumber.startsWith('4406') || rawNumber.startsWith('4176') || rawNumber.startsWith('4463')) {
      let bankName = 'مصرف الراجحي (Al Rajhi)';
      if (rawNumber.startsWith('4406') || rawNumber.startsWith('4463')) bankName = 'البنك الأهلي السعودي (SNB)';
      if (rawNumber.startsWith('4176')) bankName = 'بنك الرياض (Riyad Bank)';
      return { type: 'mada', label: `مدى mada (${bankName})`, bank: bankName };
    }
    if (rawNumber.startsWith('4')) return { type: 'visa', label: 'Visa' };
    if (rawNumber.startsWith('5')) return { type: 'mastercard', label: 'Mastercard' };
    return { type: 'generic', label: 'Debit / Credit Card' };
  };

  // Pre-fill a demo Mada card
  const fillDemoMadaCard = () => {
    setPaymentMethod('mada');
    setCardNumber('5888 4512 8765 4321');
    setCardExpiry('09/29');
    setCardCVC('884');
    setCardName(currentUser.name || 'سارة المقبل');
  };

  // Final Order Finalizer
  const finalizeOrder = async (method: 'apple_pay' | 'mada' | 'card', details?: { brand?: string; last4?: string; authCode?: string }) => {
    setIsProcessing(true);

    // Deduct stock for each item in Firestore
    for (const item of cartItems) {
      try {
        const prodRef = doc(db, 'products', item.product.id);
        await updateDoc(prodRef, {
          stock: increment(-item.quantity)
        });
      } catch (error) {
        console.warn(`Could not update stock for product ${item.product.id} in Firestore:`, error);
      }
    }

    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const order: Order = {
      id: orderId,
      buyerId: currentUser.uid,
      buyerName: currentUser.name,
      items: cartItems,
      totalAmount: total,
      status: 'completed',
      paymentMethod: method,
      paymentDetails: details || {
        brand: method === 'apple_pay' ? 'Apple Pay (Mada)' : (method === 'mada' ? 'Mada Debit' : 'Credit Card'),
        last4: method === 'apple_pay' ? '5888' : cardNumber.slice(-4),
        authCode: `AUTH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      },
      createdAt: new Date().toISOString(),
      shippingAddress: {
        fullName,
        addressLine1,
        city,
        state,
        zipCode,
        country
      }
    };

    try {
      await setDoc(doc(db, 'orders', order.id), order);
    } catch (err) {
      console.warn("Could not save order to Firestore (fallback to local):", err);
    }

    try {
      const localOrdersStr = localStorage.getItem('local_orders') || '[]';
      const localOrders = JSON.parse(localOrdersStr);
      localOrders.push(order);
      localStorage.setItem('local_orders', JSON.stringify(localOrders));
    } catch (e) {
      console.warn("Error saving to local storage fallback", e);
    }

    setShowApplePaySheet(false);
    setShowMadaOtpModal(false);
    setIsProcessing(false);
    setCompletedOrder(order);
    setIsDone(true);
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod === 'apple_pay') {
      setShowApplePaySheet(true);
      return;
    }

    if (paymentMethod === 'mada') {
      setShowMadaOtpModal(true);
      return;
    }

    // Standard card: simulate processing directly
    setIsProcessing(true);
    setTimeout(() => {
      finalizeOrder('card', {
        brand: getCardInfo().label,
        last4: cardNumber.slice(-4),
        authCode: `CRD-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      });
    }, 1800);
  };

  // Execute Apple Pay Simulation
  const handleApplePayAuthorize = () => {
    setIsProcessing(true);
    setTimeout(() => {
      finalizeOrder('apple_pay', {
        brand: 'Apple Pay (مدى - مصرف الراجحي)',
        last4: '5888',
        authCode: `APAY-SA-${Math.floor(100000 + Math.random() * 900000)}`
      });
    }, 1600);
  };

  // Execute Mada OTP Simulation
  const handleMadaOtpVerify = () => {
    setIsVerifyingOtp(true);
    setTimeout(() => {
      setIsVerifyingOtp(false);
      finalizeOrder('mada', {
        brand: getCardInfo().label,
        last4: cardNumber.slice(-4) || '1234',
        authCode: `MADA-3DS-${Math.floor(100000 + Math.random() * 900000)}`
      });
    }, 1500);
  };

  // Success view
  if (isDone && completedOrder) {
    return (
      <div id="checkout-success-view" className="max-w-md mx-auto text-center py-12 px-4 text-start animate-fade-in">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-natural-olive/10 rounded-full border-4 border-natural-olive/20 text-natural-olive mb-6">
          <CheckCircle className="w-8 h-8" />
        </div>
        
        <h1 className="text-2xl font-serif font-bold text-natural-sage tracking-tight mb-2">
          {isRtl ? 'تم تأكيد طلبك بنجاح!' : 'Order Confirmed!'}
        </h1>
        <p className="text-gray-500 text-xs mb-4 font-medium uppercase tracking-wider">
          {isRtl ? 'رقم مرجع الطلب:' : 'Order Reference:'} {completedOrder.id}
        </p>

        {/* Payment Method Badge in Success Receipt */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-natural-input/80 border border-natural-border text-xs font-bold text-natural-sage mb-6">
          {completedOrder.paymentMethod === 'apple_pay' && (
            <span className="flex items-center gap-1.5 text-black">
              <span className="text-sm">Pay</span>
              <span className="text-gray-500 font-normal">({isRtl ? 'تم الدفع عبر Apple Pay' : 'Paid via Apple Pay'})</span>
            </span>
          )}
          {completedOrder.paymentMethod === 'mada' && (
            <span className="flex items-center gap-1.5 text-emerald-800">
              <span className="bg-[#00A349] text-white text-[10px] font-black px-1.5 py-0.5 rounded">mada</span>
              <span>{isRtl ? 'تم الدفع ببطاقة مدى البنكية' : 'Paid via Mada Debit Card'}</span>
            </span>
          )}
          {completedOrder.paymentMethod === 'card' && (
            <span className="flex items-center gap-1.5 text-natural-sage">
              <CreditCard className="w-3.5 h-3.5" />
              <span>{isRtl ? 'تم الدفع بالبطاقة' : 'Paid via Card'}</span>
            </span>
          )}
        </div>
        
        <div className="bg-white border border-natural-border rounded-3xl p-6 text-left space-y-4 mb-6 leading-relaxed text-sm text-start shadow-xs">
          <h3 className="font-serif font-bold text-natural-sage border-b border-natural-border pb-2">
            {isRtl ? 'تفاصيل الفاتورة والإيصال' : 'Receipt Details'}
          </h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {completedOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-xs text-gray-600">
                <span className="truncate pr-4 pl-4 font-light">{item.product.title} (x{item.quantity})</span>
                <span className="font-semibold text-natural-dark">{formatPrice(item.product.price * item.quantity, lang)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-natural-border pt-3 flex justify-between font-bold text-natural-sage">
            <span>{isRtl ? 'إجمالي المدفوع' : 'Total Paid'}</span>
            <span className="text-natural-terracotta">{formatPrice(completedOrder.totalAmount, lang)}</span>
          </div>
          <div className="pt-2 text-xs text-gray-500 border-t border-natural-input space-y-1">
            <span className="font-semibold block text-natural-sage">{isRtl ? 'عنوان الشحن والتوصيل:' : 'Shipping To:'}</span>
            <div>{completedOrder.shippingAddress.fullName}</div>
            <div>{completedOrder.shippingAddress.addressLine1}، {completedOrder.shippingAddress.city}، {completedOrder.shippingAddress.country}</div>
          </div>
        </div>

        <p className="text-xs text-gray-400 mb-8 font-light leading-relaxed">
          {isRtl 
            ? 'تمت معالجة دفعتك بأمان تام ومشفرة بالكامل. تم إشعار الحرفي وسيقوم بتجهيز شحنتك وإرسالها إليك. شكراً لدعمك المخلص للحرفيين ذوي الاحتياجات الخاصة في سوق السنعين!'
            : 'Your payment was processed securely. The artisan has been notified and will prepare your package. Thank you for supporting disabled artisans at Souq Al-Sana\'een!'}
        </p>

        <button
          onClick={() => onSuccess(completedOrder)}
          className="w-full py-3.5 bg-natural-sage hover:bg-natural-olive text-white rounded-2xl font-bold text-sm transition-colors cursor-pointer shadow-xs active:scale-95"
        >
          {isRtl ? 'العودة للمتجر الرئيسي' : 'Return to Marketplace'}
        </button>
      </div>
    );
  }

  return (
    <div id="checkout-form-container" className="max-w-4xl mx-auto pb-24 text-start">
      <button 
        onClick={onCancel}
        className="text-natural-sage hover:text-natural-olive mb-6 flex items-center gap-1 text-sm font-semibold cursor-pointer py-1.5"
      >
        {isRtl ? '← العودة لسلة المشتريات' : '← Back to Cart'}
      </button>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Side: Forms */}
        <form onSubmit={handleSubmit} className="md:col-span-7 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-3xl border border-natural-border p-6 shadow-xs space-y-4">
            <h2 className="font-serif font-bold text-natural-sage text-base flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-natural-input text-natural-sage flex items-center justify-center text-xs font-bold">1</span>
              {isRtl ? 'عنوان الشحن والتوصيل' : 'Shipping Address'}
            </h2>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'الاسم الكامل للمستلم' : 'Full Name'}</label>
                <input 
                  type="text" 
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isRtl ? 'سارة محمد المقبل' : 'Sarah Al-Mogbil'}
                  className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'عنوان الشارع / الحي / المعلم القريب' : 'Street Address / District'}</label>
                <input 
                  type="text" 
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder={isRtl ? 'حي النخيل، شارع الأمير سلطان' : 'Al-Nakheel District, King Fahd Rd'}
                  className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'المدينة' : 'City'}</label>
                  <select 
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  >
                    <option value="الرياض">الرياض (Riyadh)</option>
                    <option value="جدة">جدة (Jeddah)</option>
                    <option value="الدمام">الدمام (Dammam)</option>
                    <option value="الخبر">الخبر (Khobar)</option>
                    <option value="مكة المكرمة">مكة المكرمة (Makkah)</option>
                    <option value="المدينة المنورة">المدينة المنورة (Madinah)</option>
                    <option value="الأحساء">الأحساء (Al-Ahsa)</option>
                    <option value="أبها">أبها (Abha)</option>
                    <option value="تبوك">تبوك (Tabuk)</option>
                    <option value="حائل">حائل (Hail)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'المنطقة' : 'Province / State'}</label>
                  <input 
                    type="text" 
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder={isRtl ? 'منطقة الرياض' : 'Riyadh Region'}
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'الرمز البريدي' : 'ZIP / Postal Code'}</label>
                  <input 
                    type="text" 
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="12382"
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'الدولة' : 'Country'}</label>
                  <select 
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                  >
                    <option value="المملكة العربية السعودية">المملكة العربية السعودية (Saudi Arabia)</option>
                    <option value="الإمارات العربية المتحدة">الإمارات العربية المتحدة (UAE)</option>
                    <option value="الكويت">الكويت (Kuwait)</option>
                    <option value="البحرين">البحرين (Bahrain)</option>
                    <option value="عُمان">عُمان (Oman)</option>
                    <option value="قطر">قطر (Qatar)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Secure Payment section with Apple Pay and MADA */}
          <div className="bg-white rounded-3xl border border-natural-border p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-natural-border pb-3">
              <h2 className="font-serif font-bold text-natural-sage text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-natural-input text-natural-sage flex items-center justify-center text-xs font-bold">2</span>
                {isRtl ? 'وسيلة الدفع المشفرة' : 'Secure Payment'}
              </h2>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-natural-olive bg-natural-olive/10 px-2.5 py-1 rounded-full border border-natural-olive/20">
                <Lock className="w-3 h-3 fill-natural-olive" />
                {isRtl ? 'تشفير بنكي آمن SSL' : 'SSL ENCRYPTED'}
              </div>
            </div>

            {/* Payment Method Selector Tabs: Apple Pay | MADA | Card */}
            <div>
              <label className="text-xs font-bold text-natural-sage block mb-2">
                {isRtl ? 'اختر طريقة الدفع المفضلة لديك:' : 'Choose payment method:'}
              </label>

              <div className="grid grid-cols-3 gap-2">
                {/* 1. Apple Pay Tab */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('apple_pay')}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    paymentMethod === 'apple_pay'
                      ? 'border-black bg-neutral-900 text-white shadow-md scale-[1.02]'
                      : 'border-natural-border bg-natural-bg/50 hover:bg-natural-input text-natural-dark'
                  }`}
                >
                  <span className="text-lg font-black tracking-tight font-sans">Pay</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    {isRtl ? 'آبل باي' : 'Apple Pay'}
                  </span>
                </button>

                {/* 2. MADA Tab */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mada')}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    paymentMethod === 'mada'
                      ? 'border-[#00A349] bg-emerald-50 text-[#006C35] shadow-md scale-[1.02]'
                      : 'border-natural-border bg-natural-bg/50 hover:bg-natural-input text-natural-dark'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span className="bg-[#00A349] text-white text-[10px] font-black px-1.5 py-0.5 rounded shadow-xs">mada</span>
                    <span className="font-bold text-xs">مدى</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    {isRtl ? 'بطاقة مدى' : 'Mada Debit'}
                  </span>
                </button>

                {/* 3. Card Tab */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-natural-olive bg-natural-olive/10 text-natural-sage shadow-md scale-[1.02]'
                      : 'border-natural-border bg-natural-bg/50 hover:bg-natural-input text-natural-dark'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    {isRtl ? 'بطاقة بنكية' : 'Credit Card'}
                  </span>
                </button>
              </div>
            </div>

            {/* TAB 1: APPLE PAY VIEW */}
            {paymentMethod === 'apple_pay' && (
              <div className="bg-neutral-50 rounded-2xl border border-neutral-200 p-5 space-y-4 animate-fade-in text-start">
                <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold">
                      
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-neutral-900">{isRtl ? 'الدفع بلمسة واحدة عبر Apple Pay' : 'One-Touch Apple Pay'}</h4>
                      <p className="text-[11px] text-neutral-500">{isRtl ? 'مدعوم لجميع بطاقات مدى والبطاقات البنكية في السعودية' : 'Supported for all Saudi Mada & Credit cards'}</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full">
                    {isRtl ? 'جاهز' : 'Ready'}
                  </span>
                </div>

                <div className="bg-white rounded-xl p-3 border border-neutral-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-6 bg-gradient-to-tr from-emerald-800 to-emerald-600 rounded flex items-center justify-center text-[8px] font-bold text-white shadow-xs">
                      mada
                    </div>
                    <div>
                      <span className="font-bold text-neutral-900 block">{isRtl ? 'مدى - مصرف الراجحي' : 'Mada - Al Rajhi Bank'}</span>
                      <span className="text-neutral-400 font-mono text-[10px]">•••• 5888</span>
                    </div>
                  </div>
                  <span className="text-neutral-400 text-[10px]">{isRtl ? 'محفظة Apple Wallet' : 'Apple Wallet'}</span>
                </div>

                <p className="text-xs text-neutral-600 leading-relaxed">
                  {isRtl 
                    ? 'سيتم تفعيل المصادقة الفورية الآمنة عبر Face ID أو Touch ID بمجرد النقر على زر الدفع أدناه دون الحاجة لإدخال أرقام بطاقتك يدوياً.'
                    : 'Instant biometric authorization via Face ID or Touch ID will be triggered with zero manual card entry required.'}
                </p>

                {/* Big Official Apple Pay Button */}
                <button
                  type="button"
                  onClick={() => setShowApplePaySheet(true)}
                  className="w-full py-4 bg-black hover:bg-neutral-800 text-white rounded-2xl text-base font-bold flex items-center justify-center gap-2 transition-transform active:scale-98 cursor-pointer shadow-md"
                >
                  <span className="text-xl"></span>
                  <span>{isRtl ? 'ادفع الآن بواسطة Pay' : 'Pay with Pay'}</span>
                  <span className="text-neutral-400 font-normal">({formatPrice(total, lang)})</span>
                </button>
              </div>
            )}

            {/* TAB 2: MADA VIEW */}
            {paymentMethod === 'mada' && (
              <div className="space-y-4 animate-fade-in text-start">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#00A349] text-white text-xs font-black px-2 py-0.5 rounded">mada</span>
                    <span className="text-xs font-bold text-natural-sage">{isRtl ? 'شبكة المدفوعات الوطنية السعودية (مدى)' : 'Saudi National Payment Network (mada)'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={fillDemoMadaCard}
                    className="text-[11px] font-bold text-natural-olive hover:text-natural-terracotta underline cursor-pointer"
                  >
                    {isRtl ? 'استخدام بطاقة مدى تجريبية' : 'Fill Demo Mada Card'}
                  </button>
                </div>

                {/* Visual Mada Card */}
                <div className="relative h-44 bg-gradient-to-tr from-[#004D25] via-[#006C35] to-[#00A349] rounded-2xl p-5 text-white shadow-md flex flex-col justify-between overflow-hidden text-start">
                  <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
                  
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-emerald-100">{isRtl ? 'بطاقة مدى المصرفية' : 'MADA DEBIT CARD'}</p>
                      <p className="text-xs font-bold mt-1 text-white">{getCardInfo().bank || 'Saudi Bank'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* EMV Chip */}
                      <div className="w-8 h-6 bg-amber-300 rounded-sm border border-amber-400 shadow-xs flex items-center justify-center opacity-90">
                        <div className="w-full h-0.5 bg-amber-500"></div>
                      </div>
                      <span className="bg-white text-[#006C35] font-black text-xs px-2 py-0.5 rounded shadow-sm">
                        mada
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-lg font-mono tracking-widest text-white/95">
                      {cardNumber || '5888 •••• •••• ••••'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[8px] uppercase tracking-wider text-emerald-200">{isRtl ? 'اسم حامل البطاقة' : 'Card Holder'}</p>
                      <p className="text-xs font-bold truncate max-w-[150px] uppercase">{cardName || 'SARAH AL-MOGBIL'}</p>
                    </div>
                    <div className="flex gap-4">
                      <div>
                        <p className="text-[8px] uppercase tracking-wider text-emerald-200">{isRtl ? 'تنتهي في' : 'Expires'}</p>
                        <p className="text-xs font-bold font-mono">{cardExpiry || '12/28'}</p>
                      </div>
                      <div>
                        <p className="text-[8px] uppercase tracking-wider text-emerald-200">{isRtl ? 'رمز الأمان' : 'CVV'}</p>
                        <p className="text-xs font-bold font-mono">{cardCVC || '•••'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mada Card Inputs */}
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'اسم حامل بطاقة مدى' : 'Cardholder Name'}</label>
                    <input 
                      type="text" 
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="سارة محمد المقبل"
                      className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'رقم بطاقة مدى (١٦ رقماً)' : 'Mada Card Number (16 digits)'}</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="5888 4500 1234 5678"
                        className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm pl-11 pr-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start font-mono"
                      />
                      <span className="absolute left-3 top-2.5 bg-[#00A349] text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                        mada
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'تاريخ الانتهاء' : 'Expiration Date'}</label>
                      <input 
                        type="text" 
                        required
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'رمز التحقق (CVV)' : 'Security Code (CVV)'}</label>
                      <input 
                        type="password" 
                        required
                        value={cardCVC}
                        onChange={handleCVCChange}
                        placeholder="•••"
                        className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start font-mono"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-4 bg-[#006C35] hover:bg-[#004D25] text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer shadow-md"
                >
                  <span className="bg-white text-[#006C35] font-black text-xs px-2 py-0.5 rounded">mada</span>
                  <span>{isRtl ? 'ادفع الآن عبر مدى' : 'Pay via Mada'} — {formatPrice(total, lang)}</span>
                </button>
              </div>
            )}

            {/* TAB 3: REGULAR CREDIT CARD VIEW */}
            {paymentMethod === 'card' && (
              <div className="space-y-4 animate-fade-in text-start">
                <div className="relative h-44 bg-gradient-to-tr from-natural-sage via-natural-olive to-natural-olive/80 rounded-2xl p-5 text-white shadow-md flex flex-col justify-between overflow-hidden text-start">
                  <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
                  
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-natural-input/80">{isRtl ? 'بطاقة بنكية' : 'Credit / Debit Card'}</p>
                      <p className="text-xs font-bold mt-1 text-white">{getCardInfo().label}</p>
                    </div>
                    <CreditCard className="w-8 h-8 text-white/90" />
                  </div>

                  <div>
                    <p className="text-lg font-mono tracking-widest text-white/90">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[8px] uppercase tracking-wider text-natural-input/70">{isRtl ? 'اسم حامل البطاقة' : 'Card Holder'}</p>
                      <p className="text-xs font-bold truncate max-w-[150px] uppercase">{cardName || 'YOUR NAME'}</p>
                    </div>
                    <div className="flex gap-4">
                      <div>
                        <p className="text-[8px] uppercase tracking-wider text-natural-input/70">{isRtl ? 'تنتهي في' : 'Expires'}</p>
                        <p className="text-xs font-bold font-mono">{cardExpiry || 'MM/YY'}</p>
                      </div>
                      <div>
                        <p className="text-[8px] uppercase tracking-wider text-natural-input/70">{isRtl ? 'رمز الأمان' : 'CVC'}</p>
                        <p className="text-xs font-bold font-mono">{cardCVC || '•••'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'اسم حامل البطاقة' : 'Cardholder Name'}</label>
                    <input 
                      type="text" 
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Sarah Al-Mogbil"
                      className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'رقم البطاقة' : 'Card Number'}</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4111 2222 3333 4444"
                        className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm pl-11 pr-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
                      />
                      <CreditCard className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'تاريخ الانتهاء' : 'Expiration Date'}</label>
                      <input 
                        type="text" 
                        required
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 block mb-1">{isRtl ? 'رمز الأمان (CVC)' : 'Security Code (CVC)'}</label>
                      <input 
                        type="password" 
                        required
                        value={cardCVC}
                        onChange={handleCVCChange}
                        placeholder="•••"
                        className="w-full bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-2.5 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start font-mono"
                      />
                    </div>
                  </div>
                </div>

                <button
                  id="pay-securely-btn"
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-4 bg-natural-sage text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 hover:bg-natural-olive hover:shadow-md transition-all active:scale-98 cursor-pointer disabled:bg-natural-input disabled:text-gray-400"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {isRtl ? 'جاري التحقق والمصادقة البنكية المشفرة...' : 'Authorizing Secure Payment...'}
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5" />
                      {isRtl ? 'ادفع الآن بأمان' : 'Pay Securely'} — {formatPrice(total, lang)}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </form>

        {/* Right Side: Order Summary Card */}
        <div className="md:col-span-5 bg-white rounded-3xl p-6 border border-natural-border space-y-4">
          <h3 className="font-serif font-bold text-natural-sage text-sm uppercase tracking-wider border-b border-natural-border pb-2">
            {isRtl ? 'ملخص الطلب' : 'Order Summary'}
          </h3>
          
          <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1 text-start">
            {cartItems.map((item) => (
              <div key={item.product.id} className="flex gap-3 items-center">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-natural-input flex-shrink-0 border border-natural-border">
                  <img 
                    src={item.product.imageUrl} 
                    alt={item.product.title} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-grow min-w-0">
                  <h4 className="font-serif font-bold text-natural-sage text-xs truncate leading-tight">{item.product.title}</h4>
                  <span className="text-[10px] text-gray-400 block mt-0.5">{isRtl ? 'الكمية' : 'Qty'} {item.quantity} × {formatPrice(item.product.price, lang)}</span>
                </div>
                <span className="text-xs font-bold text-natural-dark">{formatPrice(item.product.price * item.quantity, lang)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs pt-3 border-t border-natural-border">
            <div className="flex justify-between text-gray-500">
              <span>{isRtl ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <span className="font-semibold text-natural-dark">{formatPrice(subtotal, lang)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>{isRtl ? 'تكلفة الشحن' : 'Shipping'}</span>
              <span className="font-semibold text-natural-dark">
                {shipping === 0 ? <span className="text-natural-olive font-bold">{isRtl ? 'مجاني' : 'FREE'}</span> : formatPrice(shipping, lang)}
              </span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>{isRtl ? 'ضريبة القيمة المضافة (٨٪)' : 'VAT (8%)'}</span>
              <span className="font-semibold text-natural-dark">{formatPrice(tax, lang)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-natural-sage pt-2 border-t border-natural-border">
              <span>{isRtl ? 'إجمالي المبلغ' : 'Total Amount'}</span>
              <span className="text-natural-terracotta">{formatPrice(total, lang)}</span>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="pt-4 border-t border-natural-input space-y-2 text-[11px] text-gray-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-natural-olive" />
              <span>{isRtl ? 'مدفوعات مؤمنة ومعتمدة في السعودية' : 'Certified & Secured Payments in KSA'}</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="px-2 py-0.5 bg-neutral-900 text-white rounded text-[10px] font-bold">Pay</span>
              <span className="px-2 py-0.5 bg-[#00A349] text-white rounded text-[10px] font-bold">mada</span>
              <span className="px-2 py-0.5 bg-blue-600 text-white rounded text-[10px] font-bold">VISA</span>
              <span className="px-2 py-0.5 bg-amber-600 text-white rounded text-[10px] font-bold">Mastercard</span>
            </div>
          </div>
        </div>
      </div>

      {/* APPLE PAY INTERACTIVE AUTHORIZATION SHEET MODAL */}
      {showApplePaySheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-5 text-start relative">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black"></span>
                <span className="text-lg font-bold">Pay</span>
              </div>
              <button 
                onClick={() => setShowApplePaySheet(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Apple Card Item */}
            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-8 bg-gradient-to-r from-emerald-800 to-emerald-600 rounded-lg flex items-center justify-center text-[10px] font-black text-white shadow-xs">
                  mada
                </div>
                <div>
                  <h4 className="font-bold text-xs text-neutral-900">{isRtl ? 'مصرف الراجحي (مدى)' : 'Al Rajhi Bank (mada)'}</h4>
                  <p className="text-[10px] text-neutral-400 font-mono">•••• 5888</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                {isRtl ? 'البطاقة الافتراضية' : 'Default'}
              </span>
            </div>

            {/* Shipping & Contact Summary */}
            <div className="space-y-2 text-xs border-y border-neutral-100 py-3 text-neutral-600">
              <div className="flex justify-between">
                <span>{isRtl ? 'المستلم:' : 'Contact:'}</span>
                <span className="font-bold text-neutral-900">{fullName}</span>
              </div>
              <div className="flex justify-between">
                <span>{isRtl ? 'الشحن إلى:' : 'Ship to:'}</span>
                <span className="font-medium text-neutral-900">{city}، {country}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-neutral-100 text-neutral-900">
                <span>{isRtl ? 'المبلغ الإجمالي:' : 'Total Amount:'}</span>
                <span className="text-emerald-700 font-extrabold">{formatPrice(total, lang)}</span>
              </div>
            </div>

            {/* Biometric Prompt Simulation */}
            <div className="text-center py-2 space-y-3">
              <div className="w-12 h-12 bg-neutral-100 text-neutral-800 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <Smartphone className="w-6 h-6" />
              </div>
              <p className="text-xs text-neutral-500 font-medium">
                {isRtl 
                  ? 'انقر لتأكيد الدفع عبر Face ID أو رمز المرور' 
                  : 'Confirm authorization with Face ID or Passcode'}
              </p>
            </div>

            {/* Confirm button */}
            <button
              onClick={handleApplePayAuthorize}
              disabled={isProcessing}
              className="w-full py-4 bg-black hover:bg-neutral-800 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-98 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isRtl ? 'جاري التحقق عبر Apple Pay...' : 'Authorizing with Apple Pay...'}</span>
                </>
              ) : (
                <>
                  <span className="text-lg"></span>
                  <span>{isRtl ? 'تأكيد الدفع عبر Apple Pay' : 'Authorize Apple Pay'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* MADA 3D-SECURE OTP MODAL */}
      {showMadaOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 text-start">
            <div className="flex items-center justify-between border-b border-natural-border pb-3">
              <div className="flex items-center gap-2">
                <span className="bg-[#00A349] text-white text-xs font-black px-2 py-0.5 rounded">mada</span>
                <h3 className="font-bold text-natural-sage text-sm">{isRtl ? 'التحقق الآمن لشبكة مدى (3D-Secure)' : 'Mada 3D-Secure Verification'}</h3>
              </div>
              <button 
                onClick={() => setShowMadaOtpModal(false)}
                className="w-7 h-7 rounded-full bg-natural-input hover:bg-natural-border flex items-center justify-center text-natural-sage cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              {isRtl 
                ? 'تم إرسال رمز التحقق لمرة واحدة (OTP) عبر رسالة نصية قصيرة SMS إلى رقم هاتفك المسجل لدى البنك لحماية عمليتك المالية.'
                : 'A one-time passcode (OTP) has been sent via SMS to your bank-registered mobile number to verify your transaction.'}
            </p>

            <div className="bg-natural-input/50 p-3 rounded-2xl border border-natural-border flex items-center justify-between text-xs">
              <span className="text-gray-500">{isRtl ? 'المبلغ المستحق:' : 'Transaction Amount:'}</span>
              <span className="font-bold text-natural-terracotta">{formatPrice(total, lang)}</span>
            </div>

            <div>
              <label className="text-xs font-bold text-natural-sage block mb-1">
                {isRtl ? 'رمز التحقق (OTP)' : 'Verification Code (OTP)'}
              </label>
              <input 
                type="text"
                maxLength={6}
                value={madaOtpCode}
                onChange={(e) => setMadaOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full text-center tracking-widest text-lg font-mono font-bold bg-white border border-natural-border text-natural-dark py-2.5 rounded-xl focus:ring-2 focus:ring-[#00A349] outline-hidden"
              />
              <span className="text-[10px] text-gray-400 block mt-1 text-center">
                {isRtl ? 'رمز تجريبي تم تعبئته تلقائياً: 123456' : 'Demo OTP pre-filled: 123456'}
              </span>
            </div>

            <button
              onClick={handleMadaOtpVerify}
              disabled={isVerifyingOtp}
              className="w-full py-3.5 bg-[#006C35] hover:bg-[#004D25] text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-98 disabled:opacity-50"
            >
              {isVerifyingOtp ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isRtl ? 'جاري التحقق من البنك...' : 'Verifying with Bank...'}</span>
                </>
              ) : (
                <span>{isRtl ? 'تأكيد الدفع والمصادقة' : 'Verify & Complete Payment'}</span>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
