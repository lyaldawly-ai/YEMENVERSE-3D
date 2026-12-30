# مخططات تصميم النظام (System Design & UML Diagrams) — YEMENVERSE AI

تغطي هذه الوثيقة المخططات الإلزامية وفق القسم `5.3` من مواصفات مشروع هندسة البرمجيات: مخطط حالات الاستخدام (`Use Case`)، مخططات النشاط (`Activity Diagrams`)، ومخططات التسلسل (`Sequence Diagrams` لثلاث عمليات رئيسية).

---

## 1. مخطط حالات الاستخدام (Use Case Diagram)

```mermaid
flowchart LR
  Visitor((الزائر))
  User((المستخدم المسجل<br/>USER))
  Editor((مسؤول المحتوى<br/>CONTENT_MANAGER))
  Admin((مدير النظام<br/>ADMIN))

  subgraph Public["الاستكشاف والتفاعل العام"]
    UC1["UC-01: استعراض المحافظات والمعالم والبحث"]
    UC2["UC-02: عرض تفاصيل المعلم والمصادر والإحداثيات"]
    UC3["UC-03: استكشاف مجسم 3D والنقاط التفاعلية"]
    UC4["UC-04: عرض جولة داخلية/بانوراما 360° مصرّح بها"]
    UC5["UC-05: سؤال المرشد المعرفي المقيّد بالمصادر"]
    UC6["UC-06: المطابقة المرجعية بالصورة"]
  end

  subgraph Account["الحسابات والتفاعل المسجل"]
    UC7["UC-07: إنشاء حساب / تسجيل الدخول (JWT)"]
    UC8["UC-08: حفظ وإدارة المفضلة"]
    UC9["UC-09: إرسال بلاغ خطأ أو حقوق نشر"]
  end

  subgraph ContentMgmt["إدارة المحتوى والحوكمة"]
    UC10["UC-10: إضافة/تعديل مسودات المعالم والمحافظات"]
    UC11["UC-11: توثيق الحقائق والوسائط والنقاط التفاعلية"]
    UC12["UC-12: إرسال المعلم للمراجعة الإدارية"]
  end

  subgraph AdminGov["الصلاحيات الإدارية العليا"]
    UC13["UC-13: مراجعة وقبول/رفض نشر المعالم"]
    UC14["UC-14: منح/سحب إذن عرض الوسائط"]
    UC15["UC-15: إدارة المستخدمين والأدوار (CRUD)"]
    UC16["UC-16: معالجة البلاغات واستعراض سجل الإجراءات والإحصائيات"]
  end

  Visitor --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6 & UC7
  User --> UC1 & UC2 & UC3 & UC7 & UC8 & UC9
  Editor --> UC7 & UC10 & UC11 & UC12
  Admin --> UC7 & UC10 & UC11 & UC13 & UC14 & UC15 & UC16
```

---

## 2. مخططات النشاط (Activity Diagrams)

### 2.1 مخطط النشاط — دورة إنشاء ومراجعة ونشر معلم جديد
```mermaid
flowchart TD
  Start([بداية]) --> A["مسؤول المحتوى يسجّل الدخول ويفتح لوحة الإدارة"]
  A --> B["إنشاء معلم جديد (يُحفظ تلقائياً بحالة DRAFT)"]
  B --> C["إضافة الحقائق التاريخية المرتبطة بمصادر مرجعية"]
  C --> D["إضافة الوسائط وتراخيص الاستخدام والنقاط التفاعلية 3D"]
  D --> E["إرسال المعلم للمراجعة (POST /landmarks/:id/submit-review)"]
  E --> F{"هل يحتوي المعلم على مصدر موثق واحد على الأقل؟"}
  F -- لا --> G["رفض الطلب (400 Bad Request) وطلب إضافة مصدر"]
  G --> C
  F -- نعم --> H["تغيير الحالة إلى PENDING_REVIEW + تسجيل AuditLog"]
  H --> I["مدير النظام يراجع المصادر وتراخيص الوسائط"]
  I --> J{"قرار المراجعة الإدارية؟"}
  J -- رفض --> K["تسجيل سبب الرفض وتغيير الحالة إلى REJECTED"]
  K --> L["إعادة المعلم للمحرر للتعديل"]
  L --> C
  J -- قبول --> M["تغيير الحالة إلى PUBLISHED + تسجيل ContentReview و AuditLog"]
  M --> N["اعتماد إذن عرض الوسائط (isAuthorized=true)"]
  N --> End([يظهر المعلم للزوار في الدليل والبحث])
```

### 2.2 مخطط النشاط — المصادقة، حفظ المفضلة، وإرسال البلاغات
```mermaid
flowchart TD
  Start([بداية]) --> A["زائر يتصفح تفاصيل معلم منشور"]
  A --> B{"هل المستخدم مسجّل الدخول؟"}
  B -- لا --> C["الانتقال إلى صفحة تسجيل الدخول أو إنشاء حساب"]
  C --> D["إرسال البيانات إلى /api/auth/login أو /register"]
  D --> E{"هل البيانات صحيحة والحساب نشط؟"}
  E -- لا --> F["عرض رسالة خطأ (401/403) وإعادة المحاولة"]
  F --> C
  E -- نعم --> G["استلام JWT وحفظه في المتصفح"]
  B -- نعم --> H["اختيار الإجراء: حفظ في المفضلة أو إرسال بلاغ"]
  G --> H
  H --> I{"نوع الإجراء؟"}
  I -- مفضلة --> J["POST /api/favorites/:landmarkId + تحديث الواجهة"]
  I -- بلاغ --> K["تعبئة نوع البلاغ والتفاصيل وإرسال POST /api/reports"]
  K --> L["حفظ البلاغ بحالة OPEN + تسجيل في AuditLog"]
  J --> End([اكتمال العملية])
  L --> End
```

---

## 3. مخططات التسلسل (Sequence Diagrams)

### 3.1 مخطط التسلسل الأول — تسجيل الدخول والمصادقة (Login & JWT)
```mermaid
sequenceDiagram
  actor U as المستخدم
  participant FE as React Frontend (LoginPage)
  participant AC as AuthController
  participant AS as AuthService
  participant DB as PostgreSQL (Prisma)

  U->>FE: إدخال البريد الإلكتروني وكلمة المرور
  FE->>FE: التحقق الأولي من صيغة البريد وكلمة المرور
  FE->>AC: POST /api/auth/login { email, password }
  AC->>AS: login(dto)
  AS->>DB: user.findUnique({ where: { email } })
  DB-->>AS: سجل المستخدم (passwordHash, isActive, role)
  alt مستخدم غير موجود أو كلمة مرور غير مطابقة
    AS-->>AC: UnauthorizedException (401)
    AC-->>FE: 401 Unauthorized (رسالة واضحة)
    FE-->>U: عرض تنبيه خطأ في تسجيل الدخول
  else الحساب معطّل (isActive === false)
    AS-->>AC: ForbiddenException (403)
    AC-->>FE: 403 Forbidden (الحساب معطل)
    FE-->>U: إشعار بتعطيل الحساب
  else بيانات صحيحة وحساب نشط
    AS->>AS: bcrypt.compare() + jwtService.sign({ sub, email, role })
    AS-->>AC: { accessToken, user (بدون passwordHash) }
    AC-->>FE: 200 OK
    FE->>FE: حفظ التوكن في localStorage وتحديث AuthContext
    FE-->>U: توجيه المستخدم حسب دوره
  end
```

### 3.2 مخطط التسلسل الثاني — إنشاء معلم وتوثيقه واعتماد نشره (Create & Publish Workflow)
```mermaid
sequenceDiagram
  actor E as مسؤول المحتوى (Editor)
  actor A as مدير النظام (Admin)
  participant FE as AdminDashboardPage
  participant API as NestJS (Landmarks / Facts / Reviews)
  participant DB as PostgreSQL (Prisma)

  E->>FE: تعبئة نموذج إضافة معلم جديد
  FE->>API: POST /api/landmarks (Bearer Editor JWT)
  API->>API: JwtAuthGuard + RolesGuard + ValidationPipe
  API->>DB: إنشاء معلم بحالة DRAFT + تسجيل AuditLog
  DB-->>API: Landmark (DRAFT)
  API-->>FE: 201 Created

  E->>FE: إضافة حقيقة تاريخية ومصدر مرجعي
  FE->>API: POST /api/heritage-facts
  API->>DB: إنشاء HeritageFact + AuditLog
  API-->>FE: 201 Created

  E->>FE: الضغط على «إرسال للمراجعة»
  FE->>API: POST /api/landmarks/:id/submit-review
  API->>DB: التحقق من وجود حقيقة واحدة على الأقل وتحديث الحالة إلى PENDING_REVIEW
  API-->>FE: 201 Created (PENDING_REVIEW)

  A->>FE: مراجعة المعلم وكتابة سبب الاعتماد ثم «قبول ونشر»
  FE->>API: POST /api/reviews { landmarkId, decision: APPROVED, reason }
  API->>API: RolesGuard يتحقق من دور ADMIN
  API->>DB: Transaction: إنشاء ContentReview + تحديث Landmark إلى PUBLISHED + AuditLog
  DB-->>API: Review + Landmark (PUBLISHED)
  API-->>FE: 201 Created
  FE-->>A: عرض رسالة نجاح نشر المعلم
```

### 3.3 مخطط التسلسل الثالث — سؤال المرشد المعرفي المقيّد بالمصادر (Grounded AI Guide)
```mermaid
sequenceDiagram
  actor V as الزائر / المستخدم
  participant FE as LandmarkDetailPage
  participant GC as AiGuideController
  participant GS as AiGuideService
  participant DB as PostgreSQL (Prisma)

  V->>FE: كتابة سؤال حول المعلم والضغط على «إرسال»
  FE->>GC: POST /api/ai-guide/ask { landmarkId, question }
  GC->>GS: ask(dto)
  GS->>DB: استرجاع المعلم المنشور مع الحقائق المراجعة (isVerified=true) والنقاط التفاعلية
  DB-->>GS: بيانات المعلم والحقائق والنقاط
  GS->>GS: تحليل السؤال ومطابقة الكلمات المفتاحية + قاعدة التحقق من تاريخ البناء
  alt تم العثور على حقيقة مراجعة مطابقة
    GS-->>GC: { grounded: true, answer, sources: [...] }
    GC-->>FE: 200 OK
    FE-->>V: عرض الإجابة مع المصادر المعتمدة
  else لا توجد معلومة مراجعة مطابقة
    GS-->>GC: { grounded: false, answer: "اعتذار واضح...", sources: [] }
    GC-->>FE: 200 OK
    FE-->>V: عرض رسالة اعتذار صريحة دون اختلاق معلومات
  end
```
