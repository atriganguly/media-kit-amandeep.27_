// Runtime side of the template registry (React layouts + copy). Pure metadata lives in
// ./meta.ts so Node scripts and tests can use it without loading React or CSS.
import type { ComponentType } from 'react';
import { boldCopy } from './bold/copy';
import { BoldLayout } from './bold/Layout';
import { cleanCopy } from './clean/copy';
import { CleanLayout } from './clean/Layout';
import { editorialCopy } from './editorial/copy';
import { EditorialLayout } from './editorial/Layout';
import { hearthCopy } from './hearth/copy';
import { HearthLayout } from './hearth/Layout';
import { kindredCopy } from './kindred/copy';
import { KindredLayout } from './kindred/Layout';
import { maisonCopy } from './maison/copy';
import { MaisonLayout } from './maison/Layout';
import type { LayoutProps } from './layout';
import { DEFAULT_TEMPLATE_ID } from './meta';
import type { TemplateCopy } from './types';

export interface TemplateRuntimeDef {
  Layout: ComponentType<LayoutProps>;
  copy: TemplateCopy;
}

const RUNTIME: Record<string, TemplateRuntimeDef> = {
  editorial: { Layout: EditorialLayout, copy: editorialCopy },
  bold: { Layout: BoldLayout, copy: boldCopy },
  clean: { Layout: CleanLayout, copy: cleanCopy },
  maison: { Layout: MaisonLayout, copy: maisonCopy },
  hearth: { Layout: HearthLayout, copy: hearthCopy },
  kindred: { Layout: KindredLayout, copy: kindredCopy },
};

/** Runtime parts for `id`, falling back to the default design for missing/unknown ids. */
export function getTemplateRuntime(id?: unknown): TemplateRuntimeDef {
  return (typeof id === 'string' && RUNTIME[id]) || RUNTIME[DEFAULT_TEMPLATE_ID];
}
