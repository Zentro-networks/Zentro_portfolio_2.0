import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { fetchPublicBootstrap } from './lib/api';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { DemoTheatrePage } from './pages/DemoTheatrePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ContactPage } from './pages/ContactPage';
import {
  AboutPage,
  ArchitecturePage,
  DynamicCustomPage,
  ExpertisePage,
  LegalPage,
  NotFoundPage,
  OfflinePage,
  SearchPage,
  ServiceDetailPage,
  ServicesPage,
} from './pages/OtherPages';
import { ZentroLogo } from '@zentro/ui';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

function PublicRoutes() {
  const { data: bootstrap, isLoading } = useQuery({
    queryKey: ['public-bootstrap'],
    queryFn: fetchPublicBootstrap,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#040C0D] text-white flex flex-col items-center justify-center gap-4">
        <ZentroLogo placement="loading" size="lg" animated="orbital" />
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#00A99D]">
          Loading ZENTRO NETWORKS 2.0...
        </p>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<PublicLayout bootstrap={bootstrap} />}>
        <Route index element={<HomePage bootstrap={bootstrap} />} />
        <Route path="about" element={<AboutPage bootstrap={bootstrap} />} />
        <Route path="services" element={<ServicesPage bootstrap={bootstrap} />} />
        <Route path="services/:slug" element={<ServiceDetailPage bootstrap={bootstrap} />} />
        <Route path="products" element={<ProductsPage bootstrap={bootstrap} />} />
        <Route path="products/:slug" element={<ProductDetailPage bootstrap={bootstrap} />} />
        <Route path="demo-theatre" element={<DemoTheatrePage bootstrap={bootstrap} />} />
        <Route path="architecture" element={<ArchitecturePage bootstrap={bootstrap} />} />
        <Route path="projects" element={<ProjectsPage bootstrap={bootstrap} />} />
        <Route path="projects/:slug" element={<ProjectDetailPage bootstrap={bootstrap} />} />
        <Route path="expertise" element={<ExpertisePage bootstrap={bootstrap} />} />
        <Route path="team" element={<Navigate to="/expertise" replace />} />
        <Route path="contact" element={<ContactPage bootstrap={bootstrap} />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="privacy-policy" element={<LegalPage bootstrap={bootstrap} docKey="privacyPolicy" />} />
        <Route path="terms" element={<LegalPage bootstrap={bootstrap} docKey="terms" />} />
        <Route path="offline" element={<OfflinePage />} />
        <Route path="p/:slug" element={<DynamicCustomPage bootstrap={bootstrap} />} />
        <Route path=":slug" element={<DynamicCustomPage bootstrap={bootstrap} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = 'auto';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    htmlEl.scrollTop = 0;
    document.body.scrollTop = 0;
    const raf = requestAnimationFrame(() => {
      htmlEl.scrollTop = 0;
      htmlEl.style.scrollBehavior = prevBehavior;
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollToTop />
        <PublicRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
