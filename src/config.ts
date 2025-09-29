import { cosmiconfigSync } from 'cosmiconfig'
import type { TsupConfig, CliOptions, Format } from './types'
import { logger } from './utils/logger'
import { fileExists, resolvePath } from './utils/paths'

// 默认配置
const DEFAULT_CONFIG: Required<TsupConfig> = {
  entry: ['src/index.ts'],
  outDir: 'dist',
  format: ['esm'],
  target: ['node14'],
  minify: false,
  sourcemap: false,
  watch: false,
  external: [],
  clean: false,
  dts: false,
  esbuildOptions: {}
}

// 配置文件搜索器
const explorer = cosmiconfigSync('tsup', {
  searchPlaces: [
    'tsup.config.js',
    'tsup.config.json',
    '.tsuprc',
    '.tsuprc.json',
    '.tsuprc.js'
  ]
})

/**
 * 规范化格式配置
 */
const normalizeFormat = (format: string | Format | Format[]): Format[] => {
  if (typeof format === 'string') {
    return format.split(',').map(f => f.trim() as Format)
  }
  if (Array.isArray(format)) {
    return format
  }
  return [format]
}

/**
 * 规范化目标配置
 */
const normalizeTarget = (target: string | string[]): string[] => {
  if (typeof target === 'string') {
    return target.split(',').map(t => t.trim())
  }
  return target
}

/**
 * 规范化入口配置
 */
const normalizeEntry = (entry: string | string[]): string[] => {
  if (typeof entry === 'string') {
    return [entry]
  }
  return entry
}

/**
 * 加载配置文件
 */
export const loadConfig = (configPath?: string): TsupConfig | null => {
  try {
    let result

    if (configPath) {
      // 指定了配置文件路径
      const resolvedPath = resolvePath(configPath)
      if (!fileExists(resolvedPath)) {
        logger.error(`Config file not found: ${configPath}`)
        return null
      }
      result = explorer.load(resolvedPath)
    } else {
      // 自动搜索配置文件
      result = explorer.search()
    }

    if (result && result.config) {
      logger.info(`Using config file: ${result.filepath}`)
      return result.config as TsupConfig
    }

    return null
  } catch (error) {
    logger.error('Failed to load config file:')
    if (error instanceof Error) {
      logger.error(error.message)
    }
    return null
  }
}

/**
 * 合并配置
 */
export const mergeConfig = (
  fileConfig: TsupConfig | null,
  cliOptions: CliOptions
): Required<TsupConfig> => {
  // 开始合并配置，优先级：CLI > 配置文件 > 默认配置
  const config: Required<TsupConfig> = { ...DEFAULT_CONFIG }

  // 应用配置文件
  if (fileConfig) {
    if (fileConfig.entry) {
      config.entry = normalizeEntry(fileConfig.entry)
    }
    if (fileConfig.outDir) {
      config.outDir = fileConfig.outDir
    }
    if (fileConfig.format) {
      config.format = normalizeFormat(fileConfig.format)
    }
    if (fileConfig.target) {
      config.target = normalizeTarget(fileConfig.target)
    }
    if (fileConfig.minify !== undefined) {
      config.minify = fileConfig.minify
    }
    if (fileConfig.sourcemap !== undefined) {
      config.sourcemap = fileConfig.sourcemap
    }
    if (fileConfig.watch !== undefined) {
      config.watch = fileConfig.watch
    }
    if (fileConfig.external) {
      config.external = fileConfig.external
    }
    if (fileConfig.clean !== undefined) {
      config.clean = fileConfig.clean
    }
    if (fileConfig.dts !== undefined) {
      config.dts = fileConfig.dts
    }
    if (fileConfig.esbuildOptions) {
      config.esbuildOptions = { ...config.esbuildOptions, ...fileConfig.esbuildOptions }
    }
  }

  // 应用 CLI 选项（覆盖配置文件）
  if (cliOptions.entry && cliOptions.entry.length > 0) {
    config.entry = cliOptions.entry
  }
  if (cliOptions.outDir) {
    config.outDir = cliOptions.outDir
  }
  if (cliOptions.format) {
    config.format = normalizeFormat(cliOptions.format)
  }
  if (cliOptions.target) {
    config.target = normalizeTarget(cliOptions.target)
  }
  if (cliOptions.minify !== undefined) {
    config.minify = cliOptions.minify
  }
  if (cliOptions.sourcemap !== undefined) {
    config.sourcemap = cliOptions.sourcemap
  }
  if (cliOptions.watch !== undefined) {
    config.watch = cliOptions.watch
  }
  if (cliOptions.clean !== undefined) {
    config.clean = cliOptions.clean
  }
  if (cliOptions.dts !== undefined) {
    config.dts = cliOptions.dts
  }

  return config
}

/**
 * 验证配置
 */
export const validateConfig = (config: Required<TsupConfig>): boolean => {
  const errors: string[] = []

  // 验证入口文件
  if (!config.entry || config.entry.length === 0) {
    errors.push('Entry files are required')
  } else {
    for (const entry of config.entry) {
      if (!fileExists(entry)) {
        errors.push(`Entry file not found: ${entry}`)
      }
    }
  }

  // 验证输出目录
  if (!config.outDir) {
    errors.push('Output directory is required')
  }

  // 验证格式
  const validFormats: Format[] = ['esm', 'cjs', 'iife', 'umd']
  for (const format of config.format) {
    if (!validFormats.includes(format as Format)) {
      errors.push(`Invalid format: ${format}. Valid formats: ${validFormats.join(', ')}`)
    }
  }

  // 显示错误
  if (errors.length > 0) {
    logger.error('Configuration validation failed:')
    errors.forEach(error => logger.error(`  - ${error}`))
    return false
  }

  return true
}

/**
 * 解析和验证最终配置
 */
export const resolveConfig = (cliOptions: CliOptions): Required<TsupConfig> | null => {
  // 加载配置文件
  const fileConfig = loadConfig(cliOptions.config)

  // 合并配置
  const config = mergeConfig(fileConfig, cliOptions)

  // 验证配置
  if (!validateConfig(config)) {
    return null
  }

  return config
}
