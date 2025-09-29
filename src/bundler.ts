import { build, BuildOptions, BuildResult as EsbuildResult } from 'esbuild'
import { promises as fs } from 'fs'
import path from 'path'
import { logger } from './utils/logger'
import { resolvePath, fileExists, normalizePath } from './utils/paths'
import type { TsupConfig, BuildResult, Format } from './types'

/**
 * 根据格式获取 esbuild 配置
 */
const getFormatConfig = (format: Format): Partial<BuildOptions> => {
  switch (format) {
    case 'esm':
      return {
        format: 'esm',
        target: ['es2020'],
        splitting: true, // ESM 支持代码分割
        platform: 'neutral'
      }
    case 'cjs':
      return {
        format: 'cjs',
        target: ['node14'],
        platform: 'node'
      }
    case 'iife':
      return {
        format: 'iife',
        target: ['es2015'],
        platform: 'browser'
      }
    case 'umd':
      return {
        format: 'iife', // UMD 基于 IIFE 实现
        target: ['es2015'],
        platform: 'browser',
        globalName: 'MyTsup' // 可以后续从配置中获取
      }
    default:
      throw new Error(`Unsupported format: ${format}`)
  }
}

/**
 * 获取输出文件名
 */
const getOutputFileName = (entryFile: string, format: Format): string => {
  const baseName = path.basename(entryFile, path.extname(entryFile))
  
  switch (format) {
    case 'esm':
      return `${baseName}.mjs`
    case 'cjs':
      return `${baseName}.js`
    case 'iife':
      return `${baseName}.iife.js`
    case 'umd':
      return `${baseName}.umd.js`
    default:
      return `${baseName}.js`
  }
}

/**
 * 清理输出目录
 */
export const cleanOutDir = async (outDir: string): Promise<void> => {
  try {
    const resolvedOutDir = resolvePath(outDir)
    if (await fs.stat(resolvedOutDir).catch(() => false)) {
      await fs.rm(resolvedOutDir, { recursive: true, force: true })
      logger.info(`Cleaned output directory: ${outDir}`)
    }
  } catch (error) {
    logger.warn(`Failed to clean output directory: ${error}`)
  }
}

/**
 * 单个格式的构建
 */
const buildFormat = async (
  config: Required<TsupConfig>,
  format: Format
): Promise<{ format: Format; result: EsbuildResult; outputFiles: string[] }> => {
  const formatConfig = getFormatConfig(format)
  
  // 解析所有入口文件
  const entryPoints = config.entry.map(entryFile => {
    const resolvedEntry = resolvePath(entryFile)
    
    if (!fileExists(resolvedEntry)) {
      throw new Error(`Entry file not found: ${entryFile}`)
    }
    
    return resolvedEntry
  })

  // 根据格式决定输出配置
  const isESM = format === 'esm'
  const outputFiles: string[] = []
  
  let buildOptions: BuildOptions

  if (isESM && formatConfig.splitting) {
    // ESM 格式支持代码分割，使用 outdir
    const formatOutDir = path.join(config.outDir, format)
    
    buildOptions = {
      entryPoints,
      outdir: formatOutDir,
      bundle: true,
      ...formatConfig,
      ...config.esbuildOptions,
      minify: config.minify,
      sourcemap: config.sourcemap,
      external: config.external,
      metafile: true,
      write: true
    }
    
    // 预测输出文件名（实际文件名由 esbuild 决定）
    entryPoints.forEach(entryFile => {
      const outputFileName = getOutputFileName(entryFile, format)
      outputFiles.push(path.join(formatOutDir, outputFileName))
    })
  } else {
    // 其他格式使用 outfile（单文件输出）
    if (entryPoints.length > 1) {
      throw new Error(`Format ${format} does not support multiple entry points`)
    }
    
    const outputFileName = getOutputFileName(config.entry[0], format)
    const outfile = path.join(config.outDir, outputFileName)
    outputFiles.push(outfile)

    buildOptions = {
      entryPoints: entryPoints,
      outfile,
      bundle: true,
      ...formatConfig,
      ...config.esbuildOptions,
      minify: config.minify,
      sourcemap: config.sourcemap,
      external: config.external,
      metafile: true,
      write: true
    }
  }

  logger.debug(`Building ${config.entry.join(', ')} → ${format} format`)
  
  const result = await build(buildOptions)
  
  return {
    format,
    result,
    outputFiles
  }
}

/**
 * 主构建函数
 */
export const bundle = async (config: Required<TsupConfig>): Promise<BuildResult> => {
  const startTime = Date.now()
  
  try {
    logger.info('🚀 Starting build...')
    
    // 清理输出目录
    if (config.clean) {
      await cleanOutDir(config.outDir)
    }

    // 确保输出目录存在
    const resolvedOutDir = resolvePath(config.outDir)
    await fs.mkdir(resolvedOutDir, { recursive: true })

    // 为每种格式构建
    const buildPromises = config.format.map(format => buildFormat(config, format))
    const buildResults = await Promise.all(buildPromises)

    // 收集所有输出文件
    const allOutputFiles = buildResults.flatMap(result => result.outputFiles)
    
    // 显示构建结果
    const duration = Date.now() - startTime
    
    logger.success(`✨ Build completed in ${duration}ms`)
    
    // 显示输出文件信息
    for (const result of buildResults) {
      logger.info(`📦 ${result.format.toUpperCase()}: ${result.outputFiles.length} file(s)`)
      for (const file of result.outputFiles) {
        const relativePath = normalizePath(path.relative(process.cwd(), file))
        
        // 显示文件大小
        try {
          const stats = await fs.stat(file)
          const sizeKB = (stats.size / 1024).toFixed(1)
          logger.info(`   ${relativePath} (${sizeKB} KB)`)
        } catch {
          logger.info(`   ${relativePath}`)
        }
      }
    }

    return {
      success: true,
      outputFiles: allOutputFiles,
      errors: [],
      warnings: [],
      duration
    }

  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : String(error)
    
    logger.error('❌ Build failed:')
    logger.error(errorMessage)

    return {
      success: false,
      outputFiles: [],
      errors: [errorMessage],
      warnings: [],
      duration
    }
  }
}

/**
 * 构建上下文类 - 用于监听模式等高级功能
 */
export class BuildContext {
  constructor(
    public config: Required<TsupConfig>,
    public isWatch: boolean = false
  ) {}

  async build(): Promise<BuildResult> {
    return bundle(this.config)
  }

  // TODO: 实现监听模式
  async watch(): Promise<void> {
    throw new Error('Watch mode not implemented yet')
  }

  dispose(): void {
    // 清理资源
  }
}
