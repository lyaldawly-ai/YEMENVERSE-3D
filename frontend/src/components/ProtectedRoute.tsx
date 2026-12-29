import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface Props {
  children: React.ReactNode;
  roles?: UserRole[];
}

export const ProtectedRoute: React.FC<Props> = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="container section">
        <div className="card" style={{ textAlign: 'center' }}>
          جاري التحقق من جلسة المستخدم...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container section">
        <div className="alert alert-error">
          <strong>غير مصرح (403):</strong> صلاحيات حسابك لا تسمح بالوصول إلى هذه الصفحة.
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
