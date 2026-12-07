import { CategoryItem, RegionItem, CuratedCollection, ArtisanStory } from '../types';

export const CATEGORIES_DATA: CategoryItem[] = [
  {
    id: "Traditional Crafts",
    nameAr: "الحرف التراثية",
    nameEn: "Traditional Crafts",
    descriptionAr: "إبداعات السدو، وسف الخوص، وتطريز البشت وزري الذهب المسجلة بالتراث الثقافي.",
    descriptionEn: "Al-Sadu weaving, palm frond plaiting, and royal Bisht gold Zari embroidery.",
    image: "/src/assets/images/sadu_heritage_rug_1791144159101.jpg",
    icon: "🇸🇦"
  },
  {
    id: "Ceramics",
    nameAr: "الخزف والفخار",
    nameEn: "Pottery & Ceramics",
    descriptionAr: "أواني ومباخر مصنوعة يدوياً من الطين السعودي الطبيعي ومطلية بألوان ساحرة.",
    descriptionEn: "Hand-thrown pottery, earthenware, and glazed stoneware mugs & bowls.",
    image: "/src/assets/images/red_sea_wave_mug_1791233499354.jpg",
    icon: "🏺"
  },
  {
    id: "Woodcraft",
    nameAr: "المشغولات الخشبية",
    nameEn: "Woodcraft",
    descriptionAr: "منحوتات عضوية وألواح تقديم مصقولة يدويًا من أخشاب السدر والزيتون والأثل.",
    descriptionEn: "Hand-chiseled serving boards, spoons, and sculptures in native Sidr & Olive wood.",
    image: "/src/assets/images/sidr_serving_board_1791233550779.jpg",
    icon: "🪵"
  },
  {
    id: "Fiber Arts",
    nameAr: "فنون النسيج والألياف",
    nameEn: "Textiles & Fiber Arts",
    descriptionAr: "بطانيات صوف الميرينو وأوشحة الكشمير المحاكة يدوياً بملمس فائق النعومة والدفء.",
    descriptionEn: "Chunky knit Merino wool throws and waffle-weave cashmere textiles.",
    image: "/src/assets/images/merino_wool_blanket_1791233520083.jpg",
    icon: "🧶"
  },
  {
    id: "Art Prints",
    nameAr: "الفنون واللوحات",
    nameEn: "Art & Illustrations",
    descriptionAr: "لوحات ألوان مائية مستوحاة من نباتات وحيوانات جبال عسير وفن القط الجنوبي.",
    descriptionEn: "Original botanical watercolors and UNESCO-inspired Al-Qatt Al-Asiri art prints.",
    image: "/src/assets/images/juniper_watercolor_art_1791233560474.jpg",
    icon: "🎨"
  },
  {
    id: "Home",
    nameAr: "المنزل والديكور",
    nameEn: "Home & Living",
    descriptionAr: "قطع فنية دافئة تضفي هوية تراثية وأناقة معاصرة على مجالسكم ومنازلكم.",
    descriptionEn: "Handcrafted centerpieces, cushions, and scent diffusers for serene interiors.",
    image: "/src/assets/images/pottery_mabkhara_1791144208063.jpg",
    icon: "🏡"
  },
  {
    id: "Gifts",
    nameAr: "الهدايا والتذكارات",
    nameEn: "Gifts & Keepsakes",
    descriptionAr: "تذكارات وطنية وهدايا استثنائية معبأة بحكايات اليد الصانعة وأصالة المملكة.",
    descriptionEn: "Meaningful bespoke artisan gift sets and framed heritage keepsakes.",
    image: "/src/assets/images/bisht_zari_gold_1791144170220.jpg",
    icon: "🎁"
  },
  {
    id: "Jewelry",
    nameAr: "المجوهرات والحلي",
    nameEn: "Jewelry & Accents",
    descriptionAr: "حلي وأزرار فضية وخيوط زري مذهبة مستوحاة من الزخارف النجدية والحجازية.",
    descriptionEn: "Handcrafted accessories with authentic Arabian filigree and metallic accents.",
    image: "/src/assets/images/qatt_asiri_box_1791144180945.jpg",
    icon: "✨"
  }
];

export const REGIONS_DATA: RegionItem[] = [
  {
    id: "Najd",
    nameAr: "الرياض ونجد",
    nameEn: "Riyadh & Najd",
    taglineAr: "قلب الجزيرة وأصالة السدو والأبواب النجدية",
    taglineEn: "The beating heart of Al-Sadu weaving & engraved Najdi architecture",
    famousCraftsAr: "حرفة السدو، ونقش خشب الأثل، وصناعة الصوف",
    famousCraftsEn: "Al-Sadu Loom Weaving, Athl Woodcarving, Native Wool",
    image: "/src/assets/images/najdi_wooden_door_1791144219513.jpg"
  },
  {
    id: "Hijaz",
    nameAr: "مكة والمدينة وجدة",
    nameEn: "Makkah, Madinah & Jeddah",
    taglineAr: "رواشين الحجاز وأمواج البحر الأحمر الخزفية",
    taglineEn: "Historic Rawasheen woodwork & coastal Red Sea studio pottery",
    famousCraftsAr: "خزف البحر الأحمر، والخط العربي، والرواشين الحجازية",
    famousCraftsEn: "Coastal Pottery, Arabic Calligraphy, Hijazi Woodwork",
    image: "/src/assets/images/red_sea_wave_mug_1791233499354.jpg"
  },
  {
    id: "Eastern",
    nameAr: "المنطقة الشرقية والأحساء",
    nameEn: "Eastern Province & Al-Ahsa",
    taglineAr: "أكبر واحات النخيل وعاصمة خياطة البشت الحساوي الملكي",
    taglineEn: "World's largest palm oasis & Royal Bisht gold Zari tailoring",
    famousCraftsAr: "سف خوص النخيل، وحياكة البشت وزري الذهب",
    famousCraftsEn: "Palm Frond Plaiting (Khous), Royal Bisht Gold Embroidery",
    image: "/src/assets/images/khous_palm_basket_1791144192043.jpg"
  },
  {
    id: "Asir",
    nameAr: "عسير والجنوب",
    nameEn: "Asir & Southern Highlands",
    taglineAr: "جبال الضباب وشجر العرعر ونقوش فن القط العسيري (اليونسكو)",
    taglineEn: "Misty juniper peaks & UNESCO-recognized Al-Qatt Al-Asiri murals",
    famousCraftsAr: "فن القط العسيري، ورسم نباتات العرعر، والصناديق الخشبية",
    famousCraftsEn: "Al-Qatt Al-Asiri Art, Juniper Watercolors, Painted Keepsakes",
    image: "/src/assets/images/qatt_asiri_box_1791144180945.jpg"
  },
  {
    id: "Hail",
    nameAr: "حائل والقصيم",
    nameEn: "Hail & Al-Qassim",
    taglineAr: "كرم الضيافة ومباخر الفخار الأحمر الطيني",
    taglineEn: "Timeless desert hospitality & hand-carved terracotta clay Mabakher",
    famousCraftsAr: "المباخر الفخارية المحفورة، والسدو البدوي، والمصنوعات الطينية",
    famousCraftsEn: "Terracotta Incense Burners, Bedouin Looms, Red Clay Pottery",
    image: "/src/assets/images/pottery_mabkhara_1791144208063.jpg"
  }
];

export const CURATED_COLLECTIONS_DATA: CuratedCollection[] = [
  {
    id: "saudi_heritage",
    titleAr: "مختارات التراث السعودي (اليونسكو)",
    titleEn: "Saudi Heritage (UNESCO)",
    descriptionAr: "تحف خالدة تجسد ألوان السدو، وخوص الأحساء، ونقوش القط العسيري، وزري البشت الملكي.",
    descriptionEn: "Masterpieces representing UNESCO intangible heritage, Bedouin Sadu, and Royal Bisht craft.",
    badgeAr: "أصالة وتاريخ",
    badgeEn: "Authentic Legacy",
    bannerImage: "/src/assets/images/sadu_heritage_rug_1791144159101.jpg",
    productIds: ["prod_heritage_sadu_1", "prod_heritage_bisht_1", "prod_heritage_qatt_1", "prod_heritage_khous_1"]
  },
  {
    id: "gifts_under_100",
    titleAr: "هدايا سنعة بأقل من 100 ر.س",
    titleEn: "Gifts Under SAR 100",
    descriptionAr: "قطع يدوية استثنائية صنعت بحب وإتقان لتكون هدية ذات مغزى وقيمة تدوم.",
    descriptionEn: "Delightful handcrafted gifts made with heart and care within an accessible budget.",
    badgeAr: "قيمة ومغزى",
    badgeEn: "Accessible Charm",
    bannerImage: "/src/assets/images/red_sea_wave_mug_1791233499354.jpg",
    productIds: ["prod_mug_1", "prod_bowl_1", "prod_spoon_1", "prod_board_1", "prod_print_1", "prod_cards_1"]
  },
  {
    id: "home_and_majlis",
    titleAr: "مجموعة المنزل والمجلس الأصيل",
    titleEn: "Home & Majlis Collection",
    descriptionAr: "أضف دفء الضيافة السعودية بلمسات فخارية ومباخر عود وألواح تقديم خشبية نادرة.",
    descriptionEn: "Elevate your living space with terracotta incense burners and organic Sidr wood boards.",
    badgeAr: "دفء الضيافة",
    badgeEn: "Warm Hospitality",
    bannerImage: "/src/assets/images/pottery_mabkhara_1791144208063.jpg",
    productIds: ["prod_heritage_pottery_1", "prod_board_1", "prod_bowl_1", "prod_heritage_wood_1", "prod_heritage_khous_1"]
  },
  {
    id: "corporate_luxury",
    titleAr: "هدايا فاخرة ومقتنيات رسمية",
    titleEn: "Luxury Keepsakes & VIP Gifts",
    descriptionAr: "هدايا تذكارية ملكية مشغولة بالذهب وخشب الأثل لتكريم الضيوف والمناسبات الوطنية.",
    descriptionEn: "Framed gold-embroidered Bisht Zari and miniature Najdi heritage doors for distinguished honors.",
    badgeAr: "هدايا كبار الشخصيات",
    badgeEn: "VIP & Dignitaries",
    bannerImage: "/src/assets/images/bisht_zari_gold_1791144170220.jpg",
    productIds: ["prod_heritage_bisht_1", "prod_heritage_wood_1", "prod_heritage_sadu_1", "prod_heritage_qatt_1"]
  }
];

export const ARTISAN_STORIES_DATA: ArtisanStory[] = [
  {
    id: "story_sadu_um_fahad",
    titleAr: "حكاية من عمق نجد: نول السدو وصوف النعيم بأيدي أم فهد",
    titleEn: "Tales of the Loom: Bedouin Al-Sadu Wool with Um Fahad",
    subtitleAr: "كيف حولت أم فهد إصابتها الحركية إلى إصرار لصون تراث السدو المسجل في اليونسكو",
    subtitleEn: "How Um Fahad transformed physical mobility hurdles into 25 years of heritage preservation",
    artisanNameAr: "أم فهد العتيبي",
    artisanNameEn: "Um Fahad Al-Otaibi",
    artisanId: "artisan_sadu",
    regionAr: "منطقة القصيم",
    regionEn: "Al-Qassim Region",
    craftAr: "حرفة السدو النجدية",
    craftEn: "Al-Sadu Bedouin Weaving",
    readTimeAr: "قراءة في 3 دقائق",
    readTimeEn: "3 min read",
    imageUrl: "/src/assets/images/sadu_heritage_rug_1791144159101.jpg",
    quoteAr: "كل غرزة على نول السدو هي امتداد لذكرى أمهاتنا في بادية نجد، والصبر يعلمك أن الخيط الرقيق يصنع نسيجاً يحمي من برد الصحراء.",
    quoteEn: "Every pass of the shuttle connects us with generations of Bedouin mothers; patience teaches you that fine threads create textiles strong enough to brave desert nights.",
    storyAr: "في ورشتها الهادئة بالقصيم، تجلس أم فهد أمام نولها الأرضي المخصص بمقابض خشبية مريحة تعينها على تحريك الخيوط لساعات طويلة دون إجهاد. تستخدم أصواف النعيم المحلية والأصباغ الطبيعية المستخرجة من الورس والكركم وقشور الرمان لتنسج نقوش 'المذخر' و'الشجرة'. السدو بالنسبة لها ليس مجرد مقتنى، بل هوية حية تحكي شموخ الكفاح ورسوخ الجذور.",
    storyEn: "In her sunlit studio in Al-Qassim, Um Fahad weaves on an ergonomically customized floor loom. Using organic local sheep wool and mineral desert dyes, she breathes life into ancient geometric motifs. To her, Sadu is not merely decor, but a living testament to endurance and ancestral desert wisdom.",
    culturalHeritageAr: "فن السدو مسجل رسمياً في القائمة التمثيلية للتراث الثقافي غير المادي للبشرية لدى منظمة اليونسكو.",
    culturalHeritageEn: "Traditional weaving of Al-Sadu is inscribed on the UNESCO Representative List of the Intangible Cultural Heritage of Humanity.",
    relatedProductId: "prod_heritage_sadu_1"
  },
  {
    id: "story_bisht_hasan",
    titleAr: "خيوط الزري المذهبة: 40 ساعة من الدقة الملكية في الهفوف",
    titleEn: "Gleaming Gold Threads: 40 Hours of Royal Bisht Embroidery",
    subtitleAr: "حسن النمر.. أنامل صماء تبدع 'الدربوية' الملكية بحرفية متوارثة عن الأجداد",
    subtitleEn: "Hasan Al-Nemr.. deaf master artisan stitching authentic royal Darbawiyah crowns",
    artisanNameAr: "حسن النمر",
    artisanNameEn: "Hasan Al-Nemr",
    artisanId: "artisan_hasan",
    regionAr: "الأحساء - الهفوف",
    regionEn: "Al-Ahsa - Hofuf",
    craftAr: "تطريز زري البشت الحساوي",
    craftEn: "Royal Bisht Zari Tailoring",
    readTimeAr: "قراءة في 4 دقائق",
    readTimeEn: "4 min read",
    imageUrl: "/src/assets/images/bisht_zari_gold_1791144170220.jpg",
    quoteAr: "الصمت في الأحساء جعلني أرى بريق خيوط الذهب بوضوح أعمق؛ حركة الإبرة على صوف البشت هي نبض فخري واعتزازي بوطني.",
    quoteEn: "Silence in Al-Ahsa allowed me to see the gleam of gold threads with deeper focus; every stitch on fine wool is my personal tribute to Saudi elegance.",
    storyAr: "تعتبر خياطة البشت الحساوي وتطريزه بالذهب والفضة أرقى مراتب الصنعة اليدوية بالمملكة. في ورشته بالأحساء، يمسك حسن بخيوط الزري المستوردة المطلية بالذهب الخالص، ويتحكم بقوة الشد ليرسم بروج الدربوية بدقة لا تقبل الخطأ بمقدار مليمتر واحد. كل لوحة تذكارية تستغرق ما يزيد عن 40 ساعة من التركيز المتواصل ليخرج عملاً يليق بمناسبات العز والتشريف.",
    storyEn: "Hand-embroidery of the royal Saudi Bisht is revered as the zenith of textile mastercraft. Hasan guides real gold-plated metallic Zari threads over deep black wool, executing intricate Darbawiyah crowns with micro-millimeter precision across 40 meticulous hours.",
    culturalHeritageAr: "حرفة حياكة البشوت الحساوية من أقدم الحرف في الجزيرة العربية وتحظى باعتراف ملكي ودولي واسع.",
    culturalHeritageEn: "The craft of Al-Ahsa Bisht embroidery spans over two centuries and remains the gold standard of Arabian ceremonial dress.",
    relatedProductId: "prod_heritage_bisht_1"
  },
  {
    id: "story_qatt_noura",
    titleAr: "ألوان جبال الضباب: فن القط العسيري بريشة نورة القحطاني",
    titleEn: "Colors of the Misty Mountains: Al-Qatt Al-Asiri with Noura",
    subtitleAr: "كيف تحول الصم والبكم إلى قوة بصرية تفيض بالحياة في استوديو أبها",
    subtitleEn: "Transforming silence into vibrant geometric visual harmony in Abha",
    artisanNameAr: "نورة القحطاني",
    artisanNameEn: "Noura Al-Qahtani",
    artisanId: "artisan_chloe",
    regionAr: "أبها وعسير",
    regionEn: "Abha & Asir Highlands",
    craftAr: "فن القط العسيري (اليونسكو)",
    craftEn: "Al-Qatt Al-Asiri Wall & Wood Murals",
    readTimeAr: "قراءة في 3 دقائق",
    readTimeEn: "3 min read",
    imageUrl: "/src/assets/images/qatt_asiri_box_1791144180945.jpg",
    quoteAr: "عندما تغيب الأصوات، تتحدث الألوان بلغة يفهمها الجميع؛ نقوش القط ليست مجرد مثلثات، بل هي بيوتنا الجبلية وكرم أهالي عسير.",
    quoteEn: "When ambient sound fades, colors speak a universal dialect; our Qatt murals are the warm soul of Asir's mountain hospitality.",
    storyAr: "ورثت نورة حب النقوش الجدارية من جدتها في قرى عسير. كفنانة صماء، صقلت موهبتها الفطرية لترسم نقوش 'البنات' و'المشط' و'المحاريب' على الصناديق الخشبية والألواح الفنية مستعينة بالأصباغ المستخلصة من صخور الجبال والزعفران والنيلة الطبيعية.",
    storyEn: "Inheriting the matrilineal art form of Asir from her grandmother, deaf artist Noura paints sacred geometric symbols—Banat, combs, and arches—onto reclaimed Sidr keepsake boxes using natural mineral and botanical pigments.",
    culturalHeritageAr: "فن القط العسيري مسجل رسمياً في قائمة التراث الثقافي غير المادي للبشرية لدى منظمة اليونسكو.",
    culturalHeritageEn: "Traditional wall painting of Al-Qatt Al-Asiri is inscribed on UNESCO's Intangible Cultural Heritage List.",
    relatedProductId: "prod_heritage_qatt_1"
  }
];

export const TRUST_PILLARS = [
  {
    id: "verified_artisan",
    titleAr: "حرفيون موثقون ومعتمدون",
    titleEn: "100% Verified Artisans",
    descriptionAr: "نتحقق يدويًا من كل حرفي وهويته وإتقانه اليدوي لضمان الشفافية ودعم المبدعين الحقيقيين.",
    descriptionEn: "Every artisan is vetted for craftsmanship authenticity and human dedication.",
    icon: "✓"
  },
  {
    id: "handmade_guarantee",
    titleAr: "صناعة يدوية أصيلة 100%",
    titleEn: "100% Genuine Handmade",
    descriptionAr: "لا نبيع منتجات المصانع التجارية؛ كل قطعة تصنع باليد وتتميز بتفردها ولمستها الخاصة.",
    descriptionEn: "Zero factory mass-production; every item is hand-shaped, stitched, or carved.",
    icon: "🖐️"
  },
  {
    id: "heritage_preservation",
    titleAr: "صون التراث الثقافي الوطني",
    titleEn: "Safeguarding Cultural Heritage",
    descriptionAr: "دعم مباشر لحرف السدو، والقط العسيري، وزري البشت، وخوص النخيل لنقلها للأجيال القادمة.",
    descriptionEn: "Direct patronage preserving UNESCO-listed Saudi Bedouin and oasis crafts for the future.",
    icon: "🏛️"
  },
  {
    id: "empowerment",
    titleAr: "تمكين المبدعين من ذوي الإعاقة",
    titleEn: "Empowering Resilient Artisans",
    descriptionAr: "توفير مصدر دخل كريم ومستدام لحرفيين تغلبوا على التحديات الجسدية والحسية ببراعتهم.",
    descriptionEn: "Creating dignified, fair-trade livelihoods for artisans overcoming physical & sensory obstacles.",
    icon: "🤝"
  },
  {
    id: "secure_delivery",
    titleAr: "دفع آمن وشحن سريع ومضمون",
    titleEn: "Secure Checkout & Care Shipping",
    descriptionAr: "تغليف بعناية فائقة وضمان وصول التحفة بحالتها التامة مع خيارات مدى وأبل باي والبطاقات.",
    descriptionEn: "Careful bespoke packaging and guaranteed safe transit across Saudi Arabia and the GCC.",
    icon: "🛡️"
  }
];

export const CUSTOMER_TESTIMONIALS = [
  {
    id: "test_1",
    nameAr: "د. تركي الشمري",
    nameEn: "Dr. Turki Al-Shammari",
    locationAr: "الرياض",
    locationEn: "Riyadh",
    rating: 5,
    commentAr: "اقتنيت سجادة السدو من الحرفية أم فهد لمجلسي الخاص، الجودة مذهلة وريحة الصوف والأصباغ الطبيعية تشهد على الأصالة. فخور بهذا الدعم التراثي الحقيقي.",
    commentEn: "Acquired the Sadu rug from artisan Um Fahad for my majlis. The raw wool texture and mineral dyes exude timeless authenticity. Truly proud to support local heritage.",
    productAr: "سجادة ومركأ سدو نجدي أصيل",
    productEn: "Al-Sadu Heritage Rug & Majlis Cushion"
  },
  {
    id: "test_2",
    nameAr: "هند المبارك",
    nameEn: "Hind Al-Mubarak",
    locationAr: "الخبر",
    locationEn: "Khobar",
    rating: 5,
    commentAr: "أهديت والدي لوحة تطريز زري البشت من عمل الأستاذ حسن النمر في يوم التأسيس. كان انبهاره بالدقة والتطريز المذهب لا يوصف. متجر مشرف لكل سعودي.",
    commentEn: "Gifted the framed royal Bisht Zari embroidery by Hasan Al-Nemr to my father on Founding Day. The craftsmanship and gold gleam are magnificent.",
    productAr: "لوحة تذكارية بتطريز زري البشت الحساوي",
    productEn: "Framed Royal Al-Ahsa Bisht Zari Embroidery"
  },
  {
    id: "test_3",
    nameAr: "ماجد بن سلطان",
    nameEn: "Majid Bin Sultan",
    locationAr: "جدة",
    locationEn: "Jeddah",
    rating: 5,
    commentAr: "كوب موجة البحر الأحمر من الخزافة فاطمة الغامدي أصبح رفيقي اليومي للقهوة. مسكته مريحة جداً وتدرجات اللون كأنك تنظر لغروب البحر الأحمر.",
    commentEn: "The Red Sea Wave Mug from ceramicist Fatimah Al-Ghamdi is my favorite daily companion. Ergonomic handle and ocean glazes are spectacular.",
    productAr: "كوب خزفي بموجة البحر الأحمر",
    productEn: "Red Sea Wave Stoneware Mug"
  }
];
