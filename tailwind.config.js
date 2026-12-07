/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    // Print is ~690px wide on A4, which would otherwise render the mobile layout.
    // Treating `print` as "wide enough" for sm/md/lg gives the PDF the desktop grid.
    screens: {
      sm: { raw: '(min-width: 640px), print' },
      md: { raw: '(min-width: 768px), print' },
      lg: { raw: '(min-width: 1024px), print' },
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        ink: {
          primary: 'var(--ink-primary)',
          secondary: 'var(--ink-secondary)',
        },
        hairline: 'var(--border-hairline)',
        bronze: 'var(--accent-bronze)',
        contrast: 'var(--accent-contrast)',
        // Wine palette roles (src/templates/palettes.css). Hex vars: use color-mix() for alpha, not /50.
        wine: {
          DEFAULT: 'var(--wine)',
          deep: 'var(--wine-deep)',
          mid: 'var(--wine-mid)',
          accent: 'var(--accent-wine)',
        },
        blush: 'var(--blush)',
        cream: 'var(--cream)',
        'ink-wine': {
          DEFAULT: 'var(--ink-wine)',
          soft: 'var(--ink-wine-soft)',
        },
        'on-wine': {
          DEFAULT: 'var(--on-wine)',
          soft: 'var(--on-wine-soft)',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)'],
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
        display: ['var(--font-display)'],
        script: ['var(--font-script)'],
        numeric: ['var(--font-numeric)'],
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        reveal: 'var(--reveal-ease)',
      },
      maxWidth: {
        a4: '182mm',
      },
    },
  },
  plugins: [],
};
