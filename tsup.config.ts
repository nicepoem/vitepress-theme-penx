import { defineConfig } from 'tsup'

/**
 * 仅打包 Node 侧 config 入口为 JS。
 * 主题客户端仍由 Vite 直接加载 src/*.ts。
 */
export default defineConfig({
  entry: {
    index: 'config/index.ts',
  },
  outDir: 'dist/config',
  format: ['esm'],
  platform: 'node',
  target: 'node18',
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
  // 依赖保持 external，本地相对模块打进 bundle
  external: [
    /^vitepress/,
    /^vite$/,
    /^markdown-it/,
    /^@/,
  ],
})
