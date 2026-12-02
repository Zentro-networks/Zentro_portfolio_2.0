import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Download,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  Share2,
  WifiOff,
  X,
} from 'lucide-react';
import { ZentroLogo } from '@zentro/ui';
import { trackEvent } from '../lib/api';

export interface PublicLayoutProps {
  bootstrap: any;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ bootstrap }) => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);

  // PWA Installation Experience State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPwaBanner, setShowPwaBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);

  const settings = bootstrap?.settings || {};
  const company = settings.company_info || {};
  const nav = settings.navigation_menu?.items || [];
  const footer = settings.footer_config || {};
  const pwa = settings.pwa_settings || {};
  const customPages = bootstrap?.customPages || [];

  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
    trackEvent('page_view', location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
    setIsInstalled(standalone);
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(ua));

    const dismissedUntil = Number(localStorage.getItem('zentro_pwa_dismissed_until') || 0);
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!standalone && Date.now() > dismissedUntil && pwa.promptEnabled !== false) {
        setShowPwaBanner(true);
      }
    };
    window.addEventListener('beforeinstallprompt', handler);

    // Also show iOS / informational prompt after configurable delay if not dismissed
    let timer: any;
    if (!standalone && Date.now() > dismissedUntil && pwa.promptEnabled !== false) {
      timer = setTimeout(() => {
        if (/iphone|ipad|ipod/.test(ua)) setShowPwaBanner(true);
      }, Number(pwa.promptDelayMs || 2500));
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', handler);
      clearTimeout(timer);
    };
  }, [pwa.promptDelayMs, pwa.promptEnabled]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        trackEvent('pwa_install', location.pathname);
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      setShowPwaBanner(false);
    }
  };

  const handleDismissPwa = () => {
    const days = Number(pwa.cooldownDays || 7);
    localStorage.setItem('zentro_pwa_dismissed_until', String(Date.now() + days * 86400000));
    setShowPwaBanner(false);
  };

  const headerCustomPages = customPages.filter((p: any) => p.nav_placement === 'header');

  return (
    <div className="min-h-screen flex flex-col bg-[#040C0D] text-[#172524]">
      {isOffline && (
        <div className="bg-[#904D00] text-white text-xs font-medium py-2 px-4 text-center flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{pwa.offlineMessage || 'You are offline. Cached ZENTRO portfolio views remain accessible.'}</span>
        </div>
      )}

      {/* Sticky Glassmorphism Header — Public site NEVER exposes Admin login */}
      <header className="sticky top-0 z-40 zentro-glass border-b border-[#00A99D]/20">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center shrink-0 py-1" aria-label="ZENTRO NETWORKS Home">
            <ZentroLogo placement="desktop-nav" theme="dark" size="header-responsive" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {nav.map((item: any) =>
              item.type === 'mega' ? (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => setMegaOpen(true)}
                  onMouseLeave={() => setMegaOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setMegaOpen((v) => !v)}
                    className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname.startsWith('/products')
                        ? 'text-[#00A99D] bg-white/5'
                        : 'text-white/85 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {megaOpen && (
                    <div className="absolute left-0 top-full pt-2 w-72 z-50">
                      <div className="rounded-xl bg-[#071415] border border-[#00A99D]/25 shadow-2xl p-2 space-y-1">
                        {(item.children || []).map((child: any) => (
                          <Link
                            key={child.path}
                            to={child.path}
                            className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-white/90 hover:bg-[#087F7B]/20 hover:text-[#95F2ED]"
                          >
                            <span>{child.label}</span>
                            {child.badge && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#003735] text-[#95F2ED]">
                                {child.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : item.type === 'cta' ? (
                <Link
                  key={item.id}
                  to={item.path}
                  className="ml-2 px-4 py-2 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-sm font-semibold transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'text-[#00A99D] bg-white/5'
                      : 'text-white/85 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
            {headerCustomPages.map((cp: any) => (
              <Link
                key={cp.id}
                to={`/p/${cp.slug}`}
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-white/85 hover:text-white hover:bg-white/5"
              >
                {cp.title}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/search"
              aria-label="Search portfolio"
              className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            >
              <Search className="w-4 h-4" />
            </Link>
            {!isInstalled && (deferredPrompt || isIos) && (
              <button
                type="button"
                onClick={() => (deferredPrompt ? handleInstallClick() : setShowPwaBanner(true))}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#00A99D]/40 text-[#95F2ED] hover:bg-[#087F7B]/20 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Install App
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#00A99D]/20 bg-[#040C0D] px-4 py-4 space-y-1">
            {nav.map((item: any) => (
              <div key={item.id}>
                <Link
                  to={item.path}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/5"
                >
                  {item.label}
                </Link>
                {item.children && (
                  <div className="pl-4 space-y-1">
                    {item.children.map((c: any) => (
                      <Link
                        key={c.path}
                        to={c.path}
                        className="block px-3 py-1.5 text-xs text-[#9FAEAD] hover:text-white"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Branded PWA Install Banner */}
      {showPwaBanner && !isInstalled && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 rounded-2xl bg-[#071415] border border-[#00A99D]/40 shadow-2xl p-4 text-white">
          <div className="flex items-start gap-3">
            <ZentroLogo placement="pwa-badge" size="sm" />
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold">{pwa.headline || 'Install ZENTRO NETWORKS'}</h3>
              <p className="text-xs text-[#9FAEAD] mt-0.5">
                {isIos
                  ? 'Tap Share and select "Add to Home Screen" for full-screen app access.'
                  : pwa.body || 'Install for offline access and instant launch.'}
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {deferredPrompt && (
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="px-3 py-1.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {pwa.installButtonText || 'Install App'}
                  </button>
                )}
                {isIos && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0E1D1E] text-[11px] text-[#95F2ED]">
                    <Share2 className="w-3 h-3" /> Share → Add to Home Screen
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleDismissPwa}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-white/80 hover:bg-white/5"
                >
                  {pwa.continueButtonText || 'Continue to Website'}
                </button>
              </div>
            </div>
            <button type="button" onClick={handleDismissPwa} aria-label="Dismiss install prompt" className="text-white/50 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Global Footer */}
      <footer className="bg-[#040C0D] text-white border-t border-[#00A99D]/20">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <ZentroLogo placement="footer" theme="dark" size="md" />
            <p className="text-sm text-[#9FAEAD]">{footer.tagline || 'Connect. Create. Conquer.'}</p>
            <div className="space-y-2 text-xs text-[#9FAEAD]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#00A99D]" />
                <a href={`mailto:${company.contact?.email || 'zentronetworks@gmail.com'}`} className="hover:text-white">
                  {company.contact?.email || 'zentronetworks@gmail.com'}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#00A99D]" />
                <a href="tel:+916381337271" className="hover:text-white">
                  {company.contact?.phone || '+91 63813 37271'}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#00A99D]" />
                <span>{company.contact?.location || 'Tamil Nadu, India'}</span>
              </div>
            </div>
          </div>

          {(footer.columns || []).map((col: any) => (
            <div key={col.title} className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#00A99D]">{col.title}</h4>
              <ul className="space-y-2">
                {(col.links || []).map((lnk: any) => (
                  <li key={lnk.path}>
                    <Link to={lnk.path} className="text-sm text-[#9FAEAD] hover:text-white transition-colors">
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-[#778581]">
          {footer.copyright || '© 2026 ZENTRO NETWORKS. All rights reserved.'}
        </div>
      </footer>
    </div>
  );
};
