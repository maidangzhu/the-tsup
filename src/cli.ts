import { Command } from 'commander'
import chalk from 'chalk'
import { version } from './index'
import { logger } from './utils/logger'
import { resolveConfig } from './config'
import { bundle, BuildContext } from './bundler'
import type { CliOptions, Format } from './types'

// 创建命令行程序
const program = new Command()

// 解析格式字符串
const parseFormats = (formatStr: string): Format[] => {
  return formatStr
    .split(',')
    .map(f => f.trim() as Format)
    .filter(f => ['esm', 'cjs', 'iife', 'umd'].includes(f))
}

// 解析目标环境
const parseTargets = (targetStr: string): string[] => {
  return targetStr.split(',').map(t => t.trim())
}

// 解析外部依赖
const parseExternals = (externalStr: string): string[] => {
  return externalStr.split(',').map(e => e.trim())
}

// 显示版本信息
const showVersion = (): void => {
  console.log(chalk.blue('my-tsup'), chalk.gray(`v${version}`))
  console.log(chalk.gray('A fast build tool based on esbuild'))
}

// 显示帮助信息
const showHelp = (): void => {
  console.log(`
${chalk.blue('my-tsup')} ${chalk.gray(`v${version}`)}

${chalk.bold('Usage:')}
  my-tsup [entry] [options]

${chalk.bold('Options:')}
  -e, --entry <file>        Entry file(s) (default: src/index.ts)
  -o, --out-dir <dir>       Output directory (default: dist)
  -f, --format <format>     Output format: esm,cjs,iife,umd (default: esm)
  -t, --target <target>     Build target (default: node14)
  -m, --minify              Minify output
  -s, --sourcemap           Generate sourcemap
  -w, --watch               Watch mode
  -c, --clean               Clean output directory before build
  -d, --dts                 Generate declaration files
  --external <deps>         External dependencies (comma separated)
  --config <file>           Config file path
  -h, --help                Show help
  -v, --version             Show version

${chalk.bold('Examples:')}
  my-tsup                           # Build src/index.ts
  my-tsup src/main.ts               # Build specific file
  my-tsup --format esm,cjs          # Multiple formats
  my-tsup --watch                   # Watch mode
  my-tsup --minify --sourcemap      # Production build
  my-tsup --external react,lodash   # Exclude dependencies

${chalk.bold('Config file:')}
  Create a ${chalk.cyan('tsup.config.js')} or ${chalk.cyan('tsup.config.ts')} file:

  ${chalk.gray('export default {')}
  ${chalk.gray('  entry: "src/index.ts",')}
  ${chalk.gray('  format: ["esm", "cjs"],')}
  ${chalk.gray('  target: "node14",')}
  ${chalk.gray('  outDir: "dist"')}
  ${chalk.gray('}')}
`)
}

// 主函数
const main = async (): Promise<void> => {
  try {
    // 配置命令行程序
    program
      .name('my-tsup')
      .version(version, '-v, --version', 'Show version number')
      .description('A fast build tool based on esbuild')
      .argument('[entry...]', 'Entry files', ['src/index.ts'])
      .option('-o, --out-dir <dir>', 'Output directory', 'dist')
      .option('-f, --format <format>', 'Output format (esm,cjs,iife,umd)', 'esm')
      .option('-t, --target <target>', 'Build target', 'node14')
      .option('-m, --minify', 'Minify output', false)
      .option('-s, --sourcemap', 'Generate sourcemap', false)
      .option('-w, --watch', 'Watch mode', false)
      .option('-c, --clean', 'Clean output directory', false)
      .option('-d, --dts', 'Generate declaration files', false)
      .option('--external <deps>', 'External dependencies')
      .option('--config <file>', 'Config file path')
      .option('-h, --help', 'Show help', false)

    // 解析命令行参数
    program.parse(process.argv)

    const args = program.args
    const options = program.opts()

    // 处理帮助和版本
    if (options.help) {
      showHelp()
      process.exit(0)
    }

    if (options.version) {
      showVersion()
      process.exit(0)
    }

    // 构建 CLI 选项对象
    const cliOptions: CliOptions = {
      entry: args.length > 0 ? args : ['src/index.ts'],
      outDir: options.outDir,
      format: options.format,
      target: options.target,
      minify: options.minify,
      sourcemap: options.sourcemap,
      watch: options.watch,
      clean: options.clean,
      dts: options.dts,
      config: options.config
    }

    // 解析和验证配置
    const config = resolveConfig(cliOptions)
    if (!config) {
      logger.error('Configuration failed')
      process.exit(1)
    }

    // 显示最终配置信息
    logger.info('Build configuration:')
    console.log(chalk.gray('  Entry:'), chalk.cyan(Array.isArray(config.entry) ? config.entry.join(', ') : config.entry))
    console.log(chalk.gray('  Output:'), chalk.cyan(config.outDir))
    console.log(chalk.gray('  Format:'), chalk.cyan(Array.isArray(config.format) ? config.format.join(', ') : config.format))
    console.log(chalk.gray('  Target:'), chalk.cyan(Array.isArray(config.target) ? config.target.join(', ') : config.target))
    
    if (config.minify) {
      console.log(chalk.gray('  Minify:'), chalk.green('enabled'))
    }
    
    if (config.sourcemap) {
      console.log(chalk.gray('  Sourcemap:'), chalk.green('enabled'))
    }
    
    if (config.watch) {
      console.log(chalk.gray('  Watch:'), chalk.green('enabled'))
    }

    if (config.dts) {
      console.log(chalk.gray('  TypeScript declarations:'), chalk.green('enabled'))
    }

    if (config.external.length > 0) {
      console.log(chalk.gray('  External:'), chalk.cyan(config.external.join(', ')))
    }

    // 开始构建
    if (config.watch) {
      // 监听模式
      const buildContext = new BuildContext(config, true)
      logger.info('📁 Watch mode enabled - watching for changes...')
      try {
        await buildContext.watch()
      } catch (error) {
        logger.error('Watch mode failed:')
        if (error instanceof Error) {
          logger.error(error.message)
        }
        process.exit(1)
      }
    } else {
      // 单次构建
      const result = await bundle(config)
      
      if (!result.success) {
        logger.error('Build failed!')
        result.errors.forEach(error => logger.error(error))
        process.exit(1)
      }
      
      if (result.warnings.length > 0) {
        result.warnings.forEach(warning => logger.warn(warning))
      }
      
      logger.success('🎉 Build completed successfully!')
    }

  } catch (error) {
    logger.error('CLI parsing failed:')
    if (error instanceof Error) {
      console.error(chalk.red(error.message))
    } else {
      console.error(chalk.red(String(error)))
    }
    process.exit(1)
  }
}

// 导出供测试使用
export { parseFormats, parseTargets, parseExternals, main }

// 如果直接运行此文件，则执行主函数
if (require.main === module) {
  main().catch((error) => {
    logger.error('Unexpected error:')
    console.error(error)
    process.exit(1)
  })
}
