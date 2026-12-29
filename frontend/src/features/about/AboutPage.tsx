import React from 'react';
import { ShieldCheck, Layers, Database, BookOpen } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="container section">
      <h1 className="section-title">عن مشروع YEMENVERSE AI</h1>
      <p className="section-desc">
        مشروع تخرج أكاديمي — وثيقة مواصفات متطلبات البرمجيات (SRS v2.0) متوافق مع معايير مقرر هندسة البرمجيات
      </p>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: 8 }}>
            <BookOpen size={17} style={{ verticalAlign: 'middle', marginLeft: 6 }} />
            فكرة المشروع وأهدافه
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
            تهدف المنصة إلى توثيق واستكشاف المعالم السياحية والتاريخية اليمنية الحقيقية (صنعاء القديمة وباب اليمن، المحويت، ريمة، عمران)
            باستخدام مجسمات ثلاثية الأبعاد تفاعلية ونقاط شرح مرتبطة بمصادرها المعتمدة.
          </p>
        </div>

        <div className="card">
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: 8 }}>
            <ShieldCheck size={17} style={{ verticalAlign: 'middle', marginLeft: 6 }} />
            الخصوصية والحدود الجوهرية
          </h3>
          <ul style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', paddingRight: 18 }}>
            <li>لا يتم نشر أي معلومة أو مجسم دون مراجعة المصدر وحقوق الاستخدام.</li>
            <li>لا تُعرض جولات داخلية لمنازل خاصة دون توثيق فعلي وإذن عرض.</li>
            <li>التصوير للمطابقة المرجعية مع المكتبة المدعومة وليس لتوليد 3D تلقائي.</li>
            <li>عند غياب تاريخ بناء موثق، يظهر ذلك صراحةً دون تخمين.</li>
          </ul>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: 8 }}>
            <Layers size={17} style={{ verticalAlign: 'middle', marginLeft: 6 }} />
            المعمارية والتقنيات
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            واجهة أمامية بـ <strong>React + TypeScript + Three.js</strong>، وخلفية معيارية بـ{' '}
            <strong>NestJS + TypeScript</strong>، وواجهات <strong>RESTful API</strong> مؤمّنة بـ <strong>JWT</strong>.
          </p>
        </div>

        <div className="card">
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: 8 }}>
            <Database size={17} style={{ verticalAlign: 'middle', marginLeft: 6 }} />
            قاعدة البيانات والنشر
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            قاعدة بيانات علائقية مستقلة بـ <strong>PostgreSQL + Prisma ORM</strong> مع سجل إجراءات إدارية (Audit Logs)،
            وتكامل مستمر عبر <strong>GitHub Actions</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};
