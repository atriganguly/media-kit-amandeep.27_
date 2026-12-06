/** Extra fields of the Clean design, stored under `templateData.clean`. */
export interface CleanData {
  /** One-line availability notice at the top. Hidden when empty. */
  availability: string;
  /** Up to six short values or promises. Hidden when all are empty. */
  values: Array<{ title: string; text: string }>;
}

/** Empty on purpose: switching to Clean never invents claims for a real creator. */
export const cleanDefaults: CleanData = {
  availability: '',
  values: [{ title: '', text: '' }],
};
