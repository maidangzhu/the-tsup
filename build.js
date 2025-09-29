const { build } = require('esbuild')
const { readFileSync } = require('fs')

// 读取 package.json 获取版本和依赖信息
const pkg = JSON.parse(readFileSync('./package.json', 'utf8'))

// 获取所有 dependencies 作为 external
const external = [
  ...Object.keys(pkg.dependencies || {}),
  ...Object.keys(pkg.peerDependencies || {}),
  // Node.js 内置模块
  'fs', 'path', 'process', 'util', 'events', 'stream', 'child_process'
]

async function buildProject() {
  try {
    console.log('🚀 Building my-tsup with esbuild...')
    
    // 构建 CLI 文件 (需要 shebang)
    await build({
      entryPoints: ['src/cli.ts'],
      outfile: 'dist/cli.js',
      bundle: true,
      platform: 'node',
      target: 'node16',
      format: 'cjs',
      sourcemap: true,
      external,
      minify: false,
      banner: {
        js: '#!/usr/bin/env node'
      }
    })
    
    // 构建库文件 (不需要 shebang)
    await build({
      entryPoints: ['src/index.ts'],
      outfile: 'dist/index.js',
      bundle: true,
      platform: 'node',
      target: 'node16',
      format: 'cjs',
      sourcemap: true,
      external,
      minify: false
    })
    
    console.log('✅ Build completed successfully!')
    
  } catch (error) {
    console.error('❌ Build failed:', error)
    process.exit(1)
  }
}

buildProject()
