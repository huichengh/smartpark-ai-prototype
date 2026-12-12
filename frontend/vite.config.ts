import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    // 与 tsconfig.json 的 paths 保持一致，否则 @/ 别名在 vite 侧解析不到
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      // 后端默认监听 8010（backend/run.py 的 DEFAULT_PORT），两边保持单一约定
      '/api': {
        target: 'http://127.0.0.1:8010',
        changeOrigin: true,
      },
    },
  },
  // vite preview 用于验收构建产物，必须与 dev 保持同一套代理，
  // 否则预览环境下所有 /api 请求都会 404（构建产物验收的常见坑）
  preview: {
    host: '127.0.0.1',
    port: 4173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8010',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // 大依赖单独成包：页面改动不会让这些包的哈希变化，浏览器可长期缓存。
        // 图表库只在用到图表的页面加载时才下载，不进登录页首屏。
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('echarts') || id.includes('zrender')) return 'vendor-echarts'
          if (/[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) {
            return 'vendor-react'
          }
          // 其余依赖不强行归包：手工兜底成一个 vendor 包会与 vendor-react 互相引用，
          // 产生循环分包（构建告警 Circular chunk），交给 Rollup 按引用关系自动分配。
          return undefined
        },
      },
    },
  },
})
