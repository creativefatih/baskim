/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { SearchModal } from './components/SearchModal';
import { MobileDrawer } from './components/MobileDrawer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LiveNotificationCenter } from './components/portal/LiveNotificationCenter';
import { ShowroomPage } from './pages/ShowroomPage';
import { SERVICE_PAGE_MAP } from './data/servicePages';
import { CATEGORY_PAGE_MAP } from './data/categoryPages';
import { B2B_PAGE_MAP } from './data/b2bPages';
import { PROJECT_PAGE_MAP } from './data/projectPages';

const CorporatePage = lazy(() =>
  import('./pages/CorporatePage').then((m) => ({ default: m.CorporatePage }))
);
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const StorePage = lazy(() =>
  import('./pages/StorePage').then((m) => ({ default: m.StorePage }))
);
const MachinesPage = lazy(() =>
  import('./pages/MachinesPage').then((m) => ({ default: m.MachinesPage }))
);
const CalculatorPage = lazy(() =>
  import('./pages/CalculatorPage').then((m) => ({ default: m.CalculatorPage }))
);
const TrackingPage = lazy(() =>
  import('./pages/TrackingPage').then((m) => ({ default: m.TrackingPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const CategoryDetailPage = lazy(() =>
  import('./pages/CategoryDetailPage').then((m) => ({ default: m.CategoryDetailPage }))
);
const B2BSolutionPage = lazy(() =>
  import('./pages/B2BSolutionPage').then((m) => ({ default: m.B2BSolutionPage }))
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const StudioPage = lazy(() =>
  import('./pages/StudioPage').then((m) => ({ default: m.StudioPage }))
);
const PortalPage = lazy(() =>
  import('./pages/PortalPage').then((m) => ({ default: m.PortalPage }))
);

function RouteFallback() {
  return (
    <main className="flex-1 flex items-center justify-center py-24 px-4">
      <div className="flex flex-col items-center gap-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span className="w-8 h-8 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
        <span className="text-xs font-semibold tracking-wide">Yükleniyor...</span>
      </div>
    </main>
  );
}

function AppShell() {
  const { page, siteSettings, isAdmin, isStaff } = useApp();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    if (siteSettings.brandName?.trim()) {
      document.title = `${siteSettings.brandName.trim()} — Endüstriyel Baskı & Online Mağaza`;
    }
    if (siteSettings.metaDescription?.trim()) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', siteSettings.metaDescription.trim());
    }
  }, [siteSettings.brandName, siteSettings.metaDescription]);

  const activeService = SERVICE_PAGE_MAP[page];
  const activeCategory = CATEGORY_PAGE_MAP[page];
  const activeB2B = B2B_PAGE_MAP[page];
  const activeProject = PROJECT_PAGE_MAP[page];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {siteSettings.showAnnouncement && siteSettings.announcement.trim() && (
        <div className="w-full bg-primary text-on-primary text-center px-4 py-1.5 text-label-sm font-medium">
          {siteSettings.announcement}
        </div>
      )}
      <Header />
      <Suspense fallback={<RouteFallback />}>
        {page === 'home' && <ShowroomPage />}
        {page === 'corporate' && <CorporatePage />}
        {page === 'products' && <ProductsPage />}
        {page === 'store' && <StorePage />}
        {page === 'machines' && <MachinesPage />}
        {activeService && <ServiceDetailPage config={activeService} />}
        {activeCategory && <CategoryDetailPage config={activeCategory} />}
        {activeB2B && <B2BSolutionPage config={activeB2B} />}
        {activeProject && <ProjectDetailPage config={activeProject} />}
        {page === 'calculator' && <CalculatorPage />}
        {page === 'tracking' && <TrackingPage />}
        {page === 'studio' && <StudioPage />}
        {page === 'contact' && <ContactPage />}
        {page === 'portal' && <PortalPage />}
      </Suspense>
      <Footer />
      {page !== 'studio' && <WhatsAppFab />}
      <OfflineIndicator />
      {(isAdmin || isStaff) && <LiveNotificationCenter />}
      <CartDrawer />
      <CheckoutModal />
      <SearchModal />
      <MobileDrawer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
