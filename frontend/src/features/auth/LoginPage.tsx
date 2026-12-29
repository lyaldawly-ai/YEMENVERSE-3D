import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 480 }}>
      <div className="card">
        <h1 style={{ fontSize: '1.5rem', marginBottom: 6, color: 'var(--accent-gold)' }}>
          تسجيل الدخول
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 18 }}>
          سجّل دخولك لحفظ المفضلة، إرسال البلاغات، أو الوصول للوحة الإدارة حسب صلاحياتك.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">البريد الإلكتروني</label>
            <input
              type="email"
              className="input"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">كلمة المرور</label>
            <input
              type="password"
              className="input"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            <LogIn size={16} /> {loading ? 'جاري التحقق...' : 'دخول'}
          </button>
        </form>

        <div style={{ marginTop: 16, fontSize: '0.88rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          ليس لديك حساب؟{' '}
          <Link to="/register" style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
            إنشاء حساب جديد
          </Link>
        </div>

        <div className="alert alert-info" style={{ marginTop: 18, fontSize: '0.8rem', marginBottom: 0 }}>
          <strong>حسابات تجريبية (من seed قاعدة البيانات):</strong>
          <br />
          مدير: <code>admin@yemenverse.ye</code> / <code>Admin@2026</code>
          <br />
          محرر محتوى: <code>editor@yemenverse.ye</code> / <code>Editor@2026</code>
          <br />
          زائر مسجل: <code>visitor@yemenverse.ye</code> / <code>User@2026</code>
        </div>
      </div>
    </div>
  );
};
