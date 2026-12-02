import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { apiFetch, getToken } from './lib/api';
import { AdminLayout } from './components/AdminLayout';
import { FeedbackProvider } from './components/FeedbackContext';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { VisualBuilderPage } from './pages/VisualBuilderPage';
import { PagesWizardPage } from './pages/PagesWizardPage';
import { TemplateLibraryPage } from './pages/TemplateLibraryPage';
import { StudiosPage } from './pages/StudiosPage';
import { PreviewPublishingPage } from './pages/PreviewPublishingPage';
import { ProductsProjectsPage } from './pages/ProductsProjectsPage';
import { ContentMediaLogoPage } from './pages/ContentMediaLogoPage';
import { BusinessSecurityPage } from './pages/BusinessSecurityPage';
import { QuickEditPage } from './pages/QuickEditPage';
import { HelpCentrePage } from './pages/HelpCentrePage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 15_000, retry: 1 } },
});

function AdminRoutes() {
  const [user, setUser] = useState<any>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const tok = getToken();
    if (!tok) {
      setChecking(false);
      return;
    }
    apiFetch('/api/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-[#040C0D] text-white flex items-center justify-center font-mono text-xs">
        Verifying administrator session...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage onLogin={setUser} />} />
      <Route
        element={user ? <AdminLayout user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
      >
        <Route index element={<DashboardPage />} />
        <Route path="quick-edit" element={<QuickEditPage />} />
        <Route path="builder" element={<VisualBuilderPage />} />
        <Route path="pages" element={<PagesWizardPage />} />
        <Route path="templates" element={<TemplateLibraryPage />} />
        <Route path="studios" element={<StudiosPage />} />
        <Route path="preview" element={<PreviewPublishingPage mode="preview" />} />
        <Route path="publishing" element={<PreviewPublishingPage mode="publishing" />} />
        <Route path="products" element={<ProductsProjectsPage tab="products" />} />
        <Route path="theatre" element={<ProductsProjectsPage tab="theatre" />} />
        <Route path="projects" element={<ProductsProjectsPage tab="projects" />} />
        <Route path="cms" element={<ContentMediaLogoPage tab="cms" />} />
        <Route path="media" element={<ContentMediaLogoPage tab="media" />} />
        <Route path="brand-pwa" element={<ContentMediaLogoPage tab="brand-pwa" />} />
        <Route path="crm" element={<BusinessSecurityPage tab="crm" />} />
        <Route path="analytics" element={<BusinessSecurityPage tab="analytics" />} />
        <Route path="security" element={<BusinessSecurityPage tab="security" />} />
        <Route path="help" element={<HelpCentrePage />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}

function AdminScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.querySelectorAll('main').forEach((el) => {
      el.scrollTop = 0;
    });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <FeedbackProvider>
        <BrowserRouter>
          <AdminScrollToTop />
          <AdminRoutes />
        </BrowserRouter>
      </FeedbackProvider>
    </QueryClientProvider>
  );
}
