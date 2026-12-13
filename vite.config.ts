import { defineConfig } from 'vite'

// 构建产物挂到 GitHub Pages 的项目子路径 /nanjing/ 下，开发服务器仍用根路径
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/nanjing/' : '/',
  server: {
    host: true,
    port: 3456,
    strictPort: true,
  },
  preview: {
    host: true,
    port: 3456,
    strictPort: true,
  },
}))
