/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Variable', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        // Neutrals carry a little of the petrol primary. See DESIGN.md.
        bg: '#F4F7F8',
        surface: '#FFFFFF',
        'surface-alt': '#E8EEF0',
        border: '#D5DFE2',
        'border-strong': '#7E9299',
        text: '#16262C',
        'text-muted': '#4F626A',
        'text-subtle': '#5F7179',
        primary: '#1F4E5F',
        'primary-hover': '#183F4D',
        'primary-active': '#12313D',
        'primary-subtle': '#E6EFF2',
        success: '#22C55E',
        'success-subtle': '#F0FDF4',
        warning: '#F59E0B',
        'warning-subtle': '#FFFBEB',
        danger: '#EF4444',
        'danger-subtle': '#FEF2F2',
        info: '#3B82F6',
        'info-subtle': '#EFF6FF',
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(15, 23, 42, 0.06)',
        md: '0 2px 8px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
        lg: '0 8px 24px rgba(15, 23, 42, 0.12), 0 2px 6px rgba(15, 23, 42, 0.06)',
      },
      transitionDuration: {
        fast: '120ms',
        base: '200ms',
        slow: '320ms',
        enter: '480ms',
      },
      // The physical card, ID-1 format: 85.6 by 54 mm.
      aspectRatio: { card: '85.6 / 54' },
      keyframes: {
        enter: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { enter: 'enter 480ms ease-out both' },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
