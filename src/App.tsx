import { lazy, Suspense, useState } from 'react';
import { AudienceIntelligence } from './components/AudienceIntelligence';
import { BookingFooter } from './components/BookingFooter';
import { BrandPartnersGrid } from './components/BrandPartnersGrid';
import { CollaborationRates } from './components/CollaborationRates';
import { EditorialHero } from './components/EditorialHero';
import { FormatPerformance } from './components/FormatPerformance';
import { TopUtilityBar } from './components/TopUtilityBar';
import { VerticalShowcase } from './components/VerticalShowcase';
import rawData from './data/kit.data.json';
import { useRateVisibility } from './hooks/useRateVisibility';
import { ALL_VERTICALS, type MediaKitData, type NicheVerticalId } from './types/mediaKit';
import { defaultPackageId, packageIdAfterVerticalChange } from './utils/pricing';
import { resolveSiteUrl } from './utils/siteUrl';
import { downloadVCard } from './utils/vcard';

// Typed assignment (not a cast) so tsc validates kit.data.json against MediaKitData.
const committedData: MediaKitData = rawData;

// Admin editor is a separate lazy chunk: visitors never download it.
const AdminHost = lazy(() => import('./admin/AdminHost'));
const adminEnabled = __ADMIN_KEY_HASH__ !== '';
const adminRequested = () =>
  adminEnabled && /^#\/?admin$/i.test(window.location.hash);

export function App() {
  const [draft, setDraft] = useState<MediaKitData | null>(null);
  const [adminOpen, setAdminOpen] = useState(adminRequested);
  const data = draft ?? committedData;
  return (
    <>
      <KitView kitData={data} onAdmin={adminEnabled ? () => setAdminOpen(true) : undefined} />
      {adminOpen && (
        <Suspense fallback={null}>
          <AdminHost
            committed={committedData}
            onDraftChange={setDraft}
            onClose={() => {
              setAdminOpen(false);
              if (window.location.hash.toLowerCase().includes('admin')) {
                history.replaceState(null, '', window.location.pathname + window.location.search);
              }
            }}
          />
        </Suspense>
      )}
    </>
  );
}

function KitView({ kitData, onAdmin }: { kitData: MediaKitData; onAdmin?: () => void }) {
  const siteUrl = resolveSiteUrl(kitData.meta.liveUrl);
  const liveMeta: MediaKitData['meta'] = { ...kitData.meta, liveUrl: siteUrl };
  const [activeVertical, setActiveVertical] = useState<NicheVerticalId>(ALL_VERTICALS);
  const [selectedPackageId, setSelectedPackageId] = useState<string>(() =>
    defaultPackageId(kitData.pricing.packages, ALL_VERTICALS)
  );
  const [selectedUsageId, setSelectedUsageId] = useState<string>(
    kitData.pricing.usageRightsMultipliers[0]?.id ?? ''
  );
  const [selectedExclusivityId, setSelectedExclusivityId] = useState<string>(
    kitData.pricing.exclusivityMultipliers[0]?.id ?? ''
  );

  const handleSelectVertical = (verticalId: NicheVerticalId) => {
    if (verticalId === activeVertical) return;
    setSelectedPackageId((current) =>
      packageIdAfterVerticalChange(kitData.pricing.packages, current, activeVertical, verticalId)
    );
    setActiveVertical(verticalId);
  };

  const rateVisibility = useRateVisibility(
    kitData.pricing.defaultPublicVisible,
    kitData.pricing.remoteFlagUrl
  );

  const hasQuoteCustomization =
    selectedPackageId !== defaultPackageId(kitData.pricing.packages, activeVertical) ||
    selectedUsageId !== (kitData.pricing.usageRightsMultipliers[0]?.id ?? '') ||
    selectedExclusivityId !== (kitData.pricing.exclusivityMultipliers[0]?.id ?? '');

  const isCustomView =
    activeVertical !== ALL_VERTICALS ||
    rateVisibility.hasUrlOverride ||
    hasQuoteCustomization;

  // Undefined when kit.data.json defines no matching vertical (e.g. an empty verticals list).
  const activeVerticalInfo =
    kitData.verticals.find((v) => v.id === activeVertical) ??
    kitData.verticals.find((v) => v.id === ALL_VERTICALS);

  return (
    <div className="min-h-screen bg-canvas text-ink-primary">
      <a
        href="#main-content"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-ink-primary focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-canvas"
      >
        Skip to content
      </a>
      {kitData.meta.demoMode && (
        <div className="bg-bronze px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-white">
          Demo content &mdash; sample data, not a real creator
        </div>
      )}
      <TopUtilityBar
        creatorHandle={kitData.creator.handle}
        verticals={kitData.verticals}
        activeVertical={activeVertical}
        onSelectVertical={handleSelectVertical}
        onDownloadVCard={() => downloadVCard({ ...kitData, meta: liveMeta })}
        isCustomView={isCustomView}
        canonicalPdfPath={kitData.meta.canonicalPdfPath}
        pdfFileName={kitData.meta.pdfFileName}
        onExportCustomPdf={() => window.print()}
      />

      <main id="main-content" tabIndex={-1} className="focus:outline-none mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <EditorialHero
          meta={kitData.meta}
          creator={kitData.creator}
          headlineMetrics={kitData.headlineMetrics}
          activeVerticalInfo={activeVerticalInfo}
        />

        <AudienceIntelligence audience={kitData.audience} />

        <FormatPerformance formats={kitData.formatPerformance} />

        <VerticalShowcase
          caseStudies={kitData.caseStudies}
          activeVertical={activeVertical}
        />

        <BrandPartnersGrid
          partners={kitData.brandPartners}
          activeVertical={activeVertical}
        />

        <CollaborationRates
          pricing={kitData.pricing}
          isVisible={rateVisibility.isVisible}
          isLoading={rateVisibility.isLoading}
          visibilitySource={rateVisibility.source}
          activeVertical={activeVertical}
          bookingEmail={kitData.contact.bookingEmail}
          creatorName={kitData.creator.fullName}
          selectedPackageId={selectedPackageId}
          selectedUsageId={selectedUsageId}
          selectedExclusivityId={selectedExclusivityId}
          onSelectPackage={setSelectedPackageId}
          onSelectUsage={setSelectedUsageId}
          onSelectExclusivity={setSelectedExclusivityId}
        />

        <BookingFooter
          contact={kitData.contact}
          meta={liveMeta}
          creator={kitData.creator}
        />

        <p className="print-only border-t border-hairline pt-3 text-center font-mono text-[9pt] text-ink-secondary">
          {siteUrl} &middot; Updated {kitData.meta.lastUpdated}
        </p>
        {onAdmin && (
          <p className="no-print pb-6 text-center">
            <button
              type="button"
              onClick={onAdmin}
              className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-secondary underline-offset-4 hover:underline"
            >
              Admin login
            </button>
          </p>
        )}
      </main>
    </div>
  );
}

export default App;
