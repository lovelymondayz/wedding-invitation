import type { Config } from 'tailwindcss'

// Values live in src/themes.css so a template can carry its own palette.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      bg: token('bg'),
      surface: token('surface'),
      'surface-alt': token('surface-alt'),
      border: token('border'),
      'border-strong': token('border-strong'),
      text: token('text'),
      'text-muted': token('text-muted'),
      'text-subtle': token('text-subtle'),
      primary: token('primary'),
      'primary-hover': token('primary-hover'),
      'primary-active': token('primary-active'),
      'primary-subtle': token('primary-subtle'),
      'on-primary': token('on-primary'),
      success: token('success'),
      'success-subtle': token('success-subtle'),
      warning: token('warning'),
      'warning-subtle': token('warning-subtle'),
      danger: token('danger'),
      'danger-subtle': token('danger-subtle'),
      info: token('info'),
      'info-subtle': token('info-subtle'),
    },
    borderRadius: {
      none: '0',
      sm: '0.375rem',
      md: '0.5rem',
      lg: '0.75rem',
      xl: '1rem',
      full: '9999px',
    },
    boxShadow: {
      none: 'none',
      sm: '0 1px 2px rgb(43 24 28 / 0.06)',
      md: '0 2px 8px rgb(43 24 28 / 0.08), 0 1px 2px rgb(43 24 28 / 0.05)',
      lg: '0 10px 28px rgb(43 24 28 / 0.14), 0 2px 6px rgb(43 24 28 / 0.07)',
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        // Only for the cards of the static themes in the picker.
        popup: ['"Young Serif"', 'Georgia', 'serif'],
        songket: ['Handjet', 'Inter', 'sans-serif'],
        neon: ['"Tilt Neon"', 'Inter', 'sans-serif'],
      },
      fontSize: {
        // Display sizes for names and page headlines. Fluid, so long names wrap instead of overflowing.
        title: ['clamp(1.875rem, 4.5vw, 2.75rem)', { lineHeight: '1.12' }],
        headline: ['clamp(2.5rem, 6vw, 4.25rem)', { lineHeight: '1.04' }],
        names: ['clamp(2.75rem, 10vw, 6rem)', { lineHeight: '1.02' }],
      },
      minHeight: { touch: '2.75rem' },
      minWidth: { touch: '2.75rem' },
      height: { touch: '2.75rem' },
      width: { touch: '2.75rem' },
      transitionDuration: { fast: '120ms', base: '200ms', slow: '320ms', enter: '480ms' },
      transitionTimingFunction: { out: 'ease-out', in: 'ease-in', 'in-out': 'ease-in-out' },
      keyframes: {
        enter: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: { enter: 'enter 480ms ease-out both', fade: 'fade 200ms ease-out both' },
    },
  },
  plugins: [],
}

export default config
