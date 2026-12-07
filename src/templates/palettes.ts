// Shared wine palette system for the wine-family designs. Pure data: importable from Node
// and the browser (no React, no CSS). Every hex is derived from the wine shades chart
// (Claret, Bordeaux, Burgundy, Sangria, Merlot, Malbec, Ruby, Pinot Noir, Cabernet,
// Wine Dregs, Garnet, Shiraz, Salmon, Pale Pink), with small tonal tweaks for contrast.
// `src/templates/palettes.css` mirrors this file exactly (tests/palettes.test.ts checks it).
//
// Contrast contract (WCAG, enforced by tests/palettes.test.ts):
//   onWine     >= 4.5 on wine, wineDeep, wineMid
//   onWineSoft >= 4.5 on wineDeep and wine
//   ink        >= 7   on cream and blush
//   inkSoft    >= 4.5 on cream
//   accent     >= 3   on wineDeep and cream (large text, rules, charts, icons only)
//   wine       >= 7   on cream (wine may be used as body text on light)

export type PaletteRole =
  | 'wine' // primary brand colour; panels, headlines, text on light
  | 'wineDeep' // darkest page / panel background
  | 'wineMid' // card surface on dark
  | 'accent' // vivid highlight: large numbers, rules, chart marks, icons
  | 'blush' // pale tint: chips, soft panels on light
  | 'cream' // warm light canvas
  | 'ink' // body text on light
  | 'inkSoft' // secondary text on light
  | 'onWine' // text on dark
  | 'onWineSoft'; // secondary text on dark

export interface WinePalette {
  id: string;
  label: string;
  mood: string;
  roles: Record<PaletteRole, string>;
}

/** CSS custom property for each role, as written in palettes.css. */
export const PALETTE_CSS_VARS: Record<PaletteRole, string> = {
  wine: '--wine',
  wineDeep: '--wine-deep',
  wineMid: '--wine-mid',
  accent: '--accent-wine',
  blush: '--blush',
  cream: '--cream',
  ink: '--ink-wine',
  inkSoft: '--ink-wine-soft',
  onWine: '--on-wine',
  onWineSoft: '--on-wine-soft',
};

export const PALETTE_ROLES = Object.keys(PALETTE_CSS_VARS) as PaletteRole[];

export const DEFAULT_PALETTE_ID = 'claret';

export const WINE_PALETTES: WinePalette[] = [
  {
    id: 'claret',
    label: 'Claret & Cream',
    mood: 'Polished maroon on warm white with a ruby spark. Confident, strategic, timeless.',
    roles: {
      wine: '#7F1734', // Claret
      wineDeep: '#4C0013', // Bordeaux
      wineMid: '#651029',
      accent: '#E0115F', // Ruby
      blush: '#FADADD', // Pale Pink
      cream: '#FBF6F1',
      ink: '#2A0A12',
      inkSoft: '#6E4A53',
      onWine: '#FFF8F5',
      onWineSoft: '#F2C9D2',
    },
  },
  {
    id: 'bordeaux-noir',
    label: 'Bordeaux Noir',
    mood: 'Near-black wine, ivory and a Shiraz rose glow. Nocturnal, luxe, after-dark glamour.',
    roles: {
      wine: '#4C0013', // Bordeaux
      wineDeep: '#1C0409',
      wineMid: '#2E0A12',
      accent: '#D24D5E', // Shiraz, lifted
      blush: '#F2DADB',
      cream: '#F7F1E8',
      ink: '#1A0609',
      inkSoft: '#5E464A',
      onWine: '#F8EEE6',
      onWineSoft: '#D9BCBF',
    },
  },
  {
    id: 'burgundy-rouge',
    label: 'Burgundy Rouge',
    mood: 'Sangria red on parchment cream with a crimson flash. Bold, editorial, fashion-week.',
    roles: {
      wine: '#92000A', // Sangria
      wineDeep: '#5C0008',
      wineMid: '#760A12',
      accent: '#E5243B',
      blush: '#F9DCD6',
      cream: '#F6EEE5',
      ink: '#2B0A0A',
      inkSoft: '#6B4744',
      onWine: '#FFF5EC',
      onWineSoft: '#F4CBC2',
    },
  },
  {
    id: 'merlot-rose',
    label: 'Merlot Rosé',
    mood: 'Soft Merlot with salmon coral and rosé cream. Warm, sunlit, approachable.',
    roles: {
      wine: '#7F171F', // Merlot
      wineDeep: '#3F0A0E',
      wineMid: '#5A1218',
      accent: '#DD5F4B', // Salmon, deepened
      blush: '#FCE1D9',
      cream: '#FDF4EE',
      ink: '#2E0B0F',
      inkSoft: '#6F4B4A',
      onWine: '#FFF6F0',
      onWineSoft: '#F6CFC6',
    },
  },
  {
    id: 'malbec-ruby',
    label: 'Malbec Ruby',
    mood: 'Saturated Malbec magenta with a hot ruby pop. Vivid, playful, high-energy.',
    roles: {
      wine: '#9B0047', // Malbec
      wineDeep: '#4A0024',
      wineMid: '#690035',
      accent: '#F23F7F', // Ruby, brightened
      blush: '#FBDAE7',
      cream: '#FDF5F7',
      ink: '#2A0617',
      inkSoft: '#6C4558',
      onWine: '#FFF5F9',
      onWineSoft: '#F7C9DC',
    },
  },
  {
    id: 'pinot-mauve',
    label: 'Pinot Noir Mauve',
    mood: 'Dusky Pinot Noir and Wine Dregs with Cabernet mauve. Quiet, romantic, slow-living.',
    roles: {
      wine: '#653642', // Pinot Noir
      wineDeep: '#2E1820',
      wineMid: '#45252F',
      accent: '#B07080', // Cabernet, lifted
      blush: '#EEDDE2',
      cream: '#F8F3F1',
      ink: '#24141A',
      inkSoft: '#62505A',
      onWine: '#FBF4F4',
      onWineSoft: '#E4CDD4',
    },
  },
  {
    id: 'garnet-blush',
    label: 'Garnet Blush',
    mood: 'Garnet red softened by Pale Pink and a rose accent. Feminine, fresh, romantic.',
    roles: {
      wine: '#830E0D', // Garnet
      wineDeep: '#420707',
      wineMid: '#5E0C0B',
      accent: '#DB5A7E',
      blush: '#FADADD', // Pale Pink
      cream: '#FDF3F1',
      ink: '#2C0807',
      inkSoft: '#6E4846',
      onWine: '#FFF6F3',
      onWineSoft: '#F5CACB',
    },
  },
];

export function hasPalette(id: unknown): id is string {
  return typeof id === 'string' && WINE_PALETTES.some((p) => p.id === id);
}

/** The palette for `id`, or the default when `id` is missing or unknown. */
export function getPalette(id?: unknown): WinePalette {
  return WINE_PALETTES.find((p) => p.id === id) ?? WINE_PALETTES.find((p) => p.id === DEFAULT_PALETTE_ID)!;
}

/** Four representative colours for a picker swatch: deep, brand, accent, canvas. */
export function paletteSwatch(p: WinePalette): [string, string, string, string] {
  return [p.roles.wineDeep, p.roles.wine, p.roles.accent, p.roles.cream];
}
