import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MainDashboard } from './components/dashboard/MainDashboard';
import { ServiceCatalogView } from './components/services/ServiceCatalogView';
import { ServiceRequestWizard } from './components/services/ServiceRequestWizard';
import { ServiceDeskView } from './components/services/ServiceDeskView';
import { RequestDetailModal } from './components/services/RequestDetailModal';
import { AntreanVerifikasiTUView } from './components/letters/AntreanVerifikasiTUView';
import { InboxPersetujuanView } from './components/letters/InboxPersetujuanView';
import { PersuratanView } from './components/letters/PersuratanView';
import { LetterTemplateManager } from './components/letters/LetterTemplateManager';
import { DigitalArchiveView } from './components/archive/DigitalArchiveView';
import { ReportsView } from './components/reports/ReportsView';
import { MasterDataView } from './components/admin/MasterDataView';
import { AuditLogView } from './components/admin/AuditLogView';
import { DocumentVerificationModal } from './components/verification/DocumentVerificationModal';
import { DockerDocsModal } from './components/infrastructure/DockerDocsModal';
import { LandingPage } from './components/landing/LandingPage';
import { FirebaseErrorBoundary } from './components/common/FirebaseErrorBoundary';

const AppContent: React.FC = () => {
  const { 
    isLoggedIn,
    activeNavTab, 
    selectedRequestId, 
    setSelectedRequestId, 
    openVerificationModal, 
    setOpenVerificationModal,
    openVerificationWithToken,
    openDockerDocsModal,
    setOpenDockerDocsModal
  } = useApp();

  const [wizardPreselectedService, setWizardPreselectedService] = useState<string | undefined>(undefined);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Auto-detect QR Code scan or verification link in URL query params
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const verifyToken = searchParams.get('verify') || searchParams.get('token');
      if (verifyToken) {
        openVerificationWithToken(verifyToken);
      }
    } catch {
      // Ignore url errors
    }
  }, []);

  // If user is not yet logged in, show the Landing / Entrance Page!
  if (!isLoggedIn) {
    return (
      <>
        <LandingPage />
        {selectedRequestId && (
          <RequestDetailModal 
            requestId={selectedRequestId} 
            onClose={() => setSelectedRequestId(null)} 
          />
        )}
        {openVerificationModal && (
          <DocumentVerificationModal 
            onClose={() => setOpenVerificationModal(false)} 
          />
        )}
        {openDockerDocsModal && (
          <DockerDocsModal 
            onClose={() => setOpenDockerDocsModal(false)} 
          />
        )}
      </>
    );
  }

  const renderActiveView = () => {
    switch (activeNavTab) {
      case 'dashboard':
        return <MainDashboard />;
      case 'katalog-layanan':
        return (
          <ServiceCatalogView 
            onSelectService={(serviceId) => {
              setWizardPreselectedService(serviceId);
            }} 
          />
        );
      case 'pengajuan-baru':
        return <ServiceRequestWizard initialServiceId={wizardPreselectedService} />;
      case 'service-desk':
        return <ServiceDeskView />;
      case 'antrean-verifikasi':
        return <AntreanVerifikasiTUView />;
      case 'inbox-persetujuan':
        return <InboxPersetujuanView />;
      case 'persuratan':
        return <PersuratanView />;
      case 'template-surat':
        return <LetterTemplateManager />;
      case 'arsip-digital':
        return <DigitalArchiveView />;
      case 'laporan':
        return <ReportsView />;
      case 'master-data':
        return <MasterDataView />;
      case 'audit-log':
        return <AuditLogView />;
      default:
        return <MainDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

      {/* Main Container with Sidebar + Content */}
      <div className="flex-1 flex min-w-0">
        {/* Role-based Sidebar + Mobile Drawer & Bottom Nav */}
        <Sidebar
          mobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          onOpenMobile={() => setIsMobileMenuOpen(true)}
        />

        {/* Dynamic Main Workspace */}
        <main className="flex-1 min-w-0 overflow-y-auto p-3.5 sm:p-6 lg:p-8 pb-20 lg:pb-8">
          <div className="max-w-7xl mx-auto">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Detail Request Modal */}
      {selectedRequestId && (
        <RequestDetailModal 
          requestId={selectedRequestId} 
          onClose={() => setSelectedRequestId(null)} 
        />
      )}

      {/* Public Document QR & Token Verification Modal */}
      {openVerificationModal && (
        <DocumentVerificationModal 
          onClose={() => setOpenVerificationModal(false)} 
        />
      )}

      {/* Windows WSL2 & Docker Desktop Documentation Modal */}
      {openDockerDocsModal && (
        <DockerDocsModal 
          onClose={() => setOpenDockerDocsModal(false)} 
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <FirebaseErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </FirebaseErrorBoundary>
  );
}
