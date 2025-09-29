import chalk from 'chalk'

export class Logger {
  private prefix = chalk.blue('[my-tsup]')

  info(message: string): void {
    console.log(`${this.prefix} ${message}`)
  }

  success(message: string): void {
    console.log(`${this.prefix} ${chalk.green('✓')} ${message}`)
  }

  warn(message: string): void {
    console.log(`${this.prefix} ${chalk.yellow('⚠')} ${message}`)
  }

  error(message: string): void {
    console.log(`${this.prefix} ${chalk.red('✗')} ${message}`)
  }

  debug(message: string): void {
    if (process.env.DEBUG) {
      console.log(`${this.prefix} ${chalk.gray('[DEBUG]')} ${message}`)
    }
  }

  time(label: string): void {
    console.time(`${this.prefix} ${label}`)
  }

  timeEnd(label: string): void {
    console.timeEnd(`${this.prefix} ${label}`)
  }
}

export const logger = new Logger()
