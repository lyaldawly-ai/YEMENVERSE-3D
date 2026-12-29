import {
  PrismaClient,
  UserRole,
  LandmarkCategory,
  PublicationStatus,
  MediaType,
  ReviewDecision,
  ReportType,
  ReportStatus,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding YEMENVERSE AI database...');

  const adminPassword = await bcrypt.hash('Admin@2026', 10);
  const editorPassword = await bcrypt.hash('Editor@2026', 10);
  const userPassword = await bcrypt.hash('User@2026', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@yemenverse.ye' },
    update: {},
    create: {
      fullName: 'مدير النظام - YEMENVERSE',
      email: 'admin@yemenverse.ye',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  const editor = await prisma.user.upsert({
    where: { email: 'editor@yemenverse.ye' },
    update: {},
    create: {
      fullName: 'مسؤول المحتوى التراثي',
      email: 'editor@yemenverse.ye',
      passwordHash: editorPassword,
      role: UserRole.CONTENT_MANAGER,
      isActive: true,
    },
  });

  const regularUser = await prisma.user.upsert({
    where: { email: 'visitor@yemenverse.ye' },
    update: {},
    create: {
      fullName: 'زائر مسجل',
      email: 'visitor@yemenverse.ye',
      passwordHash: userPassword,
      role: UserRole.USER,
      isActive: true,
    },
  });

  // Governorates (FR-01: Sana'a, Al-Mahwit, Raymah, Amran)
  const sanaa = await prisma.governorate.upsert({
    where: { slug: 'sanaa' },
    update: {},
    create: {
      slug: 'sanaa',
      nameAr: 'صنعاء',
      nameEn: "Sana'a",
      description:
        'تضم مدينة صنعاء القديمة المدرجة على قائمة التراث العالمي لليونسكو منذ عام 1986، وتشتهر بمنازلها البرجية المزخرفة بالقمريات والجص الأبيض وبوابتها التاريخية باب اليمن.',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bab_al_Yemen.jpg?width=1200',
    },
  });

  const mahwit = await prisma.governorate.upsert({
    where: { slug: 'al-mahwit' },
    update: {},
    create: {
      slug: 'al-mahwit',
      nameAr: 'المحويت',
      nameEn: 'Al-Mahwit',
      description:
        'محافظة جبلية خضراء غرب صنعاء تتميز بمدرجاتها الزراعية وبلداتها التاريخية المعلقة على قمم الجبال مثل شبام كوكبان والطويلة.',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mahweet,_Yemen_(14616572461).jpg?width=1200',
    },
  });

  const raymah = await prisma.governorate.upsert({
    where: { slug: 'raymah' },
    update: {},
    create: {
      slug: 'raymah',
      nameAr: 'ريمة',
      nameEn: 'Raymah',
      description:
        'تشتهر بطبيعتها الجبلية الساحرة وقلاعها التاريخية وأسواقها التقليدية في مرتفعات الجبين وكسمة.',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Village_in_Raymah_governorate.jpg?width=1200',
    },
  });

  const amran = await prisma.governorate.upsert({
    where: { slug: 'amran' },
    update: {},
    create: {
      slug: 'amran',
      nameAr: 'عمران',
      nameEn: 'Amran',
      description:
        'تضم مدناً تاريخية محصنة بأسوار طينية وحجرية عريقة، أبرزها عمران القديمة وحبابة وذيبين وشهارة.',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Shaharah_Bridge.jpg?width=1200',
    },
  });

  // 1. Bab al-Yaman (Sana'a) - Flagship landmark with 3D model, hotspots, facts, 360 tour
  const babAlYaman = await prisma.landmark.upsert({
    where: { slug: 'bab-al-yaman' },
    update: {},
    create: {
      slug: 'bab-al-yaman',
      governorateId: sanaa.id,
      nameAr: 'باب اليمن',
      nameEn: 'Bab al-Yaman',
      category: LandmarkCategory.HISTORIC_GATE,
      district: 'صنعاء القديمة',
      summary: 'البوابة التاريخية الجنوبية الشهيرة لمدينة صنعاء القديمة والمدخل الرئيسي إلى أسواقها وأزقتها التراثية.',
      description:
        'يُعد باب اليمن أحد أبرز المعالم المعمارية في اليمن، وهو البوابة الجنوبية التي كانت تصل مدينة صنعاء القديمة ببقية مناطق اليمن جنوباً. يتكون من برجين متقابلين نصف دائريين مشيدين بالحجر والطوب المحروق (الآجر) ومزخرفين بأشكال هندسية من الجص الأبيض.',
      locationDescription: 'الجهة الجنوبية من سور مدينة صنعاء القديمة، أمانة العاصمة.',
      latitude: 15.3516,
      longitude: 44.2156,
      mapSource: 'OpenStreetMap (بيانات إحداثيات عامة)',
      historicalPeriod: 'العصر الإسلامي / العثماني المتأخر',
      constructionYear: 'القرن السابع عشر الميلادي (أُعيد بناؤه بالشكل الحالي نحو 1875م)',
      isDateVerified: true,
      coverImageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bab_al_Yemen.jpg?width=1200',
      recognitionKeywords: ['باب اليمن', 'bab al-yaman', 'صنعاء القديمة', 'gate', 'بوابة', 'sanaa'],
      isRecognitionReady: true,
      hasIndoorTour: false,
      indoorTourAuthorized: false,
      status: PublicationStatus.PUBLISHED,
      createdById: editor.id,
    },
  });

  // 2. Old Sana'a Heritage Tower House (with authorized indoor/360 tour)
  const heritageHouse = await prisma.landmark.upsert({
    where: { slug: 'sanaa-tower-house' },
    update: {},
    create: {
      slug: 'sanaa-tower-house',
      governorateId: sanaa.id,
      nameAr: 'بيت تراثي موثق في صنعاء القديمة',
      nameEn: 'Documented Old Sanaa Tower House',
      category: LandmarkCategory.HERITAGE_HOUSE,
      district: 'صنعاء القديمة - حي الفليحي',
      summary: 'نموذج معماري أصيل للبيوت البرجية اليمنية متعددة الطوابق المزينة بالقمريات والعقود الجصية.',
      description:
        'يجسّد البيت الصنعاني التراثي هندسة العمارة اليمنية المستدامة، حيث يُبنى الدور الأرضي بالحجر البازلتي والطبقتان العلييان بالآجر المحروق لتخفيف الوزن وتحسين العزل الحراري، وتعلوه «المفرج» ذات القمريات الملونة التي تُدخل الضوء وتُضفي جمالاً فريداً.',
      locationDescription: 'حي تراثي في قلب صنعاء القديمة (العنوان التفصيلي الخاص محفوظ حمايةً لخصوصية السكان).',
      latitude: 15.3542,
      longitude: 44.2121,
      mapSource: 'OpenStreetMap (موقع تقريبي للحي)',
      historicalPeriod: 'العمارة الصنعانية التقليدية',
      constructionYear: null,
      isDateVerified: false,
      coverImageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tower_House_in_the_Old_City_of_Sana%27a_(2286819294).jpg?width=1200',
      recognitionKeywords: ['بيت تراثي', 'قمرية', 'tower house', 'مفرج', 'صنعاء'],
      isRecognitionReady: true,
      hasIndoorTour: true,
      indoorTourAuthorized: true,
      status: PublicationStatus.PUBLISHED,
      createdById: editor.id,
    },
  });

  // 3. Kawkaban (Al-Mahwit)
  const kawkaban = await prisma.landmark.upsert({
    where: { slug: 'kawkaban-citadel' },
    update: {},
    create: {
      slug: 'kawkaban-citadel',
      governorateId: mahwit.id,
      nameAr: 'مدينة وحصن كوكبان',
      nameEn: 'Kawkaban Citadel & Old Town',
      category: LandmarkCategory.FORTRESS,
      district: 'شبام كوكبان',
      summary: 'مدينة جبلية حصينة ترتفع نحو 3000 متر فوق سطح البحر، تطل على وادي شبام بمدرجاتها وقصورها الحجرية.',
      description:
        'تُعد كوكبان من أهم المدن التاريخية المحصنة في اليمن، حيث تقع فوق هضبة صخرية شديدة الانحدار، وتتصل بشبام عبر طريق جبلي مرصوف بالحجر. تضم مساجد وبرك مياه حجرية ومنازل قديمة حافظت على طابعها المعماري.',
      locationDescription: 'فوق قمة جبل كوكبان المطل على مدينة شبام، محافظة المحويت.',
      latitude: 15.4986,
      longitude: 43.8964,
      mapSource: 'OpenStreetMap',
      historicalPeriod: 'ما قبل الإسلام والعصور الإسلامية المتعاقبة',
      constructionYear: null,
      isDateVerified: false,
      coverImageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kawkaban.jpg?width=1200',
      recognitionKeywords: ['كوكبان', 'شبام', 'kawkaban', 'المحويت', 'حصن'],
      isRecognitionReady: false,
      hasIndoorTour: false,
      indoorTourAuthorized: false,
      status: PublicationStatus.PUBLISHED,
      createdById: editor.id,
    },
  });

  // 4. Al-Jabin Heritage Fort (Raymah)
  const alJabin = await prisma.landmark.upsert({
    where: { slug: 'al-jabin-mountain-fort' },
    update: {},
    create: {
      slug: 'al-jabin-mountain-fort',
      governorateId: raymah.id,
      nameAr: 'قرية وحصن الجبين التراثي',
      nameEn: 'Al-Jabin Mountain Village',
      category: LandmarkCategory.MOUNTAIN_VILLAGE,
      district: 'مديرية الجبين',
      summary: 'بلدة جبلية تراثية في ريمة تتدرج منازلها الحجرية فوق القمم الخضراء المحاطة بالضباب.',
      description:
        'تتميز الجبين بتكامل العمارة الحجرية اليمنية مع المدرجات الزراعية، حيث شُيدت بيوتها من الحجر المحلي بألوان متناسقة مع الطبيعة الجبلية، وتُعد مركزاً ثقافياً وتجارياً تقليدياً للمنطقة.',
      locationDescription: 'مديرية الجبين، مركز محافظة ريمة.',
      latitude: 14.685,
      longitude: 43.621,
      mapSource: 'OpenStreetMap',
      historicalPeriod: 'العمارة الجبلية التقليدية في ريمة',
      constructionYear: null,
      isDateVerified: false,
      coverImageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Village_in_Raymah_governorate.jpg?width=1200',
      recognitionKeywords: ['الجبين', 'ريمة', 'raymah', 'جبل'],
      isRecognitionReady: false,
      hasIndoorTour: false,
      indoorTourAuthorized: false,
      status: PublicationStatus.PUBLISHED,
      createdById: editor.id,
    },
  });

  // 5. Shaharah Bridge & Town (Amran)
  const shaharah = await prisma.landmark.upsert({
    where: { slug: 'shaharah-bridge' },
    update: {},
    create: {
      slug: 'shaharah-bridge',
      governorateId: amran.id,
      nameAr: 'جسر شهارة التاريخي',
      nameEn: 'Shaharah Bridge',
      category: LandmarkCategory.OLD_CITY,
      district: 'مديرية شهارة',
      summary: 'جسر حجري مقوس فريد يربط بين جبلين شاهقين على ارتفاع كبير، ويُعد تحفة هندسية يمنية.',
      description:
        'يُعد جسر شهارة من أشهر المعالم الهندسية في اليمن، حيث يربط بين جبلي شهارة الأمير وشهارة الفيش فوق هاوية عميقة، وبُني من الحجر الجيري المقصوص بدقة عالية.',
      locationDescription: 'مديرية شهارة، محافظة عمران.',
      latitude: 16.1912,
      longitude: 43.7029,
      mapSource: 'OpenStreetMap',
      historicalPeriod: 'القرن السابع عشر الميلادي',
      constructionYear: 'نحو 1605م (عهد الإمام القاسم بن محمد / يُراجع اختلاف المصادر)',
      isDateVerified: true,
      coverImageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Shaharah_Bridge.jpg?width=1200',
      recognitionKeywords: ['شهارة', 'جسر شهارة', 'shaharah', 'bridge', 'عمران'],
      isRecognitionReady: true,
      hasIndoorTour: false,
      indoorTourAuthorized: false,
      status: PublicationStatus.PUBLISHED,
      createdById: editor.id,
    },
  });

  // 6. Pending review landmark (to demonstrate admin approval workflow)
  const hababahPending = await prisma.landmark.upsert({
    where: { slug: 'hababah-old-town' },
    update: {},
    create: {
      slug: 'hababah-old-town',
      governorateId: amran.id,
      nameAr: 'بلدة حبابة القديمة وبركتها الحجرية',
      nameEn: 'Hababah Old Town',
      category: LandmarkCategory.OLD_CITY,
      district: 'ثلا - حبابة',
      summary: 'بلدة تاريخية جميلة تحيط ببركة مياه دائرية مركزية ومنازل حجرية متعددة الطوابق.',
      description: 'مسودة قيد المراجعة الإدارية للتحقق من المصادر التاريخية وحقوق الصور قبل النشر العام.',
      locationDescription: 'قرب مدينة ثلا، محافظة عمران.',
      latitude: 15.568,
      longitude: 43.91,
      isDateVerified: false,
      coverImageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hababa_flickr01.jpg?width=1200',
      status: PublicationStatus.PENDING_REVIEW,
      createdById: editor.id,
    },
  });

  // Heritage Facts (clear only if empty to stay idempotent)
  const factCount = await prisma.heritageFact.count();
  if (factCount === 0) {
    await prisma.heritageFact.createMany({
      data: [
        {
          landmarkId: babAlYaman.id,
          title: 'الدور التاريخي للبوابة',
          content: 'كانت باب اليمن المدخل الجنوبي الرئيسي لسور صنعاء القديمة، وعبرها كانت تدخل القوافل التجارية المتجهة إلى سوق الملح والأسواق التخصصية.',
          approximateDate: 'القرون الوسطى - القرن 19م',
          isVerified: true,
          sourceName: 'سجل اليونسكو لمدينة صنعاء القديمة (رقم 385)',
          sourceUrl: 'https://whc.unesco.org/en/list/385/',
        },
        {
          landmarkId: babAlYaman.id,
          title: 'المواد والعناصر المعمارية',
          content: 'تجمع البوابة بين الحجر في القاعدة والآجر المحروق (الطوب الأحمر) في الأعلى، مع زخارف جصية بيضاء تسمى «القَضاض» و«النقش».',
          approximateDate: 'إعادة بناء القرن 19م',
          isVerified: true,
          sourceName: 'موسوعة الآثار اليمنية - الهيئة العامة للآثار',
        },
        {
          landmarkId: heritageHouse.id,
          title: 'هندسة العزل الطبيعي',
          content: 'تُستخدم الحجارة السوداء في الطوابق السفلية للثبات والحماية، بينما يُستخدم الآجر خفيف الوزن والطين في الطوابق العليا للتهوية والعزل الحراري.',
          approximateDate: 'نمط معماري متوارث',
          isVerified: true,
          sourceName: 'دراسة العمارة الطينية والحجرية في صنعاء القديمة (اليونسكو)',
        },
        {
          landmarkId: heritageHouse.id,
          title: 'وظيفة القمرية',
          content: 'القمرية نافذة نصف دائرية مزينة بالزجاج الملون والجص، تسمح بدخول الضوء الملون إلى الغرف وتُعد رمزاً جمالياً للعمارة اليمنية.',
          approximateDate: 'غير مؤرخ تحديداً',
          isVerified: true,
          sourceName: 'دليل التراث المعماري اليمني',
        },
        {
          landmarkId: kawkaban.id,
          title: 'الأهمية الدفاعية',
          content: 'اشتهرت كوكبان بحصانتها الطبيعية نظراً لموقعها فوق هضبة صخرية لا يمكن الوصول إليها إلا عبر منفذ محروس واحد.',
          approximateDate: 'عصور إسلامية متعددة',
          isVerified: true,
          sourceName: 'مصادر جغرافية وتاريخية يمنية معتمدة',
        },
        {
          landmarkId: alJabin.id,
          title: 'التكيف مع التضاريس',
          content: 'تُبنى بيوت الجبين على حواف الصخور والمدرجات الجبلية للحفاظ على الأراضي الزراعية الصالحة للبن والحبوب.',
          approximateDate: 'تقليد معماري محلي',
          isVerified: true,
          sourceName: 'توثيق ميداني أولي - فريق YEMENVERSE',
        },
        {
          landmarkId: shaharah.id,
          title: 'التصميم الهندسي للجسر',
          content: 'يتكون الجسر من قوس حجري واحد متماسك يربط بين جبلين متقابلين، مما يختصر ساعات من النزول والصعود في الوادي العميق.',
          approximateDate: 'بداية القرن 17م',
          isVerified: true,
          sourceName: 'الهيئة العامة للمدن التاريخية / مراجع أكاديمية',
        },
      ],
    });
  }

  // Media Assets
  const mediaCount = await prisma.mediaAsset.count();
  if (mediaCount === 0) {
    await prisma.mediaAsset.createMany({
      data: [
        {
          landmarkId: babAlYaman.id,
          type: MediaType.MODEL_3D,
          title: 'مجسم باب اليمن التفاعلي (نموذج معماري تجريبي)',
          fileUrl: 'procedural://bab-al-yaman',
          mimeType: 'application/x-yemenverse-3d',
          license: 'مشروع YEMENVERSE التراثي - تصور معماري تعليمي',
          authorCredit: 'فريق YEMENVERSE AI',
          isAuthorized: true,
          qualityLevel: 'standard',
          description: 'نموذج ثلاثي الأبعاد تفاعلي لباب اليمن يعرض البرجين التوأمين والقوس الرئيسي والزخارف الجصية البيضاء.',
        },
        {
          landmarkId: babAlYaman.id,
          type: MediaType.PANORAMA_360,
          title: 'مشهد بانورامي تجريبي لساحة باب اليمن',
          fileUrl: 'panorama://bab-al-yaman-plaza',
          license: 'مشاع إبداعي / تجريبي للعرض الأكاديمي',
          authorCredit: 'فريق YEMENVERSE AI',
          isAuthorized: true,
          sceneOrder: 1,
          description: 'منظور بانورامي بزاوية 360 درجة يوضح المدخل الجنوبي للمدينة.',
        },
        {
          landmarkId: heritageHouse.id,
          type: MediaType.MODEL_3D,
          title: 'مجسم البيت الصنعاني البرجي',
          fileUrl: 'procedural://tower-house',
          mimeType: 'application/x-yemenverse-3d',
          license: 'مشروع YEMENVERSE التراثي - نموذج تعليمي',
          authorCredit: 'فريق YEMENVERSE AI',
          isAuthorized: true,
          qualityLevel: 'standard',
          description: 'نموذج تفاعلي يوضح طبقات البناء الحجري والآجر ونوافذ القمريات والمفرج.',
        },
        {
          landmarkId: heritageHouse.id,
          type: MediaType.INDOOR_TOUR,
          title: 'جولة داخلية - قاعة المفرج',
          fileUrl: 'indoor://mafraj',
          license: 'إذن عرض أكاديمي موثق (نموذج تعليمي عام)',
          authorCredit: 'فريق YEMENVERSE AI',
          isAuthorized: true,
          sceneOrder: 1,
          description: 'المشهد الأول: قاعة الاستقبال العلوية (المفرج) المطلة على أفق صنعاء.',
        },
        {
          landmarkId: heritageHouse.id,
          type: MediaType.INDOOR_TOUR,
          title: 'جولة داخلية - الدرج والمجلس الأوسط',
          fileUrl: 'indoor://diwan',
          license: 'إذن عرض أكاديمي موثق (نموذج تعليمي عام)',
          authorCredit: 'فريق YEMENVERSE AI',
          isAuthorized: true,
          sceneOrder: 2,
          description: 'المشهد الثاني: الديوان التقليدي والزخارف الجصية حول القمريات.',
        },
        {
          landmarkId: shaharah.id,
          type: MediaType.MODEL_3D,
          title: 'مجسم جسر شهارة المقوس',
          fileUrl: 'procedural://shaharah-bridge',
          mimeType: 'application/x-yemenverse-3d',
          license: 'مشروع YEMENVERSE التراثي - تصور هندسي تعليمي',
          authorCredit: 'فريق YEMENVERSE AI',
          isAuthorized: true,
          qualityLevel: 'standard',
          description: 'نموذج ثلاثي الأبعاد تفاعلي يبرز القوس الحجري المعلق بين الجبلين.',
        },
      ],
    });
  }

  // Model Hotspots
  const hotspotCount = await prisma.modelHotspot.count();
  if (hotspotCount === 0) {
    await prisma.modelHotspot.createMany({
      data: [
        {
          landmarkId: babAlYaman.id,
          title: 'البرج الشرقي نصف الدائري',
          description: 'برج دفاعي وحراسي مبني بالحجر في أسفله والآجر في أعلاه مع مزاغل للرصد ومؤطر بزخارف جصية بيضاء.',
          sourceName: 'سجل اليونسكو لمدينة صنعاء القديمة',
          posX: 2.3,
          posY: 1.8,
          posZ: 0.9,
        },
        {
          landmarkId: babAlYaman.id,
          title: 'القوس الرئيسي للمدخل',
          description: 'الفتحة المقوسة المركزية التي تربط الساحة الخارجية بسوق صنعاء القديمة، صُممت لمرور القوافل والمارة.',
          sourceName: 'الهيئة العامة للآثار والمتاحف',
          posX: 0,
          posY: 1.3,
          posZ: 0.8,
        },
        {
          landmarkId: babAlYaman.id,
          title: 'الزخرفة الجصية البيضاء (القَضاض)',
          description: 'الأحزمة الهندسية البيضاء حول النوافذ وأعلى الأبراج، وتعكس الهوية البصرية لعمارة صنعاء القديمة.',
          sourceName: 'دليل التراث المعماري اليمني',
          posX: -2.3,
          posY: 2.6,
          posZ: 0.9,
        },
        {
          landmarkId: heritageHouse.id,
          title: 'قاعة المفرج العلوية',
          description: 'أعلى طابق في البيت الصنعاني ويُخصص للاستقبال والتأمل، ويتميز باتساع نوافذه وإطلالته البانورامية.',
          sourceName: 'دراسة العمارة التقليدية في صنعاء',
          posX: 0,
          posY: 4.1,
          posZ: 1.25,
        },
        {
          landmarkId: heritageHouse.id,
          title: 'القمريات الملونة',
          description: 'نوافذ نصف دائرية مزججة بألوان متعددة فوق الفتحات المستطيلة لإضاءة المكان بشكل فني هادئ.',
          sourceName: 'دليل التراث المعماري اليمني',
          posX: 0.8,
          posY: 2.7,
          posZ: 1.3,
        },
        {
          landmarkId: shaharah.id,
          title: 'القوس الحجري الرئيسي',
          description: 'قوس متماسك من الحجر الجيري المقصوص يوزع الأحمال نحو الضفتين الصخريتين للجبلين.',
          sourceName: 'الهيئة العامة للمدن التاريخية',
          posX: 0,
          posY: 1.5,
          posZ: 0.6,
        },
      ],
    });
  }

  // Initial review log
  const reviewCount = await prisma.contentReview.count();
  if (reviewCount === 0) {
    await prisma.contentReview.create({
      data: {
        landmarkId: babAlYaman.id,
        reviewerId: admin.id,
        decision: ReviewDecision.APPROVED,
        reason: 'المصادر التاريخية مكتملة وموثقة، والنموذج ثلاثي الأبعاد التعليمي مصرح به للعرض.',
        references: 'UNESCO #385',
      },
    });
  }

  // Initial sample report
  const reportCount = await prisma.report.count();
  if (reportCount === 0) {
    await prisma.report.create({
      data: {
        landmarkId: shaharah.id,
        reporterId: regularUser.id,
        type: ReportType.HISTORICAL_ERROR,
        description: 'يُقترح توضيح اختلاف المصادر حول السنة الدقيقة لبدء بناء الجسر.',
        status: ReportStatus.OPEN,
      },
    });
  }

  // Initial favorite
  await prisma.favorite.upsert({
    where: {
      userId_landmarkId: {
        userId: regularUser.id,
        landmarkId: babAlYaman.id,
      },
    },
    update: {},
    create: {
      userId: regularUser.id,
      landmarkId: babAlYaman.id,
    },
  });

  // Initial audit log
  const auditCount = await prisma.auditLog.count();
  if (auditCount === 0) {
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: 'SEED_DATABASE',
        entityType: 'System',
        details: 'تهيئة البيانات الأولية الموثقة للمحافظات الأربع (صنعاء، المحويت، ريمة، عمران).',
      },
    });
  }

  console.log('Seed completed successfully.');
  console.log('Demo accounts:');
  console.log('  ADMIN:           admin@yemenverse.ye / Admin@2026');
  console.log('  CONTENT_MANAGER: editor@yemenverse.ye / Editor@2026');
  console.log('  USER:            visitor@yemenverse.ye / User@2026');
  console.log(`Pending review landmark ID: ${hababahPending.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
