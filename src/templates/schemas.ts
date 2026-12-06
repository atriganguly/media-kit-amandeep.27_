// Per-template extension data (`templateData.<id>` in kit.data.json). Each template that needs
// extra fields declares an interface in its own folder and lists it here, so the typed import in
// App.tsx still fails the build on a typo. Templates without extras are simply absent.
import type { BoldData } from './bold/schema.ts';
import type { CleanData } from './clean/schema.ts';

export interface TemplateDataMap {
  bold?: BoldData;
  clean?: CleanData;
}
