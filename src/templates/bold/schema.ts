/** Extra fields of the Bold design, stored under `templateData.bold`. */
export interface BoldData {
  /** Small line above the creator name's section, e.g. what they make. */
  heroKicker: string;
  /** One-line availability notice at the top. Hidden when empty. */
  bannerText: string;
  /** Up to six short highlights. Hidden when all are empty. */
  highlights: Array<{ title: string; text: string }>;
}

/** Empty on purpose: switching to Bold never invents claims for a real creator. */
export const boldDefaults: BoldData = {
  heroKicker: '',
  bannerText: '',
  highlights: [{ title: '', text: '' }],
};
