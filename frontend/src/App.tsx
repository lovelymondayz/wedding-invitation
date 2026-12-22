import { FC } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { HomePage } from './pages/HomePage';
import { LandingPage, InvitePage } from './pages/LandingPage';
import { LoginPage } from './pages/admin/LoginPage';
import { SuperAdminDashboard } from './pages/admin/SuperAdminDashboard';
import { AdminLayout } from './components/admin/AdminLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Overview, GuestManagement, RSVPPage, WishesManagement, GalleryManagement, MusicManagement, SchedulePage, LoveStoryPage, GiftPage, SettingsPage } from './components/admin/AdminPages';
import NotFound from './pages/NotFound'

const AdminRoutes: FC = () => {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/guests" element={<GuestManagement />} />
        <Route path="/rsvps" element={<RSVPPage />} />
        <Route path="/wishes" element={<WishesManagement />} />
        <Route path="/gallery" element={<GalleryManagement />} />
        <Route path="/music" element={<MusicManagement />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/love-story" element={<LoveStoryPage />} />
        <Route path="/gift" element={<GiftPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </AdminLayout>
  );
};

const App: FC = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-center" toastOptions={{ duration: 3000, style: { background: 'var(--color-surface)', color: 'var(--color-text)', border: '1px solid var(--color-border)' } }} />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/dashboard" element={<SuperAdminDashboard />} />
        <Route path="/admin/:coupleSlug/*" element={<AdminRoutes />} />
        <Route path="/:coupleSlug/invite/:guestSlug" element={<InvitePage />} />
        <Route path="/:coupleSlug" element={<LandingPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
