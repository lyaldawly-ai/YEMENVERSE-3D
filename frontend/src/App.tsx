import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './features/home/HomePage';
import { GovernoratesPage } from './features/governorates/GovernoratesPage';
import { LandmarkDetailPage } from './features/landmarks/LandmarkDetailPage';
import { RecognitionPage } from './features/recognition/RecognitionPage';
import { FavoritesPage } from './features/favorites/FavoritesPage';
import { AboutPage } from './features/about/AboutPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { AdminDashboardPage } from './features/admin/AdminDashboardPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/governorates" element={<GovernoratesPage />} />
            <Route path="/landmarks/:slug" element={<LandmarkDetailPage />} />
            <Route path="/recognition" element={<RecognitionPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/favorites"
              element={
                <ProtectedRoute>
                  <FavoritesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['CONTENT_MANAGER', 'ADMIN']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
