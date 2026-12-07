import React, { useState, useEffect } from 'react';
import { Product, UserProfile, CartItem, Order, ChatThread } from './types';
import { db, auth, seedDatabase, Fallbacks, signInWithGoogle, logOut } from './firebase';
import { collection, onSnapshot, doc, setDoc, addDoc, Timestamp, getDoc } from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// Component Imports
import ProductCard from './components/ProductCard';
import ProductDetails from './components/ProductDetails';
import ArtisanProfile from './components/ArtisanProfile';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import Inbox from './components/Inbox';
import ArtisanDashboard from './components/ArtisanDashboard';
import AdminDashboard from './components/AdminDashboard';
import ProfileSelector from './components/ProfileSelector';
import Favorites from './components/Favorites';
import SocialShareButtons from './components/SocialShareButtons';
import SaudiHeritageSection from './components/SaudiHeritageSection';
import CuratedCollectionsSection from './components/CuratedCollectionsSection';
import ArtisanStoriesSection from './components/ArtisanStoriesSection';
import ArtisansDirectory from './components/ArtisansDirectory';
import GiftFinderModal from './components/GiftFinderModal';
import TrustExplainerModal from './components/TrustExplainerModal';
import MySouqModal from './components/MySouqModal';

// Marketplace Data
import { CATEGORIES_DATA, REGIONS_DATA, TRUST_PILLARS, CUSTOMER_TESTIMONIALS } from './lib/marketplaceData';

// Translations
import { Language, t, translateCategory, translateProduct, translateArtisan, formatPrice, USER_AVATARS } from './lib/translations';

// Icons
import { 
  Search, ShoppingBag, MessageSquare, Store, LayoutGrid, Heart, Sparkles, MapPin, 
  ArrowRight, ArrowLeft, Globe, ShieldCheck, Gift, Check, Clock, Star, Quote, 
  Compass, BookOpen, Layers, CheckCircle2, ChevronRight, X, User, SlidersHorizontal, 
  Award, UserCheck, UserPlus, Filter
} from 'lucide-react';

const DEFAULT_BUYER: UserProfile = {
  uid: "user_buyer_default",
  name: "Sarah Al-Mogbil",
  email: "sarah.m@buyermail.com",
  role: "buyer",
  bio: "Conscious collector supporting local artisans across Saudi Arabia.",
  profileImage: "/src/assets/images/saudi_sarah_buyer_1791234533901.jpg",
  location: "Riyadh, Saudi Arabia",
  createdAt: new Date().toISOString()
};

const DEFAULT_ADMIN: UserProfile = {
  uid: "user_admin_default",
  name: "Ahmad Al-Saeed",
  email: "ahmad.saeed@marketadmin.gov.sa",
  role: "admin",
  bio: "Platform Administrator and Community Lead for Handicraft Heritage.",
  profileImage: "/src/assets/images/saudi_admin_ahmad_1791145351806.jpg",
  location: "Riyadh, Saudi Arabia",
  createdAt: new Date().toISOString()
};

export default function App() {
  // Navigation / Routing State
  const [currentView, setCurrentView] = useState<'browse' | 'product-details' | 'artisan-profile' | 'cart' | 'checkout' | 'inbox' | 'dashboard' | 'favorites' | 'artisans-directory'>('browse');

  // Modals & Guided Discovery
  const [isGiftFinderOpen, setIsGiftFinderOpen] = useState<boolean>(false);
  const [isTrustModalOpen, setIsTrustModalOpen] = useState<boolean>(false);
  const [isMySouqOpen, setIsMySouqOpen] = useState<boolean>(false);

  // Followed Artisans State (persisted in localStorage)
  const [followedArtisanIds, setFollowedArtisanIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('artisan_marketplace_followed');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Recently Viewed Products
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);

  // User Completed Orders
  const [orders, setOrders] = useState<Order[]>([]);

  // Search, Filters & Sorting State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc' | 'rating' | 'newest'>('recommended');
  
  // Newsletter subscription
  const [newsletterEmail, setNewsletterEmail] = useState<string>('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<boolean>(false);

  // Master Data State
  const [products, setProducts] = useState<Product[]>(Fallbacks.products);
  const [allArtisans, setAllArtisans] = useState<UserProfile[]>(Fallbacks.artisans);
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEFAULT_BUYER);
  const [isGoogleAuthenticated, setIsGoogleAuthenticated] = useState<boolean>(false);

  // Active Selections
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedArtisan, setSelectedArtisan] = useState<UserProfile | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | undefined>(undefined);

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Favorites State
  const [favorites, setFavorites] = useState<string[]>(() => {
    const stored = localStorage.getItem('artisan_marketplace_favorites');
    try {
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Sync favorites to localStorage
  useEffect(() => {
    localStorage.setItem('artisan_marketplace_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const handleToggleFavorite = (product: Product, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setFavorites(prev => {
      if (prev.includes(product.id)) {
        return prev.filter(id => id !== product.id);
      } else {
        return [...prev, product.id];
      }
    });
  };

  // Language State
  const [language, setLanguage] = useState<Language>(() => {
    const stored = localStorage.getItem('app_language');
    return (stored === 'ar' || stored === 'en') ? stored : 'ar';
  });

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'ar' : 'en';
    setLanguage(nextLang);
    localStorage.setItem('app_language', nextLang);
  };

  const isRtl = language === 'ar';

  // Load Database & Listen to Updates
  useEffect(() => {
    // 1. Listen to Auth State
    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && !firebaseUser.isAnonymous) {
        setIsGoogleAuthenticated(true);
        // User logged in with Google. Check or create profile in Firestore.
        try {
          const profileRef = doc(db, 'profiles', firebaseUser.uid);
          const profileSnap = await getDoc(profileRef);
          if (profileSnap.exists()) {
            const profileData = profileSnap.data() as UserProfile;
            setCurrentUser(profileData);
          } else {
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'Anonymous User',
              email: firebaseUser.email || '',
              role: 'buyer',
              profileImage: firebaseUser.photoURL || undefined,
              createdAt: new Date().toISOString()
            };
            await setDoc(profileRef, newProfile);
            setCurrentUser(newProfile);
          }
        } catch (error) {
          console.error("Error loading authenticated user profile:", error);
        }
      } else {
        setIsGoogleAuthenticated(false);
        // Non-Google state: sign in anonymously if not already signed in to allow Firestore reads
        if (!firebaseUser) {
          signInAnonymously(auth).then(() => {
            seedDatabase();
          }).catch(err => console.warn("Firebase Auth error: ", err));
        }
      }
    });

    // 2. Listen to Products in Real-time
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      if (!snap.empty) {
        const prodList: Product[] = [];
        snap.forEach(doc => {
          prodList.push({ id: doc.id, ...doc.data() } as Product);
        });
        setProducts(prodList);
      }
    }, (err) => console.warn("Firestore listen restricted, using local products:", err));

    // 3. Listen to Artisan Profiles in Real-time
    const unsubProfiles = onSnapshot(collection(db, 'profiles'), (snap) => {
      if (!snap.empty) {
        const profileList: UserProfile[] = [];
        snap.forEach(doc => {
          profileList.push({ uid: doc.id, ...doc.data() } as UserProfile);
        });
        setAllArtisans(profileList);
        setCurrentUser(prev => {
          const found = profileList.find(p => p.uid === prev.uid);
          return found ? found : prev;
        });
      }
    }, (err) => console.warn("Firestore listen restricted, using local profiles:", err));

    return () => {
      unsubAuth();
      unsubProducts();
      unsubProfiles();
    };
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Google Sign-In failed:", error);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await logOut();
      setCurrentUser(DEFAULT_BUYER);
      setCurrentView('browse');
    } catch (error) {
      console.error("Google Sign-Out failed:", error);
    }
  };

  // Deep link listener for shared products
  useEffect(() => {
    if (products && products.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const productId = params.get('product');
      if (productId) {
        const found = products.find(p => p.id === productId);
        if (found) {
          setSelectedProduct(found);
          setCurrentView('product-details');
          // Clean the query parameter from the browser address bar gracefully
          const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
          window.history.replaceState({ path: newUrl }, '', newUrl);
        }
      }
    }
  }, [products]);

  // Helper: Find Artisan by ID
  const getArtisanById = (id: string) => {
    const rawArtisan = allArtisans.find(a => a.uid === id);
    return translateArtisan(rawArtisan, language);
  };

  // Helper: Find sample best-selling/featured product for an artisan
  const getArtisanBestProduct = (artisanId: string) => {
    const artisanProducts = products.filter(p => p.artisanId === artisanId);
    if (artisanProducts.length === 0) return null;
    // Sort by rating descending, then price descending (proxy for popular/featured masterpieces)
    const sorted = [...artisanProducts].sort((a, b) => b.rating - a.rating || b.price - a.price);
    return translateProduct(sorted[0], language);
  };

  // Helper: Get weekly featured artisans (dynamically rotates weekly)
  const getFeaturedArtisans = () => {
    const artisansOnly = allArtisans.filter(a => a.role === 'artisan');
    if (artisansOnly.length === 0) return [];

    // Compute number of weeks since Unix epoch for dynamic stable rotation
    const now = new Date();
    const millisecondsPerWeek = 7 * 24 * 60 * 60 * 1000;
    const weekSinceEpoch = Math.floor(now.getTime() / millisecondsPerWeek);

    const rotated = [...artisansOnly];
    const offset = weekSinceEpoch % rotated.length;
    const rotatedList = [
      ...rotated.slice(offset),
      ...rotated.slice(0, offset)
    ];

    // Return 3 featured artisans (stable weekly rotation) and translate
    return rotatedList.slice(0, Math.min(rotatedList.length, 3)).map(a => translateArtisan(a, language));
  };

  // Helper: Follow / Unfollow Artisan
  const handleToggleFollowArtisan = (artisanId: string) => {
    setFollowedArtisanIds(prev => {
      const next = prev.includes(artisanId) ? prev.filter(id => id !== artisanId) : [...prev, artisanId];
      localStorage.setItem('artisan_marketplace_followed', JSON.stringify(next));
      return next;
    });
  };

  // Helper: View Product Details and track in Recently Viewed
  const handleViewProduct = (prod: Product) => {
    setSelectedProduct(prod);
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p.id !== prod.id);
      return [prod, ...filtered].slice(0, 10);
    });
    setCurrentView('product-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper: View Artisan Profile
  const handleSelectArtisan = (artisan: UserProfile) => {
    setSelectedArtisan(artisan);
    setCurrentView('artisan-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper: Get product count for a category
  const getCategoryCount = (catId: string) => {
    if (catId === 'Traditional Crafts') {
      return products.filter(p => p.isHeritage || p.category === 'Traditional Crafts').length;
    }
    if (catId === 'Ceramics') {
      return products.filter(p => p.category === 'Ceramics').length;
    }
    if (catId === 'Woodcraft') {
      return products.filter(p => p.category === 'Woodcarving' || p.category === 'Woodcraft').length;
    }
    if (catId === 'Fiber Arts') {
      return products.filter(p => p.category === 'Fiber Arts').length;
    }
    if (catId === 'Art Prints') {
      return products.filter(p => p.category === 'Art Prints').length;
    }
    return products.filter(p => p.category.toLowerCase().includes(catId.toLowerCase())).length || 3;
  };

  // Helper: Select Category from Category Card
  const handleSelectCategoryCard = (categoryName: string) => {
    if (categoryName === 'Traditional Crafts') {
      setSelectedCategory('Saudi Heritage Crafts');
    } else if (categoryName === 'Ceramics') {
      setSelectedCategory('Ceramics');
    } else if (categoryName === 'Fiber Arts') {
      setSelectedCategory('Fiber Arts');
    } else if (categoryName === 'Woodcraft') {
      setSelectedCategory('Woodcarving');
    } else if (categoryName === 'Art Prints') {
      setSelectedCategory('Art Prints');
    } else {
      setSelectedCategory('All');
      setSearchQuery(categoryName);
    }
    setSelectedRegionFilter('all');
    document.getElementById('products-catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Helper: Filter by Region
  const handleSelectRegion = (regionName: string) => {
    setSelectedRegionFilter(regionName);
    setSelectedCategory('All');
    document.getElementById('products-catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Helper: Newsletter form submit
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterSubscribed(false), 5000);
    }
  };

  // Search/Filter & Sorting logic
  const verifiedProducts = products.map(p => {
    const art = allArtisans.find(a => a.uid === p.artisanId);
    return {
      ...p,
      artisanVerified: art?.isVerified || false
    };
  });

  const filteredProducts = verifiedProducts.map(p => translateProduct(p, language)).filter(product => {
    const matchesSearch = !searchQuery || 
                          product.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.artisanName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (product.heritageRegion && product.heritageRegion.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (product.heritageCraftType && product.heritageCraftType.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || 
                            product.category === selectedCategory || 
                            (selectedCategory === 'Saudi Heritage Crafts' && product.isHeritage);

    const matchesRegion = selectedRegionFilter === 'all' ||
                          (product.heritageRegion && product.heritageRegion.toLowerCase().includes(selectedRegionFilter.toLowerCase())) ||
                          (product.originRegion && product.originRegion.toLowerCase().includes(selectedRegionFilter.toLowerCase()));

    return matchesSearch && matchesCategory && matchesRegion;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return b.rating - a.rating; // recommended default
  });

  const categories = ['All', 'Saudi Heritage Crafts', 'Ceramics', 'Fiber Arts', 'Woodcarving', 'Art Prints'];

  // Add Item to Cart
  const handleAddToCart = (product: Product, quantity: number = 1) => {
    setCartItems(prev => {
      const existingIdx = prev.findIndex(item => item.product.id === product.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + quantity;
        updated[existingIdx].quantity = Math.min(newQty, product.stock);
        return updated;
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });
  };

  // Update Cart Quantity
  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    setCartItems(prev => prev.map(item => 
      item.product.id === productId ? { ...item, quantity: Math.min(quantity, item.product.stock) } : item
    ));
  };

  // Remove Item from Cart
  const handleRemoveFromCart = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
  };

  // Start chat inquiry thread from Details or Profile
  const handleStartChat = async (artisan: UserProfile, initialMessage?: string) => {
    // Unique thread ID based on buyer and artisan
    const threadId = `${currentUser.uid}_${artisan.uid}`;
    
    const threadData: ChatThread = {
      id: threadId,
      buyerId: currentUser.uid,
      buyerName: currentUser.name,
      artisanId: artisan.uid,
      artisanName: artisan.name,
      lastMessage: initialMessage || "Hello! I'm interested in your handcrafted items.",
      lastMessageTime: Timestamp.now(),
      productId: selectedProduct?.id,
      productTitle: selectedProduct?.title
    };

    try {
      // 1. Create thread in Firestore
      await setDoc(doc(db, 'threads', threadId), threadData, { merge: true });

      // 2. Add initial message if provided
      if (initialMessage) {
        await addDoc(collection(db, 'messages'), {
          threadId,
          senderId: currentUser.uid,
          senderName: currentUser.name,
          text: initialMessage,
          createdAt: Timestamp.now()
        });
      }

      // 3. Open inbox focusing on this thread
      setActiveThreadId(threadId);
      setCurrentView('inbox');
    } catch (error) {
      console.error("Error creating chat thread: ", error);
      // Fallback
      setActiveThreadId(threadId);
      setCurrentView('inbox');
    }
  };

  // Checkout complete callback
  const handleCheckoutSuccess = (order: Order) => {
    setOrders(prev => [order, ...prev]);
    setCartItems([]); // Clear cart
    setCurrentView('browse'); // Back to browse
  };

  return (
    <div 
      id="artisan-marketplace-root" 
      dir={isRtl ? 'rtl' : 'ltr'} 
      className="min-h-screen bg-natural-bg flex flex-col font-sans antialiased text-start"
    >
      
      {/* Top Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-natural-border sticky top-0 z-30 transition-all">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-18 flex items-center justify-between gap-4">
          
          {/* Logo & Platform Name */}
          <div 
            onClick={() => setCurrentView('browse')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-natural-olive rounded-xl flex items-center justify-center text-white font-serif italic text-xl shadow-xs group-hover:scale-105 transition-transform">
              {isRtl ? 'س' : 'S'}
            </div>
            <div className="text-start">
              <span className="font-serif font-bold text-base md:text-lg text-natural-dark tracking-tight block leading-tight">
                {t('logoTitle', language)} <span className="text-natural-terracotta">{t('logoSubtitle', language)}</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold block">
                {t('logoTagline', language)}
              </span>
            </div>
          </div>

          {/* Desktop Central Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 text-start">
            <button 
              onClick={() => {
                setCurrentView('browse');
                setTimeout(() => {
                  document.getElementById('products-catalog')?.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              }}
              className={`text-sm font-semibold transition-colors cursor-pointer ${currentView === 'browse' ? 'text-natural-olive font-bold' : 'text-gray-600 hover:text-natural-olive'}`}
            >
              {t('shop', language)}
            </button>
            <button 
              onClick={() => {
                setCurrentView('browse');
                setTimeout(() => {
                  document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              }}
              className="text-sm font-semibold text-gray-600 hover:text-natural-olive transition-colors cursor-pointer"
            >
              {isRtl ? 'التصنيفات' : 'Categories'}
            </button>
            <button 
              onClick={() => {
                setCurrentView('browse');
                setTimeout(() => {
                  document.getElementById('saudi-heritage-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              }}
              className="text-sm font-semibold text-gray-600 hover:text-natural-olive transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>🇸🇦</span>
              <span>{isRtl ? 'التراث السعودي' : 'Saudi Heritage'}</span>
            </button>
            <button 
              onClick={() => setCurrentView('artisans-directory')}
              className={`text-sm font-semibold transition-colors cursor-pointer ${currentView === 'artisans-directory' ? 'text-natural-olive font-bold' : 'text-gray-600 hover:text-natural-olive'}`}
            >
              {isRtl ? 'دليل الحرفيين' : 'Artisans'}
            </button>
            <button 
              onClick={() => {
                setCurrentView('browse');
                setTimeout(() => {
                  document.getElementById('curated-collections-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              }}
              className="text-sm font-semibold text-gray-600 hover:text-natural-olive transition-colors cursor-pointer"
            >
              {isRtl ? 'المجموعات' : 'Collections'}
            </button>
            <button 
              onClick={() => {
                setCurrentView('browse');
                setTimeout(() => {
                  document.getElementById('artisan-stories-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              }}
              className="text-sm font-semibold text-gray-600 hover:text-natural-olive transition-colors cursor-pointer"
            >
              {isRtl ? 'حكايات الحرف' : 'Stories'}
            </button>

            {currentUser.role === 'artisan' && (
              <button 
                onClick={() => setCurrentView('dashboard')}
                className={`text-sm font-bold flex items-center gap-1.5 cursor-pointer ${currentView === 'dashboard' ? 'text-natural-olive' : 'text-gray-700 hover:text-natural-olive'}`}
              >
                <Store className="w-4 h-4 text-natural-olive" />
                <span>{t('myStudio', language)}</span>
              </button>
            )}

            {currentUser.role === 'admin' && (
              <button 
                onClick={() => setCurrentView('dashboard')}
                className={`text-sm font-bold flex items-center gap-1.5 cursor-pointer ${currentView === 'dashboard' ? 'text-natural-olive' : 'text-gray-700 hover:text-natural-olive'}`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>{isRtl ? 'لوحة المشرف' : 'Admin'}</span>
              </button>
            )}
          </nav>

          {/* Right Side Utility Actions: Gift Finder + Trust + My Souq + Profile + Language + Cart */}
          <div className="flex items-center gap-2 md:gap-2.5">
            {/* Find the Perfect Gift Trigger */}
            <button
              onClick={() => setIsGiftFinderOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 text-xs font-bold transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
              title={isRtl ? 'مساعد اختيار الهدية المثالية' : 'Gift Finder Assistant'}
            >
              <Gift className="w-3.5 h-3.5 text-natural-terracotta" />
              <span>{isRtl ? 'الهدية المثالية' : 'Gift Finder'}</span>
            </button>

            {/* Trust Charter Trigger */}
            <button
              onClick={() => setIsTrustModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-natural-input/50 hover:bg-natural-input text-natural-sage border border-natural-border text-xs font-semibold transition-all cursor-pointer"
              title={isRtl ? 'ميثاق الموثوقية والحرفية' : 'Trust Charter'}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-natural-olive" />
              <span>{isRtl ? 'الموثوقية' : 'Trust'}</span>
            </button>

            {/* My Souq (User Activity Hub) */}
            <button
              onClick={() => setIsMySouqOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-natural-input/50 hover:bg-natural-input text-natural-sage border border-natural-border text-xs font-bold transition-all cursor-pointer"
              title={isRtl ? 'سوقي - طلباتي والمفضلة ومتابعة الحرفيين' : 'My Souq - Orders, Wishlist & Artisans'}
            >
              <User className="w-3.5 h-3.5 text-natural-olive" />
              <span className="hidden sm:inline">{isRtl ? 'سوقي' : 'My Souq'}</span>
            </button>

            {/* Favorites Icon */}
            <button 
              onClick={() => setCurrentView('favorites')}
              className={`p-2 rounded-xl border border-natural-border text-natural-dark hover:text-natural-olive hover:bg-natural-input/50 transition-colors relative cursor-pointer ${currentView === 'favorites' ? 'bg-natural-input text-natural-olive' : ''}`}
              title={t('favorites', language)}
            >
              <Heart className={`w-4 h-4 ${favorites.length > 0 ? 'text-rose-500 fill-rose-500' : 'text-gray-500'}`} />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* Inbox */}
            <button 
              onClick={() => setCurrentView('inbox')}
              className={`p-2 rounded-xl border border-natural-border text-natural-dark hover:text-natural-olive hover:bg-natural-input/50 transition-colors relative cursor-pointer ${currentView === 'inbox' ? 'bg-natural-input text-natural-olive' : ''}`}
              title={t('inbox', language)}
            >
              <MessageSquare className="w-4 h-4 text-gray-500" />
            </button>

            {/* Profile Switcher */}
            <ProfileSelector 
              currentUser={translateArtisan(currentUser, language)}
              allArtisans={allArtisans.map(a => translateArtisan(a, language))}
              buyerUser={DEFAULT_BUYER}
              adminUser={translateArtisan(DEFAULT_ADMIN, language)}
              onSelectUser={(user) => {
                setCurrentUser(user);
                // Auto-redirect to dashboard if switched to artisan or admin
                if (user.role === 'artisan' || user.role === 'admin') {
                  setCurrentView('dashboard');
                } else {
                  setCurrentView('browse');
                }
              }}
              lang={language}
              onGoogleSignIn={handleGoogleSignIn}
              onGoogleSignOut={handleGoogleSignOut}
              isGoogleAuthenticated={isGoogleAuthenticated}
            />

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1.5 text-natural-dark hover:text-natural-olive flex items-center gap-1.5 cursor-pointer transition-all border border-natural-border rounded-xl hover:bg-natural-input/50 text-xs font-bold"
              title={isRtl ? 'تبديل إلى الإنجليزية' : 'Switch to Arabic'}
            >
              <Globe className="w-3.5 h-3.5 text-natural-terracotta" />
              <span>{language === 'en' ? 'العربية' : 'English'}</span>
            </button>

            {/* Cart Icon Trigger */}
            <button 
              onClick={() => setCurrentView('cart')}
              className="relative p-2.5 text-natural-dark hover:text-natural-olive bg-natural-input/40 hover:bg-natural-input/80 border border-natural-border/70 rounded-xl cursor-pointer transition-all duration-200 active:scale-95"
              title={isRtl ? 'سلة المشتريات' : 'Shopping Cart'}
            >
              <ShoppingBag className="w-5 h-5 text-natural-dark" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-natural-terracotta text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                  {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8">
        
        {currentView === 'browse' && (
          <div className="space-y-14 md:space-y-20 animate-fade-in text-start">
            
            {/* 1. Hero Section - Brand Positioning & Cultural Mission */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#163321] via-[#1c402a] to-[#12281a] text-white p-7 md:p-14 shadow-md border border-[#c9a84a]/30">
              {/* Subtle Heritage Motif Overlay */}
              <div className="absolute -right-8 -bottom-8 w-80 h-80 opacity-10 pointer-events-none select-none">
                <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full text-[#c9a84a]">
                  <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
                </svg>
              </div>

              <div className="relative z-10 max-w-2xl space-y-5 text-start">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
                  <span className="text-[11px] font-bold tracking-wider text-[#c9a84a] uppercase">
                    🇸🇦 {t('missionLabel', language)}
                  </span>
                </div>

                <div className="space-y-2">
                  <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-extrabold tracking-tight leading-[1.15] text-white">
                    {t('heroTitle', language)}
                  </h1>
                  <p className="text-sm md:text-base text-[#c9a84a] font-serif font-medium italic">
                    {isRtl ? 'حِرفٌ لها أصل، وحكاياتٌ تورث فخراً' : 'Discover crafts with a story.'}
                  </p>
                </div>

                <p className="text-xs md:text-sm text-emerald-100/90 font-light leading-relaxed max-w-xl">
                  {t('heroDesc', language)}
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="pt-2 flex flex-wrap items-center gap-3 text-start">
                  <button
                    onClick={() => {
                      document.getElementById('products-catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#c9a84a] hover:bg-[#d8b656] text-[#163321] text-xs md:text-sm font-extrabold shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <span>{t('exploreCraftsCTA', language)}</span>
                    <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>

                  <button
                    onClick={() => {
                      setCurrentView('artisans-directory');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs md:text-sm font-bold backdrop-blur-md transition-all cursor-pointer active:scale-95"
                  >
                    <Compass className="w-4 h-4 text-[#c9a84a]" />
                    <span>{t('meetArtisansCTA', language)}</span>
                  </button>

                  <button
                    onClick={() => setIsGiftFinderOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/15 text-white/90 border border-white/15 text-xs font-semibold backdrop-blur-md transition-all cursor-pointer active:scale-95"
                  >
                    <Gift className="w-3.5 h-3.5 text-[#c9a84a]" />
                    <span>{isRtl ? 'البحث عن الهدية المثالية' : 'Gift Finder'}</span>
                  </button>
                </div>

                {/* Cultural Trust Badges Row */}
                <div className="pt-5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-emerald-100/80">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#c9a84a] flex-shrink-0" />
                    <span>{isRtl ? 'حرفيون سعوديون موثقون' : 'Verified Artisans'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#c9a84a] flex-shrink-0" />
                    <span>{isRtl ? 'صناعة يدوية أصيلة ١٠٠٪' : '100% Handmade'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">🏛️</span>
                    <span>{isRtl ? 'تراث مسجل في اليونسكو' : 'UNESCO Registered'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">🔒</span>
                    <span>{isRtl ? 'دفع وتوصيل مأمون' : 'Secure Checkout'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Shop by Category Section */}
            <section id="categories-section" className="space-y-6 text-start scroll-mt-24">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-natural-border pb-3">
                <div>
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-natural-olive uppercase tracking-wider mb-1">
                    <Layers className="w-4 h-4 text-natural-terracotta" />
                    <span>{isRtl ? 'الحرف والتصنيفات' : 'Craft Categories'}</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight">
                    {isRtl ? 'تسوق حسب التصنيف' : 'Shop by Category'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-500 font-light mt-0.5">
                    {isRtl 
                      ? 'استكشف إبداعات الحرفيين المتنوعة من المنسوجات، والفخار، والخشب، والحلي التراثية.' 
                      : 'Explore curated categories from textiles, ceramics, woodcraft, and fine jewelry.'}
                  </p>
                </div>
              </div>

              {/* 8 Categories Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
                {CATEGORIES_DATA.map((cat) => {
                  const count = getCategoryCount(cat.id);
                  return (
                    <div
                      key={cat.id}
                      onClick={() => handleSelectCategoryCard(cat.nameEn)}
                      className="group bg-white rounded-2xl border border-natural-border hover:border-natural-olive/50 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col justify-between text-start"
                    >
                      <div className="relative aspect-4/3 overflow-hidden bg-natural-input/40">
                        <img 
                          src={cat.image} 
                          alt={isRtl ? cat.nameAr : cat.nameEn}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity"></div>
                        <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-lg text-xs font-bold shadow-2xs border border-natural-border/60">
                          {cat.icon}
                        </div>
                        <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                          <span className="text-[10px] font-bold bg-[#1b3d26]/85 backdrop-blur-xs px-2 py-0.5 rounded-md inline-block">
                            {count} {isRtl ? 'قطعة معروضة' : 'Creations'}
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 flex-grow flex flex-col justify-between text-start">
                        <div>
                          <h3 className="font-serif font-bold text-natural-dark text-sm md:text-base group-hover:text-natural-olive transition-colors">
                            {isRtl ? cat.nameAr : cat.nameEn}
                          </h3>
                          <p className="text-[11px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                            {isRtl ? cat.descriptionAr : cat.descriptionEn}
                          </p>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-natural-input/80 flex items-center justify-between text-[11px] font-bold text-natural-olive group-hover:text-natural-terracotta transition-colors">
                          <span>{isRtl ? 'تصفح المجموعة' : 'Explore Category'}</span>
                          <ArrowRight className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-1 ${isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. Featured Products - Dedicated Saudi Heritage Crafts Section */}
            <SaudiHeritageSection
              products={verifiedProducts.map(p => translateProduct(p, language))}
              onViewProduct={handleViewProduct}
              onAddToCart={(prod, e) => {
                e.stopPropagation();
                handleAddToCart(prod, 1);
              }}
              onToggleFavorite={handleToggleFavorite}
              favorites={favorites}
              lang={language}
            />

            {/* 4. Featured Artisans Section */}
            <section id="featured-artisans-section" className="space-y-6 text-start scroll-mt-24">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-natural-border pb-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-natural-olive uppercase tracking-wider mb-1">
                    <Sparkles className="w-4 h-4 text-natural-terracotta" />
                    <span>{isRtl ? 'نخبة الأيدي المبدعة' : 'Artisanal Masters'}</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight">
                    {t('featuredTitle', language)}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-500 font-light mt-0.5">
                    {t('featuredDesc', language)}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setCurrentView('artisans-directory');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-natural-input/50 hover:bg-natural-input border border-natural-border text-natural-dark font-bold text-xs rounded-xl transition-all cursor-pointer hover:border-natural-olive/50 self-start md:self-auto"
                >
                  <Compass className="w-4 h-4 text-natural-terracotta" />
                  <span>{isRtl ? 'دليل الحرفيين الكامل' : 'Full Artisan Directory'}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-start">
                {getFeaturedArtisans().map((artisan) => {
                  const sampleProduct = getArtisanBestProduct(artisan.uid);
                  const isFollowed = followedArtisanIds.includes(artisan.uid);
                  return (
                    <div 
                      key={artisan.uid} 
                      className="bg-white rounded-3xl border border-natural-border p-5 flex flex-col justify-between hover:shadow-md transition-all duration-300 group text-start relative"
                    >
                      <div>
                        {/* Artisan Profile Header */}
                        <div className="flex items-start gap-4 text-start">
                          <img 
                            src={artisan.profileImage || "/src/assets/images/saudi_fatimah_1791145287282.jpg"} 
                            alt={artisan.name}
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 rounded-2xl object-cover border border-natural-border/60 shadow-xs"
                          />
                          <div className="flex-grow min-w-0 text-start">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="font-serif font-bold text-natural-sage text-base group-hover:text-natural-olive transition-colors truncate">
                                {artisan.name}
                              </h3>
                              {artisan.isVerified && (
                                <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md border border-emerald-200/60">
                                  <ShieldCheck className="w-2.5 h-2.5 text-emerald-700" />
                                  <span>{isRtl ? 'موثق' : 'Verified'}</span>
                                </span>
                              )}
                            </div>
                            
                            {artisan.location && (
                              <div className="text-[11px] text-gray-500 font-medium flex items-center gap-1 mt-0.5 text-start">
                                <MapPin className="w-3 h-3 text-natural-terracotta flex-shrink-0" />
                                <span className="truncate">{artisan.location}</span>
                              </div>
                            )}

                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex items-center gap-1 text-natural-olive text-xs font-bold">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                <span>{artisan.rating ? artisan.rating.toFixed(1) : '4.9'}</span>
                              </div>
                              <span className="text-[10px] text-gray-400">·</span>
                              <span className="text-[10px] text-gray-500">
                                {verifiedProducts.filter(p => p.artisanId === artisan.uid).length} {isRtl ? 'قطع' : 'pieces'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Specialty Badges */}
                        {artisan.specialties && artisan.specialties.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3 justify-start">
                            {artisan.specialties.slice(0, 3).map((spec, sidx) => (
                              <span 
                                key={sidx}
                                className="bg-natural-input/65 text-natural-sage text-[9px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-md border border-natural-border/30"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Bio */}
                        {artisan.bio && (
                          <p className="text-xs text-gray-500 font-light leading-relaxed mt-3 line-clamp-2 text-start">
                            {artisan.bio}
                          </p>
                        )}
                      </div>

                      {/* Sample/Best-Selling Product Preview */}
                      <div className="mt-4 pt-4 border-t border-natural-input/85 flex flex-col gap-3 text-start">
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider text-start">
                          {t('signatureMasterpiece', language)}
                        </span>
                        
                        {sampleProduct ? (
                          <div 
                            onClick={() => handleViewProduct(sampleProduct)}
                            className="bg-natural-input/20 border border-natural-border/55 rounded-2xl p-2.5 flex items-center gap-3 hover:bg-natural-input/45 transition-colors cursor-pointer text-start"
                          >
                            <img 
                              src={sampleProduct.imageUrl} 
                              alt={sampleProduct.title}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-xl object-cover border border-natural-border/40 flex-shrink-0"
                            />
                            <div className="flex-grow min-w-0 text-start">
                              <h4 className="text-xs font-serif font-bold text-natural-dark truncate">
                                {sampleProduct.title}
                              </h4>
                              <span className="text-xs font-bold text-natural-terracotta mt-0.5 block tabular-nums">
                                {formatPrice(sampleProduct.price, language)}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-gray-400 italic text-start">{t('noPiecesListed', language)}</span>
                        )}

                        {/* Action Buttons: View Profile & Follow */}
                        <div className="flex items-center gap-2 mt-1">
                          <button
                            onClick={() => handleSelectArtisan(artisan)}
                            className="flex-grow py-2.5 bg-transparent border border-natural-border hover:border-natural-olive text-natural-dark hover:text-natural-olive font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:bg-natural-input/20"
                          >
                            <span>{t('viewStudioNarrative', language)}</span>
                            <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isRtl ? 'rotate-180' : ''}`} />
                          </button>

                          <button
                            onClick={() => handleToggleFollowArtisan(artisan.uid)}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                              isFollowed
                                ? 'bg-natural-olive text-white border-natural-olive'
                                : 'bg-natural-input/40 border-natural-border text-gray-600 hover:text-natural-olive hover:bg-natural-input/80'
                            }`}
                            title={isFollowed ? (isRtl ? 'إلغاء المتابعة' : 'Unfollow') : (isRtl ? 'متابعة الحرفي' : 'Follow Artisan')}
                          >
                            {isFollowed ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 5. Shop by Region Section */}
            <section id="regions-section" className="space-y-6 text-start scroll-mt-24">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-natural-border pb-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-natural-olive uppercase tracking-wider mb-1">
                    <MapPin className="w-4 h-4 text-natural-terracotta" />
                    <span>{isRtl ? 'التنوع الثقافي والجغرافي' : 'Cultural Geography'}</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight">
                    {isRtl ? 'اكتشف حسب المنطقة' : 'Shop by Region'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-500 font-light mt-0.5">
                    {isRtl 
                      ? 'رحلة في أعماق مناطق المملكة؛ من نول نجد إلى رواشين الحجاز، وبشوت الأحساء، ونقوش عسير.' 
                      : 'Discover authentic artisans and crafts by historical region across Saudi Arabia.'}
                  </p>
                </div>
              </div>

              {/* 5 Region Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {REGIONS_DATA.map((region) => {
                  const isSelected = selectedRegionFilter === region.nameAr;
                  return (
                    <div
                      key={region.id}
                      onClick={() => handleSelectRegion(region.nameAr)}
                      className={`group bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col justify-between text-start ${
                        isSelected ? 'border-natural-olive ring-2 ring-natural-olive/20' : 'border-natural-border hover:border-natural-olive/50'
                      }`}
                    >
                      <div className="relative aspect-4/3 overflow-hidden bg-natural-input">
                        <img 
                          src={region.image} 
                          alt={isRtl ? region.nameAr : region.nameEn}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                        <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                          <h3 className="font-serif font-bold text-sm md:text-base leading-tight">
                            {isRtl ? region.nameAr : region.nameEn}
                          </h3>
                        </div>
                      </div>

                      <div className="p-3 flex-grow flex flex-col justify-between text-start">
                        <div>
                          <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed font-light">
                            {isRtl ? region.taglineAr : region.taglineEn}
                          </p>
                          <div className="mt-2 pt-2 border-t border-natural-input/80">
                            <span className="text-[9px] uppercase font-bold text-gray-400 block mb-0.5">
                              {isRtl ? 'أشهر الحرف:' : 'Famous Crafts:'}
                            </span>
                            <span className="text-[10px] font-semibold text-natural-sage line-clamp-1">
                              {isRtl ? region.famousCraftsAr : region.famousCraftsEn}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-natural-olive">
                          <span>{isRtl ? 'استكشف الحرف' : 'Explore Crafts'}</span>
                          <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 6. Curated Collections Section */}
            <CuratedCollectionsSection
              products={verifiedProducts.map(p => translateProduct(p, language))}
              onViewProduct={handleViewProduct}
              onAddToCart={handleAddToCart}
              lang={language}
            />

            {/* 7. Artisan Stories Section */}
            <ArtisanStoriesSection
              onViewProduct={(id) => {
                const prod = verifiedProducts.find(p => p.id === id);
                if (prod) handleViewProduct(translateProduct(prod, language));
              }}
              onViewArtisan={(id) => {
                const art = allArtisans.find(a => a.uid === id);
                if (art) handleSelectArtisan(translateArtisan(art, language));
              }}
              lang={language}
            />

            {/* 8. Why Souq Al-Sana'een? Trust System Section */}
            <section id="why-souq-section" className="space-y-6 text-start scroll-mt-24">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-natural-border pb-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">
                    <ShieldCheck className="w-4 h-4 text-[#c9a84a]" />
                    <span>{isRtl ? 'ميثاق الجودة والموثوقية' : 'Trust & Authenticity'}</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight">
                    {isRtl ? 'لماذا سوق السنعين؟' : 'Why Souq Al-Sana\'een?'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-500 font-light mt-0.5">
                    {isRtl 
                      ? 'منظومة حرفية متكاملة تضع الإنسان، والأصالة، والتراث في المقام الأول.' 
                      : 'A trusted ecosystem placing human craftsmanship, cultural legacy, and transparent origin first.'}
                  </p>
                </div>

                <button
                  onClick={() => setIsTrustModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-natural-input/50 hover:bg-natural-input border border-natural-border text-natural-dark text-xs font-bold transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-natural-olive" />
                  <span>{isRtl ? 'قراءة ميثاق الموثوقية الكامل' : 'Read Full Trust Charter'}</span>
                </button>
              </div>

              {/* 5 Trust Pillars Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {TRUST_PILLARS.map((pillar) => (
                  <div 
                    key={pillar.id}
                    className="bg-white rounded-2xl border border-natural-border p-5 flex flex-col justify-between hover:shadow-xs transition-all text-start"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-natural-input/60 flex items-center justify-center text-lg mb-3">
                        {pillar.icon}
                      </div>
                      <h3 className="font-serif font-bold text-natural-dark text-sm md:text-base leading-snug">
                        {isRtl ? pillar.titleAr : pillar.titleEn}
                      </h3>
                      <p className="text-xs text-gray-500 mt-2 leading-relaxed font-light">
                        {isRtl ? pillar.descriptionAr : pillar.descriptionEn}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 9. Customer Reviews & Collector Testimonials Section */}
            <section id="customer-reviews-section" className="space-y-6 text-start scroll-mt-24">
              <div className="border-b border-natural-border pb-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-natural-olive uppercase tracking-wider mb-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{isRtl ? 'شهادات موثقة' : 'Collector Reviews'}</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-natural-sage tracking-tight">
                  {isRtl ? 'آراء مجتمعنا ومقتني التحف' : 'Customer Reviews'}
                </h2>
                <p className="text-xs md:text-sm text-gray-500 font-light mt-0.5">
                  {isRtl 
                    ? 'تجارب حقيقية من مقتني القطع الحرفية للمجالس والمنازل والهدايا الوطنية التذكارية.' 
                    : 'Authentic feedback from collectors cherishing handmade pieces in homes across Saudi Arabia.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CUSTOMER_TESTIMONIALS.map((testimonial, idx) => {
                  const avatarMap: Record<number, string> = {
                    0: "/src/assets/images/saudi_faisal_reviewer_1791234551139.jpg",
                    1: "/src/assets/images/saudi_nouf_reviewer_1791234563857.jpg",
                    2: "/src/assets/images/saudi_admin_ahmad_1791145351806.jpg"
                  };
                  return (
                    <div 
                      key={testimonial.id}
                      className="bg-white rounded-3xl border border-natural-border p-6 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all text-start"
                    >
                      <div className="space-y-3">
                        {/* Rating Stars */}
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          ))}
                          <span className="text-xs font-bold text-natural-dark mr-1.5">5.0</span>
                        </div>

                        {/* Quote */}
                        <p className="text-xs text-gray-600 font-light leading-relaxed italic">
                          &ldquo;{isRtl ? testimonial.commentAr : testimonial.commentEn}&rdquo;
                        </p>

                        {/* Product Tag */}
                        <div className="pt-2">
                          <span className="text-[10px] bg-natural-input/60 text-natural-sage px-2 py-0.5 rounded-md font-semibold inline-block">
                            🛍️ {isRtl ? testimonial.productAr : testimonial.productEn}
                          </span>
                        </div>
                      </div>

                      {/* Reviewer Profile */}
                      <div className="mt-5 pt-4 border-t border-natural-input/80 flex items-center gap-3">
                        <img 
                          src={avatarMap[idx] || "/src/assets/images/saudi_faisal_reviewer_1791234551139.jpg"} 
                          alt={isRtl ? testimonial.nameAr : testimonial.nameEn}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-natural-border"
                        />
                        <div>
                          <div className="flex items-center gap-1">
                            <h4 className="text-xs font-serif font-bold text-natural-dark">
                              {isRtl ? testimonial.nameAr : testimonial.nameEn}
                            </h4>
                            <span className="text-[9px] bg-emerald-50 text-emerald-800 font-bold px-1 rounded">✓ {isRtl ? 'موثق' : 'Verified'}</span>
                          </div>
                          <span className="text-[10px] text-gray-400 flex items-center gap-0.5 mt-0.5">
                            <MapPin className="w-2.5 h-2.5 text-natural-terracotta" />
                            {isRtl ? testimonial.locationAr : testimonial.locationEn}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 10. Newsletter / Community Section */}
            <section id="newsletter-section" className="rounded-3xl bg-[#1b3d26] text-white p-7 md:p-10 shadow-md border border-[#c9a84a]/30 relative overflow-hidden text-start">
              <div className="relative z-10 max-w-xl space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#c9a84a] text-xs font-bold">
                  <span>✨ {isRtl ? 'مجتمع عُشاق الحرفة والتراث' : 'Artisan Heritage Community'}</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-white">
                  {isRtl ? 'انضم إلى ديوان السنعين' : 'Join the Souq Community'}
                </h2>
                <p className="text-xs md:text-sm text-emerald-100/85 font-light leading-relaxed">
                  {isRtl 
                    ? 'احصل على خصم 10% على أول طلب يدوي، وكن أول من يطّلع على التحف النادرة وحكايات الورش الجديدة.' 
                    : 'Enjoy 10% off your first handcrafted piece and receive exclusive stories behind newly listed creations.'}
                </p>

                <form onSubmit={handleNewsletterSubmit} className="pt-2 flex flex-col sm:flex-row gap-2 max-w-md">
                  <input
                    type="email"
                    required
                    placeholder={isRtl ? 'أدخل بريدك الإلكتروني...' : 'Enter your email...'}
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-grow bg-white text-gray-900 px-4 py-2.5 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-[#c9a84a]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#c9a84a] hover:bg-[#d8b656] text-[#163321] text-xs font-extrabold rounded-xl transition-all cursor-pointer hover:scale-105 active:scale-95"
                  >
                    {isRtl ? 'انضمام' : 'Subscribe'}
                  </button>
                </form>

                {newsletterSubscribed && (
                  <div className="pt-2 text-xs font-bold text-[#c9a84a] flex items-center gap-1.5 animate-fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{isRtl ? 'أهلاً بك في ديوان السنعين! تم تفعيل كود الخصم SANAEEN10' : 'Welcome to the community! Use code SANAEEN10 at checkout.'}</span>
                  </div>
                )}
              </div>
            </section>

            {/* 11. Products Catalog & Category Bar */}
            <div id="products-catalog" className="scroll-mt-24 space-y-6 text-start">
              
              <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center text-start">
                {/* Category Toggles */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none justify-start">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setSelectedRegionFilter('all');
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                        selectedCategory === cat
                          ? 'bg-natural-olive text-white border-natural-olive shadow-xs font-bold'
                          : 'bg-white text-natural-dark border-natural-border hover:border-natural-olive/50'
                      }`}
                    >
                      {translateCategory(cat, language)}
                    </button>
                  ))}
                </div>

                {/* Search Bar & Sort Dropdown */}
                <div className="flex items-center gap-2 flex-grow md:max-w-md text-start">
                  <div className="relative flex-grow text-start">
                    <input
                      type="text"
                      placeholder={t('searchPlaceholder', language)}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full bg-white border border-natural-border rounded-xl py-2.5 text-sm text-natural-dark focus:outline-hidden focus:ring-2 focus:ring-natural-olive/20 focus:border-natural-olive placeholder-gray-400 text-start transition-all ${
                        isRtl ? 'pr-10 pl-8' : 'pl-10 pr-8'
                      }`}
                    />
                    <Search className={`w-4 h-4 text-gray-400 absolute top-3.5 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className={`absolute top-3 text-xs text-gray-400 hover:text-gray-600 ${isRtl ? 'left-3' : 'right-3'}`}
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Sort Selector */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-white border border-natural-border rounded-xl py-2.5 px-3 text-xs text-natural-dark font-medium focus:outline-hidden focus:ring-2 focus:ring-natural-olive/20 cursor-pointer"
                  >
                    <option value="recommended">{isRtl ? 'الموصى به' : 'Recommended'}</option>
                    <option value="newest">{isRtl ? 'الأحدث' : 'Newest'}</option>
                    <option value="price-asc">{isRtl ? 'السعر: الأقل' : 'Price: Low'}</option>
                    <option value="price-desc">{isRtl ? 'السعر: الأعلى' : 'Price: High'}</option>
                    <option value="rating">{isRtl ? 'الأعلى تقييماً' : 'Top Rated'}</option>
                  </select>
                </div>
              </div>

              {/* Active Filter Badges */}
              {(selectedRegionFilter !== 'all' || selectedCategory !== 'All' || searchQuery) && (
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="text-gray-400 text-[11px]">{isRtl ? 'التصفيات الحالية:' : 'Active filters:'}</span>
                  {selectedCategory !== 'All' && (
                    <span className="bg-natural-olive/10 text-natural-olive font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                      {translateCategory(selectedCategory, language)}
                      <button onClick={() => setSelectedCategory('All')} className="cursor-pointer">✕</button>
                    </span>
                  )}
                  {selectedRegionFilter !== 'all' && (
                    <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                      📍 {selectedRegionFilter}
                      <button onClick={() => setSelectedRegionFilter('all')} className="cursor-pointer">✕</button>
                    </span>
                  )}
                  {searchQuery && (
                    <span className="bg-gray-100 text-gray-700 font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                      &ldquo;{searchQuery}&rdquo;
                      <button onClick={() => setSearchQuery('')} className="cursor-pointer">✕</button>
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedRegionFilter('all');
                      setSearchQuery('');
                      setSortBy('recommended');
                    }}
                    className="text-xs text-natural-terracotta hover:underline font-bold mr-2"
                  >
                    {isRtl ? 'مسح الكل' : 'Clear all'}
                  </button>
                </div>
              )}

              {/* Products Grid Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-wider font-extrabold text-natural-dark text-start">
                  {translateCategory(selectedCategory, language)} {isRtl ? 'القطع المعروضة' : 'Creations'} ({filteredProducts.length})
                </h2>
                {searchQuery && (
                  <span className="text-xs text-gray-400">
                    {isRtl ? `نتائج البحث عن "${searchQuery}"` : `Results for "${searchQuery}"`}
                  </span>
                )}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white border border-natural-border rounded-3xl p-6 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-natural-input/80 text-natural-dark flex items-center justify-center mx-auto text-xl">
                    🔍
                  </div>
                  <h3 className="font-serif font-bold text-natural-dark text-base">
                    {isRtl ? 'لا توجد قطع تطابق هذا البحث' : 'No matching handcrafted items'}
                  </h3>
                  <p className="text-gray-500 text-xs max-w-sm mx-auto">
                    {isRtl 
                      ? 'جرب البحث بكلمات أخرى أو اختر فئة مختلفة لاكتشاف إبداعات الحرفيين.' 
                      : 'Try adjusting your search terms or choose a different category to discover artisans\' works.'}
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedRegionFilter('all');
                      setSearchQuery('');
                      setSortBy('recommended');
                    }}
                    className="px-4 py-2 bg-natural-olive text-white text-xs font-bold rounded-xl shadow-xs hover:bg-[#16311d] transition-colors cursor-pointer"
                  >
                    {isRtl ? 'إعادة تعيين التصفية' : 'Reset Filters'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 text-start">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      lang={language}
                      isFavorite={favorites.includes(product.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onViewDetails={handleViewProduct}
                      onAddToCart={(prod, e) => {
                        e.stopPropagation(); // Avoid triggering details card link
                        handleAddToCart(prod, 1);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dedicated Artisans Directory View */}
        {currentView === 'artisans-directory' && (
          <ArtisansDirectory
            artisans={allArtisans.map(a => translateArtisan(a, language))}
            products={verifiedProducts.map(p => translateProduct(p, language))}
            onSelectArtisan={handleSelectArtisan}
            onViewProduct={handleViewProduct}
            onStartChat={handleStartChat}
            followedArtisanIds={followedArtisanIds}
            onToggleFollowArtisan={handleToggleFollowArtisan}
            currentUser={currentUser}
            lang={language}
            onBackToBrowse={() => setCurrentView('browse')}
          />
        )}

        {currentView === 'product-details' && selectedProduct && (
          <ProductDetails
            product={translateProduct(verifiedProducts.find(p => p.id === selectedProduct.id) || selectedProduct, language)}
            artisan={getArtisanById(selectedProduct.artisanId)}
            onBack={() => setCurrentView('browse')}
            onAddToCart={handleAddToCart}
            onStartChat={handleStartChat}
            onViewArtisan={(art) => {
              setSelectedArtisan(art);
              setCurrentView('artisan-profile');
            }}
            isFavorite={favorites.includes(selectedProduct.id)}
            onToggleFavorite={handleToggleFavorite}
            currentUser={currentUser}
            lang={language}
          />
        )}

        {currentView === 'artisan-profile' && selectedArtisan && (
          <ArtisanProfile
            artisan={translateArtisan(allArtisans.find(a => a.uid === selectedArtisan.uid) || selectedArtisan, language)}
            products={verifiedProducts}
            onBack={() => setCurrentView('browse')}
            onViewProduct={(prod) => {
              setSelectedProduct(prod);
              setCurrentView('product-details');
            }}
            onStartChat={handleStartChat}
            currentUser={currentUser}
            lang={language}
          />
        )}

        {currentView === 'favorites' && (
          <Favorites
            favoriteIds={favorites}
            products={verifiedProducts}
            onViewProduct={(prod) => {
              setSelectedProduct(prod);
              setCurrentView('product-details');
            }}
            onAddToCart={(prod, e) => {
              e.stopPropagation();
              handleAddToCart(prod, 1);
            }}
            onToggleFavorite={handleToggleFavorite}
            onClose={() => setCurrentView('browse')}
            lang={language}
          />
        )}

        {currentView === 'cart' && (
          <Cart
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            onCheckout={() => setCurrentView('checkout')}
            onClose={() => setCurrentView('browse')}
            lang={language}
          />
        )}

        {currentView === 'checkout' && (
          <Checkout
            cartItems={cartItems}
            currentUser={currentUser}
            onSuccess={handleCheckoutSuccess}
            onCancel={() => setCurrentView('cart')}
            lang={language}
          />
        )}

        {currentView === 'inbox' && (
          <Inbox
            currentUser={currentUser}
            initialSelectedThreadId={activeThreadId}
            onClose={() => setCurrentView('browse')}
            lang={language}
          />
        )}

        {currentView === 'dashboard' && currentUser.role === 'artisan' && (
          <ArtisanDashboard
            artisan={currentUser}
            products={verifiedProducts}
            onUpdateProfile={(updated) => {
              setCurrentUser(updated);
            }}
            onAddProduct={(newProd) => {
              setProducts(prev => [newProd, ...prev]);
            }}
            lang={language}
          />
        )}

        {currentView === 'dashboard' && currentUser.role === 'admin' && (
          <AdminDashboard
            admin={currentUser}
            lang={language}
          />
        )}

      </main>

      {/* Footer */}
      <footer id="artisan-marketplace-footer" className="bg-white border-t border-natural-border mt-auto pt-10 pb-24 md:pb-12 font-sans">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-start">
          
          {/* Column 1: Brand & Description */}
          <div className="space-y-4 text-start">
            <div className="flex items-center gap-2 justify-start group">
              <div className="w-8 h-8 bg-natural-olive rounded-full flex items-center justify-center text-white font-serif italic text-base shadow-xs">
                {isRtl ? 'س' : 'S'}
              </div>
              <span className="font-serif font-bold text-sm text-natural-sage tracking-tight">
                {t('logoTitle', language)} <span className="text-natural-terracotta">{t('logoSubtitle', language)}</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed max-w-sm text-start">
              {t('footerAboutText', language)}
            </p>

            {/* Product of THAQIF Badge */}
            <div className="pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-natural-input border border-natural-border text-natural-dark text-xs font-bold shadow-xs">
                <span className="w-2 h-2 rounded-full bg-natural-olive animate-pulse"></span>
                <span>Product of THAQIF</span>
              </div>
            </div>

            {/* Supported Payments in Footer */}
            <div className="pt-2 text-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                {isRtl ? 'طرق الدفع المدعومة:' : 'Accepted Payment Methods:'}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 bg-black text-white rounded text-[10px] font-bold">Pay</span>
                <span className="px-2 py-0.5 bg-[#00A349] text-white rounded text-[10px] font-bold">mada</span>
                <span className="px-2 py-0.5 bg-blue-600 text-white rounded text-[10px] font-bold">VISA</span>
                <span className="px-2 py-0.5 bg-amber-600 text-white rounded text-[10px] font-bold">Mastercard</span>
              </div>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="space-y-3 text-start">
            <h4 className="text-xs font-bold uppercase tracking-wider text-natural-sage text-start">
              {t('footerLinksTitle', language)}
            </h4>
            <ul className="space-y-2 text-xs text-start">
              <li>
                <button 
                  onClick={() => { setCurrentView('browse'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                >
                  {t('footerLinkHome', language)}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { setCurrentView('artisans-directory'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                >
                  {isRtl ? 'دليل الحرفيين والمتاجر' : 'Artisans Directory'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    setCurrentView('browse');
                    setTimeout(() => document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' }), 50);
                  }}
                  className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                >
                  {isRtl ? 'التصنيفات الحرفية' : 'Craft Categories'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    setCurrentView('browse');
                    setTimeout(() => document.getElementById('curated-collections-section')?.scrollIntoView({ behavior: 'smooth' }), 50);
                  }}
                  className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                >
                  {isRtl ? 'المجموعات المختارة' : 'Curated Collections'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    setCurrentView('browse');
                    setTimeout(() => document.getElementById('artisan-stories-section')?.scrollIntoView({ behavior: 'smooth' }), 50);
                  }}
                  className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                >
                  {isRtl ? 'حكايات الصانع والورشة' : 'Behind the Craft Stories'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setIsGiftFinderOpen(true)}
                  className="text-natural-terracotta hover:underline transition-colors font-bold cursor-pointer text-start flex items-center gap-1"
                >
                  <span>🎁</span>
                  <span>{isRtl ? 'البحث عن الهدية المثالية' : 'Find Perfect Gift'}</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setIsTrustModalOpen(true)}
                  className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                >
                  {isRtl ? 'ميثاق الموثوقية والحرفية' : 'Trust Charter'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setIsMySouqOpen(true)}
                  className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                >
                  {isRtl ? 'سوقي (الطلبات والمفضلة)' : 'My Souq (Orders & Wishlist)'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { setCurrentView('inbox'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                >
                  {t('footerLinkInbox', language)}
                </button>
              </li>
              {currentUser.role === 'artisan' && (
                <li>
                  <button 
                    onClick={() => { setCurrentView('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="text-gray-500 hover:text-natural-olive transition-colors font-semibold cursor-pointer text-start"
                  >
                    {t('footerLinkStudio', language)}
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Column 3: Empower Disclaimer & Social Sharing */}
          <div className="space-y-3 text-start">
            <h4 className="text-xs font-bold uppercase tracking-wider text-natural-terracotta text-start">
              {isRtl ? 'تمكين وإلهام' : 'Empower & Inspire'}
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed text-start">
              {t('footerDisclaimer', language)}
            </p>

            {/* Social Media Sharing Buttons in Footer */}
            <div className="pt-2 text-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
                {isRtl ? 'شارك المنصة عبر وسائل التواصل:' : 'Share on Social Media:'}
              </span>
              <SocialShareButtons
                title="سوق السنعين"
                summary={isRtl ? 'منصة تسوق لدعم الحرفيين المبدعين من ذوي الإعاقة' : 'Marketplace platform empowering talented artisans'}
                lang={language}
                variant="buttons"
                showLabel={false}
              />
            </div>

            {/* Bottom Copyright & Product of THAQIF */}
            <div className="pt-3 border-t border-natural-border/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-gray-400 font-medium text-start">
              <div>
                &copy; {new Date().getFullYear()} {t('logoTitle', language)} {t('logoSubtitle', language)}. {isRtl ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
              </div>
              <div className="text-natural-sage font-bold text-xs bg-natural-input/60 px-2 py-0.5 rounded-md border border-natural-border/50">
                Product of THAQIF
              </div>
            </div>
          </div>

        </div>
      </footer>

      {/* Mobile Sticky Bottom Navigation (Native App feel) */}
      <nav className="md:hidden bg-white/95 backdrop-blur-md border-t border-natural-border fixed bottom-0 left-0 right-0 h-16 flex items-center justify-around px-2 z-40 shadow-lg">
        <button
          onClick={() => setCurrentView('browse')}
          className={`flex flex-col items-center justify-center flex-1 py-1 cursor-pointer ${
            currentView === 'browse'
              ? 'text-natural-olive font-bold' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[9px] font-bold mt-1">{t('shop', language)}</span>
        </button>

        <button
          onClick={() => setCurrentView('artisans-directory')}
          className={`flex flex-col items-center justify-center flex-1 py-1 cursor-pointer ${
            currentView === 'artisans-directory'
              ? 'text-natural-olive font-bold' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[9px] font-bold mt-1">{isRtl ? 'الحرفيون' : 'Artisans'}</span>
        </button>

        <button
          onClick={() => setIsGiftFinderOpen(true)}
          className="flex flex-col items-center justify-center flex-1 py-1 cursor-pointer text-amber-800 hover:text-amber-950 font-bold"
        >
          <Gift className="w-5 h-5 text-natural-terracotta" />
          <span className="text-[9px] font-extrabold mt-1">{isRtl ? 'هدية' : 'Gift'}</span>
        </button>

        <button
          onClick={() => setCurrentView('favorites')}
          className={`flex flex-col items-center justify-center flex-1 py-1 cursor-pointer ${
            currentView === 'favorites' ? 'text-natural-olive font-bold' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <div className="relative">
            <Heart className={`w-5 h-5 text-natural-terracotta ${favorites.length > 0 ? 'fill-natural-terracotta' : ''}`} />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-rose-500 text-white font-extrabold text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </div>
          <span className="text-[9px] font-bold mt-1">{t('favorites', language)}</span>
        </button>

        <button
          onClick={() => setIsMySouqOpen(true)}
          className="flex flex-col items-center justify-center flex-1 py-1 cursor-pointer text-gray-400 hover:text-natural-olive"
        >
          <User className="w-5 h-5" />
          <span className="text-[9px] font-bold mt-1">{isRtl ? 'سوقي' : 'My Souq'}</span>
        </button>

        <button
          onClick={() => setCurrentView('cart')}
          className={`flex flex-col items-center justify-center flex-1 py-1 cursor-pointer ${
            currentView === 'cart' || currentView === 'checkout' ? 'text-natural-olive font-bold' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartItems.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-natural-terracotta text-white font-extrabold text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
                {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </div>
          <span className="text-[9px] font-bold mt-1">{isRtl ? 'السلة' : 'Cart'}</span>
        </button>
      </nav>

      {/* Guided Discovery & Activity Modals */}
      <GiftFinderModal
        isOpen={isGiftFinderOpen}
        onClose={() => setIsGiftFinderOpen(false)}
        products={verifiedProducts.map(p => translateProduct(p, language))}
        onViewProduct={handleViewProduct}
        onAddToCart={handleAddToCart}
        lang={language}
      />

      <TrustExplainerModal
        isOpen={isTrustModalOpen}
        onClose={() => setIsTrustModalOpen(false)}
        lang={language}
      />

      <MySouqModal
        isOpen={isMySouqOpen}
        onClose={() => setIsMySouqOpen(false)}
        currentUser={translateArtisan(currentUser, language)}
        favoriteProducts={verifiedProducts.filter(p => favorites.includes(p.id)).map(p => translateProduct(p, language))}
        allArtisans={allArtisans.map(a => translateArtisan(a, language))}
        followedArtisanIds={followedArtisanIds}
        onToggleFollowArtisan={handleToggleFollowArtisan}
        onViewProduct={handleViewProduct}
        onViewArtisan={handleSelectArtisan}
        orders={orders}
        recentlyViewed={recentlyViewed.map(p => translateProduct(p, language))}
        lang={language}
      />
    </div>
  );
}
