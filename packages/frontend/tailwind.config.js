/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "hsl(var(--primary))",
          hover: "hsl(var(--primary-hover))",
          muted: "hsl(var(--primary-muted))",
          foreground: "hsl(var(--primary-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          muted: "hsl(var(--accent-muted))",
        },
        surface: {
          DEFAULT: "hsl(var(--surface))",
          muted: "hsl(var(--surface-muted))",
          elevated: "hsl(var(--surface-elevated))",
        },
        border: {
          DEFAULT: "hsl(var(--border))",
          strong: "hsl(var(--border-strong))",
        },
        success: { DEFAULT: "hsl(var(--success))", muted: "hsl(var(--success-muted))" },
        error:   { DEFAULT: "hsl(var(--error))",   muted: "hsl(var(--error-muted))"   },
        warning: { DEFAULT: "hsl(var(--warning))", muted: "hsl(var(--warning-muted))" },
        info:    { DEFAULT: "hsl(var(--info))",    muted: "hsl(var(--info-muted))"    },
      },
      borderRadius: {
        sm: '6px', md: '10px', lg: '14px',
        xl: '20px', '2xl': '28px',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      fontSize: {
        xs: ['11px', { lineHeight: '16px' }],
        sm: ['13px', { lineHeight: '20px' }],
        base: ['15px', { lineHeight: '24px' }],
        lg: ['17px', { lineHeight: '28px' }],
        xl: ['20px', { lineHeight: '30px' }],
      },
      boxShadow: {
        'pw-xs': 'var(--shadow-xs)',
        'pw-sm': 'var(--shadow-sm)',
        'pw-md': 'var(--shadow-md)',
        'pw-lg': 'var(--shadow-lg)',
        'pw-xl': 'var(--shadow-xl)',
      },
      transitionTimingFunction: {
        'pw': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      transitionDuration: {
        'pw': '200ms',
        'pw-fast': '150ms',
      },
    },
  },
  plugins: [],
}