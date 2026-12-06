import { createContext, useContext, type ReactNode } from 'react';
import { editorialCopy } from './editorial/copy';
import { editorialMeta } from './editorial/meta';
import type { TemplateCopy } from './types';

export interface TemplateRuntime {
  copy: TemplateCopy;
  qr: { fg: string; bg: string };
}

const TemplateContext = createContext<TemplateRuntime>({ copy: editorialCopy, qr: editorialMeta.qr });

export function TemplateProvider({ value, children }: { value: TemplateRuntime; children: ReactNode }) {
  return <TemplateContext.Provider value={value}>{children}</TemplateContext.Provider>;
}

export function useTemplate(): TemplateRuntime {
  return useContext(TemplateContext);
}

export function useTemplateCopy(): TemplateCopy {
  return useContext(TemplateContext).copy;
}
