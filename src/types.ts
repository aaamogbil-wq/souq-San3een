export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: 'buyer' | 'artisan' | 'admin';
  bio?: string;
  profileImage?: string;
  coverImage?: string;
  disabilityStory?: string; // Story sharing their journey as a disabled artisan
  location?: string;
  region?: string;
  rating?: number;
  reviewCount?: number;
  specialties?: string[];
  isVerified?: boolean;
  followersCount?: number;
  experienceYears?: number;
  workshopPhotos?: string[];
  videoStoryUrl?: string;
  createdAt: string;
}

export interface VerificationApplication {
  id: string;
  artisanId: string;
  artisanName: string;
  artisanEmail: string;
  craftType: string;
  documentType: string; // e.g. National Craft Certification, Disability Certificate, Portfolio
  proofDescription: string;
  documentUrl?: string; // image or file url
  status: 'pending' | 'approved' | 'denied';
  adminNotes?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  craftStory?: string; // Story behind the craft
  price: number;
  imageUrl: string;
  gallery?: string[]; // Multi-image gallery for zoom and angles
  videoUrl?: string; // Short video preview / See How It's Made
  category: string;
  artisanId: string;
  artisanName: string;
  rating: number;
  stock: number;
  artisanVerified?: boolean;
  isHeritage?: boolean; // True for Saudi Traditional & Heritage Crafts
  heritageRegion?: string; // e.g., 'منطقة نجد', 'واحة الأحساء', 'عسير (اليونسكو)', 'حائل'
  heritageCraftType?: string; // e.g., 'السدو', 'سف الخوص', 'القط العسيري', 'البشت والزري'
  unescoRecognized?: boolean; // Recognized in UNESCO Intangible Cultural Heritage
  materials?: string[];
  dimensions?: string;
  weight?: string;
  productionTime?: string;
  careInstructions?: string;
  originRegion?: string;
  tags?: string[];
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  createdAt: string;
}

export interface ArtisanStory {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  artisanNameAr: string;
  artisanNameEn: string;
  artisanId: string;
  regionAr: string;
  regionEn: string;
  craftAr: string;
  craftEn: string;
  readTimeAr: string;
  readTimeEn: string;
  imageUrl: string;
  videoUrl?: string;
  quoteAr: string;
  quoteEn: string;
  storyAr: string;
  storyEn: string;
  culturalHeritageAr: string;
  culturalHeritageEn: string;
  relatedProductId?: string;
}

export interface CuratedCollection {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  badgeAr: string;
  badgeEn: string;
  bannerImage: string;
  productIds: string[];
}

export interface CategoryItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  image: string;
  icon: string;
}

export interface RegionItem {
  id: string;
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  taglineEn: string;
  famousCraftsAr: string;
  famousCraftsEn: string;
  image: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  artisanId: string;
  productId?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: any; // Firestore Timestamp
}

export interface ChatThread {
  id: string;
  buyerId: string;
  buyerName: string;
  artisanId: string;
  artisanName: string;
  lastMessage: string;
  lastMessageTime: any; // Firestore Timestamp
  productId?: string;
  productTitle?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'shipped';
  paymentMethod?: 'apple_pay' | 'mada' | 'card';
  paymentDetails?: {
    brand?: string;
    last4?: string;
    authCode?: string;
  };
  createdAt: string;
  shippingAddress: {
    fullName: string;
    addressLine1: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}
