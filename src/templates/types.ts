// Shared template contracts. Pure types: importable from Node (vite.config, scripts, tests)
// and from the browser bundle. Use `import type` only, so nothing here loads at runtime.
import type { MediaKitData } from '../types/mediaKit.ts';

/** Section headings and small labels a template owns (never creator content). */
export interface TemplateCopy {
  utilityLabel: string;
  hero: {
    updatedPrefix: string;
    pillarsHeading: string;
    portraitCaption: string;
    snapshotLabel: string;
  };
  audience: {
    eyebrow: string;
    title: string;
    blurb: string;
    genderHeading: string;
    ageHeading: string;
    geoHeading: string;
    citiesLabel: string;
    signalsHeading: string;
  };
  formats: { eyebrow: string; title: string; blurb: string };
  showcase: { eyebrow: string; title: string; countNoun: string; empty: string };
  partners: { eyebrow: string; title: string; blurb: string; empty: string };
  rates: {
    privateEyebrow: string;
    privateTitle: string;
    requestButton: string;
    eyebrow: string;
    title: string;
    unlockedBadge: string;
  };
  footer: { pressLabel: string; qrTitle: string; qrHint: string };
}

/** A string pattern that identifies a template's sample (demo) content. */
export interface LaunchMarker {
  pattern: RegExp;
  /** For CI logs. */
  message: string;
  /** Plain-language copy for the editor. */
  friendly: string;
}

export interface ExtensionReport {
  error: (message: string) => void;
  warn: (message: string) => void;
}

/** Pure, serialisable description of a template (no React, no CSS). */
export interface TemplateMeta {
  id: string;
  /** Shown to creators in the editor. */
  label: string;
  description: string;
  /** Who the design is made for, in a few plain words (shown in the editor's design picker). */
  niche: string;
  /**
   * Wine palette ids (src/templates/palettes.ts) this design offers. The first is the design's
   * default. Absent or empty: the design has no colour choice and `meta.palette` is ignored.
   */
  palettes?: string[];
  /** Page names of the printed/expanded kit, in order (for docs, the editor and PDF reports). */
  pages?: Array<{ id: string; label: string }>;
  /** <meta name="theme-color"> and favicon colours (palette designs use the palette instead). */
  themeColor: string;
  faviconBg: string;
  faviconFg: string;
  /** QR code colours; foreground must be much darker than background (checked in tests). */
  qr: { fg: string; bg: string };
  /** Four swatches for the picker card: canvas, surface, ink, accent. */
  swatch: [string, string, string, string];
  /** CSS font-family values for the picker card sample text. */
  fonts: { heading: string; body: string };
  /** Complete sample kit for this template (core + its own extension block). */
  demo: MediaKitData;
  /** Fully populated defaults for `templateData.<id>`; absent when the template has no extras. */
  extensionDefaults?: Record<string, unknown>;
  /** Plain-language labels for the keys inside `templateData.<id>`. */
  extensionLabels?: Record<string, string>;
  /** Checks `templateData.<id>`; only run while this template is active. */
  validateExtension?: (ext: unknown, report: ExtensionReport) => void;
  /** Extra sample-content patterns (on top of ones derived from `demo`). */
  markers: LaunchMarker[];
}
