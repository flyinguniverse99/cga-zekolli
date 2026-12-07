const plugin = require('tailwindcss/plugin');
import type { PluginAPI } from "tailwindcss/types/config";
// const shadcnConfig = require("./components/ui/shadcn/tailwind.config")

module.exports = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
    "components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      // ...shadcnConfig.theme.extend,
      colors: {
        // ...shadcnConfig.theme.extend.colors,
        primary: {
          light: '#60EFFF', // Bright cyan
          DEFAULT: '#2563EB', // Electric blue
          dark: '#1E40AF', // Deep blue
        },
        secondary: {
          light: '#FF60A5', // Neon pink
          DEFAULT: '#9333EA', // Vibrant purple
          dark: '#4F0599', // Deep purple
        },
        accent: {
          green: '#10B981', // Cyber green
          orange: '#F97316', // Neon orange
          yellow: '#FBBF24', // Electric yellow
          pink: '#EC4899', // Hot pink
          cyan: '#06B6D4', // Bright cyan
        },
        surface: {
          light: '#1E293B', // Dark blue-gray
          DEFAULT: '#0F172A', // Very dark blue
          dark: '#020617', // Almost black
        },
        text: {
          light: '#F8FAFC', // Almost white
          DEFAULT: '#E2E8F0', // Light gray
          dark: '#94A3B8', // Medium gray
        },
        buttons: {
          light: 'rgba(96, 239, 255, 0.2)',
          DEFAULT: 'rgba(37, 99, 235, 0.8)',
          dark: 'rgba(30, 64, 175, 0.9)',
        },
        links: {
          light: 'rgba(96, 239, 255, 0.8)',
          DEFAULT: 'rgba(37, 99, 235, 0.9)',
          dark: 'rgba(30, 64, 175, 1)',
        },
        // Gradients as custom properties
        gradients: {
          'cyber-blue': 'linear-gradient(135deg, #60EFFF 0%, #2563EB 50%, #1E40AF 100%)',
          'cyber-pink': 'linear-gradient(135deg, #FF60A5 0%, #9333EA 50%, #4F0599 100%)',
          'cyber-green': 'linear-gradient(135deg, #10B981 0%, #059669 50%, #047857 100%)',
          'cyber-orange': 'linear-gradient(135deg, #F97316 0%, #EA580C 50%, #C2410C 100%)',
          'cyber-mixed': 'linear-gradient(135deg, #60EFFF 0%, #9333EA 50%, #F97316 100%)',
        },
      },
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        md: '8px',
        lg: '16px',
        xl: '24px',
        '2xl': '40px',
      },
      boxShadow: {
        'neon-blue': '0 0 5px #60EFFF, 0 0 20px rgba(96, 239, 255, 0.5)',
        'neon-pink': '0 0 5px #FF60A5, 0 0 20px rgba(255, 96, 165, 0.5)',
        'neon-purple': '0 0 5px #9333EA, 0 0 20px rgba(147, 51, 234, 0.5)',
        'neon-green': '0 0 5px #10B981, 0 0 20px rgba(16, 185, 129, 0.5)',
        'neon-orange': '0 0 5px #F97316, 0 0 20px rgba(249, 115, 22, 0.5)',
        'neon-cyan': '0 0 5px #06B6D4, 0 0 20px rgba(6, 182, 212, 0.5)',
        'cyber-card': '0 10px 25px rgba(96, 239, 255, 0.2), 0 5px 10px rgba(147, 51, 234, 0.1)',
        'cyber-tab': '0 5px 15px rgba(96, 239, 255, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.1)',
        'cyber-indicator': '0 0 10px rgba(96, 239, 255, 0.8), 0 0 20px rgba(96, 239, 255, 0.4)',
        glass: '0 4px 30px rgba(0, 0, 0, 0.1)',
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
      },
      fontFamily: {
        cyber: ['Rajdhani', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        display: ['Orbitron', 'sans-serif'],
      },
      animation: {
        'glitch-1': 'glitch 750ms infinite',
        'glitch-2': 'glitch 750ms infinite',
        'text-flicker': 'textFlicker 3s linear infinite',
        'border-flow': 'borderFlow 2s linear infinite',
        'data-stream': 'dataStream 15s linear infinite',
        'cyber-pulse': 'cyberPulse 2s ease-in-out infinite',
        'hologram-flicker': 'hologramFlicker 5s ease-in-out infinite',
      },
      keyframes: {
        glitch: {
          '0%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-5px, 5px)' },
          '40%': { transform: 'translate(-5px, -5px)' },
          '60%': { transform: 'translate(5px, 5px)' },
          '80%': { transform: 'translate(5px, -5px)' },
          '100%': { transform: 'translate(0)' },
        },
        textFlicker: {
          '0%': { opacity: '0.1' },
          '2%': { opacity: '1' },
          '8%': { opacity: '0.1' },
          '9%': { opacity: '1' },
          '12%': { opacity: '0.1' },
          '20%': { opacity: '1' },
          '25%': { opacity: '0.3' },
          '30%': { opacity: '1' },
          '70%': { opacity: '0.7' },
          '72%': { opacity: '0.2' },
          '77%': { opacity: '0.9' },
          '100%': { opacity: '0.9' },
        },
        borderFlow: {
          '0%': { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '400% 0%' },
        },
        dataStream: {
          '0%': { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '200% 0%' },
        },
        cyberPulse: {
          '0%': { boxShadow: '0 0 5px #60EFFF, 0 0 10px rgba(96, 239, 255, 0.5)' },
          '50%': { boxShadow: '0 0 20px #60EFFF, 0 0 40px rgba(96, 239, 255, 0.5)' },
          '100%': { boxShadow: '0 0 5px #60EFFF, 0 0 10px rgba(96, 239, 255, 0.5)' },
        },
        hologramFlicker: {
          '0%': { opacity: '0.7', filter: 'brightness(1) blur(0.5px)' },
          '25%': { opacity: '0.9', filter: 'brightness(1.2) blur(0px)' },
          '50%': { opacity: '0.7', filter: 'brightness(0.8) blur(1px)' },
          '75%': { opacity: '0.8', filter: 'brightness(1.1) blur(0.5px)' },
          '100%': { opacity: '0.7', filter: 'brightness(1) blur(0.5px)' },
        },
      },
      perspective: {
        '1000': '1000px',
      },
      rotate: {
        'y-180': 'rotateY(180deg)',
      },
      transformStyle: {
        '3d': 'preserve-3d',
      },
      backfaceVisibility: {
        hidden: 'hidden',
      },
    },
  },
  variants: {
    extend: {
      backdropBlur: ['hover', 'focus'],
      backgroundOpacity: ['hover', 'focus'],
    },
  },
  plugins: [
    // require("tailwindcss-animate"),
    plugin(({ addComponents, addUtilities, addBase, theme }: PluginAPI) => {
      addComponents({
        '.omni-button': {
          '@apply relative inline-block w-auto text-center border-none rounded-[2vh] px-8 py-3 text-text-light transition-all duration-300': {},
          'background': 'linear-gradient(135deg, #60EFFF 0%, #9333EA 100%)',
          'transform': 'skew(-15deg)',
          'box-shadow': '0 0 15px rgba(96, 239, 255, 0.5)',
          '&:hover': {
            'transform': 'skew(15deg) scale(1.05)',
            'box-shadow': '0 0 25px rgba(96, 239, 255, 0.8), 0 0 10px rgba(147, 51, 234, 0.6)',
            'cursor': 'pointer',
          },
          '&::before': {
            'content': '""',
            'position': 'absolute',
            'top': '0',
            'right': '0',
            'width': '0',
            'height': '100%',
            'background': 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
            'transition': '0.5s',
          },
          '&:hover::before': {
            'width': '100%',
            'left': '0',
            'right': 'auto',
          },
          '&::after': {
            'content': '""',
            'position': 'absolute',
            'top': '0',
            'left': '0',
            'width': '100%',
            'height': '100%',
            'border-radius': '2vh',
            'opacity': '0',
            'transition': '0.5s',
            'z-index': '-1',
            'background': 'linear-gradient(135deg, rgba(96, 239, 255, 0.2) 0%, rgba(147, 51, 234, 0.2) 100%)',
          },
          '&:hover::after': {
            'opacity': '1',
            'filter': 'blur(20px)',
            'transform': 'scale(1.2)',
          },
          'span': {
            'display': 'inline-block',
            'transform': 'skew(15deg)',
          },
        },
        '.vibrant-surface': {
          '@apply bg-gradient-to-r from-surface-dark via-surface to-surface-dark': {},
        },
        '.cyber-card': {
          '@apply relative overflow-hidden rounded-xl bg-surface/80 backdrop-blur-lg border border-primary/20 shadow-cyber-card transition-all duration-300': {},
          '&:hover': {
            '@apply border-primary/40 shadow-neon-blue': {},
            'transform': 'translateY(-5px)',
          },
          '&::before': {
            'content': '""',
            'position': 'absolute',
            'top': '-2px',
            'left': '-2px',
            'width': 'calc(100% + 4px)',
            'height': 'calc(100% + 4px)',
            'z-index': '-1',
            'background': 'linear-gradient(45deg, #60EFFF, #9333EA, #F97316, #60EFFF)',
            'background-size': '400%',
            'border-radius': 'inherit',
            'opacity': '0',
            'transition': 'opacity 0.5s ease-in-out',
            'animation': 'borderFlow 2s linear infinite',
          },
          '&:hover::before': {
            'opacity': '1',
          },
        },
        '.cyber-tabs-container': {
          '@apply bg-gradient-to-r from-primary-dark/80 to-secondary-dark/80 backdrop-blur-lg rounded-xl p-1': {},
          'box-shadow': theme('boxShadow.cyber-tab'),
        },
        '.cyber-tab-button': {
          '@apply relative px-6 py-3 text-text-light font-cyber font-bold transition-all duration-300': {},
          'text-shadow': '0 0 8px rgba(96, 239, 255, 0.5)',
          '&:hover': {
            '@apply text-primary-light': {},
            'text-shadow': '0 0 15px rgba(96, 239, 255, 0.8)',
          },
          '&.active': {
            '@apply text-primary-light': {},
            '.cyber-tab-indicator': {
              '@apply w-full bg-primary-light': {},
              'height': '2px',
              'box-shadow': theme('boxShadow.cyber-indicator'),
            },
          },
        },
        '.neon-text-shadow': {
          'text-shadow': '0 0 10px rgba(96, 239, 255, 0.8), 0 0 20px rgba(96, 239, 255, 0.4)'
        },
        '.neon-text-shadow-pink': {
          'text-shadow': '0 0 10px rgba(255, 96, 165, 0.8), 0 0 20px rgba(255, 96, 165, 0.4)'
        },
        '.neon-text-shadow-purple': {
          'text-shadow': '0 0 10px rgba(147, 51, 234, 0.8), 0 0 20px rgba(147, 51, 234, 0.4)'
        },
        '.cyber-tab-content': {
          '@apply mt-4': {},
          '.holographic-border': {
            '@apply relative p-px rounded-xl overflow-hidden': {
              'background': `linear-gradient(45deg, ${theme('colors.primary.light')} 0%, ${theme('colors.accent.pink')} 50%, ${theme('colors.secondary.light')} 100%)`,
            },
            '&::before': {
              '@apply absolute inset-0 bg-gradient-to-r from-primary-dark/30 to-secondary-dark/30': {},
              'content': '""',
            },
          },
        },
        '.cyber-tab-glitch': {
          '@apply relative': {},
          '&::before, &::after': {
            'content': 'attr(data-text)',
            '@apply absolute left-0 opacity-0': {},
          },
          '&::before': {
            '@apply text-text-light': {},
            'animation': theme('animation.glitch-1'),
          },
          '&::after': {
            '@apply text-primary': {},
            'animation': theme('animation.glitch-2'),
          },
        },
        '.holographic-card': {
          '@apply relative overflow-hidden rounded-xl p-px': {},
          'background': `linear-gradient(45deg, 
            ${theme('colors.primary.light')} 0%, 
            ${theme('colors.secondary.light')} 50%, 
            ${theme('colors.accent.orange')} 100%)`,
          'background-size': '400%',
          'animation': 'borderFlow 3s linear infinite',
          '&::before': {
            '@apply absolute inset-0 bg-surface/90 rounded-xl backdrop-blur-lg': {},
            'content': '""',
          }
        },
        '.cyber-card-content': {
          '@apply relative rounded-xl bg-surface-dark/80 backdrop-blur-lg p-6 transition-transform duration-300': {},
        },
        '.neon-icon': {
          '@apply text-primary-light filter drop-shadow-neon-blue': {},
        },
        '.neon-number': {
          '@apply text-4xl font-bold text-primary-light drop-shadow-neon-blue': {},
        },
        '.cyber-stats-grid': {
          '@apply grid grid-cols-2 gap-4 mt-8': {},
        },
        '.cyber-stat': {
          '@apply cyber-tab-content p-4 text-center rounded-lg bg-surface-dark/30 border border-primary/20': {},
          '&:hover': {
            '@apply border-primary/40 shadow-neon-blue': {},
          },
        },
        '.data-stream': {
          '@apply h-px': {},
          'background': 'linear-gradient(90deg, transparent, #60EFFF, #9333EA, #F97316, transparent)',
          'background-size': '200% 100%',
          'animation': 'dataStream 3s linear infinite',
        },
        '.cyber-process-card': {
          '@apply cyber-tab-content p-6 rounded-lg bg-surface-dark/60': {},
        },
        '.holographic-line': {
          '@apply h-px my-4': {},
          'background': 'linear-gradient(90deg, transparent, #60EFFF, #9333EA, transparent)',
          'opacity': '0.7',
        },
        '.cyber-tech-grid': {
          '@apply grid grid-cols-2 md:grid-cols-3 gap-6': {},
        },
        '.cyber-tech-tile': {
          '@apply overflow-hidden transition-transform duration-300 hover:scale-105': {},
        },
        '.holographic-badge': {
          '@apply inline-block px-4 py-2 rounded-full bg-surface-dark/60 border border-primary/30': {},
        },
        '.ai-avatar': {
          '@apply w-16 h-16 rounded-full p-0.5': {},
          'background': 'linear-gradient(135deg, #60EFFF, #9333EA)',
          'div': {
            '@apply w-full h-full rounded-full bg-surface-dark/80 backdrop-blur-sm': {},
          }
        },
        '.skill-meter': {
          '@apply h-2 rounded-full bg-surface-dark/60 overflow-hidden': {},
          'div': {
            '@apply h-full transition-all duration-500': {},
            'background': 'linear-gradient(90deg, #60EFFF, #9333EA)',
          }
        },
        '.performance-gauge': {
          '@apply h-2 rounded-full bg-surface-dark/60 overflow-hidden': {},
          'div': {
            '@apply h-full transition-all duration-500': {},
            'background': 'linear-gradient(90deg, #60EFFF, #9333EA)',
          }
        },
        '.data-sphere': {
          '@apply relative w-16 h-16 rounded-full': {},
          'background': 'radial-gradient(circle, rgba(96, 239, 255, 0.3) 0%, rgba(147, 51, 234, 0.3) 100%)',
          'div': {
            '@apply absolute w-3 h-3 rounded-full animate-cyber-pulse': {},
            'background': 'linear-gradient(135deg, #60EFFF, #9333EA)',
          }
        },
        '.revenue-graph': {
          '@apply relative h-24 w-full': {},
          'div': {
            '@apply absolute bottom-0 w-px': {},
            'background': 'linear-gradient(to top, #60EFFF, transparent)',
          }
        },
        '.cyber-parallax-section': {
          '@apply relative py-20 overflow-hidden': {},
          '&::before': {
            '@apply absolute inset-0 bg-gradient-to-br from-primary-dark/20 to-secondary-dark/20 backdrop-blur-xl': {},
            'content': '""',
          }
        },
        '.glass-container': {
          '@apply bg-surface/30 backdrop-blur-xl border border-primary/20 shadow-glass rounded-xl p-6': {},
          '&:hover': {
            '@apply border-primary/40': {},
            'box-shadow': '0 8px 32px rgba(96, 239, 255, 0.2)',
          },
        },
        '.cyber-grid-item': {
          '@apply relative overflow-hidden rounded-lg bg-surface-dark/70 backdrop-blur-md border border-primary/20 p-6 transition-all duration-300': {},
          '&:hover': {
            '@apply border-primary/40 shadow-neon-blue': {},
            'transform': 'translateY(-5px) scale(1.02)',
          },
          '&::after': {
            'content': '""',
            'position': 'absolute',
            'top': '0',
            'left': '-100%',
            'width': '100%',
            'height': '100%',
            'background': 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)',
            'transition': '0.5s',
          },
          '&:hover::after': {
            'left': '100%',
          },
        },
        '.cyber-text-glitch': {
          '@apply relative inline-block': {},
          '&::before, &::after': {
            'content': 'attr(data-text)',
            '@apply absolute left-0 top-0 w-full h-full': {},
          },
          '&::before': {
            'left': '2px',
            'text-shadow': '-2px 0 #FF60A5',
            'animation': 'glitch 0.3s infinite',
            'clip-path': 'polygon(0 0, 100% 0, 100% 45%, 0 45%)',
          },
          '&::after': {
            'left': '-2px',
            'text-shadow': '2px 0 #60EFFF',
            'animation': 'glitch 0.3s infinite reverse',
            'clip-path': 'polygon(0 55%, 100% 55%, 100% 100%, 0 100%)',
          },
        },
        '.cyber-': {
          '@apply font-mono text-primary-light bg-surface-dark/90 rounded-lg p-4 border border-primary/30': {},
          '&::before': {
            'content': '"> "',
            'color': '#60EFFF',
          },
        },
        '.cyber-scanner': {
          '@apply relative overflow-hidden': {},
          '&::after': {
            'content': '""',
            'position': 'absolute',
            'top': '0',
            'left': '0',
            'right': '0',
            'height': '4px',
            'background': 'linear-gradient(90deg, transparent, #60EFFF, transparent)',
            'animation': 'dataStream 2s linear infinite',
            'z-index': '1',
          },
        },
        '.hologram-effect': {
          '@apply relative overflow-hidden backdrop-blur-sm animate-hologram-flicker': {},
          'background': 'linear-gradient(135deg, rgba(96, 239, 255, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%)',
          '&::before': {
            'content': '""',
            'position': 'absolute',
            'top': '0',
            'left': '0',
            'width': '100%',
            'height': '100%',
            'background': 'repeating-linear-gradient(transparent, transparent 2px, rgba(96, 239, 255, 0.1) 2px, rgba(96, 239, 255, 0.1) 4px)',
            'opacity': '0.3',
          },
        },
        '.cyber-border': {
          '@apply relative border-primary/30 border': {},
          'background': 'linear-gradient(to bottom, rgba(96, 239, 255, 0.05), rgba(147, 51, 234, 0.05))',
        },
        '.cyber-border-inner': {
          '@apply relative min-h-screen': {},
        },
        '.cyber-divider': {
          '@apply relative h-px w-full my-8': {},
          'background': 'linear-gradient(90deg, transparent, #60EFFF, #9333EA, transparent)',
        },
        '.cyber-progress': {
          '@apply h-2 rounded-full bg-surface-dark/60 overflow-hidden': {},
          'div': {
            '@apply h-full': {},
            'background': 'linear-gradient(90deg, #60EFFF, #9333EA)',
            'box-shadow': '0 0 10px rgba(96, 239, 255, 0.5), 0 0 20px rgba(147, 51, 234, 0.3)',
          },
        },
        '.cyber-badge': {
          '@apply inline-flex items-center px-3 py-1 rounded-full text-xs font-medium': {},
          'background': 'linear-gradient(135deg, rgba(96, 239, 255, 0.2) 0%, rgba(147, 51, 234, 0.2) 100%)',
          'border': '1px solid rgba(96, 239, 255, 0.3)',
          'box-shadow': '0 0 10px rgba(96, 239, 255, 0.2)',
        },
        '.cyber-input': {
          '@apply bg-surface-dark/70 border border-primary/30 rounded-lg px-4 py-2 text-text-light focus:outline-none focus:border-primary/60 focus:shadow-neon-blue transition-all duration-300': {},
        },
        '.cyber-select': {
          '@apply bg-surface-dark/70 border border-primary/30 rounded-lg px-4 py-2 text-text-light focus:outline-none focus:border-primary/60 focus:shadow-neon-blue transition-all duration-300': {},
        },
        '.cyber-checkbox': {
          '@apply appearance-none w-5 h-5 border border-primary/30 rounded bg-surface-dark/70 checked:bg-primary checked:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all duration-300': {},
        },
        '.cyber-radio': {
          '@apply appearance-none w-5 h-5 border border-primary/30 rounded-full bg-surface-dark/70 checked:bg-primary checked:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all duration-300': {},
        },
      });
      addUtilities({
        '.text-shadow-cyber': {
          'text-shadow': '0 0 8px rgba(96, 239, 255, 0.5), 0 0 16px rgba(96, 239, 255, 0.3)',
        },
        '.text-shadow-cyber-pink': {
          'text-shadow': '0 0 8px rgba(255, 96, 165, 0.5), 0 0 16px rgba(255, 96, 165, 0.3)',
        },
        '.text-shadow-cyber-purple': {
          'text-shadow': '0 0 8px rgba(147, 51, 234, 0.5), 0 0 16px rgba(147, 51, 234, 0.3)',
        },
        '.text-gradient-cyber': {
          'background': 'linear-gradient(90deg, #60EFFF, #9333EA)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-size': '200% auto',
          'animation': 'textGradient 3s linear infinite',
        },
        '.text-gradient-cyber-pink': {
          'background': 'linear-gradient(90deg, #FF60A5, #9333EA)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-size': '200% auto',
          'animation': 'textGradient 3s linear infinite',
        },
        '.text-gradient-cyber-orange': {
          'background': 'linear-gradient(90deg, #F97316, #9333EA)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-size': '200% auto',
          'animation': 'textGradient 3s linear infinite',
        },
        '.drop-shadow-neon-blue': {
          'filter': 'drop-shadow(0 0 5px rgba(96, 239, 255, 0.8))',
        },
        '.drop-shadow-neon-pink': {
          'filter': 'drop-shadow(0 0 5px rgba(255, 96, 165, 0.8))',
        },
        '.drop-shadow-neon-purple': {
          'filter': 'drop-shadow(0 0 5px rgba(147, 51, 234, 0.8))',
        },
        '.backdrop-blur-cyber': {
          'backdrop-filter': 'blur(8px) brightness(0.8)',
        },
        '.clip-path-slant': {
          'clip-path': 'polygon(0 0, 100% 0, 95% 100%, 5% 100%)',
        },
        '.clip-path-cyber': {
          'clip-path': 'polygon(0 10%, 100% 0, 100% 90%, 0 100%)',
        },
      });
      addUtilities({
        '.btn-hover-transform:hover': {
          transform: 'scale(1.1) rotateX(10deg)',
        },
        '.bg-hover-transform:hover': {
          transform: 'scale(1.15)',
          boxShadow: '0 0 20px rgba(96, 239, 255, 0.9)',
        },
      });
      addBase({
        'a': {
          display: 'inline-flex',
          width: 'auto',
        },
        '.theme-light': {
          '--color-primary': theme('colors.primary.DEFAULT'),
          '--color-primary-light': theme('colors.primary.light'),
          '--color-primary-dark': theme('colors.primary.dark'),
          '--color-secondary': theme('colors.secondary.DEFAULT'),
          '--color-secondary-light': theme('colors.secondary.light'),
          '--color-secondary-dark': theme('colors.secondary.dark'),
          '--color-surface': theme('colors.surface.DEFAULT'),
          '--color-surface-light': theme('colors.surface.light'),
          '--color-surface-dark': theme('colors.surface.dark'),
          '--color-text': theme('colors.text.DEFAULT'),
          '--color-text-light': theme('colors.text.light'),
          '--color-text-dark': theme('colors.text.dark'),
          '--color-buttons': theme('colors.buttons.DEFAULT'),
          '--color-buttons-light': theme('colors.buttons.light'),
          '--color-accent-green': theme('colors.accent.green'),
          '--color-accent-orange': theme('colors.accent.orange'),
          '--color-accent-yellow': theme('colors.accent.yellow'),
          '--color-accent-pink': theme('colors.accent.pink'),
          '--color-accent-cyan': theme('colors.accent.cyan'),
        },
        '.theme-dark': {
          '--color-primary': theme('colors.primary.dark'),
          '--color-primary-light': theme('colors.primary.DEFAULT'),
          '--color-primary-dark': theme('colors.primary.dark'),
          '--color-secondary': theme('colors.secondary.dark'),
          '--color-secondary-light': theme('colors.secondary.DEFAULT'),
          '--color-secondary-dark': theme('colors.secondary.dark'),
          '--color-surface': theme('colors.surface.dark'),
          '--color-surface-light': theme('colors.surface.DEFAULT'),
          '--color-surface-dark': theme('colors.surface.dark'),
          '--color-text': theme('colors.text.dark'),
          '--color-text-light': theme('colors.text.DEFAULT'),
          '--color-text-dark': theme('colors.text.dark'),
          '--color-buttons': theme('colors.buttons.dark'),
          '--color-buttons-light': theme('colors.buttons.DEFAULT'),
          '--color-accent-green': theme('colors.accent.green'),
          '--color-accent-orange': theme('colors.accent.orange'),
          '--color-accent-yellow': theme('colors.accent.yellow'),
          '--color-accent-pink': theme('colors.accent.pink'),
          '--color-accent-cyan': theme('colors.accent.cyan'),
        },
        '@keyframes textGradient': {
          '0%': { 'background-position': '0% 50%' },
          '100%': { 'background-position': '200% 50%' },
        },
      });
    }),
  ],
};
