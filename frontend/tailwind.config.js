/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      opacity: { 4: "0.04", 6: "0.06", 8: "0.08", 12: "0.12", 14: "0.14", 16: "0.16", 18: "0.18", 22: "0.22", 28: "0.28", 32: "0.32", 97: "0.97" },
      colors: {
        slate: { 400: '#A4B3CA', 500: '#879AB5', 600: '#7186A4' },
        // 深色科技主题背景层
        nav: {
          deep: '#080F1E',
          base: '#0C1526',
          panel: '#101D33',
          raised: '#172640',
        },
        // 主品牌色 · 科技蓝
        brand: {
          50: '#E8F3FF',
          100: '#C7E1FF',
          200: '#BDDCFF',
          300: '#90C3FF',
          400: '#68ABFF',
          500: '#2F80ED',
          600: '#1E68D0',
          glow: '#49DBEB',
        },
        // AI 辅助 · 蓝紫
        ai: {
          DEFAULT: '#7B61FF',
          light: '#B29AFF',
          glow: '#8B7CFF',
          deep: '#5B45D6',
        },
        state: {
          ok: '#36D6AE',
          info: '#2F80ED',
          warn: '#FFC063',
          risk: '#FF955F',
          danger: '#FF7186',
          muted: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'HarmonyOS Sans SC', 'PingFang SC', 'Microsoft YaHei', 'system-ui', 'sans-serif'],
        num: ['Inter', 'Segoe UI', 'Arial', 'Microsoft YaHei', 'sans-serif'],
      },
      fontSize: {
        kpi: ['34px', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'kpi-lg': ['40px', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'kpi-sm': ['26px', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
      },
      borderRadius: {
        card: '14px',
        panel: '18px',
      },
      boxShadow: {
        glass: '0 5px 16px rgba(0,6,20,0.14), inset 0 1px 0 rgba(255,255,255,0.025)',
        'glass-hover': '0 14px 44px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.08)',
        'glow-brand': '0 0 0 1px rgba(47,128,237,0.35), 0 8px 28px rgba(47,128,237,0.18)',
        'glow-ai': '0 0 0 1px rgba(123,97,255,0.4), 0 8px 28px rgba(123,97,255,0.2)',
        'glow-danger': '0 0 0 1px rgba(239,68,68,0.4), 0 0 24px rgba(239,68,68,0.22)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      backgroundImage: {
        'brand-grad': 'linear-gradient(110deg, #3169EF 0%, #2887EE 100%)',
        'ai-grad': 'linear-gradient(135deg, #7B61FF 0%, #2F80ED 100%)',
        'panel-grad': 'linear-gradient(135deg, #14233C 0%, #101D33 65%, #101B30 100%)',
        'grid-fade': 'linear-gradient(90deg, rgba(80,180,255,0.06) 1px, transparent 1px), linear-gradient(0deg, rgba(80,180,255,0.06) 1px, transparent 1px)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pulseSoft: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.55' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        flow: { '0%': { strokeDashoffset: '60' }, '100%': { strokeDashoffset: '0' } },
      },
      animation: {
        'fade-up': 'fadeUp 0.24s ease-out both',
        'pulse-soft': 'pulseSoft 2.2s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        flow: 'flow 2s linear infinite',
      },
    },
  },
  plugins: [],
}
