# نموذج C4 وسجل القرارات المعمارية (ADR) وتوثيق 3D والذكاء الاصطناعي — YEMENVERSE AI

**المسؤول:** محمد منصور زهير (Team Leader, Software Architect, AI & 3D Developer)  
**المتطلبات المغطاة:** `FR-07 – FR-12`, `FR-14`, `FR-16`, `FR-17 – FR-20`

---

## 1. مخطط C4 (Context, Containers & Components)

### المستوى 1 و2: السياق والحاويات (System Context & Containers)
```mermaid
flowchart TB
  Visitor["الزائر / السائح"] --> SPA["React 18 SPA + Three.js<br/>(Container: Web Frontend RTL)"]
  Editor["مسؤول المحتوى"] --> SPA
  Admin["مدير النظام"] --> SPA

  SPA -->|"JSON / HTTPS + Bearer JWT"| API["NestJS 11 REST API<br/>(Container: Backend Modular Monolith)"]
  API -->|"Prisma Client ORM"| DB[("PostgreSQL 18<br/>(Container: Relational Database)")]
  SPA -.->|"روابط إحداثيات عامة فقط"| OSM["OpenStreetMap<br/>(External System)"]
```

### المستوى 3: مكونات القلب التقني والذكي (`3D`, `AI Guide`, `Recognition`)
```mermaid
flowchart LR
  Viewer["ThreeDViewer.tsx<br/>(WebGL + Standard/Lite + Orbit + Hotspots)"] --> HSAPI["HotspotsController → HotspotsService"]
  Detail["LandmarkDetailPage.tsx"] --> AIAPI["AiGuideController → AiGuideService"]
  RecPage["RecognitionPage.tsx"] --> RECAPI["RecognitionController → RecognitionService"]
  HSAPI & AIAPI & RECAPI --> Prisma["PrismaService → PostgreSQL"]
```

---

## 2. سجل القرارات المعمارية (Architecture Decision Records — ADRs)

| الرمز | القرار المعماري | المبرّر | البدائل المستبعدة | الأثر |
| :--- | :--- | :--- | :--- | :--- |
| **ADR-01** | اعتماد **Modular Layered NestJS** (15 وحدة معيارية × 4 طبقات) | ضمان فصل المسؤوليات (Presentation / Application / Domain / Infrastructure) وتسهيل عمل فريق من 4 مطورين دون تعارضات. | Microservices (تعقيد تشغيلي غير مبرر لنطاق MVP). | سهولة الاختبار والصيانة وتوزيع الوحدات. |
| **ADR-02** | فرض الحراس العامين `JwtAuthGuard` و`RolesGuard` عبر `APP_GUARD` | منع نسيان حماية أي مسار جديد (`Secure by Default`)؛ المسارات العامة فقط تُوسم صراحةً بـ `@Public()`. | وضع الحراس يدوياً على كل مسار. | حماية 100% للمسارات المقيدة. |
| **ADR-03** | اعتماد **Grounded Knowledge-Base** للمرشد الذكي (`AiGuideService`) | الالتزام بصرامة `FR-19/FR-20` وعدم اختلاق تواريخ أو حقائق غير موثقة في قاعدة البيانات. | استدعاء LLM مفتوح دون تقييد بالمصادر. | دقة تاريخية 100% مع ذكر المصادر والاعتذار الصريح عند غياب المعلومة. |
| **ADR-04** | دعم وضعين للجودة (`Standard` / `Lite`) + نماذج `Three.js` إجرائية/GLB | ضمان عمل العارض ثلاثي الأبعاد على الهواتف والأجهزة المحدودة ومعالجة غياب `WebGL` بأمان (`FR-09`, `FR-14`). | تحميل مجسمات ضخمة فقط دون بديل. | استجابة سريعة واستمرار توفر المعلومات عند فشل WebGL. |
| **ADR-05** | المطابقة المرجعية مع المكتبة المدعومة فقط (`RecognitionService`) | منع تضليل المستخدم بادعاء توليد مجسم `3D` تلقائي من صورة واحدة (`FR-17`, `FR-18`). | ادعاء إعادة بناء 3D تلقائية غير دقيقة. | شفافية عالية وعتبة ثقة واضحة (`confidence >= 0.7`). |

---

## 3. التوثيق التقني للعارض ثلاثي الأبعاد والوظائف الذكية (AI & 3D Technical Docs)

### 3.1 عارض المجسمات (`frontend/src/components/ThreeDViewer.tsx`)
- **أدوات التحكم:** التدوير بالسحب (`Orbit/Pointer`), التكبير والتصغير (`Zoom`), زر إعادة ضبط الكاميرا (`Reset View`), والتبديل بين جودة `Standard` و`Lite` (خفض `devicePixelRatio` وتعطيل الظلال الثقيلة على الأجهزة المحدودة).
- **النقاط التفاعلية (`ModelHotspot`):** تُجلب من قاعدة البيانات عبر `HotspotsService` بإحداثيات `(posX, posY, posZ)` ومصدرها المرجعي (`sourceName`) وتظهر كبطاقة شرح عند النقر.
- **التعامل مع الأخطاء (`FR-14`):** عند فشل تهيئة `WebGLRenderer` تظهر رسالة واضحة مع بقاء النص التاريخي والمصادر قابلة للقراءة.

### 3.2 المرشد المعرفي الذكي (`backend/src/modules/ai-guide/ai-guide.service.ts`)
- يستعلم حصرياً من المعالم ذات الحالة `PUBLISHED` والحقائق ذات `isVerified=true` والنقاط التفاعلية.
- يعالج أسئلة تاريخ البناء بقاعدة صارمة: يعرض السنة الموثقة فقط إذا كان `isDateVerified=true`، وإلا يوضح صراحةً أن التاريخ غير مؤكد (`FR-13`).
- يعيد `{ grounded: false, sources: [] }` مع اعتذار واضح لأي سؤال خارج قاعدة المعرفة المراجعة.

### 3.3 المطابقة المرجعية بالصورة (`backend/src/modules/recognition/recognition.service.ts`)
- يقارن اسم الصورة والنص التوضيحي حصرياً مع المعالم المنشورة التي تحمل `isRecognitionReady=true`.
- يعيد `confident: true` فقط عند تحقق عتبة الثقة `>= 0.7`، وبخلاف ذلك يعيد `matched: false` مع اقتراحات للاختيار اليدوي.
