# My-tsup

一个基于 esbuild 的快速构建工具，灵感来自 tsup。

## 特性

- 🚀 基于 esbuild，构建速度极快
- 📦 支持多种输出格式（ESM、CJS、UMD、IIFE）
- 🎯 零配置，开箱即用
- 📝 完整的 TypeScript 支持
- 🔍 Source map 支持
- 📁 监听模式，自动重新构建
- ⚡ 代码压缩和优化

## 安装

```bash
pnpm add my-tsup -D
```

## 快速开始

```bash
# 基础构建
my-tsup src/index.ts

# 指定输出格式
my-tsup src/index.ts --format esm,cjs

# 监听模式
my-tsup src/index.ts --watch

# 压缩代码
my-tsup src/index.ts --minify
```

## 开发

```bash
# 安装依赖
pnpm install

# 构建项目
pnpm build

# 开发模式
pnpm dev
```

## 许可证

MIT
