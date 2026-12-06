import type { RateVisibilityState } from '../hooks/useRateVisibility';
import type { MediaKitData, NicheVertical, NicheVerticalId } from '../types/mediaKit';

/** Everything a template layout needs. State lives in KitView so all templates share it. */
export interface LayoutProps {
  kitData: MediaKitData;
  /** `kitData.meta` with `liveUrl` resolved against the deployed site URL. */
  liveMeta: MediaKitData['meta'];
  siteUrl: string;
  activeVertical: NicheVerticalId;
  activeVerticalInfo?: NicheVertical;
  onSelectVertical: (id: NicheVerticalId) => void;
  isCustomView: boolean;
  rateVisibility: RateVisibilityState;
  selectedPackageId: string;
  selectedUsageId: string;
  selectedExclusivityId: string;
  onSelectPackage: (id: string) => void;
  onSelectUsage: (id: string) => void;
  onSelectExclusivity: (id: string) => void;
  /** Present only when the admin editor is enabled. */
  onAdmin?: () => void;
}
