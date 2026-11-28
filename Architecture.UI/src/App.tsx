import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { Layout } from './components/Layout';
import { AdminPage } from './pages/AdminPage';
import { BuildingDetailPage } from './pages/BuildingDetailPage';
import { BuildingsPage } from './pages/BuildingsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { StyleDetailPage } from './pages/StyleDetailPage';
import { StylesPage } from './pages/StylesPage';
import { ToastProvider } from './ui/ToastContext';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="buildings" element={<BuildingsPage />} />
              <Route path="buildings/:id" element={<BuildingDetailPage />} />
              <Route path="styles" element={<StylesPage />} />
              <Route path="styles/:id" element={<StyleDetailPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="activity" element={<ProfilePage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
