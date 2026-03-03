
import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        body: ['Inter', 'sans-serif'],
        headline: ['Inter', 'sans-serif'],
        code: ['monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
        'btn-success': 'hsl(var(--btn-success))',
        'btn-success-foreground': 'hsl(var(--btn-success-foreground))',
        'btn-warning': 'hsl(var(--btn-warning))',
        'btn-warning-foreground': 'hsl(var(--btn-warning-foreground))',
        'btn-info': 'hsl(var(--btn-info))',
        'btn-info-foreground': 'hsl(var(--btn-info-foreground))',
        'btn-special-1': 'hsl(var(--btn-special-1))',
        'btn-special-1-foreground': 'hsl(var(--btn-special-1-foreground))',
        'btn-special-2': 'hsl(var(--btn-special-2))',
        'btn-special-2-foreground': 'hsl(var(--btn-special-2-foreground))',
        'btn-special-3': 'hsl(var(--btn-special-3))',
        'btn-special-3-foreground': 'hsl(var(--btn-special-3-foreground))',
        'btn-special-4': 'hsl(var(--btn-special-4))',
        'btn-special-4-foreground': 'hsl(var(--btn-special-4-foreground))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
        'background-pan': {
          '0%': { backgroundPosition: '0% center' },
          '100%': { backgroundPosition: '-400% center' },
        },
        'button-glow': {
          '0%': { boxShadow: '0 0 2px hsl(var(--primary) / 0.4)' },
          '50%': { boxShadow: '0 0 5px hsl(var(--primary) / 0.6)' },
          '100%': { boxShadow: '0 0 2px hsl(var(--primary) / 0.4)' },
        },
        'text-glow': {
            '0%, 100%': {
                textShadow: '0 0 2px hsl(var(--primary-foreground)), 0 0 5px hsl(var(--primary) / 0.5)',
            },
            '50%': {
                textShadow: '0 0 5px hsl(var(--primary-foreground)), 0 0 10px hsl(var(--primary) / 0.5)',
            },
        },
        'ripple-effect': {
          '0%': { transform: 'scale(0.8)', opacity: '1' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        'text-glow-subtle': {
            '0%, 100%': { opacity: '0.7' },
            '50%': { opacity: '1' },
        },
        marquee: {
            '0%': { transform: 'translateX(0%)' },
            '100%': { transform: 'translateX(-100%)' },
        },
        'contact-admin-glow': {
          '0%, 100%': {
            boxShadow: '0 0 8px hsl(var(--primary)), 0 0 12px hsl(var(--primary) / 0.7), 0 0 16px hsl(var(--primary) / 0.5)',
            transform: 'scale(1.0)',
          },
          '50%': {
            boxShadow: '0 0 16px hsl(var(--primary)), 0 0 24px hsl(var(--primary) / 0.7), 0 0 32px hsl(var(--primary) / 0.5)',
            transform: 'scale(1.05)',
          },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.2' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'background-pan': 'background-pan 8s linear infinite',
        'button-glow': 'button-glow 3s ease-in-out infinite',
        'text-glow': 'text-glow 2s ease-in-out infinite',
        'ripple-effect': 'ripple-effect 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'text-glow-subtle': 'text-glow-subtle 2s ease-in-out infinite',
        'marquee': 'marquee 15s linear infinite',
        'contact-admin-glow': 'contact-admin-glow 1.5s infinite ease-in-out',
        'blink': 'blink 0.8s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
