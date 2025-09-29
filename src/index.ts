// 导出主要的类型和接口
export type { TsupConfig, Format, CliOptions, BuildResult } from './types'

// 导出配置相关功能
export { loadConfig, mergeConfig, validateConfig, resolveConfig } from './config'

// 导出核心打包功能
export { bundle, BuildContext, cleanOutDir } from './bundler'

// 导出工具函数
export { logger } from './utils/logger'
export * from './utils/paths'

// 版本信息
export const version = '1.0.0'