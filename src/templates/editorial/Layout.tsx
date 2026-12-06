import { AudienceIntelligence } from '../../components/AudienceIntelligence';
import { BookingFooter } from '../../components/BookingFooter';
import { BrandPartnersGrid } from '../../components/BrandPartnersGrid';
import { CollaborationRates } from '../../components/CollaborationRates';
import { EditorialHero } from '../../components/EditorialHero';
import { FormatPerformance } from '../../components/FormatPerformance';
import { TopUtilityBar } from '../../components/TopUtilityBar';
import { VerticalShowcase } from '../../components/VerticalShowcase';
import { downloadVCard } from '../../utils/vcard';
import type { LayoutProps } from '../layout';
import { AdminLink, DemoRibbon, PrintFooter, SkipLink } from '../shared';

/** The original design: hero first, five numbered sections, booking footer. */
export function EditorialLayout(props: LayoutProps) {
  const { kitData, liveMeta, siteUrl, activeVertical, activeVerticalInfo, rateVisibility } = props;
  return (
    <div className="min-h-screen bg-canvas text-ink-primary">
      <SkipLink />
      <DemoRibbon show={kitData.meta.demoMode} />
      <TopUtilityBar
        creatorHandle={kitData.creator.handle}
        verticals={kitData.verticals}
        activeVertical={activeVertical}
        onSelectVertical={props.onSelectVertical}
        onDownloadVCard={() => downloadVCard({ ...kitData, meta: liveMeta })}
        isCustomView={props.isCustomView}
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

        <VerticalShowcase caseStudies={kitData.caseStudies} activeVertical={activeVertical} />

        <BrandPartnersGrid partners={kitData.brandPartners} activeVertical={activeVertical} />

        <CollaborationRates
          pricing={kitData.pricing}
          isVisible={rateVisibility.isVisible}
          isLoading={rateVisibility.isLoading}
          visibilitySource={rateVisibility.source}
          activeVertical={activeVertical}
          bookingEmail={kitData.contact.bookingEmail}
          creatorName={kitData.creator.fullName}
          selectedPackageId={props.selectedPackageId}
          selectedUsageId={props.selectedUsageId}
          selectedExclusivityId={props.selectedExclusivityId}
          onSelectPackage={props.onSelectPackage}
          onSelectUsage={props.onSelectUsage}
          onSelectExclusivity={props.onSelectExclusivity}
        />

        <BookingFooter contact={kitData.contact} meta={liveMeta} creator={kitData.creator} />

        <PrintFooter siteUrl={siteUrl} lastUpdated={kitData.meta.lastUpdated} />
        <AdminLink onAdmin={props.onAdmin} />
      </main>
    </div>
  );
}
