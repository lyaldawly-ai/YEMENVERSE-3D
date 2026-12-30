# معمارية النظام (System Architecture) — YEMENVERSE AI

## 1. مخطط المعمارية العامة والتواصل بين المكونات

```mermaid
flowchart TB
  subgraph Client["الواجهة الأمامية — React 18 + TypeScript + Vite (RTL)"]
    UI["Pages & Components<br/>(Home, Governorates, LandmarkDetail, ThreeDViewer, AdminDashboard)"]
    Routes["Routes & AuthContext<br/>(AppRoutes, ProtectedRoute)"]
    Services["API Services & Hooks<br/>(api.services.ts, useDebounce, validators)"]
    Axios["Axios Client<br/>(JWT Bearer Interceptor + Unified Error Parser)"]
    UI --> Routes
    UI --> Services --> Axios
  end

  subgraph Server["الواجهة الخلفية — NestJS 11 + TypeScript (RESTful API /api)"]
    Presentation["Presentation Layer<br/>15 Controllers + JwtAuthGuard + RolesGuard + ValidationPipe + AllExceptionsFilter"]
    Application["Application Layer<br/>15 Injectable Services + Class-Validator DTOs"]
    Domain["Domain Layer<br/>Business Rules (FR-11, FR-13, FR-27, FR-28, FR-29) & Enums"]
    Infra["Infrastructure Layer<br/>PrismaService + AuditLogsService + bcryptjs + Passport-JWT"]
    Presentation --> Application --> Domain --> Infra
  end

  DB[("PostgreSQL 18<br/>10 Relational Tables + Prisma Migrations")]

  Axios -->|"HTTP/HTTPS JSON + Bearer JWT"| Presentation
  Infra -->|"Prisma Client Queries"| DB
```

---

## 2. آلية التواصل بين المكونات (Component Communication)
1. يرسل متصفح المستخدم الطلبات عبر `Axios` (`frontend/src/api/client.ts`) المربوط بالخدمات المتخصصة (`frontend/src/services/api.services.ts`).
2. يحقن معترض الطلبات (`Request Interceptor`) رمز `Authorization: Bearer <JWT>` تلقائياً عند تسجيل الدخول.
3. يستقبل خادم `NestJS` الطلب على المسار `/api/...` ويمرّره بالترتيب التالي:
   - `CORS` للتحقق من النطاق المسموح (`FRONTEND_URL`).
   - `JwtAuthGuard` (حارس عام يتحقق من `JWT` وحالة نشاط الحساب ما لم يكن المسار `@Public()`).
   - `RolesGuard` (حارس عام يفرض الصلاحيات `@Roles(...)` على مستوى الخلفية).
   - `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`) للتحقق من `DTOs`.
   - `Controller` ← يستدعي `Service` المختص ← يطبّق قواعد النطاق وينفّذ استعلامات `PrismaService` ويسجّل `AuditLogsService`.
   - `AllExceptionsFilter` ← يوحّد أي استثناء `HTTP` أو `Prisma` في استجابة `JSON` آمنة.

---

## 3. فصل المسؤوليات في الواجهة الخلفية (Backend Layered Modular Architecture)

| الطبقة (Layer) | المسؤولية في المشروع | الأمثلة الفعلية في الكود |
| :--- | :--- | :--- |
| **Presentation** | استقبال طلبات `HTTP`، تعريف المسارات، تطبيق حراس المصادقة والصلاحيات، وتوحيد الأخطاء دون أي منطق أعمال أو استعلامات قاعدة بيانات مباشرة | جميع المتحكمات الـ 15 (`auth`, `users`, `governorates`, `landmarks`, `heritage-facts`, `media-assets`, `hotspots`, `reviews`, `favorites`, `reports`, `dashboard`, `audit-logs`, `ai-guide`, `recognition`, `health`) + `JwtAuthGuard`, `RolesGuard`, `AllExceptionsFilter` |
| **Application** | تنسيق حالات الاستخدام، التحقق من المدخلات عبر `DTOs`، ومعالجة المعاملات | جميع الخدمات الـ 15 (`*.service.ts`) وكائنات نقل البيانات (`dto/*.dto.ts`) |
| **Domain** | الكيانات، التعدادات (`UserRole`, `PublicationStatus`, `MediaType`, `ReportStatus`)، وقواعد العمل الحاكمة للنشر والمصادر والتواريخ والصلاحيات | منع نشر معلم دون مصادر (`FR-27`)، منع تجاوز المراجعة (`FR-28`)، منع عرض تواريخ غير مؤكدة (`FR-13`)، حجب الوسائط غير المصرّح بها (`FR-11`)، منع المدير من تعطيل/تخفيض/حذف نفسه (`FR-29`) |
| **Infrastructure** | الاتصال بـ `PostgreSQL`، التشفير، وتوليد رموز `JWT`، وسجل التدقيق | `PrismaService`, `schema.prisma`, `AuditLogsService`, `JwtStrategy`, `bcryptjs` |

---

## 4. هيكلة الواجهة الأمامية (Modular Feature-Based Structure)
تلتزم الواجهة الأمامية بالتقسيم المعياري المطلوب في القسم `6.3`:
- `src/features/` — الصفحات مقسمة حسب الميزة (`home`, `governorates`, `landmarks`, `recognition`, `favorites`, `about`, `auth`, `admin`).
- `src/components/` — المكونات القابلة لإعادة الاستخدام (`Layout`, `ProtectedRoute`, `LandmarkCard`, `ThreeDViewer`).
- `src/services/` و `src/api/` — فصل التواصل مع `RESTful APIs` وإدارة `Axios` وحقن `JWT`.
- `src/types/` — الواجهات والأنواع المشتركة وترجمة التسميات العربية.
- `src/hooks/` — الخطافات المخصصة (`useDebounce`).
- `src/routes/` — ملف مركزي لتعريف المسارات (`AppRoutes.tsx`).
- `src/utils/` — أدوات التحقق من المدخلات وتنسيق التواريخ (`validators.ts`).
- `src/context/` — إدارة جلسة المستخدم (`AuthContext.tsx`).
