import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Camera, Compass, Eye, MapPin } from 'lucide-react';
import { CATEGORY_LABELS, Landmark } from '../types';

export const LandmarkCard: React.FC<{ landmark: Landmark }> = ({ landmark }) => {
  const exp = landmark.availableExperience;

  return (
    <Link to={`/landmarks/${landmark.slug}`} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <img
          src={
            landmark.coverImageUrl ||
            'https://commons.wikimedia.org/wiki/Special:FilePath/Bab_al_Yemen.jpg?width=1200'
          }
          alt={landmark.nameAr}
          className="media-cover"
          loading="lazy"
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span className="badge">{CATEGORY_LABELS[landmark.category]}</span>
          {landmark.governorate && (
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <MapPin size={13} style={{ verticalAlign: 'middle', marginLeft: 3 }} />
              {landmark.governorate.nameAr}
            </span>
          )}
        </div>
        <h3 style={{ fontSize: '1.15rem', marginBottom: 6 }}>{landmark.nameAr}</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14 }}>
          {landmark.summary}
        </p>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
        <span className="badge badge-info">
          <Camera size={12} /> صور
        </span>
        {exp?.has3D && (
          <span className="badge badge-success">
            <Box size={12} /> مجسم 3D
          </span>
        )}
        {exp?.hasPanorama360 && (
          <span className="badge badge-warning">
            <Compass size={12} /> 360°
          </span>
        )}
        {exp?.hasIndoorTour && (
          <span className="badge badge-success">
            <Eye size={12} /> جولة داخلية
          </span>
        )}
      </div>
    </Link>
  );
};
