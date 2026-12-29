import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import { api } from '../../api/client';
import { CATEGORY_LABELS, Governorate, Landmark, LandmarkCategory } from '../../types';
import { LandmarkCard } from '../../components/LandmarkCard';

export const GovernoratesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [search, setSearch] = useState('');
  const [selectedGov, setSelectedGov] = useState(searchParams.get('gov') || '');
  const [selectedCategory, setSelectedCategory] = useState<LandmarkCategory | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<Governorate[]>('/governorates').then((res) => setGovernorates(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const params: Record<string, string> = {};
    if (search.trim()) params.search = search.trim();
    if (selectedGov) params.governorate = selectedGov;
    if (selectedCategory) params.category = selectedCategory;

    api
      .get<Landmark[]>('/landmarks', { params })
      .then((res) => setLandmarks(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, selectedGov, selectedCategory]);

  const handleGovChange = (slug: string) => {
    setSelectedGov(slug);
    if (slug) setSearchParams({ gov: slug });
    else setSearchParams({});
  };

  return (
    <div className="container section">
      <h1 className="section-title">دليل المحافظات والمعالم السياحية</h1>
      <p className="section-desc">
        تصفح المعالم المنشورة في صنعاء والمحويت وريمة وعمران وابحث بالاسم أو التصنيف (FR-01 – FR-03)
      </p>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="grid-3">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <Search size={14} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
              البحث عن معلم
            </label>
            <input
              type="text"
              className="input"
              placeholder="مثال: باب اليمن، كوكبان، شهارة..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <Filter size={14} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
              المحافظة
            </label>
            <select
              className="select"
              value={selectedGov}
              onChange={(e) => handleGovChange(e.target.value)}
            >
              <option value="">جميع المحافظات</option>
              {governorates.map((g) => (
                <option key={g.id} value={g.slug}>
                  {g.nameAr} ({g._count?.landmarks ?? 0})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">التصنيف المعماري</label>
            <select
              className="select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as LandmarkCategory | '')}
            >
              <option value="">جميع التصنيفات</option>
              {(Object.keys(CATEGORY_LABELS) as LandmarkCategory[]).map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">جاري البحث وتحميل المعالم...</div>
      ) : landmarks.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          لا توجد معالم منشورة مطابقة لمعايير البحث الحالية.
        </div>
      ) : (
        <div className="grid-3">
          {landmarks.map((lm) => (
            <LandmarkCard key={lm.id} landmark={lm} />
          ))}
        </div>
      )}
    </div>
  );
};
