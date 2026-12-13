import type { Config } from 'tailwindcss';

// The green fill stays deep behind white labels. Foreground and focus
// colours use a lighter green on dark surfaces.
const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Structure
        primary: 'rgb(var(--color-heading) / <alpha-value>)',
        secondary: 'rgb(var(--color-muted) / <alpha-value>)',
        accent: '#73977B',

        // Theme-aware surfaces
        page: 'rgb(var(--color-page) / <alpha-value>)',
        'page-alt': 'rgb(var(--color-page-alt) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        sunken: 'rgb(var(--color-sunken) / <alpha-value>)',

        // Theme-aware text
        heading: 'rgb(var(--color-heading) / <alpha-value>)',
        body: 'rgb(var(--color-body) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        subtle: 'rgb(var(--color-subtle) / <alpha-value>)',

        // Theme-aware borders
        hairline: 'rgb(var(--color-hairline) / <alpha-value>)',
        'border-default': 'rgb(var(--color-border-default) / <alpha-value>)',
        'border-strong': 'rgb(var(--color-border-strong) / <alpha-value>)',

        // Earthy brand colours
        action: {
          DEFAULT: 'rgb(var(--color-action) / <alpha-value>)',
          hover: 'rgb(var(--color-action-hover) / <alpha-value>)',
          press: 'rgb(var(--color-action-press) / <alpha-value>)',
          soft: 'rgb(var(--color-action-soft) / <alpha-value>)',
        },

        navy: {
          900: '#0B1033',
          800: '#141A44',
          700: '#1D2255',
          600: '#2A3070',
        },

        indigo: {
          950: '#12102E',
          900: '#1E1B4B',
          800: '#2A2663',
          100: '#E4E3F1',
          50: '#F1F0F9',
        },

        slate: {
          700: '#314363',
          600: '#455A7F',
          400: '#8697B2',
          200: '#D3DAE5',
          100: '#E8ECF2',
          50: '#F4F6FA',
        },

        cream: {
          100: '#FAF7F5',
          200: '#F3EEEA',
          300: '#E9E2DC',
        },


        // Theme-aware financial status colours
        success: {
          DEFAULT: '#0EA765',
          text: 'rgb(var(--color-success-text) / <alpha-value>)',
          tint: 'rgb(var(--color-success-tint) / <alpha-value>)',
          soft: 'rgb(var(--color-success-soft) / <alpha-value>)',
        },

        warning: {
          DEFAULT: '#F3A111',
          text: 'rgb(var(--color-warning-text) / <alpha-value>)',
          tint: 'rgb(var(--color-warning-tint) / <alpha-value>)',
          soft: 'rgb(var(--color-warning-soft) / <alpha-value>)',
        },

        error: {
          DEFAULT: '#DC2334',
          text: 'rgb(var(--color-error-text) / <alpha-value>)',
          tint: 'rgb(var(--color-error-tint) / <alpha-value>)',
          soft: 'rgb(var(--color-error-soft) / <alpha-value>)',
        },

        info: {
          DEFAULT: 'rgb(var(--color-info-text) / <alpha-value>)',
          text: 'rgb(var(--color-info-text) / <alpha-value>)',
          tint: 'rgb(var(--color-info-tint) / <alpha-value>)',
          soft: 'rgb(var(--color-info-soft) / <alpha-value>)',
        },


        // Category icon tiles
        tint: {
          violet: 'rgb(var(--color-action-soft) / <alpha-value>)',
          green: 'rgb(var(--color-success-tint) / <alpha-value>)',
          red: 'rgb(var(--color-error-tint) / <alpha-value>)',
          mint: 'rgb(var(--color-info-tint) / <alpha-value>)',
          peach: 'rgb(var(--color-warning-tint) / <alpha-value>)',
        },

        // Chart colours
        chart: {
          1: '#528361',
          2: '#5B9DB1',
          3: '#C49A61',
          4: '#9985B5',
          5: '#78B7A0',
          6: '#C77D65',
          7: '#E76F85',
          grid: 'rgb(var(--color-chart-grid) / <alpha-value>)',
          track: 'rgb(var(--color-chart-track) / <alpha-value>)',
        },
      },

      textColor: {
        action: 'rgb(var(--color-action-ink) / <alpha-value>)',
      },
      ringColor: {
        action: 'rgb(var(--color-action-ink) / <alpha-value>)',
      },

      fontFamily: {
        // Fed by next/font/google, which self-hosts the face at build time.
        sans: ['var(--font-poppins)', 'Poppins', '-apple-system', 'Segoe UI', 'sans-serif'],
      },

      fontSize: {
        caption: ['11px', { lineHeight: '1.4', letterSpacing: '0.02em' }],
        'body-2': ['12px', { lineHeight: '1.5' }],
        'body-1': ['14px', { lineHeight: '1.5' }],
        h4: ['16px', { lineHeight: '1.4', fontWeight: '500' }],
        h3: ['20px', { lineHeight: '1.3', fontWeight: '600' }],
        h2: ['24px', { lineHeight: '1.25', fontWeight: '600' }],
        h1: ['32px', { lineHeight: '1.2', fontWeight: '700' }],
      },

      borderRadius: {
        control: '12px',
        card: '20px',
        panel: '24px',
        modal: '28px',
        pill: '999px',
      },

      boxShadow: {
        sm: '0 1px 3px rgba(32,41,35,.05)',
        md: '0 4px 16px rgba(32,41,35,.08)',
        xl: '0 20px 40px rgba(32,41,35,.14)',
        focus: '0 0 0 3px rgba(115,151,123,.45)',
      },

      transitionTimingFunction: {
        standard: 'cubic-bezier(.2,.6,.25,1)',
      },
      transitionDuration: {
        control: '140ms',
        surface: '220ms',
        overlay: '340ms',
        value: '520ms',
      },

      backgroundImage: {
        'sidebar-rail': 'linear-gradient(180deg,#285943,#193B2C)',
      },
      spacing: {
        sidebar: '248px',
        'sidebar-collapsed': '72px',
        topbar: '64px',
      },

      maxWidth: {
        app: '1280px',
        prose: '660px',
      },
    },
  },
  plugins: [],
};

export default config;
