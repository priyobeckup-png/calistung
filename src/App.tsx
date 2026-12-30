import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/home/HomePage';
import { BelajarPage } from './pages/learning/BelajarPage';
import { MembacaPage } from './pages/reading/MembacaPage';
import { MenulisPage } from './pages/writing/MenulisPage';
import { BerhitungPage } from './pages/counting/BerhitungPage';
import { GamePage } from './pages/games/GamePage';
import { KuisPage } from './pages/quiz/KuisPage';
import { TokoPage } from './pages/shop/TokoPage';
import { ProductDetailPage } from './pages/shop/ProductDetailPage';
import { MasukPage } from './pages/auth/MasukPage';
import { DaftarPage } from './pages/auth/DaftarPage';
import { OrangTuaPage } from './pages/parent/OrangTuaPage';
import { AdminPage } from './pages/admin/AdminPage';
import { LegalPage } from './pages/legal/LegalPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/belajar" element={<BelajarPage />} />
            <Route path="/membaca" element={<MembacaPage />} />
            <Route path="/menulis" element={<MenulisPage />} />
            <Route path="/berhitung" element={<BerhitungPage />} />
            <Route path="/game" element={<GamePage />} />
            <Route path="/kuis" element={<KuisPage />} />
            <Route path="/toko" element={<TokoPage />} />
            <Route path="/toko/:slug" element={<ProductDetailPage />} />
            <Route path="/masuk" element={<MasukPage />} />
            <Route path="/daftar" element={<DaftarPage />} />
            <Route path="/orang-tua" element={<OrangTuaPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/privasi" element={<LegalPage type="privasi" />} />
            <Route path="/syarat" element={<LegalPage type="syarat" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Layout>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
