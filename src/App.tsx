import { lazy, Suspense, useLayoutEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import rawData from './data/kit.data.json';
import { useRateVisibility } from './hooks/useRateVisibility';
import { TemplateProvider } from './templates/context';
import { getTemplateMeta, hasTemplate, kitColors, resolvePaletteId } from './templates/meta';
import { getTemplateRuntime } from './templates/registry';
import { ALL_VERTICALS, type MediaKitData, type NicheVerticalId } from './types/mediaKit';
import { defaultPackageId, packageIdAfterVerticalChange } from './utils/pricing';
import { resolveSiteUrl } from './utils/siteUrl';

// Typed assignment (not a cast) so tsc validates kit.data.json against MediaKitData.
const committedData: MediaKitData = rawData;

// Admin editor is a separate lazy chunk: visitors never download it.
const AdminHost = lazy(() => import('./admin/AdminHost'));
const adminEnabled = __ADMIN_KEY_HASH__ !== '';
const adminRequested = () =>
  adminEnabled && /^#\/?admin$/i.test(window.location.hash);

// `?preview=<design id>` shows that design's sample kit (used to review each design's PDF).
// `&palette=<palette id>` previews it in another of the design's colour palettes.
const previewData = (): MediaKitData | null => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('preview');
  if (!hasTemplate(id)) return null;
  const demo = getTemplateMeta(id).demo;
  const palette = params.get('palette');
  if (palette === null || resolvePaletteId(id, palette) !== palette) return demo;
  return { ...demo, meta: { ...demo.meta, palette } };
};

export function App() {
  const [draft, setDraft] = useState<MediaKitData | null>(null);
  const [adminOpen, setAdminOpen] = useState(adminRequested);
  const [preview] = useState(previewData);
  const data = draft ?? preview ?? committedData;
  return (
    <>
      {/* Its own boundary, so a broken kit never takes the editor down with it. */}
      <ErrorBoundary resetKey={data}>
        <KitView kitData={data} onAdmin={adminEnabled ? () => setAdminOpen(true) : undefined} />
      </ErrorBoundary>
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
  const [pickedPackageId, setSelectedPackageId] = useState<string>(() =>
    defaultPackageId(kitData.pricing.packages, ALL_VERTICALS)
  );
  const [pickedUsageId, setSelectedUsageId] = useState<string>(
    kitData.pricing.usageRightsMultipliers[0]?.id ?? ''
  );
  const [pickedExclusivityId, setSelectedExclusivityId] = useState<string>(
    kitData.pricing.exclusivityMultipliers[0]?.id ?? ''
  );

  // Ids can disappear when the content changes under us (editor preview, switching designs).
  // Fall back to the defaults instead of holding on to an id that no longer exists.
  const selectedPackageId = kitData.pricing.packages.some((p) => p.id === pickedPackageId)
    ? pickedPackageId
    : defaultPackageId(kitData.pricing.packages, activeVertical);
  const selectedUsageId = kitData.pricing.usageRightsMultipliers.some((o) => o.id === pickedUsageId)
    ? pickedUsageId
    : (kitData.pricing.usageRightsMultipliers[0]?.id ?? '');
  const selectedExclusivityId = kitData.pricing.exclusivityMultipliers.some(
    (o) => o.id === pickedExclusivityId
  )
    ? pickedExclusivityId
    : (kitData.pricing.exclusivityMultipliers[0]?.id ?? '');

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

  const templateId = getTemplateMeta(kitData.meta.template).id;
  const { Layout, copy } = getTemplateRuntime(templateId);
  const paletteId = resolvePaletteId(templateId, kitData.meta.palette);
  const { qr } = kitColors(templateId, paletteId);

  // Theme tokens are scoped to <html data-template> and <html data-palette>. The build stamps
  // both for first paint and the PDF; this keeps them in step with live edits.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.template = templateId;
    if (paletteId) root.dataset.palette = paletteId;
    else delete root.dataset.palette;
  }, [templateId, paletteId]);

  return (
    <TemplateProvider value={{ copy, qr }}>
      <Layout
        kitData={kitData}
        liveMeta={liveMeta}
        siteUrl={siteUrl}
        activeVertical={activeVertical}
        activeVerticalInfo={activeVerticalInfo}
        onSelectVertical={handleSelectVertical}
        isCustomView={isCustomView}
        rateVisibility={rateVisibility}
        selectedPackageId={selectedPackageId}
        selectedUsageId={selectedUsageId}
        selectedExclusivityId={selectedExclusivityId}
        onSelectPackage={setSelectedPackageId}
        onSelectUsage={setSelectedUsageId}
        onSelectExclusivity={setSelectedExclusivityId}
        onAdmin={onAdmin}
      />
    </TemplateProvider>
  );
}

export default App;
