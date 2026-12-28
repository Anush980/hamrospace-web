import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: v('canvas'),
        surface: v('surface'),
        subtle: v('subtle'),
        line: v('line'),
        edge: v('edge'),
        ink: v('ink'),
        body: v('body'),
        muted: v('muted'),
        brand: { DEFAULT: v('brand'), hover: v('brand-hover'), soft: v('brand-soft'), softink: v('brand-soft-ink') },
        accent: v('accent'),
        success: { DEFAULT: v('success'), soft: v('success-soft') },
        warn: { DEFAULT: v('warn'), soft: v('warn-soft') },
        danger: { DEFAULT: v('danger'), soft: v('danger-soft') },
        info: { DEFAULT: v('info'), soft: v('info-soft') },
        star: v('star'),
      },
      fontFamily: { sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'] },
      borderRadius: { control: '12px', btn: '14px', card: '20px' },
      boxShadow: {
        card: '0 2px 12px rgba(27,27,47,.06)',
        pop: '0 12px 40px rgba(0,0,0,.18)',
      },
      maxWidth: { page: '1280px', prose: '720px' },
    },
  },
  plugins: [],
};
export default config;
