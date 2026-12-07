import type { Json } from './lib/jsonTree.ts';

/** An image added in the editor but not yet committed. */
export interface StagedImage {
  /** Sanitised, unique file name inside public/images/. */
  name: string;
  /** base64 without the data: prefix. */
  contentBase64: string;
  /** object/data URL for previews only. */
  previewUrl: string;
  size: number;
}

/** An image already in the repo's public/images/. */
export interface RemoteImage {
  name: string;
  size: number;
}

/** Props of the generic content editor (TreeEditor.tsx). */
export interface TreeEditorProps {
  doc: Json;
  onChange: (next: Json) => void;
  /** File names (remote + staged, minus pending deletes) selectable for image fields. */
  imageChoices: string[];
  /** Paths to leave out of the editor (e.g. the design id and other designs' extra fields). */
  isHidden?: (path: (string | number)[]) => boolean;
  /**
   * Example kits (e.g. the published kit and the designs' sample kits) used to shape a new
   * item when a list is empty, so "Add another" always adds the right kind of entry.
   */
  itemSamples?: Json[];
}

/** Props of the image manager (ImageManager.tsx). */
export interface ImageManagerProps {
  remote: RemoteImage[];
  staged: StagedImage[];
  pendingDeletes: string[];
  /** Number of places in the draft that reference this image. */
  usageCount: (name: string) => number;
  /** Validates + stages a file; resolves to an error message or null on success. */
  onAdd: (file: File) => Promise<string | null>;
  onStageDelete: (name: string) => void;
  onUndoDelete: (name: string) => void;
  onUnstage: (name: string) => void;
  /** Base URL used to preview remote images, e.g. './images/'. */
  remoteBase: string;
}
