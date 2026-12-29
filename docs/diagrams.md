# مخططات تصميم النظام (UML Diagrams)

## 1. مخطط حالات الاستخدام (Use Case Diagram)

```mermaid
flowchart LR
  Visitor((الزائر))
  User((المستخدم المسجل))
  Editor((مسؤول المحتوى))
  Admin((مدير النظام))

  Visitor --> UC1["استعراض المحافظات والمعالم والبحث"]
  Visitor --> UC2["عرض تفاصيل المعلم والمصادر"]
  Visitor --> UC3["تدوير وتكبير مجسم 3D والنقاط التفاعلية"]
  Visitor --> UC4["عرض جولة داخلية/360 مصرّح بها"]
  Visitor --> UC5["سؤال المرشد الذكي المقيّد بالمصادر"]
  Visitor --> UC6["مطابقة صورة بمعلم مدعوم"]

  User --> UC7["تسجيل الدخول / إنشاء حساب"]
  User --> UC8["حفظ وإدارة المفضلة"]
  User --> UC9["إرسال بلاغ خطأ أو حقوق نشر"]

  Editor --> UC10["إضافة/تعديل مسودة معلم ووسائط وحقائق"]
  Editor --> UC11["إرسال معلم للمراجعة الإدارية"]

  Admin --> UC12["مراجعة المحتوى وقبول/رفض النشر"]
  Admin --> UC13["إدارة المستخدمين والأدوار"]
  Admin --> UC14["معالجة البلاغات واستعراض سجل الإجراءات"]
```

## 2. مخطط التسلسل — تسجيل الدخول (Login Sequence)

```mermaid
sequenceDiagram
  actor U as المستخدم
  participant FE as React Frontend
  participant BE as NestJS AuthController
  participant DB as PostgreSQL (Prisma)

  U->>FE: إدخال البريد وكلمة المرور
  FE->>BE: POST /api/auth/login
  BE->>DB: البحث عن المستخدم بالبريد
  DB-->>BE: بيانات المستخدم (passwordHash, isActive, role)
  BE->>BE: التحقق من bcrypt وحالة التفعيل
  alt بيانات صحيحة وحساب نشط
    BE-->>FE: 200 OK { accessToken (JWT), user }
    FE->>FE: حفظ التوكن وتوجيه المستخدم
  else بيانات خاطئة أو حساب معطل
    BE-->>FE: 401/403 رسالة خطأ واضحة
  end
```

## 3. مخطط النشاط — دورة نشر معلم جديد (Content Publishing Activity)

```mermaid
flowchart TD
  Start([بداية]) --> A["مسؤول المحتوى ينشئ معلماً كمسودة (DRAFT)"]
  A --> B["إضافة الحقائق التاريخية والمصادر والوسائط وتراخيصها"]
  B --> C{"هل يوجد مصدر واحد على الأقل؟"}
  C -- لا --> B
  C -- نعم --> D["إرسال للمراجعة (PENDING_REVIEW)"]
  D --> E["مدير النظام يراجع المصادر وحقوق الاستخدام"]
  E --> F{"قرار المراجعة؟"}
  F -- رفض --> G["تسجيل السبب وإرجاع المعلم (REJECTED)"]
  F -- قبول --> H["اعتماد النشر (PUBLISHED) + تسجيل في AuditLog"]
  H --> End([يظهر المعلم للزوار])
```
