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
import { AdminLink, DemoRibbon, FeatureStrip, NoticeBanner, PrintFooter, SkipLink } from '../shared';
import { cleanDefaults } from './schema';

/** Audience and brands first, then work, content and rates, with a quiet intro strip. */
export function CleanLayout(props: LayoutProps) {
  const { kitData, liveMeta, siteUrl, activeVertical, activeVerticalInfo, rateVisibility } = props;
  const extra = kitData.templateData?.clean ?? cleanDefaults;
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
        <NoticeBanner text={extra.availability} />
        <EditorialHero
          meta={kitData.meta}
          creator={kitData.creator}
          headlineMetrics={kitData.headlineMetrics}
          activeVerticalInfo={activeVerticalInfo}
        />

        <FeatureStrip items={extra.values} />

        <AudienceIntelligence audience={kitData.audience} />

        <BrandPartnersGrid partners={kitData.brandPartners} activeVertical={activeVertical} />

        <VerticalShowcase caseStudies={kitData.caseStudies} activeVertical={activeVertical} />

        <FormatPerformance formats={kitData.formatPerformance} />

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
