window.OPOData = (() => {
  const now = new Date();

  const addDays = (date, days) => {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
  };

  const addHours = (date, hours) => {
    const copy = new Date(date);
    copy.setHours(copy.getHours() + hours);
    return copy;
  };

  const iso = (date) => new Date(date).toISOString();
  const dateOnly = (date) => iso(date).slice(0, 10);

  const countries = [
    {
      code: "US",
      color: "#1d79fd",
      name: { en: "United States", ar: "الولايات المتحدة", fa: "ایالات متحده" }
    },
    {
      code: "GB",
      color: "#4ca2ff",
      name: { en: "United Kingdom", ar: "المملكة المتحدة", fa: "بریتانیا" }
    },
    {
      code: "AE",
      color: "#00b7c2",
      name: { en: "United Arab Emirates", ar: "الإمارات", fa: "امارات" }
    },
    {
      code: "SA",
      color: "#1dfd3d",
      name: { en: "Saudi Arabia", ar: "السعودية", fa: "عربستان سعودی" }
    },
    {
      code: "TR",
      color: "#00d9ff",
      name: { en: "Turkey", ar: "تركيا", fa: "ترکیه" }
    },
    {
      code: "DE",
      color: "#ffcc00",
      name: { en: "Germany", ar: "ألمانيا", fa: "آلمان" }
    },
    {
      code: "IN",
      color: "#ffb703",
      name: { en: "India", ar: "الهند", fa: "هند" }
    },
    {
      code: "JP",
      color: "#7bdcff",
      name: { en: "Japan", ar: "اليابان", fa: "ژاپن" }
    },
    {
      code: "CA",
      color: "#85f7ff",
      name: { en: "Canada", ar: "كندا", fa: "کانادا" }
    }
  ];

  const platformMeta = [
    { id: "youtube", icon: "fa-brands fa-youtube", color: "#ff3b30", label: { en: "YouTube", ar: "يوتيوب", fa: "یوتیوب" } },
    { id: "facebook", icon: "fa-brands fa-facebook-f", color: "#1877f2", label: { en: "Facebook", ar: "فيسبوك", fa: "فیسبوک" } },
    { id: "twitter", icon: "fa-brands fa-x-twitter", color: "#8fd3ff", label: { en: "X", ar: "إكس", fa: "ایکس" } },
    { id: "instagram", icon: "fa-brands fa-instagram", color: "#ff5ca8", label: { en: "Instagram", ar: "إنستغرام", fa: "اینستاگرام" } },
    { id: "linkedin", icon: "fa-brands fa-linkedin-in", color: "#0a66c2", label: { en: "LinkedIn", ar: "لينكدإن", fa: "لینکدین" } },
    { id: "telegram", icon: "fa-brands fa-telegram", color: "#28a8e9", label: { en: "Telegram", ar: "تيليغرام", fa: "تلگرام" } },
    { id: "snapchat", icon: "fa-brands fa-snapchat", color: "#fffc00", label: { en: "Snapchat", ar: "سناب شات", fa: "اسنپ‌چت" } },
    { id: "tiktok", icon: "fa-brands fa-tiktok", color: "#19f6ff", label: { en: "TikTok", ar: "تيك توك", fa: "تیک‌تاک" } },
    { id: "whatsapp", icon: "fa-brands fa-whatsapp", color: "#25d366", label: { en: "WhatsApp", ar: "واتساب", fa: "واتساپ" } },
    { id: "email", icon: "fa-solid fa-envelope", color: "#f6c945", label: { en: "Email", ar: "البريد", fa: "ایمیل" } }
  ];

  const teamMembers = [
    "Maya Carter",
    "Yousef Haddad",
    "Sara Daryan",
    "Ava Thompson",
    "Liam Costa",
    "Nadia Omari"
  ];

  const avatarOptions = {
    faceShape: ["round", "oval", "soft-square", "heart"],
    eyes: ["wide", "calm", "focus", "spark"],
    nose: ["soft", "classic", "button", "defined"],
    beard: ["none", "mustache", "goatee", "full"],
    accessory: ["none", "glasses", "headset", "cap"],
    skinTone: ["#f6d4b8", "#edc19d", "#d9a174", "#a86e4e", "#7c4e34"]
  };

  const avatarPresets = [
    { faceShape: "round", eyes: "wide", nose: "soft", beard: "none", accessory: "glasses", skinTone: "#f6d4b8" },
    { faceShape: "oval", eyes: "focus", nose: "classic", beard: "goatee", accessory: "headset", skinTone: "#edc19d" },
    { faceShape: "soft-square", eyes: "calm", nose: "defined", beard: "full", accessory: "none", skinTone: "#d9a174" },
    { faceShape: "heart", eyes: "spark", nose: "button", beard: "none", accessory: "cap", skinTone: "#a86e4e" },
    { faceShape: "round", eyes: "focus", nose: "soft", beard: "mustache", accessory: "none", skinTone: "#7c4e34" },
    { faceShape: "oval", eyes: "wide", nose: "classic", beard: "none", accessory: "headset", skinTone: "#f6d4b8" },
    { faceShape: "soft-square", eyes: "spark", nose: "defined", beard: "goatee", accessory: "glasses", skinTone: "#edc19d" },
    { faceShape: "heart", eyes: "calm", nose: "button", beard: "none", accessory: "none", skinTone: "#d9a174" },
    { faceShape: "round", eyes: "calm", nose: "classic", beard: "full", accessory: "cap", skinTone: "#a86e4e" },
    { faceShape: "oval", eyes: "spark", nose: "soft", beard: "none", accessory: "glasses", skinTone: "#7c4e34" }
  ];

  const news = [
    {
      id: "news-1",
      publishedAt: iso(addHours(now, -1)),
      impact: "high",
      title: {
        en: "US inflation surprise lifts rate-cut debate before New York open",
        ar: "مفاجأة في التضخم الأمريكي تعيد جدل خفض الفائدة قبل افتتاح نيويورك",
        fa: "شگفتی تورم آمریکا بحث کاهش نرخ بهره را پیش از شروع نیویورک داغ کرد"
      },
      body: {
        en: "Traders are repricing USD pairs after a softer-than-expected inflation print, with gold and major FX crosses reacting quickly.",
        ar: "أعاد المتداولون تسعير أزواج الدولار بعد قراءة تضخم أضعف من المتوقع، مع تفاعل سريع في الذهب والعملات.",
        fa: "معامله‌گران پس از انتشار تورم کمتر از انتظار، قیمت‌گذاری جفت‌های دلاری را تغییر داده‌اند و طلا و بازار فارکس سریعا واکنش نشان داده‌اند."
      },
      suggestion: {
        en: "Suggested action: push a fast market recap email, launch a LinkedIn explainer carousel, and post a short X thread for active FX traders.",
        ar: "الإجراء المقترح: إرسال بريد ملخص سريع للسوق، ونشر كاروسيل توضيحي على لينكدإن، وسلسلة قصيرة على إكس لمتداولي الفوركس.",
        fa: "اقدام پیشنهادی: یک ایمیل جمع‌بندی سریع بازار، کاروسل توضیحی در لینکدین و یک رشته کوتاه در ایکس برای معامله‌گران فارکس منتشر کنید."
      }
    },
    {
      id: "news-2",
      publishedAt: iso(addHours(now, -4)),
      impact: "medium",
      title: {
        en: "Oil rebounds on supply headlines, raising attention on energy-linked CFDs",
        ar: "ارتداد النفط بسبب عناوين الإمدادات يرفع الاهتمام بعقود الفروقات المرتبطة بالطاقة",
        fa: "بازگشت قیمت نفت پس از خبرهای عرضه، توجه را به CFDهای انرژی جلب کرده است"
      },
      body: {
        en: "Brent and WTI moved higher during the European session, creating a fresh content angle for commodity-focused audiences.",
        ar: "ارتفع خام برنت وغرب تكساس خلال الجلسة الأوروبية، ما صنع زاوية محتوى جديدة لجمهور السلع.",
        fa: "نفت برنت و WTI در جلسه اروپا رشد کردند و زاویه محتوایی تازه‌ای برای مخاطبان حوزه کالا ایجاد شد."
      },
      suggestion: {
        en: "Suggested action: activate Instagram stories with a quick price snapshot and send WhatsApp alerts to high-interest commodity segments.",
        ar: "الإجراء المقترح: تفعيل قصص إنستغرام بلقطة سعرية سريعة وإرسال تنبيهات واتساب للشرائح المهتمة بالسلع.",
        fa: "اقدام پیشنهادی: استوری اینستاگرام با اسنپ‌شات قیمت فعال کنید و برای بخش‌های علاقه‌مند به کالا، هشدار واتساپ بفرستید."
      }
    },
    {
      id: "news-3",
      publishedAt: iso(addHours(now, -7)),
      impact: "high",
      title: {
        en: "Major earnings week boosts volatility expectations across indices",
        ar: "أسبوع الأرباح الكبرى يرفع توقعات التذبذب عبر المؤشرات",
        fa: "هفته گزارش‌های سود شرکت‌های بزرگ، انتظار نوسان شاخص‌ها را بالا برده است"
      },
      body: {
        en: "US index sentiment is turning more reactive ahead of key earnings releases, increasing demand for educational market explainers.",
        ar: "أصبح مزاج مؤشرات الولايات المتحدة أكثر تفاعلاً قبل نتائج الأرباح الرئيسية، ما يزيد الطلب على المحتوى التثقيفي.",
        fa: "احساس بازار نسبت به شاخص‌های آمریکا پیش از گزارش‌های مهم سود شرکت‌ها واکنشی‌تر شده و نیاز به محتوای آموزشی را بالا برده است."
      },
      suggestion: {
        en: "Suggested action: queue a YouTube market brief, an email subject-line test, and a TikTok hook around volatility opportunities.",
        ar: "الإجراء المقترح: تجهيز موجز سوق على يوتيوب، واختبار عنوان بريد إلكتروني، وخطاف تيك توك حول فرص التذبذب.",
        fa: "اقدام پیشنهادی: یک ویدیوی کوتاه یوتیوب، تست موضوع ایمیل و هوک تیک‌تاک درباره فرصت‌های نوسان آماده کنید."
      }
    }
  ];

  const events = [
    {
      id: "event-1",
      countryCode: "US",
      title: { en: "US CPI Release", ar: "إصدار مؤشر أسعار المستهلك الأمريكي", fa: "انتشار CPI آمریکا" },
      summary: {
        en: "Inflation print likely to influence USD, gold, and index sentiment.",
        ar: "بيان تضخم قد يؤثر على الدولار والذهب ومعنويات المؤشرات.",
        fa: "داده تورم که می‌تواند روی دلار، طلا و شاخص‌ها اثر بگذارد."
      },
      start: iso(addDays(now, 1)),
      end: iso(addDays(now, 1)),
      allDay: true
    },
    {
      id: "event-2",
      countryCode: "GB",
      title: { en: "BoE Governor Speech", ar: "خطاب محافظ بنك إنجلترا", fa: "سخنرانی رئیس بانک انگلستان" },
      summary: {
        en: "A speech that could move GBP pairs and rate expectations.",
        ar: "خطاب قد يحرك أزواج الجنيه الإسترليني وتوقعات الفائدة.",
        fa: "سخنرانی‌ای که می‌تواند جفت‌ارزهای پوند و انتظارات نرخ بهره را جابه‌جا کند."
      },
      start: iso(addDays(now, 2)),
      end: iso(addDays(now, 2)),
      allDay: true
    },
    {
      id: "event-3",
      countryCode: "AE",
      title: { en: "Dubai Fintech Summit", ar: "قمة دبي للتقنيات المالية", fa: "اجلاس فین‌تک دبی" },
      summary: {
        en: "Regional fintech event with strong lead-generation potential.",
        ar: "حدث إقليمي للتقنيات المالية مع فرصة قوية لتوليد العملاء المحتملين.",
        fa: "رویداد منطقه‌ای فین‌تک با پتانسیل بالای جذب لید."
      },
      start: iso(addDays(now, 3)),
      end: iso(addDays(now, 4)),
      allDay: true
    },
    {
      id: "event-4",
      countryCode: "SA",
      title: { en: "Saudi Market Outlook Webinar", ar: "ندوة توقعات السوق السعودي", fa: "وبینار چشم‌انداز بازار عربستان" },
      summary: {
        en: "Retail market outlook session relevant for Arabic educational content.",
        ar: "جلسة نظرة مستقبلية للسوق مناسبة للمحتوى التعليمي العربي.",
        fa: "نشست چشم‌انداز بازار خرده‌فروشی برای محتوای آموزشی عربی مناسب است."
      },
      start: iso(addDays(now, 5)),
      end: iso(addDays(now, 5)),
      allDay: true
    },
    {
      id: "event-5",
      countryCode: "TR",
      title: { en: "Turkey Central Bank Rate Decision", ar: "قرار الفائدة للبنك المركزي التركي", fa: "تصمیم نرخ بهره بانک مرکزی ترکیه" },
      summary: {
        en: "High-volatility event for TRY pairs and local market coverage.",
        ar: "حدث عالي التذبذب لأزواج الليرة التركية والتغطية المحلية.",
        fa: "رویدادی با نوسان بالا برای جفت‌ارزهای لیر و پوشش محلی بازار."
      },
      start: iso(addDays(now, 6)),
      end: iso(addDays(now, 6)),
      allDay: true
    },
    {
      id: "event-6",
      countryCode: "DE",
      title: { en: "Germany ZEW Sentiment", ar: "مؤشر ZEW الألماني", fa: "شاخص احساس ZEW آلمان" },
      summary: {
        en: "Confidence signal for EUR-linked assets and economic outlook posts.",
        ar: "إشارة ثقة للأصول المرتبطة باليورو ومنشورات النظرة الاقتصادية.",
        fa: "سیگنال اعتماد برای دارایی‌های مرتبط با یورو و پست‌های چشم‌انداز اقتصادی."
      },
      start: iso(addDays(now, 8)),
      end: iso(addDays(now, 8)),
      allDay: true
    },
    {
      id: "event-7",
      countryCode: "US",
      title: { en: "FOMC Minutes", ar: "محضر اجتماع الفيدرالي", fa: "صورتجلسه FOMC" },
      summary: {
        en: "Tone details could reshape risk appetite across major assets.",
        ar: "تفاصيل النبرة قد تعيد تشكيل شهية المخاطرة عبر الأصول الرئيسية.",
        fa: "جزئیات لحن گزارش می‌تواند اشتهای ریسک را در بازارهای بزرگ تغییر دهد."
      },
      start: iso(addDays(now, 10)),
      end: iso(addDays(now, 10)),
      allDay: true
    },
    {
      id: "event-8",
      countryCode: "IN",
      title: { en: "India Digital Trading Expo", ar: "معرض الهند للتداول الرقمي", fa: "اکسپوی معاملات دیجیتال هند" },
      summary: {
        en: "High-volume content opportunity for acquisition campaigns and educational sessions.",
        ar: "فرصة محتوى كبيرة لحملات الاستحواذ والجلسات التعليمية.",
        fa: "فرصت محتوایی بزرگ برای کمپین‌های جذب و نشست‌های آموزشی."
      },
      start: iso(addDays(now, 13)),
      end: iso(addDays(now, 14)),
      allDay: true
    },
    {
      id: "event-9",
      countryCode: "JP",
      title: { en: "BoJ Press Conference", ar: "مؤتمر بنك اليابان", fa: "کنفرانس بانک ژاپن" },
      summary: {
        en: "A macro event that can spark yen volatility and global commentary.",
        ar: "حدث كلي قد يثير تذبذب الين وتعليقات عالمية.",
        fa: "رویداد کلانی که می‌تواند نوسان ین و واکنش جهانی ایجاد کند."
      },
      start: iso(addDays(now, 16)),
      end: iso(addDays(now, 16)),
      allDay: true
    },
    {
      id: "event-10",
      countryCode: "CA",
      title: { en: "Canada Employment Change", ar: "تغير التوظيف في كندا", fa: "تغییر اشتغال کانادا" },
      summary: {
        en: "Useful for CAD commentary and cross-market comparison content.",
        ar: "مفيد لتعليقات الدولار الكندي ومحتوى المقارنة بين الأسواق.",
        fa: "برای تحلیل دلار کانادا و محتوای مقایسه بین بازارها مفید است."
      },
      start: iso(addDays(now, 18)),
      end: iso(addDays(now, 18)),
      allDay: true
    },
    {
      id: "event-11",
      countryCode: "AE",
      title: { en: "MENA Investor Roundtable", ar: "طاولة مستديرة لمستثمري الشرق الأوسط", fa: "میزگرد سرمایه‌گذاران خاورمیانه" },
      summary: {
        en: "Strong fit for premium regional lead generation and partner content.",
        ar: "مناسب جدًا لتوليد العملاء الإقليميين والمحتوى المشترك.",
        fa: "برای جذب لید منطقه‌ای و محتوای مشارکتی بسیار مناسب است."
      },
      start: iso(addDays(now, 22)),
      end: iso(addDays(now, 22)),
      allDay: true
    },
    {
      id: "event-12",
      countryCode: "US",
      title: { en: "Non-Farm Payrolls", ar: "الوظائف غير الزراعية", fa: "گزارش NFP" },
      summary: {
        en: "A flagship event for real-time social coverage and client alerts.",
        ar: "حدث رئيسي للتغطية الفورية والتنبيهات للعملاء.",
        fa: "یک رویداد شاخص برای پوشش زنده شبکه‌های اجتماعی و هشدار به مشتریان."
      },
      start: iso(addDays(now, 25)),
      end: iso(addDays(now, 25)),
      allDay: true
    }
  ];

  const socialStats = [
    { platform: "youtube", upload: { day: { posts: 20, reels: 55, stories: 25, total: 4 }, week: { posts: 28, reels: 47, stories: 25, total: 16 }, month: { posts: 30, reels: 50, stories: 20, total: 42 }, threeMonths: { posts: 26, reels: 49, stories: 25, total: 118 }, sixMonths: { posts: 27, reels: 48, stories: 25, total: 236 }, year: { posts: 29, reels: 46, stories: 25, total: 462 } }, growth: { day: { followers: 64, unfollow: 12, netGrowth: 52, engagement: 6.2 }, week: { followers: 320, unfollow: 66, netGrowth: 254, engagement: 7.4 }, month: { followers: 1180, unfollow: 290, netGrowth: 890, engagement: 8.8 }, threeMonths: { followers: 3640, unfollow: 890, netGrowth: 2750, engagement: 9.2 }, sixMonths: { followers: 6820, unfollow: 1510, netGrowth: 5310, engagement: 9.7 }, year: { followers: 14100, unfollow: 3240, netGrowth: 10860, engagement: 10.1 } } },
    { platform: "facebook", upload: { day: { posts: 45, reels: 20, stories: 35, total: 6 }, week: { posts: 42, reels: 20, stories: 38, total: 24 }, month: { posts: 38, reels: 24, stories: 38, total: 68 }, threeMonths: { posts: 40, reels: 22, stories: 38, total: 171 }, sixMonths: { posts: 39, reels: 23, stories: 38, total: 343 }, year: { posts: 37, reels: 24, stories: 39, total: 701 } }, growth: { day: { followers: 48, unfollow: 10, netGrowth: 38, engagement: 5.8 }, week: { followers: 240, unfollow: 60, netGrowth: 180, engagement: 6.2 }, month: { followers: 950, unfollow: 220, netGrowth: 730, engagement: 7.1 }, threeMonths: { followers: 2860, unfollow: 680, netGrowth: 2180, engagement: 7.6 }, sixMonths: { followers: 5620, unfollow: 1390, netGrowth: 4230, engagement: 8.1 }, year: { followers: 11200, unfollow: 2820, netGrowth: 8380, engagement: 8.4 } } },
    { platform: "twitter", upload: { day: { posts: 62, reels: 0, stories: 38, total: 12 }, week: { posts: 58, reels: 0, stories: 42, total: 44 }, month: { posts: 60, reels: 0, stories: 40, total: 138 }, threeMonths: { posts: 61, reels: 0, stories: 39, total: 390 }, sixMonths: { posts: 60, reels: 0, stories: 40, total: 775 }, year: { posts: 59, reels: 0, stories: 41, total: 1542 } }, growth: { day: { followers: 51, unfollow: 18, netGrowth: 33, engagement: 4.9 }, week: { followers: 188, unfollow: 72, netGrowth: 116, engagement: 5.2 }, month: { followers: 820, unfollow: 320, netGrowth: 500, engagement: 6.1 }, threeMonths: { followers: 2410, unfollow: 930, netGrowth: 1480, engagement: 6.7 }, sixMonths: { followers: 4850, unfollow: 1910, netGrowth: 2940, engagement: 7.2 }, year: { followers: 9320, unfollow: 3860, netGrowth: 5460, engagement: 7.6 } } },
    { platform: "instagram", upload: { day: { posts: 18, reels: 42, stories: 40, total: 10 }, week: { posts: 20, reels: 40, stories: 40, total: 34 }, month: { posts: 18, reels: 44, stories: 38, total: 92 }, threeMonths: { posts: 19, reels: 43, stories: 38, total: 275 }, sixMonths: { posts: 18, reels: 43, stories: 39, total: 552 }, year: { posts: 20, reels: 42, stories: 38, total: 1089 } }, growth: { day: { followers: 105, unfollow: 22, netGrowth: 83, engagement: 8.6 }, week: { followers: 520, unfollow: 110, netGrowth: 410, engagement: 9.2 }, month: { followers: 2140, unfollow: 470, netGrowth: 1670, engagement: 10.4 }, threeMonths: { followers: 6410, unfollow: 1320, netGrowth: 5090, engagement: 11.1 }, sixMonths: { followers: 12840, unfollow: 2710, netGrowth: 10130, engagement: 11.6 }, year: { followers: 25100, unfollow: 5510, netGrowth: 19590, engagement: 12.2 } } },
    { platform: "linkedin", upload: { day: { posts: 70, reels: 0, stories: 30, total: 3 }, week: { posts: 68, reels: 0, stories: 32, total: 12 }, month: { posts: 64, reels: 0, stories: 36, total: 34 }, threeMonths: { posts: 66, reels: 0, stories: 34, total: 102 }, sixMonths: { posts: 65, reels: 0, stories: 35, total: 206 }, year: { posts: 64, reels: 0, stories: 36, total: 401 } }, growth: { day: { followers: 39, unfollow: 4, netGrowth: 35, engagement: 7.2 }, week: { followers: 168, unfollow: 24, netGrowth: 144, engagement: 8.1 }, month: { followers: 720, unfollow: 96, netGrowth: 624, engagement: 9.4 }, threeMonths: { followers: 2050, unfollow: 312, netGrowth: 1738, engagement: 9.9 }, sixMonths: { followers: 4140, unfollow: 640, netGrowth: 3500, engagement: 10.6 }, year: { followers: 8460, unfollow: 1320, netGrowth: 7140, engagement: 11.3 } } },
    { platform: "telegram", upload: { day: { posts: 55, reels: 0, stories: 45, total: 7 }, week: { posts: 52, reels: 0, stories: 48, total: 28 }, month: { posts: 50, reels: 0, stories: 50, total: 78 }, threeMonths: { posts: 49, reels: 0, stories: 51, total: 228 }, sixMonths: { posts: 50, reels: 0, stories: 50, total: 452 }, year: { posts: 48, reels: 0, stories: 52, total: 906 } }, growth: { day: { followers: 70, unfollow: 8, netGrowth: 62, engagement: 7.8 }, week: { followers: 314, unfollow: 41, netGrowth: 273, engagement: 8.4 }, month: { followers: 1260, unfollow: 198, netGrowth: 1062, engagement: 9.1 }, threeMonths: { followers: 3810, unfollow: 604, netGrowth: 3206, engagement: 9.7 }, sixMonths: { followers: 7540, unfollow: 1210, netGrowth: 6330, engagement: 10.1 }, year: { followers: 15120, unfollow: 2490, netGrowth: 12630, engagement: 10.8 } } },
    { platform: "snapchat", upload: { day: { posts: 12, reels: 18, stories: 70, total: 9 }, week: { posts: 15, reels: 20, stories: 65, total: 31 }, month: { posts: 14, reels: 18, stories: 68, total: 90 }, threeMonths: { posts: 15, reels: 19, stories: 66, total: 266 }, sixMonths: { posts: 16, reels: 18, stories: 66, total: 531 }, year: { posts: 14, reels: 19, stories: 67, total: 1048 } }, growth: { day: { followers: 58, unfollow: 14, netGrowth: 44, engagement: 6.6 }, week: { followers: 254, unfollow: 66, netGrowth: 188, engagement: 7.1 }, month: { followers: 980, unfollow: 290, netGrowth: 690, engagement: 7.9 }, threeMonths: { followers: 3010, unfollow: 870, netGrowth: 2140, engagement: 8.2 }, sixMonths: { followers: 5920, unfollow: 1760, netGrowth: 4160, engagement: 8.7 }, year: { followers: 11640, unfollow: 3580, netGrowth: 8060, engagement: 9.1 } } },
    { platform: "tiktok", upload: { day: { posts: 10, reels: 80, stories: 10, total: 11 }, week: { posts: 12, reels: 76, stories: 12, total: 38 }, month: { posts: 10, reels: 78, stories: 12, total: 114 }, threeMonths: { posts: 11, reels: 77, stories: 12, total: 340 }, sixMonths: { posts: 10, reels: 78, stories: 12, total: 677 }, year: { posts: 11, reels: 77, stories: 12, total: 1321 } }, growth: { day: { followers: 132, unfollow: 24, netGrowth: 108, engagement: 11.2 }, week: { followers: 660, unfollow: 140, netGrowth: 520, engagement: 12.1 }, month: { followers: 2520, unfollow: 560, netGrowth: 1960, engagement: 13.4 }, threeMonths: { followers: 7520, unfollow: 1680, netGrowth: 5840, engagement: 14.0 }, sixMonths: { followers: 15040, unfollow: 3420, netGrowth: 11620, engagement: 14.6 }, year: { followers: 29680, unfollow: 6850, netGrowth: 22830, engagement: 15.1 } } },
    { platform: "whatsapp", upload: { day: { posts: 0, reels: 0, stories: 100, total: 5 }, week: { posts: 0, reels: 0, stories: 100, total: 23 }, month: { posts: 0, reels: 0, stories: 100, total: 61 }, threeMonths: { posts: 0, reels: 0, stories: 100, total: 180 }, sixMonths: { posts: 0, reels: 0, stories: 100, total: 358 }, year: { posts: 0, reels: 0, stories: 100, total: 724 } }, growth: { day: { followers: 24, unfollow: 3, netGrowth: 21, engagement: 7.1 }, week: { followers: 118, unfollow: 14, netGrowth: 104, engagement: 8.0 }, month: { followers: 490, unfollow: 72, netGrowth: 418, engagement: 8.8 }, threeMonths: { followers: 1490, unfollow: 208, netGrowth: 1282, engagement: 9.3 }, sixMonths: { followers: 3020, unfollow: 430, netGrowth: 2590, engagement: 9.8 }, year: { followers: 6100, unfollow: 880, netGrowth: 5220, engagement: 10.2 } } },
    { platform: "email", upload: { day: { posts: 100, reels: 0, stories: 0, total: 2 }, week: { posts: 100, reels: 0, stories: 0, total: 8 }, month: { posts: 100, reels: 0, stories: 0, total: 19 }, threeMonths: { posts: 100, reels: 0, stories: 0, total: 54 }, sixMonths: { posts: 100, reels: 0, stories: 0, total: 110 }, year: { posts: 100, reels: 0, stories: 0, total: 225 } }, growth: { day: { followers: 15, unfollow: 1, netGrowth: 14, engagement: 10.4 }, week: { followers: 84, unfollow: 7, netGrowth: 77, engagement: 11.0 }, month: { followers: 342, unfollow: 24, netGrowth: 318, engagement: 11.8 }, threeMonths: { followers: 1030, unfollow: 71, netGrowth: 959, engagement: 12.2 }, sixMonths: { followers: 2090, unfollow: 150, netGrowth: 1940, engagement: 12.5 }, year: { followers: 4180, unfollow: 308, netGrowth: 3872, engagement: 12.9 } } }
  ];

  const tasks = [
    {
      id: "task-1",
      title: { en: "Draft NFP alert story pack", ar: "إعداد حزمة قصص لتنبيه NFP", fa: "آماده‌سازی بسته استوری هشدار NFP" },
      description: { en: "Create Arabic, English, and Persian story variants for payroll day.", ar: "إنشاء نسخ عربية وإنجليزية وفارسية ليوم الوظائف.", fa: "نسخه‌های عربی، انگلیسی و فارسی برای روز گزارش اشتغال بسازید." },
      status: "open",
      priority: "high",
      assignee: "Maya Carter",
      reviewer: "Yousef Haddad",
      platform: "instagram",
      dueDate: dateOnly(now),
      tags: ["macro", "stories"]
    },
    {
      id: "task-2",
      title: { en: "Review Telegram event digest", ar: "مراجعة ملخص الأحداث على تيليغرام", fa: "بازبینی خلاصه رویدادهای تلگرام" },
      description: { en: "Check copy and CTA alignment for the next weekly digest.", ar: "تحقق من النص والدعوة لاتخاذ الإجراء للملخص الأسبوعي القادم.", fa: "متن و CTA خلاصه هفتگی بعدی را بازبینی کنید." },
      status: "review",
      priority: "medium",
      assignee: "Sara Daryan",
      reviewer: "Ava Thompson",
      platform: "telegram",
      dueDate: dateOnly(now),
      tags: ["digest", "review"]
    },
    {
      id: "task-3",
      title: { en: "Publish CPI explainer carousel", ar: "نشر كاروسيل شرح CPI", fa: "انتشار کاروسل توضیح CPI" },
      description: { en: "Final approved LinkedIn carousel needs scheduled publishing.", ar: "يجب جدولة ونشر كاروسيل لينكدإن المعتمد.", fa: "کاروسل تاییدشده لینکدین باید زمان‌بندی و منتشر شود." },
      status: "done",
      priority: "urgent",
      assignee: "Liam Costa",
      reviewer: "Nadia Omari",
      platform: "linkedin",
      dueDate: dateOnly(addDays(now, -1)),
      tags: ["linkedin", "macro"]
    },
    {
      id: "task-4",
      title: { en: "Prepare webinar follow-up email", ar: "تجهيز بريد متابعة الندوة", fa: "آماده‌سازی ایمیل پیگیری وبینار" },
      description: { en: "Segment leads by language and attach broker CTA blocks.", ar: "قسّم العملاء حسب اللغة وأرفق كتل الدعوة المناسبة.", fa: "لیدها را بر اساس زبان بخش‌بندی کرده و CTA مناسب را اضافه کنید." },
      status: "open",
      priority: "high",
      assignee: "Yousef Haddad",
      reviewer: "Maya Carter",
      platform: "email",
      dueDate: dateOnly(addDays(now, 1)),
      tags: ["email", "webinar"]
    },
    {
      id: "task-5",
      title: { en: "TikTok hook testing batch", ar: "دفعة اختبار خطافات تيك توك", fa: "بچ تست هوک‌های تیک‌تاک" },
      description: { en: "Test 5 opening hooks for volatility content.", ar: "اختبر 5 بدايات لمحتوى التذبذب.", fa: "۵ هوک ابتدایی برای محتوای نوسانی تست کنید." },
      status: "backlog",
      priority: "medium",
      assignee: "Ava Thompson",
      reviewer: "Nadia Omari",
      platform: "tiktok",
      dueDate: dateOnly(addDays(now, 3)),
      tags: ["creative", "testing"]
    },
    {
      id: "task-6",
      title: { en: "Delete duplicated X campaign brief", ar: "حذف موجز الحملة المكرر على إكس", fa: "حذف بریف تکراری کمپین ایکس" },
      description: { en: "Outdated brief replaced by the latest approved version.", ar: "تم استبدال الموجز القديم بآخر نسخة معتمدة.", fa: "بریف قدیمی با نسخه تاییدشده جدید جایگزین شده است." },
      status: "deleted",
      priority: "low",
      assignee: "Sara Daryan",
      reviewer: "Liam Costa",
      platform: "twitter",
      dueDate: dateOnly(addDays(now, -3)),
      tags: ["cleanup"]
    },
    {
      id: "task-7",
      title: { en: "Refresh WhatsApp lead alert list", ar: "تحديث قائمة تنبيهات واتساب", fa: "به‌روزرسانی فهرست هشدار لید واتساپ" },
      description: { en: "Validate the segmented list for high-value MENA leads.", ar: "تحقق من القائمة المقطعة للعملاء ذوي القيمة العالية في الشرق الأوسط.", fa: "فهرست بخش‌بندی‌شده لیدهای ارزشمند خاورمیانه را بررسی کنید." },
      status: "review",
      priority: "high",
      assignee: "Nadia Omari",
      reviewer: "Yousef Haddad",
      platform: "whatsapp",
      dueDate: dateOnly(addDays(now, 1)),
      tags: ["crm", "mena"]
    },
    {
      id: "task-8",
      title: { en: "Build UAE event teaser set", ar: "بناء مجموعة تشويقية لحدث الإمارات", fa: "ساخت مجموعه تیزر رویداد امارات" },
      description: { en: "Design teaser copy and short promos for Dubai fintech content.", ar: "صمّم نصوص تشويقية ومقاطع قصيرة لمحتوى دبي للتقنيات المالية.", fa: "متن‌های تیزری و ویدیوهای کوتاه برای محتوای فین‌تک دبی بسازید." },
      status: "open",
      priority: "medium",
      assignee: "Maya Carter",
      reviewer: "Ava Thompson",
      platform: "youtube",
      dueDate: dateOnly(addDays(now, 2)),
      tags: ["mena", "video"]
    }
  ];

  const campaigns = [
    {
      id: "camp-1",
      name: { en: "Gold Volatility Push", ar: "دفعة تقلبات الذهب", fa: "کمپین نوسان طلا" },
      platform: "youtube",
      objective: "awareness",
      status: "active",
      budget: 7200,
      spend: 4980,
      clicks: 4210,
      leads: 342,
      signUps: 87,
      ctr: 4.8,
      cpl: 14.56,
      roas: 3.1,
      impressions: 210000,
      reach: 128000,
      startDate: dateOnly(addDays(now, -10)),
      endDate: dateOnly(addDays(now, 12)),
      countries: ["US", "AE", "SA"]
    },
    {
      id: "camp-2",
      name: { en: "CPI Education Carousel", ar: "كاروسيل تعليمي حول CPI", fa: "کاروسل آموزشی CPI" },
      platform: "linkedin",
      objective: "conversions",
      status: "active",
      budget: 4600,
      spend: 2825,
      clicks: 1984,
      leads: 226,
      signUps: 61,
      ctr: 3.9,
      cpl: 12.5,
      roas: 2.7,
      impressions: 118000,
      reach: 74000,
      startDate: dateOnly(addDays(now, -8)),
      endDate: dateOnly(addDays(now, 9)),
      countries: ["GB", "DE", "TR"]
    },
    {
      id: "camp-3",
      name: { en: "Arabic Webinar Registration", ar: "تسجيل الندوة العربية", fa: "ثبت‌نام وبینار عربی" },
      platform: "email",
      objective: "webinar",
      status: "active",
      budget: 1900,
      spend: 1120,
      clicks: 948,
      leads: 210,
      signUps: 132,
      ctr: 7.3,
      cpl: 5.33,
      roas: 4.4,
      impressions: 46000,
      reach: 31100,
      startDate: dateOnly(addDays(now, -5)),
      endDate: dateOnly(addDays(now, 14)),
      countries: ["AE", "SA"]
    },
    {
      id: "camp-4",
      name: { en: "TikTok Volatility Hooks", ar: "خطافات تيك توك للتذبذب", fa: "هوک‌های تیک‌تاک نوسان" },
      platform: "tiktok",
      objective: "awareness",
      status: "paused",
      budget: 3200,
      spend: 3080,
      clicks: 5018,
      leads: 181,
      signUps: 46,
      ctr: 5.5,
      cpl: 17.02,
      roas: 1.9,
      impressions: 305000,
      reach: 212000,
      startDate: dateOnly(addDays(now, -18)),
      endDate: dateOnly(addDays(now, 4)),
      countries: ["US", "GB", "IN"]
    },
    {
      id: "camp-5",
      name: { en: "Telegram Daily Signal Digest", ar: "ملخص إشارات يومي على تيليغرام", fa: "دیجست روزانه سیگنال در تلگرام" },
      platform: "telegram",
      objective: "retention",
      status: "active",
      budget: 2700,
      spend: 1640,
      clicks: 2890,
      leads: 119,
      signUps: 54,
      ctr: 6.1,
      cpl: 13.78,
      roas: 3.6,
      impressions: 98000,
      reach: 68000,
      startDate: dateOnly(addDays(now, -12)),
      endDate: dateOnly(addDays(now, 18)),
      countries: ["TR", "AE", "SA"]
    },
    {
      id: "camp-6",
      name: { en: "WhatsApp VIP Lead Nurture", ar: "رعاية العملاء المهمين عبر واتساب", fa: "پرورش لیدهای VIP در واتساپ" },
      platform: "whatsapp",
      objective: "retention",
      status: "active",
      budget: 1500,
      spend: 840,
      clicks: 612,
      leads: 95,
      signUps: 38,
      ctr: 9.1,
      cpl: 8.84,
      roas: 5.2,
      impressions: 22000,
      reach: 17100,
      startDate: dateOnly(addDays(now, -7)),
      endDate: dateOnly(addDays(now, 15)),
      countries: ["AE", "SA", "TR"]
    }
  ];

  const publishItems = [
    {
      id: "pub-1",
      title: { en: "Weekly Macro Brief", ar: "الموجز الاقتصادي الأسبوعي", fa: "بریف هفتگی ماکرو" },
      platform: "youtube",
      status: "scheduled",
      contentType: "video",
      start: iso(addDays(now, 1)),
      end: iso(addDays(now, 1)),
      copy: { en: "A short market briefing for the coming week.", ar: "موجز قصير للسوق للأسبوع القادم.", fa: "یک جمع‌بندی کوتاه بازار برای هفته پیش‌رو." }
    },
    {
      id: "pub-2",
      title: { en: "CPI Carousel", ar: "كاروسيل CPI", fa: "کاروسل CPI" },
      platform: "linkedin",
      status: "scheduled",
      contentType: "carousel",
      start: iso(addDays(now, 2)),
      end: iso(addDays(now, 2)),
      copy: { en: "Three-slide CPI explainer with trader CTA.", ar: "شرح CPI في ثلاث شرائح مع دعوة للمتداولين.", fa: "کاروسل سه اسلایدی توضیح CPI با CTA برای معامله‌گران." }
    },
    {
      id: "pub-3",
      title: { en: "Gold Alert Story", ar: "قصة تنبيه الذهب", fa: "استوری هشدار طلا" },
      platform: "instagram",
      status: "draft",
      contentType: "story",
      start: iso(addDays(now, 3)),
      end: iso(addDays(now, 3)),
      copy: { en: "Urgent gold movement with swipe-up CTA.", ar: "حركة عاجلة للذهب مع دعوة للسحب لأعلى.", fa: "حرکت فوری طلا با CTA کشیدن به بالا." }
    },
    {
      id: "pub-4",
      title: { en: "Arabic Webinar Invite", ar: "دعوة الندوة العربية", fa: "دعوت وبینار عربی" },
      platform: "email",
      status: "scheduled",
      contentType: "email",
      start: iso(addDays(now, 4)),
      end: iso(addDays(now, 4)),
      copy: { en: "Localized invite email for MENA leads.", ar: "رسالة دعوة مخصصة للعملاء في الشرق الأوسط.", fa: "ایمیل دعوت بومی‌سازی‌شده برای لیدهای خاورمیانه." }
    },
    {
      id: "pub-5",
      title: { en: "X Rate-Cut Thread", ar: "سلسلة إكس حول خفض الفائدة", fa: "رشته ایکس درباره کاهش نرخ" },
      platform: "twitter",
      status: "published",
      contentType: "thread",
      start: iso(addDays(now, -1)),
      end: iso(addDays(now, -1)),
      copy: { en: "Fast commentary thread on rate-cut expectations.", ar: "سلسلة تعليق سريعة حول توقعات خفض الفائدة.", fa: "رشته تحلیلی سریع درباره انتظارات کاهش نرخ بهره." }
    },
    {
      id: "pub-6",
      title: { en: "Telegram Events Digest", ar: "ملخص الأحداث في تيليغرام", fa: "خلاصه رویدادها در تلگرام" },
      platform: "telegram",
      status: "scheduled",
      contentType: "digest",
      start: iso(addDays(now, 5)),
      end: iso(addDays(now, 5)),
      copy: { en: "Weekly event digest with calendar links.", ar: "ملخص أحداث أسبوعي مع روابط التقويم.", fa: "خلاصه هفتگی رویدادها همراه با لینک‌های تقویم." }
    },
    {
      id: "pub-7",
      title: { en: "TikTok Hook Batch", ar: "دفعة خطافات تيك توك", fa: "بچ هوک‌های تیک‌تاک" },
      platform: "tiktok",
      status: "draft",
      contentType: "video",
      start: iso(addDays(now, 7)),
      end: iso(addDays(now, 7)),
      copy: { en: "A/B test hooks for volatility-focused short videos.", ar: "اختبار A/B لافتتاحيات فيديو قصيرة عن التذبذب.", fa: "تست A/B برای هوک ویدیوهای کوتاه نوسان." }
    },
    {
      id: "pub-8",
      title: { en: "WhatsApp VIP Ping", ar: "إشعار واتساب لكبار العملاء", fa: "پینگ واتساپ برای VIPها" },
      platform: "whatsapp",
      status: "scheduled",
      contentType: "message",
      start: iso(addDays(now, 8)),
      end: iso(addDays(now, 8)),
      copy: { en: "VIP market heads-up with segmented CTA blocks.", ar: "تنبيه سوق لكبار العملاء مع دعوات مخصصة.", fa: "هشدار بازار برای VIPها با CTAهای بخش‌بندی‌شده." }
    },
    {
      id: "pub-9",
      title: { en: "Snap Market Pulse", ar: "نبض السوق على سناب", fa: "نبض بازار در اسنپ" },
      platform: "snapchat",
      status: "scheduled",
      contentType: "story",
      start: iso(addDays(now, 10)),
      end: iso(addDays(now, 10)),
      copy: { en: "Short MENA-focused story pack with urgency framing.", ar: "حزمة قصص قصيرة موجهة للشرق الأوسط مع صياغة عاجلة.", fa: "بسته استوری کوتاه با تمرکز خاورمیانه و لحن فوری." }
    },
    {
      id: "pub-10",
      title: { en: "Facebook Live Recap", ar: "ملخص مباشر على فيسبوك", fa: "جمع‌بندی لایو فیسبوک" },
      platform: "facebook",
      status: "draft",
      contentType: "live",
      start: iso(addDays(now, 12)),
      end: iso(addDays(now, 12)),
      copy: { en: "Live recap after key macro release.", ar: "ملخص مباشر بعد صدور البيانات الاقتصادية المهمة.", fa: "لایو جمع‌بندی پس از انتشار داده مهم اقتصادی." }
    }
  ];

  const seedDatabase = () => ({
    users: [],
    currentUserId: null,
    teamMembers,
    news,
    events,
    socialStats,
    tasks,
    campaigns,
    publishItems,
    customSections: []
  });

  return {
    seedDatabase,
    countries,
    platformMeta,
    teamMembers,
    avatarOptions,
    avatarPresets
  };
})();
