import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    // Conteúdo com no máximo 1120px
    container: {
      center: true,
      padding: '1rem',
      screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
    },
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Atkinson Hyperlegible Next Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
        },
        warning: {
          DEFAULT: 'hsl(var(--warning))',
          foreground: 'hsl(var(--warning-foreground))',
        },
        info: {
          DEFAULT: 'hsl(var(--info))',
          foreground: 'hsl(var(--info-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // Uma cor por seção: `pastel` na faixa, `fill` de fundo e `ink` no texto sobre ele
        rainbow: Object.fromEntries(
          ['rose', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'].map((color) => [
            color,
            {
              pastel: `hsl(var(--${color}-pastel))`,
              fill: `hsl(var(--${color}-fill))`,
              ink: `hsl(var(--${color}-ink))`,
            },
          ]),
        ),
      },
      // Painéis que entram e saem deslizando. Sempre atrás de `motion-safe:`
      keyframes: {
        'fade-in': { from: { opacity: '0' } },
        'fade-out': { to: { opacity: '0' } },
        'sheet-in-left': { from: { transform: 'translateX(-100%)' } },
        'sheet-out-left': { to: { transform: 'translateX(-100%)' } },
        'sheet-in-bottom': { from: { transform: 'translateY(100%)' } },
        'sheet-out-bottom': { to: { transform: 'translateY(100%)' } },
      },
      animation: {
        'fade-in': 'fade-in 250ms ease-out',
        'fade-out': 'fade-out 200ms ease-in forwards',
        'sheet-in-left': 'sheet-in-left 280ms cubic-bezier(0.32, 0.72, 0, 1)',
        'sheet-out-left': 'sheet-out-left 200ms ease-in forwards',
        'sheet-in-bottom': 'sheet-in-bottom 280ms cubic-bezier(0.32, 0.72, 0, 1)',
        'sheet-out-bottom': 'sheet-out-bottom 200ms ease-in forwards',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [typography],
} satisfies Config;
