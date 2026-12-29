import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Camera, Compass, ShieldCheck, Sparkles, MapPin } from 'lucide-react';
import { api } from '../../api/client';
import { Governorate, Landmark } from '../../types';
import { LandmarkCard } from '../../components/LandmarkCard';

export const HomePage: React.FC = () => {
  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<Governorate[]>('/governorates'),
      api.get<Landmark[]>('/landmarks'),
    ])
      .then(([gRes, lRes]) => {
        setGovernorates(gRes.data);
        setLandmarks(lRes.data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="badge" style={{ marginBottom: 14 }}>
              <Sparkles size={14} /> الإصدار 2.0 • توثيق رقمي ومجسمات تفاعلية
            </div>
            <h1 className="hero-title">
              استكشف <span>المعالم اليمنية الحقيقية</span> بتقنية ثلاثية الأبعاد
            </h1>
            <p className="hero-subtitle">
              منصة سياحية ومعرفية رقمية تتيح لك استكشاف صنعاء القديمة، باب اليمن، المحويت، ريمة،
              وعمران عبر مجسمات تفاعلية قابلة للتدوير والتكبير، نقاط معلومات مرتبطة بمصادرها،
              وجولات داخلية للأماكن الموثقة والمصرّح بعرضها فقط.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/governorates" className="btn btn-primary">
                <Compass size={17} /> ابدأ الاستكشاف الآن
              </Link>
              <Link to="/landmarks/bab-al-yaman" className="btn btn-outline">
                <Box size={17} /> استكشف باب اليمن 3D
              </Link>
              <Link to="/recognition" className="btn btn-outline">
                <Camera size={17} /> التعرّف من صورة
              </Link>
            </div>
          </div>

          <div className="card" style={{ borderColor: 'var(--border-strong)' }}>
            <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12, fontSize: '1.1rem' }}>
              لماذا YEMENVERSE AI؟
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              <li>
                <Box size={16} color="#d4a373" style={{ verticalAlign: 'middle', marginLeft: 8 }} />
                عارض ثلاثي الأبعاد تفاعلي مع نقاط شرح مرتبطة بمصادر معتمدة.
              </li>
              <li>
                <ShieldCheck size={16} color="#3a9d78" style={{ verticalAlign: 'middle', marginLeft: 8 }} />
                مراجعة إدارية للمصادر وحقوق النشر قبل نشر أي معلم أو صورة.
              </li>
              <li>
                <Sparkles size={16} color="#e2954b" style={{ verticalAlign: 'middle', marginLeft: 8 }} />
                مرشد معرفي ذكي لا يجيب إلا من بيانات مراجَعة ولا يختلق تواريخ.
              </li>
              <li>
                <Camera size={16} color="#4a90b8" style={{ verticalAlign: 'middle', marginLeft: 8 }} />
                مطابقة صور مرجعية مع المعالم المدعومة دون ادعاء توليد 3D تلقائي.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">المحافظات المستهدفة في النسخة الأولى</h2>
          <p className="section-desc">
            اختر محافظة لاستعراض معالمها المنشورة والموثقة بمصادرها
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {loading ? (
            <div className="card">جاري تحميل المحافظات والمعالم من الخادم...</div>
          ) : (
            <div className="grid-4">
              {governorates.map((gov) => (
                <Link
                  key={gov.id}
                  to={`/governorates?gov=${gov.slug}`}
                  className="card card-hover"
                  style={{ padding: 14 }}
                >
                  <img
                    src={gov.imageUrl || 'https://commons.wikimedia.org/wiki/Special:FilePath/Bab_al_Yemen.jpg?width=1200'}
                    alt={gov.nameAr}
                    className="media-cover"
                    style={{ height: 135 }}
                    loading="lazy"
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.1rem' }}>
                      <MapPin size={15} color="#d4a373" style={{ verticalAlign: 'middle', marginLeft: 4 }} />
                      {gov.nameAr}
                    </h3>
                    <span className="badge">{gov._count?.landmarks ?? 0} معلم</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <div>
              <h2 className="section-title">أبرز المعالم المنشورة</h2>
              <p className="section-desc" style={{ marginBottom: 0 }}>
                المعالم التي اجتازت المراجعة الإدارية ومرفقة بمصادرها وتراخيصها
              </p>
            </div>
            <Link to="/governorates" className="btn btn-outline btn-sm">
              عرض الدليل الكامل
            </Link>
          </div>

          <div className="grid-3">
            {landmarks.slice(0, 6).map((lm) => (
              <LandmarkCard key={lm.id} landmark={lm} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
