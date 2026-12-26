/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { MobileDrawer } from './components/MobileDrawer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { ShowroomPage } from './pages/ShowroomPage';
import { CorporatePage } from './pages/CorporatePage';
import { ProductsPage } from './pages/ProductsPage';
import { MachinesPage } from './pages/MachinesPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { TrackingPage } from './pages/TrackingPage';
import { ContactPage } from './pages/ContactPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { CategoryDetailPage } from './pages/CategoryDetailPage';
import { B2BSolutionPage } from './pages/B2BSolutionPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { StudioPage } from './pages/StudioPage';
import { PortalPage } from './pages/PortalPage';
import { SERVICE_PAGE_MAP } from './data/servicePages';
import { CATEGORY_PAGE_MAP } from './data/categoryPages';
import { B2B_PAGE_MAP } from './data/b2bPages';
import { PROJECT_PAGE_MAP } from './data/projectPages';

function AppShell() {
  const { page, siteSettings } = useApp();
  const activeService = SERVICE_PAGE_MAP[page];
  const activeCategory = CATEGORY_PAGE_MAP[page];
  const activeB2B = B2B_PAGE_MAP[page];
  const activeProject = PROJECT_PAGE_MAP[page];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {siteSettings.showAnnouncement && siteSettings.announcement.trim() && (
        <div className="w-full bg-primary text-on-primary text-center px-4 py-1.5 text-label-sm font-medium">
          {siteSettings.announcement}
        </div>
      )}
      <Header />
      {page === 'home' && <ShowroomPage />}
      {page === 'corporate' && <CorporatePage />}
      {page === 'products' && <ProductsPage />}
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
      <Footer />
      {page !== 'studio' && <WhatsAppFab />}
      <CartDrawer />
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
