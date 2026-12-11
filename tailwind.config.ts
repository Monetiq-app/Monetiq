import type { Config } from 'tailwindcss';

/**
 * Tokens are ported verbatim from the Moniteq design system handoff
 * (`_ds/.../tokens/*.css`). Do not add a colour, radius, shadow or type size
 * that is not on this list without recording why — the handoff is the source
 * of truth for visual decisions.
 *
 * One deliberate deviation, carried from the brief: the brand sheet names sky
 * `#0284C7` as the accent, but the prototype barely uses it. Violet `#4F46E5`
 * is the real interactive colour, so `action` is violet and `accent` (sky) is
 * kept only for the rare places the sheet calls for it.
 */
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
          DEFAULT: '#285943',
          hover: '#214B38',
          press: '#193B2C',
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

        // Financial status colours
        success: {
          DEFAULT: '#0EA765',
          text: '#046A3E',
          tint: '#DFF4E8',
          soft: '#E8FBEF',
        },

        warning: {
          DEFAULT: '#F3A111',
          text: '#B45309',
          tint: '#FEF1E7',
          soft: '#FEF7EC',
        },

        error: {
          DEFAULT: '#DC2334',
          text: '#B91C2C',
          tint: '#FAE4E7',
          soft: '#FCECEE',
        },

        info: {
          DEFAULT: '#0F61C3',
          tint: '#F5EEFF',
          soft: '#F2FAFE',
        },

        // Category icon tiles
        tint: {
          violet: '#F5EEFF',
          green: '#DFF4E8',
          red: '#FAE4E7',
          mint: '#E8FBEF',
          peach: '#FEF1E7',
        },

        // Chart colours
        chart: {
          1: '#3748F0',
          2: '#20A2C4',
          3: '#5071ED',
          4: '#4C37D8',
          5: '#2826AC',
          6: '#086F75',
          7: '#F32E55',
          grid: '#E4E4E7',
          track: '#EEF0F5',
        },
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
