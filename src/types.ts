import type { BuildOptions } from 'esbuild'

// 支持的输出格式
export type Format = 'esm' | 'cjs' | 'iife' | 'umd'

// 基础配置接口
export interface TsupConfig {
  // 入口文件
  entry?: string | string[]
  // 输出目录
  outDir?: string
  // 输出格式
  format?: Format | Format[]
  // 目标环境
  target?: string | string[]
  // 是否压缩
  minify?: boolean
  // 是否生成 sourcemap
  sourcemap?: boolean
  // 监听模式
  watch?: boolean
  // 外部依赖
  external?: string[]
  // 是否清理输出目录
  clean?: boolean
  // 是否生成类型声明文件
  dts?: boolean
  // 自定义 esbuild 选项
  esbuildOptions?: Partial<BuildOptions>
}

// CLI 参数接口
export interface CliOptions {
  entry?: string[]
  outDir?: string
  format?: string
  target?: string
  minify?: boolean
  sourcemap?: boolean
  watch?: boolean
  clean?: boolean
  dts?: boolean
  config?: string
  help?: boolean
  version?: boolean
}

// 构建上下文
export interface BuildContext {
  config: Required<TsupConfig>
  isWatch: boolean
  startTime: number
}

// 构建结果
export interface BuildResult {
  success: boolean
  outputFiles: string[]
  errors: string[]
  warnings: string[]
  duration: number
}
