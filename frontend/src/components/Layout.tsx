import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Heart, LogOut, ShieldCheck, Camera, Landmark, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, isEditorOrAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">Y</span>
            <div>
              <div>YEMENVERSE AI</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                عالم اليمن السياحي ثلاثي الأبعاد
              </div>
            </div>
          </Link>

          <nav className="nav-links" aria-label="التنقل الرئيسي">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Compass size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
              الرئيسية
            </NavLink>
            <NavLink to="/governorates" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Landmark size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
              المحافظات والمعالم
            </NavLink>
            <NavLink to="/recognition" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Camera size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
              التعرف بالصورة
            </NavLink>
            {user && (
              <NavLink to="/favorites" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Heart size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
                المفضلة
              </NavLink>
            )}
            {isEditorOrAdmin && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <ShieldCheck size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
                لوحة الإدارة
              </NavLink>
            )}
            <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Info size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
              عن المشروع
            </NavLink>
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <div style={{ textAlign: 'left', fontSize: '0.82rem' }}>
                  <div style={{ fontWeight: 700 }}>{user.fullName}</div>
                  <div style={{ color: 'var(--accent-gold)', fontSize: '0.72rem' }}>
                    {ROLE_LABELS[user.role]}
                  </div>
                </div>
                <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                  <LogOut size={15} />
                  خروج
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm">
                  تسجيل الدخول
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  حساب جديد
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <strong style={{ color: 'var(--accent-gold)' }}>YEMENVERSE AI</strong> — منصة رقمية لاستكشاف المعالم
            السياحية والتاريخية اليمنية الحقيقية بمجسمات ثلاثية الأبعاد ومعلومات موثقة.
          </div>
          <div style={{ fontSize: '0.82rem' }}>
            مشروع تخرج أكاديمي (الإصدار 2.0) • المحتوى التراثي يوضح المصادر والحدود بوضوح ولا يُغني عن التوثيق الميداني الرسمي.
          </div>
        </div>
      </footer>
    </div>
  );
};
