import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import { Landmark } from '../../types';
import { LandmarkCard } from '../../components/LandmarkCard';

export const FavoritesPage: React.FC = () => {
  const [items, setItems] = useState<Array<{ id: string; landmarkId: string; landmark: Landmark }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = () => {
    setLoading(true);
    api
      .get('/favorites')
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleRemove = async (landmarkId: string) => {
    await api.delete(`/favorites/${landmarkId}`);
    setItems((prev) => prev.filter((item) => item.landmarkId !== landmarkId));
  };

  return (
    <div className="container section">
      <h1 className="section-title">المعالم المفضلة</h1>
      <p className="section-desc">المعالم التي حفظتها في حسابك للرجوع إليها سريعاً (FR-15)</p>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="card">جاري تحميل المفضلة...</div>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          قائمة المفضلة فارغة حالياً. تصفح الدليل لحفظ معالمك المفضلة.
        </div>
      ) : (
        <div className="grid-3">
          {items.map((item) => (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <LandmarkCard landmark={item.landmark} />
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleRemove(item.landmarkId)}
              >
                <Trash2 size={14} /> إزالة من المفضلة
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
