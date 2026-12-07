import { initializeApp } from 'firebase/app';
import { initializeFirestore, collection, getDocs, doc, setDoc, query, where, orderBy, onSnapshot, addDoc, limit } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, updateProfile, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';
import { Product, UserProfile, Review, Message, ChatThread, VerificationApplication } from './types';

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom long-polling configurations
// This resolves "Could not reach Cloud Firestore backend" issues in restricted, firewalled, or proxy container runtimes
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, firebaseConfig.firestoreDatabaseId || '(default)');
const auth = getAuth(app);

// Initial mock data to seed Firestore if empty
const INITIAL_ARTISANS: UserProfile[] = [
  {
    uid: "artisan_elena",
    name: "Fatimah Al-Ghamdi",
    email: "fatimah@artisanmail.com",
    role: "artisan",
    bio: "Passionate ceramicist creating tactile stoneware. Ceramics has been my therapy and livelihood after a spinal cord injury left me using a wheelchair.",
    profileImage: "/src/assets/images/saudi_fatimah_1791145287282.jpg",
    disabilityStory: "Following a spinal injury in 2018, I adapted my entire studio in Jeddah to be fully accessible. I craft each mug and bowl using a custom hand-throttle adapted pottery wheel. Every piece reflects patience, resilience, and the beauty of tactile creation.",
    location: "Jeddah, Saudi Arabia",
    rating: 4.9,
    reviewCount: 24,
    specialties: ["Ceramics", "Stoneware", "Hand-painted pottery"],
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    uid: "artisan_liam",
    name: "Abdulrahman Al-Dosari",
    email: "abdulrahman@artisanmail.com",
    role: "artisan",
    bio: "Visually impaired fiber artist blending textures, warmth, and intricate patterns in every knit.",
    profileImage: "/src/assets/images/saudi_abdulrahman_1791145299189.jpg",
    disabilityStory: "As a legally blind knitter in Riyadh, working with wool is a deeply sensory, tactile dialogue. I do not use sight to count stitches; rather, I read the tension, weight, and feel of the fibers. Fiber art has given me a medium to express my inner landscapes.",
    location: "Riyadh, Saudi Arabia",
    rating: 4.8,
    reviewCount: 18,
    specialties: ["Heavy knitwear", "Organic Wool", "Textured blankets"],
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    uid: "artisan_tariq",
    name: "Tariq Al-Harbi",
    email: "tariq@artisanmail.com",
    role: "artisan",
    bio: "Custom woodcarver sculpting organic kitchenware and desk decor from reclaimed local wood like Sidr and Olive trees.",
    profileImage: "/src/assets/images/saudi_tariq_1791145310894.jpg",
    disabilityStory: "Living with chronic fibromyalgia means some days are a battle with severe pain. Woodworking in Al-Ahsa allows me to work in small, therapeutic sessions. I carve spoons, boards, and bowls by hand, turning reclaimed native wood into smooth, ergonomic utilities.",
    location: "Al-Ahsa, Saudi Arabia",
    rating: 5.0,
    reviewCount: 15,
    specialties: ["Woodcarving", "Ergonomic utensils", "Native Sidr Wood"],
    isVerified: false,
    createdAt: new Date().toISOString()
  },
  {
    uid: "artisan_chloe",
    name: "Noura Al-Qahtani",
    email: "noura@artisanmail.com",
    role: "artisan",
    bio: "Deaf watercolorist and illustrator capturing peaceful mountain fog, native Juniper flora, and breathtaking scenery of Asir.",
    profileImage: "/src/assets/images/saudi_noura_1791145321122.jpg",
    disabilityStory: "Being Deaf means I navigate a quiet world, which has heightened my visual acuity. Watercolor is my primary voice. In my Abha mountain studio, through soft pigments, blending, and line art, I paint the absolute tranquility and vividness of nature.",
    location: "Abha, Saudi Arabia",
    rating: 4.7,
    reviewCount: 31,
    specialties: ["Watercolor prints", "Botanical illustration", "Asir landscape postcards"],
    isVerified: false,
    createdAt: new Date().toISOString()
  },
  {
    uid: "artisan_sadu",
    name: "Um Fahad Al-Otaibi",
    email: "umfahad@artisanmail.com",
    role: "artisan",
    bio: "Master bedouin weaver preserving authentic Al-Sadu heritage. Crafting timeless geometric textiles using a customized accessible floor loom.",
    profileImage: "/src/assets/images/saudi_um_fahad_1791145331228.jpg",
    disabilityStory: "Following an accident that impaired my mobility, I adapted my traditional Sadu ground loom with ergonomic wooden tension levers. For 25 years, Sadu weaving has been my heritage voice, weaving the memories and geometry of Najd with every thread of organic sheep wool.",
    location: "Al-Qassim, Saudi Arabia",
    rating: 5.0,
    reviewCount: 42,
    specialties: ["UNESCO Al-Sadu", "Bedouin Rugs", "Organic Sheep Wool"],
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    uid: "artisan_hasan",
    name: "Hasan Al-Nemr",
    email: "hasan.nemr@artisanmail.com",
    role: "artisan",
    bio: "Deaf master artisan specializing in Al-Ahsa date palm frond plaiting (Al-Khous) and royal Hofuf heritage keepsakes.",
    profileImage: "/src/assets/images/saudi_hasan_1791145341705.jpg",
    disabilityStory: "Growing up deaf in the historic palm groves of Al-Ahsa, the rustle and texture of Khalas palm fronds became my tactile language. My hands plait traditional fronds into sturdy dining mats, storage vessels, and royal keepsakes that carry the fragrance and blessing of the oasis.",
    location: "Al-Ahsa, Saudi Arabia",
    rating: 4.9,
    reviewCount: 37,
    specialties: ["Al-Khous Weaving", "Palm Frond Baskets", "Traditional Mats"],
    isVerified: true,
    createdAt: new Date().toISOString()
  }
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod_mug_1",
    title: "Red Sea Wave Stoneware Mug",
    description: "A wide, cozy ceramic mug inspired by the majestic Red Sea coast in Jeddah. Finished with a food-safe sea wave glaze. Extremely comfortable, warm handle design, adapted for stable holding.",
    craftStory: "I shaped this wave mug on my modified wheel in Jeddah, listening to the rhythm of the waves. The blue and green glaze blending reminds me of the Red Sea coast, where the water meets the shore in a dance of constant motion and resilience. I hope it brings you peace with every sip.",
    price: 36,
    imageUrl: "/src/assets/images/red_sea_wave_mug_1791233499354.jpg",
    category: "Ceramics",
    artisanId: "artisan_elena",
    artisanName: "Fatimah Al-Ghamdi",
    rating: 4.9,
    stock: 5,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_bowl_1",
    title: "Earthy Terracotta Serving Bowl",
    description: "A heavy, beautiful clay serving bowl with hand-etched botanical patterns around the exterior. Made from natural local Saudi clay, ideal for warm salads or as a central kitchen counter statement piece.",
    price: 64,
    imageUrl: "/src/assets/images/terracotta_serving_bowl_1791233510280.jpg",
    category: "Ceramics",
    artisanId: "artisan_elena",
    artisanName: "Fatimah Al-Ghamdi",
    rating: 4.8,
    stock: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_blanket_1",
    title: "Chunky Merino Wool Throw Blanket",
    description: "Incredibly thick and luxurious hand-knit throw blanket made of pure, ethically-sourced Merino wool. Stitched with a rich textured weave that provides comforting sensory weight.",
    craftStory: "As a visually impaired artisan based in Riyadh, knitting this Merino wool blanket was a journey of purely tactile conversation. I felt the comforting density grow with every stitch, mapping out cozy geometric paths through the wool's texture. I chose rich charcoal and natural fibers to maximize comfort and warmth.",
    price: 145,
    imageUrl: "/src/assets/images/merino_wool_blanket_1791233520083.jpg",
    category: "Fiber Arts",
    artisanId: "artisan_liam",
    artisanName: "Abdulrahman Al-Dosari",
    rating: 4.9,
    stock: 3,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_scarf_1",
    title: "Waffle-Weave Cashmere Scarf",
    description: "An ultra-soft, breathable cashmere scarf. Highly comforting tactile feel, woven in an elegant geometric waffle pattern. Generously long for versatile winter styling.",
    price: 52,
    imageUrl: "/src/assets/images/waffle_cashmere_scarf_1791233529927.jpg",
    category: "Fiber Arts",
    artisanId: "artisan_liam",
    artisanName: "Abdulrahman Al-Dosari",
    rating: 4.7,
    stock: 8,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_spoon_1",
    title: "Hand-Carved Olive Wood Salad Spoons",
    description: "A pair of perfectly smooth, oil-finished salad serving spoons. Hand-sculpted from local olive wood from northern Saudi Arabia, with elegant ergonomic curves that feel delightful in the hand.",
    craftStory: "These salad spoons were carved on a day when chronic fibromyalgia flares kept me in my Al-Ahsa studio. Carving olive wood provides a centering rhythm that eases my mind. I shaped these curves to feel exceptionally smooth and ergonomic, adapting the handles to sit naturally and comfortably in any hand.",
    price: 45,
    imageUrl: "/src/assets/images/olive_wood_spoons_1791233538526.jpg",
    category: "Woodcarving",
    artisanId: "artisan_tariq",
    artisanName: "Tariq Al-Harbi",
    rating: 5.0,
    stock: 4,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_board_1",
    title: "Reclaimed Sidr Wood Serving Board",
    description: "A solid, rustic charcuterie and serving board crafted from reclaimed local Sidr wood. Each board features its own distinct grain flow and live edge accent, polished with organic beeswax.",
    price: 78,
    imageUrl: "/src/assets/images/sidr_serving_board_1791233550779.jpg",
    category: "Woodcarving",
    artisanId: "artisan_tariq",
    artisanName: "Tariq Al-Harbi",
    rating: 5.0,
    stock: 3,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_print_1",
    title: "Juniper Branch Watercolor Art Print",
    description: "A premium heavy-stock print of my original Juniper tree watercolor illustration. Features rich, soothing sage greens and intricate micro-lined botanical details inspired by Abha's wild juniper forests.",
    craftStory: "I painted this Juniper branch in absolute silence in Abha, letting the quiet guide my eyes over every vein of the leaves. Being Deaf allows me to focus fully on the vibrant subtleties of light and color. I wanted to capture the ultimate, quiet tranquility of the Asir mountains to bring peaceful energy into your space.",
    price: 24,
    imageUrl: "/src/assets/images/juniper_watercolor_art_1791233560474.jpg",
    category: "Art Prints",
    artisanId: "artisan_chloe",
    artisanName: "Noura Al-Qahtani",
    rating: 4.8,
    stock: 15,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_cards_1",
    title: "Asir Mountain Wildlife Postcard Set",
    description: "A bundle of 6 high-quality postcards depicting local Asir mountain creatures (the Asir magpie, Arabian ibex, desert fox, baboon, and eagle) rendered in delicate warm watercolors.",
    price: 18,
    imageUrl: "/src/assets/images/asir_wildlife_postcards_1791233570420.jpg",
    category: "Art Prints",
    artisanId: "artisan_chloe",
    artisanName: "Noura Al-Qahtani",
    rating: 4.6,
    stock: 20,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_heritage_sadu_1",
    title: "Al-Sadu Heritage Rug & Majlis Cushion",
    description: "An authentic handwoven Saudi Sadu textile rug and majlis bolster cushion, crafted on a traditional loom with pure native sheep wool and natural desert mineral dyes. Features ancestral geometric motifs including the Tree and Pomegranate patterns.",
    craftStory: "I wove this Sadu piece on my customized floor loom in Al-Qassim. Every line and chevron carries generations of Bedouin desert wisdom. Despite my physical mobility limitations, the rhythm of passing the shuttle and beating the weft gives me infinite strength. It is an honor to preserve our UNESCO-recognized heritage.",
    price: 420,
    imageUrl: "/src/assets/images/sadu_heritage_rug_1791144159101.jpg",
    category: "Saudi Heritage Crafts",
    artisanId: "artisan_sadu",
    artisanName: "Um Fahad Al-Otaibi",
    rating: 5.0,
    stock: 4,
    isHeritage: true,
    heritageRegion: "منطقة نجد والقصيم",
    heritageCraftType: "حرفة السدو (اليونسكو)",
    unescoRecognized: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_heritage_khous_1",
    title: "Royal Al-Ahsa Woven Palm Frond Basket & Mat",
    description: "A luxury handcrafted date palm basket (Zabeel) and circular dining mat (Sufrah), intricately plaited from the tender fronds of historic Al-Ahsa Khalas palms. Lined with organic linen and accented with naturally tinted saffron fibers.",
    craftStory: "In my quiet world as a deaf artisan in Al-Ahsa oasis, the palm fronds have their own texture and voice. I harvested these fronds after the date harvest, soaked them in pure oasis spring water, and hand-plaited them using techniques passed down from my grandfather.",
    price: 165,
    imageUrl: "/src/assets/images/khous_palm_basket_1791144192043.jpg",
    category: "Saudi Heritage Crafts",
    artisanId: "artisan_hasan",
    artisanName: "Hasan Al-Nemr",
    rating: 4.9,
    stock: 7,
    isHeritage: true,
    heritageRegion: "واحة الأحساء",
    heritageCraftType: "سف خوص النخيل",
    unescoRecognized: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_heritage_qatt_1",
    title: "Traditional Keepsake Chest with Al-Qatt Al-Asiri Motifs",
    description: "Handcrafted southern Saudi wooden keepsake chest (Mabeet) painted with iconic UNESCO-recognized Al-Qatt Al-Asiri geometric murals. Features bold triangles, combing patterns, and vibrant saffron, emerald, and ruby natural pigments.",
    craftStory: "I painted this Mabeet chest in Abha using ancestral natural pigments. As an artisan with hearing disability, my eyes and hands dance freely with these ancient southern patterns. Each triangle (Banat) and comb represents hospitality, family strength, and the towering mountains of Asir.",
    price: 380,
    imageUrl: "/src/assets/images/qatt_asiri_box_1791144180945.jpg",
    category: "Saudi Heritage Crafts",
    artisanId: "artisan_chloe",
    artisanName: "Noura Al-Qahtani",
    rating: 4.9,
    stock: 3,
    isHeritage: true,
    heritageRegion: "منطقة عسير (اليونسكو)",
    heritageCraftType: "فن القط العسيري",
    unescoRecognized: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_heritage_bisht_1",
    title: "Framed Royal Al-Ahsa Bisht Zari Gold Embroidery",
    description: "A ceremonial keepsake panel featuring masterfully hand-embroidered royal Bisht gold Zari metallic threads (Darbawiyah) on deep midnight-black wool. Hand-stitched with authentic gold-plated thread by master craftsmen in historic Hofuf.",
    craftStory: "Hand-embroidery of the royal Bisht is the crowning pride of Al-Ahsa. I spend over 40 hours meticulously guiding the gold Zari threads to form the traditional Darbawiyah and crowns. Each stitch embodies the dignity, warmth, and noble traditions of Saudi royal attire.",
    price: 290,
    imageUrl: "/src/assets/images/bisht_zari_gold_1791144170220.jpg",
    category: "Saudi Heritage Crafts",
    artisanId: "artisan_hasan",
    artisanName: "Hasan Al-Nemr",
    rating: 5.0,
    stock: 5,
    isHeritage: true,
    heritageRegion: "الأحساء - الهفوف",
    heritageCraftType: "حياكة البشت وزري الذهب",
    unescoRecognized: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_heritage_pottery_1",
    title: "Traditional Engraved Hail Terracotta Mabkhara Incense Burner",
    description: "An authentic hand-thrown terracotta incense burner (Mabkhara) crafted from natural Hail and Al-Qassim red clay. Features hand-carved Islamic crenellations and geometric perforations for optimal frankincense and Oud smoke circulation.",
    craftStory: "I shaped this traditional Mabkhara on my wheel using local Saudi clay. Lighting Oud in an earthy terracotta burner is part of our timeless Arabian hospitality. I hope this burner fills your home with the soothing scents of royal Saudi welcome.",
    price: 120,
    imageUrl: "/src/assets/images/pottery_mabkhara_1791144208063.jpg",
    category: "Saudi Heritage Crafts",
    artisanId: "artisan_elena",
    artisanName: "Fatimah Al-Ghamdi",
    rating: 4.8,
    stock: 8,
    isHeritage: true,
    heritageRegion: "منطقة حائل والقصيم",
    heritageCraftType: "الفخار والخزف الطيني",
    unescoRecognized: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod_heritage_wood_1",
    title: "Hand-carved Miniature Najdi Traditional Painted Door",
    description: "A collectible solid Sidr and Athl wood miniature of an ancestral Najdi home door. Hand-chiseled with authentic geometric stars, rosettes, and painted with natural mineral ochre, azure, and emerald pigments from historic Diriyah.",
    craftStory: "This Najdi door was hand-carved during quiet studio sessions in Al-Ahsa. Our ancestral doors in Diriyah and Riyadh were symbols of warmth, greeting guests with intricate geometric carvings and colorful rosettes. Carving this piece connects me with our founding heritage.",
    price: 240,
    imageUrl: "/src/assets/images/najdi_wooden_door_1791144219513.jpg",
    category: "Saudi Heritage Crafts",
    artisanId: "artisan_tariq",
    artisanName: "Tariq Al-Harbi",
    rating: 5.0,
    stock: 3,
    isHeritage: true,
    heritageRegion: "منطقة نجد والدرعية",
    heritageCraftType: "النقش على الخشب النجدي",
    unescoRecognized: false,
    createdAt: new Date().toISOString()
  }
];

const INITIAL_REVIEWS: Review[] = [
  {
    id: "rev_1",
    reviewerId: "user_buyer_1",
    reviewerName: "Sarah Al-Mogbil",
    artisanId: "artisan_elena",
    productId: "prod_mug_1",
    rating: 5,
    comment: "The Red Sea Wave mug is absolutely gorgeous and the handle is so robust and stable! You can feel the craftsmanship in the clay. Highly recommend!",
    createdAt: new Date().toISOString()
  },
  {
    id: "rev_2",
    reviewerId: "user_buyer_2",
    reviewerName: "Faisal Al-Sudairi",
    artisanId: "artisan_liam",
    productId: "prod_blanket_1",
    rating: 5,
    comment: "Abdulrahman's chunky Merino throw blanket is a masterpiece. It provides the perfect sensory weight, helping me sleep so much better. Worth every penny.",
    createdAt: new Date().toISOString()
  },
  {
    id: "rev_3",
    reviewerId: "user_buyer_3",
    reviewerName: "Nouf Al-Harbi",
    artisanId: "artisan_tariq",
    productId: "prod_board_1",
    rating: 5,
    comment: "The olive wood spoons are carved with such grace. Perfectly balanced and silky smooth. Tariq is an exceptional carver.",
    createdAt: new Date().toISOString()
  }
];

const INITIAL_VERIFICATIONS: VerificationApplication[] = [
  {
    id: "ver_tariq",
    artisanId: "artisan_tariq",
    artisanName: "Tariq Al-Harbi",
    artisanEmail: "tariq@artisanmail.com",
    craftType: "Woodcarving",
    documentType: "National Heritage Craft License",
    proofDescription: "I have been carving wood for over 10 years in Al-Ahsa. I hold a local traditional handicrafts license #7724, and have participated in Souq Okaz exhibitions to showcase our local craft.",
    documentUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
    status: "pending",
    createdAt: new Date().toISOString()
  }
];

// Helper to seed database if empty or needs update to Saudi context
export async function seedDatabase() {
  try {
    const productsSnap = await getDocs(collection(db, 'products'));
    const needsSaudiSeed = !localStorage.getItem('saudi_db_seeded_v7'); // Increment version to trigger re-seed
    
    if (productsSnap.empty || needsSaudiSeed) {
      console.log("Seeding Saudi database with verifications...");
      
      // Seed Artisans/Profiles (overwrites existing because UIDs match)
      for (const artisan of INITIAL_ARTISANS) {
        await setDoc(doc(db, 'profiles', artisan.uid), artisan);
      }
      
      // Seed Products (overwrites existing because IDs match)
      for (const product of INITIAL_PRODUCTS) {
        await setDoc(doc(db, 'products', product.id), product);
      }
      
      // Seed Reviews (overwrites existing because IDs match)
      for (const review of INITIAL_REVIEWS) {
        await setDoc(doc(db, 'reviews', review.id), review);
      }

      // Seed Verifications
      for (const ver of INITIAL_VERIFICATIONS) {
        await setDoc(doc(db, 'verifications', ver.id), ver);
      }
      
      localStorage.setItem('saudi_db_seeded_v7', 'true');
      console.log("Saudi database seeded successfully!");
    } else {
      console.log("Saudi database already seeded.");
    }
  } catch (error) {
    console.warn("Could not seed database or network offline, will use local fallbacks:", error);
  }
}

// Global default fallbacks so app never breaks
export const Fallbacks = {
  artisans: INITIAL_ARTISANS,
  products: INITIAL_PRODUCTS,
  reviews: INITIAL_REVIEWS
};

export async function signInWithGoogle(): Promise<any> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error: any) {
    console.error("Google Sign-In Error:", error);
    throw error;
  }
}

export async function logOut(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error("Logout Error:", error);
    throw error;
  }
}

export { db, auth };
