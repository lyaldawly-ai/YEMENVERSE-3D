import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Search, ShieldAlert } from 'lucide-react';
import { api } from '../../api/client';

interface MatchResult {
  matched: boolean;
  confident: boolean;
  message: string;
  bestMatch: { landmark: any; confidence: number } | null;
  suggestions: Array<{ landmark: any; confidence: number }>;
}

export const RecognitionPage: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [hintText, setHintText] = useState('');
  const [result, setResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  };

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post<MatchResult>('/recognition/match', {
        fileName,
        hintText,
      });
      setResult(res.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section">
      <h1 className="section-title">الوصول إلى معلم من صورة أو وصف مرجعي</h1>
      <p className="section-desc">
        تطابق هذه الميزة الصورة المرفوعة مع مكتبة المعالم المدعومة فقط، ولا تقوم بإنشاء مجسم 3D جديد تلقائياً من صورة واحدة (FR-17, FR-18).
      </p>

      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        <ShieldAlert size={16} style={{ verticalAlign: 'middle', marginLeft: 6 }} />
        <strong>حدود جوهرية:</strong> عند عدم اليقين أو رفع صورة لمعلم غير مدعوم، يعرض النظام اقتراحات أو يطلب الاختيار اليدوي دون اختلاق تطابق مؤكد.
      </div>

      <form onSubmit={handleMatch} className="card" style={{ maxWidth: 680, marginBottom: 24 }}>
        <div className="form-group">
          <label className="form-label">اختر صورة للمعلم (اختياري)</label>
          <input type="file" accept="image/*" className="input" onChange={handleFileChange} />
          {fileName && <small style={{ color: 'var(--accent-gold)' }}>الملف المختار: {fileName}</small>}
        </div>

        <div className="form-group">
          <label className="form-label">وصف أو اسم تقريبي للمساعدة في المطابقة</label>
          <input
            type="text"
            className="input"
            placeholder="مثال: باب اليمن، جسر شهارة، بيت تراثي قمرية..."
            value={hintText}
            onChange={(e) => setHintText(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Camera size={16} /> {loading ? 'جاري المطابقة...' : 'بدء المطابقة المرجعية'}
          </button>
          <Link to="/governorates" className="btn btn-outline">
            <Search size={16} /> البحث اليدوي في الدليل
          </Link>
        </div>
      </form>

      {result && (
        <div className="card">
          <div className={`alert ${result.confident ? 'alert-success' : 'alert-info'}`}>
            {result.message}
          </div>

          {result.suggestions.length > 0 && (
            <div>
              <h3 style={{ marginBottom: 12, color: 'var(--accent-gold)' }}>
                {result.confident ? 'المعلم المطابق والاقتراحات' : 'معالم مدعومة مقترحة للاختيار اليدوي'}
              </h3>
              <div className="grid-3">
                {result.suggestions.map(({ landmark, confidence }) => (
                  <Link
                    key={landmark.id}
                    to={`/landmarks/${landmark.slug}`}
                    className="card card-hover"
                    style={{ padding: 14 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <strong>{landmark.nameAr}</strong>
                      {confidence > 0 && (
                        <span className="badge badge-success">ثقة {Math.round(confidence * 100)}%</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {landmark.governorate?.nameAr}
                      {landmark.has3D ? ' • يدعم 3D' : ''}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
