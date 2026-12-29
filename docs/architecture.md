# معمارية النظام (System Architecture) — YEMENVERSE AI

## 1. مخطط المعمارية العامة

```mermaid
flowchart LR
  User["المستخدم / الزائر / المدير"] --> FE["Frontend: React + TypeScript + Three.js (RTL)"]
  FE -->|"RESTful API (JSON + JWT)"| BE["Backend: NestJS + TypeScript"]
  BE --> Prisma["Prisma ORM"]
  Prisma --> DB[("PostgreSQL Database")]
```

## 2. فصل المسؤوليات في الواجهة الخلفية (Backend Layered Modular Architecture)

| الطبقة (Layer) | المسؤولية في المشروع | أمثلة |
| :--- | :--- | :--- |
| **Presentation** | المتحكمات (`Controllers`)، المسارات، الحراس (`JwtAuthGuard`, `RolesGuard`)، فلتر الأخطاء (`AllExceptionsFilter`) | `landmarks.controller.ts`, `auth.controller.ts` |
| **Application** | خدمات التطبيق ومنطق حالات الاستخدام و`DTOs` للتحقق من المدخلات | `landmarks.service.ts`, `reviews.service.ts`, `create-landmark.dto.ts` |
| **Domain** | الكيانات والقواعد الحاكمة للنشر والمصادر والتواريخ غير المؤكدة والصلاحيات | قواعد `FR-11`, `FR-13`, `FR-27`, `FR-28` |
| **Infrastructure** | الوصول إلى قاعدة البيانات عبر `PrismaService` وسجل الإجراءات (`AuditLogsService`) | `prisma.service.ts`, `schema.prisma` |

## 3. هيكلة الواجهة الأمامية (Feature-Based Modular Structure)

- `src/api/` — عميل Axios مع حقن JWT ومعالجة الأخطاء الموحدة
- `src/context/` — إدارة جلسة المصادقة (`AuthContext`)
- `src/components/` — `Layout`, `ProtectedRoute`, `LandmarkCard`, `ThreeDViewer`
- `src/features/` — `home`, `governorates`, `landmarks`, `recognition`, `favorites`, `about`, `auth`, `admin`
- `src/types/` — الأنواع والواجهات المشتركة
