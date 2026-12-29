import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  Compass,
  Eye,
  Flag,
  Heart,
  MapPin,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { api } from '../../api/client';
import { CATEGORY_LABELS, Landmark } from '../../types';
import { ThreeDViewer } from '../../components/ThreeDViewer';
import { useAuth } from '../../context/AuthContext';

export const LandmarkDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();

  const [landmark, setLandmark] = useState<Landmark | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | '3d' | 'tour' | 'ai'>('info');
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  // Favorite state
  const [isFavorite, setIsFavorite] = useState(false);
  const [favMsg, setFavMsg] = useState<string | null>(null);

  // AI Guide state
  const [question, setQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState<{
    grounded: boolean;
    answer: string;
    sources: Array<{ name: string }>;
  } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Report state
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportType, setReportType] = useState('HISTORICAL_ERROR');
  const [reportDesc, setReportDesc] = useState('');
  const [reportMsg, setReportMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    api
      .get<Landmark>(`/landmarks/${slug}`)
      .then((res) => {
        setLandmark(res.data);
        setActiveTab('info');
        setActiveSceneIndex(0);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!user || !landmark) return;
    api
      .get<Array<{ landmarkId: string }>>('/favorites')
      .then((res) => {
        setIsFavorite(res.data.some((f) => f.landmarkId === landmark.id));
      })
      .catch(() => {});
  }, [user, landmark?.id]);

  const toggleFavorite = async () => {
    if (!landmark) return;
    if (!user) {
      setFavMsg('يرجى تسجيل الدخول أولاً لحفظ المعلم في المفضلة.');
      return;
    }
    try {
      if (isFavorite) {
        await api.delete(`/favorites/${landmark.id}`);
        setIsFavorite(false);
        setFavMsg('تمت إزالة المعلم من المفضلة.');
      } else {
        await api.post(`/favorites/${landmark.id}`);
        setIsFavorite(true);
        setFavMsg('تم حفظ المعلم في المفضلة بنجاح.');
      }
    } catch (err: any) {
      setFavMsg(err.message);
    }
  };

  const handleAskGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!landmark || !question.trim()) return;
    setAiLoading(true);
    setAiResponse(null);
    try {
      const res = await api.post('/ai-guide/ask', {
        landmarkId: landmark.id,
        question: question.trim(),
      });
      setAiResponse(res.data);
    } catch (err: any) {
      setAiResponse({
        grounded: false,
        answer: err.message,
        sources: [],
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!landmark || !reportDesc.trim()) return;
    try {
      await api.post('/reports', {
        landmarkId: landmark.id,
        type: reportType,
        description: reportDesc.trim(),
      });
      setReportMsg('تم استلام البلاغ وحفظه بنجاح لمراجعة مدير النظام.');
      setReportDesc('');
      setShowReportForm(false);
    } catch (err: any) {
      setReportMsg(err.message);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <div className="card">جاري تحميل تفاصيل المعلم...</div>
      </div>
    );
  }

  if (error || !landmark) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || 'المعلم غير موجود.'}</div>
        <Link to="/governorates" className="btn btn-outline btn-sm">
          <ArrowRight size={15} /> العودة إلى الدليل
        </Link>
      </div>
    );
  }

  const exp = landmark.availableExperience;
  const model3DAsset = landmark.mediaAssets?.find((m) => m.type === 'MODEL_3D' && m.isAuthorized);
  const tourScenes = (landmark.mediaAssets || []).filter(
    (m) => (m.type === 'INDOOR_TOUR' || m.type === 'PANORAMA_360') && m.isAuthorized,
  );

  return (
    <div className="container section">
      <div style={{ marginBottom: 14 }}>
        <Link to="/governorates" style={{ color: 'var(--accent-gold)', fontSize: '0.9rem' }}>
          <ArrowRight size={15} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
          العودة إلى دليل المعالم
        </Link>
      </div>

      {/* Header card */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="hero-grid" style={{ alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <span className="badge">{CATEGORY_LABELS[landmark.category]}</span>
              {landmark.governorate && <span className="badge badge-info">{landmark.governorate.nameAr}</span>}
              {landmark.district && <span className="badge">{landmark.district}</span>}
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: 10 }}>{landmark.nameAr}</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>{landmark.description}</p>

            {/* Date Verification Rule (FR-13, NFR-08) */}
            <div className="alert alert-info" style={{ fontSize: '0.88rem' }}>
              <strong>تاريخ البناء / الفترة:</strong>{' '}
              {landmark.isDateVerified && landmark.constructionYear
                ? landmark.constructionYear
                : 'غير مؤكد / غير موثق بمصدر حاسم (لا يعرض النظام تواريخ تخمينية)'}
              {landmark.historicalPeriod && (
                <span> — الفترة العامة: {landmark.historicalPeriod}</span>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
              <button className={`btn btn-sm ${isFavorite ? 'btn-success' : 'btn-outline'}`} onClick={toggleFavorite}>
                <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
                {isFavorite ? 'محفوظ في المفضلة' : 'حفظ في المفضلة'}
              </button>
              {user && (
                <button className="btn btn-outline btn-sm" onClick={() => setShowReportForm((s) => !s)}>
                  <Flag size={15} /> إبلاغ عن خطأ أو حقوق محتوى
                </button>
              )}
            </div>
            {favMsg && <div className="alert alert-success" style={{ marginTop: 10 }}>{favMsg}</div>}
            {reportMsg && <div className="alert alert-success" style={{ marginTop: 10 }}>{reportMsg}</div>}
          </div>

          <div>
            <img
              src={landmark.coverImageUrl || 'https://commons.wikimedia.org/wiki/Special:FilePath/Bab_al_Yemen.jpg?width=1200'}
              alt={landmark.nameAr}
              style={{ width: '100%', height: 280, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border-subtle)' }}
            />
            <div style={{ marginTop: 10, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <MapPin size={14} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
              {landmark.locationDescription}
              {landmark.latitude && landmark.longitude && (
                <div style={{ marginTop: 6 }}>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${landmark.latitude}&mlon=${landmark.longitude}#map=16/${landmark.latitude}/${landmark.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}
                  >
                    عرض الإحداثيات العامة على الخريطة ({landmark.latitude.toFixed(4)}, {landmark.longitude.toFixed(4)})
                  </a>
                  <div style={{ fontSize: '0.76rem' }}>
                    مصدر الإحداثيات: {landmark.mapSource || 'بيانات عامة'} (لا يضمن سلامة أو إتاحة الطريق الميداني).
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Report form */}
      {showReportForm && (
        <form onSubmit={handleSendReport} className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 10, color: 'var(--accent-gold)' }}>إرسال بلاغ تصحيح أو مشكلة حقوق (FR-30)</h3>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">نوع البلاغ</label>
              <select className="select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="HISTORICAL_ERROR">خطأ في معلومة تاريخية</option>
                <option value="COPYRIGHT_ISSUE">مشكلة حقوق استخدام أو ترخيص</option>
                <option value="PRIVACY_CONCERN">ملاحظة خصوصية</option>
                <option value="BROKEN_MEDIA">مشكلة في عرض الوسائط / 3D</option>
                <option value="OTHER">أخرى</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">تفاصيل البلاغ</label>
              <input
                className="input"
                required
                placeholder="اشرح الخطأ أو المصدر الصحيح المقترح..."
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            إرسال البلاغ للمدير
          </button>
        </form>
      )}

      {/* Experience Tabs (FR-05: Only show buttons for available experiences!) */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
        <button
          className={`btn ${activeTab === 'info' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('info')}
        >
          <BookOpen size={16} /> المعلومات والمصادر
        </button>

        {exp?.has3D && model3DAsset && (
          <button
            className={`btn ${activeTab === '3d' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('3d')}
          >
            <Box size={16} /> استكشف 3D
          </button>
        )}

        {(exp?.hasIndoorTour || exp?.hasPanorama360) && tourScenes.length > 0 && (
          <button
            className={`btn ${activeTab === 'tour' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('tour')}
          >
            {exp.hasIndoorTour ? <Eye size={16} /> : <Compass size={16} />}
            {exp.hasIndoorTour ? 'جولة داخلية موثقة' : 'بانوراما 360°'}
          </button>
        )}

        <button
          className={`btn ${activeTab === 'ai' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('ai')}
        >
          <Sparkles size={16} /> المرشد المعرفي الذكي
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'info' && (
        <div className="grid-2">
          <div className="card">
            <h2 style={{ fontSize: '1.2rem', color: 'var(--accent-gold)', marginBottom: 14 }}>
              الحقائق التاريخية والمعمارية الموثقة
            </h2>
            {(landmark.facts || []).length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>لا توجد معلومات إضافية منشورة حالياً.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {landmark.facts!.map((fact) => (
                  <div
                    key={fact.id}
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <h3 style={{ fontSize: '1rem' }}>{fact.title}</h3>
                      <span className={`badge ${fact.isVerified ? 'badge-success' : 'badge-warning'}`}>
                        {fact.isVerified ? 'موثق' : 'قيد التحقق'}
                      </span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 8 }}>
                      {fact.content}
                    </p>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <strong>المصدر:</strong> {fact.sourceName}
                      {fact.approximateDate && ` • ${fact.approximateDate}`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.2rem', color: 'var(--accent-gold)', marginBottom: 14 }}>
              الوسائط المتاحة وحقوق الاستخدام
            </h2>
            {!exp?.hasIndoorTour && (
              <div className="alert alert-info" style={{ fontSize: '0.86rem' }}>
                <ShieldAlert size={15} style={{ verticalAlign: 'middle', marginLeft: 6 }} />
                لا تتوفر جولة داخلية لهذا المعلم لعدم توثيق المساحة الداخلية أو عدم توفر إذن عرض معتمد (FR-11, NFR-09).
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(landmark.mediaAssets || []).map((asset) => (
                <div
                  key={asset.id}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: '0.94rem' }}>{asset.title}</strong>
                    <span className="badge">{asset.type}</span>
                  </div>
                  {asset.description && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      {asset.description}
                    </p>
                  )}
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>
                    <strong>الترخيص:</strong> {asset.license}
                    {asset.authorCredit && ` • ${asset.authorCredit}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === '3d' && model3DAsset && (
        <ThreeDViewer
          modelUrl={model3DAsset.fileUrl}
          landmarkName={landmark.nameAr}
          hotspots={landmark.hotspots || []}
        />
      )}

      {activeTab === 'tour' && tourScenes.length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', color: 'var(--accent-gold)', marginBottom: 10 }}>
            {exp?.hasIndoorTour ? 'جولة داخلية موثقة ومصرّح بها' : 'جولة بانورامية 360°'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>
            تنقّل بين المشاهد المتاحة والمصرّح بعرضها داخل المعلم. لا يتم توليد أو استنتاج أي غرف غير مصورة.
          </p>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {tourScenes.map((scene, idx) => (
              <button
                key={scene.id}
                className={`btn btn-sm ${activeSceneIndex === idx ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveSceneIndex(idx)}
              >
                المشهد {idx + 1}: {scene.title}
              </button>
            ))}
          </div>

          <div
            style={{
              padding: 28,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #2b2117, #15110d)',
              border: '1px solid var(--border-strong)',
              textAlign: 'center',
            }}
          >
            <div className="badge badge-success" style={{ marginBottom: 10 }}>
              مصرّح بالعرض الأكاديمي
            </div>
            <h3 style={{ fontSize: '1.35rem', marginBottom: 8 }}>
              {tourScenes[activeSceneIndex]?.title}
            </h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '60ch', margin: '0 auto 14px' }}>
              {tourScenes[activeSceneIndex]?.description}
            </p>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <strong>الترخيص:</strong> {tourScenes[activeSceneIndex]?.license}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', color: 'var(--accent-gold)', marginBottom: 6 }}>
            المرشد المعرفي الذكي — {landmark.nameAr}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 16 }}>
            يجيب هذا المساعد حصرياً من المعلومات التاريخية المراجعة والموثقة بمصادر داخل قاعدة البيانات، ويعتذر بوضوح عند غياب المعلومة (FR-19, FR-20).
          </p>

          <form onSubmit={handleAskGuide} style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: 1, minWidth: 220 }}
              placeholder="اسأل عن تاريخ المعلم، المواد المعمارية، القمريات..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={aiLoading}>
              <Send size={15} /> {aiLoading ? 'جاري البحث...' : 'إرسال السؤال'}
            </button>
          </form>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {['ما هو تاريخ بناء هذا المعلم؟', 'ما هي المواد والعناصر المعمارية؟'].map((q) => (
              <button key={q} type="button" className="btn btn-outline btn-sm" onClick={() => setQuestion(q)}>
                {q}
              </button>
            ))}
          </div>

          {aiResponse && (
            <div className={`alert ${aiResponse.grounded ? 'alert-success' : 'alert-info'}`}>
              <div style={{ whiteSpace: 'pre-line', color: 'var(--text-primary)', marginBottom: 8 }}>
                {aiResponse.answer}
              </div>
              {aiResponse.sources.length > 0 && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <strong>المصادر المعتمدة:</strong>{' '}
                  {aiResponse.sources.map((s) => s.name).join(' • ')}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
