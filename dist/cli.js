#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/cli.ts
var cli_exports = {};
__export(cli_exports, {
  main: () => main,
  parseExternals: () => parseExternals,
  parseFormats: () => parseFormats,
  parseTargets: () => parseTargets
});
module.exports = __toCommonJS(cli_exports);
var import_commander = require("commander");
var import_chalk2 = __toESM(require("chalk"));

// src/config.ts
var import_cosmiconfig = require("cosmiconfig");

// src/utils/logger.ts
var import_chalk = __toESM(require("chalk"));
var Logger = class {
  constructor() {
    this.prefix = import_chalk.default.blue("[my-tsup]");
  }
  info(message) {
    console.log(`${this.prefix} ${message}`);
  }
  success(message) {
    console.log(`${this.prefix} ${import_chalk.default.green("\u2713")} ${message}`);
  }
  warn(message) {
    console.log(`${this.prefix} ${import_chalk.default.yellow("\u26A0")} ${message}`);
  }
  error(message) {
    console.log(`${this.prefix} ${import_chalk.default.red("\u2717")} ${message}`);
  }
  debug(message) {
    if (process.env.DEBUG) {
      console.log(`${this.prefix} ${import_chalk.default.gray("[DEBUG]")} ${message}`);
    }
  }
  time(label) {
    console.time(`${this.prefix} ${label}`);
  }
  timeEnd(label) {
    console.timeEnd(`${this.prefix} ${label}`);
  }
};
var logger = new Logger();

// src/utils/paths.ts
var import_path = __toESM(require("path"));
var import_fs = require("fs");
var resolvePath = (filePath) => {
  return import_path.default.isAbsolute(filePath) ? filePath : import_path.default.resolve(process.cwd(), filePath);
};
var fileExists = (filePath) => {
  return (0, import_fs.existsSync)(resolvePath(filePath));
};
var normalizePath = (filePath) => {
  return filePath.replace(/\\/g, "/");
};

// src/config.ts
var DEFAULT_CONFIG = {
  entry: ["src/index.ts"],
  outDir: "dist",
  format: ["esm"],
  target: ["node14"],
  minify: false,
  sourcemap: false,
  watch: false,
  external: [],
  clean: false,
  dts: false,
  esbuildOptions: {}
};
var explorer = (0, import_cosmiconfig.cosmiconfigSync)("tsup", {
  searchPlaces: [
    "tsup.config.js",
    "tsup.config.json",
    ".tsuprc",
    ".tsuprc.json",
    ".tsuprc.js"
  ]
});
var normalizeFormat = (format) => {
  if (typeof format === "string") {
    return format.split(",").map((f) => f.trim());
  }
  if (Array.isArray(format)) {
    return format;
  }
  return [format];
};
var normalizeTarget = (target) => {
  if (typeof target === "string") {
    return target.split(",").map((t) => t.trim());
  }
  return target;
};
var normalizeEntry = (entry) => {
  if (typeof entry === "string") {
    return [entry];
  }
  return entry;
};
var loadConfig = (configPath) => {
  try {
    let result;
    if (configPath) {
      const resolvedPath = resolvePath(configPath);
      if (!fileExists(resolvedPath)) {
        logger.error(`Config file not found: ${configPath}`);
        return null;
      }
      result = explorer.load(resolvedPath);
    } else {
      result = explorer.search();
    }
    if (result && result.config) {
      logger.info(`Using config file: ${result.filepath}`);
      return result.config;
    }
    return null;
  } catch (error) {
    logger.error("Failed to load config file:");
    if (error instanceof Error) {
      logger.error(error.message);
    }
    return null;
  }
};
var mergeConfig = (fileConfig, cliOptions) => {
  const config = { ...DEFAULT_CONFIG };
  if (fileConfig) {
    if (fileConfig.entry) {
      config.entry = normalizeEntry(fileConfig.entry);
    }
    if (fileConfig.outDir) {
      config.outDir = fileConfig.outDir;
    }
    if (fileConfig.format) {
      config.format = normalizeFormat(fileConfig.format);
    }
    if (fileConfig.target) {
      config.target = normalizeTarget(fileConfig.target);
    }
    if (fileConfig.minify !== void 0) {
      config.minify = fileConfig.minify;
    }
    if (fileConfig.sourcemap !== void 0) {
      config.sourcemap = fileConfig.sourcemap;
    }
    if (fileConfig.watch !== void 0) {
      config.watch = fileConfig.watch;
    }
    if (fileConfig.external) {
      config.external = fileConfig.external;
    }
    if (fileConfig.clean !== void 0) {
      config.clean = fileConfig.clean;
    }
    if (fileConfig.dts !== void 0) {
      config.dts = fileConfig.dts;
    }
    if (fileConfig.esbuildOptions) {
      config.esbuildOptions = { ...config.esbuildOptions, ...fileConfig.esbuildOptions };
    }
  }
  if (cliOptions.entry && cliOptions.entry.length > 0) {
    config.entry = cliOptions.entry;
  }
  if (cliOptions.outDir) {
    config.outDir = cliOptions.outDir;
  }
  if (cliOptions.format) {
    config.format = normalizeFormat(cliOptions.format);
  }
  if (cliOptions.target) {
    config.target = normalizeTarget(cliOptions.target);
  }
  if (cliOptions.minify !== void 0) {
    config.minify = cliOptions.minify;
  }
  if (cliOptions.sourcemap !== void 0) {
    config.sourcemap = cliOptions.sourcemap;
  }
  if (cliOptions.watch !== void 0) {
    config.watch = cliOptions.watch;
  }
  if (cliOptions.clean !== void 0) {
    config.clean = cliOptions.clean;
  }
  if (cliOptions.dts !== void 0) {
    config.dts = cliOptions.dts;
  }
  return config;
};
var validateConfig = (config) => {
  const errors = [];
  if (!config.entry || config.entry.length === 0) {
    errors.push("Entry files are required");
  } else {
    for (const entry of config.entry) {
      if (!fileExists(entry)) {
        errors.push(`Entry file not found: ${entry}`);
      }
    }
  }
  if (!config.outDir) {
    errors.push("Output directory is required");
  }
  const validFormats = ["esm", "cjs", "iife", "umd"];
  for (const format of config.format) {
    if (!validFormats.includes(format)) {
      errors.push(`Invalid format: ${format}. Valid formats: ${validFormats.join(", ")}`);
    }
  }
  if (errors.length > 0) {
    logger.error("Configuration validation failed:");
    errors.forEach((error) => logger.error(`  - ${error}`));
    return false;
  }
  return true;
};
var resolveConfig = (cliOptions) => {
  const fileConfig = loadConfig(cliOptions.config);
  const config = mergeConfig(fileConfig, cliOptions);
  if (!validateConfig(config)) {
    return null;
  }
  return config;
};

// src/bundler.ts
var import_esbuild = require("esbuild");
var import_fs2 = require("fs");
var import_path2 = __toESM(require("path"));
var getFormatConfig = (format) => {
  switch (format) {
    case "esm":
      return {
        format: "esm",
        target: ["es2020"],
        splitting: true,
        // ESM 支持代码分割
        platform: "neutral"
      };
    case "cjs":
      return {
        format: "cjs",
        target: ["node14"],
        platform: "node"
      };
    case "iife":
      return {
        format: "iife",
        target: ["es2015"],
        platform: "browser"
      };
    case "umd":
      return {
        format: "iife",
        // UMD 基于 IIFE 实现
        target: ["es2015"],
        platform: "browser",
        globalName: "MyTsup"
        // 可以后续从配置中获取
      };
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
};
var getOutputFileName = (entryFile, format) => {
  const baseName = import_path2.default.basename(entryFile, import_path2.default.extname(entryFile));
  switch (format) {
    case "esm":
      return `${baseName}.mjs`;
    case "cjs":
      return `${baseName}.js`;
    case "iife":
      return `${baseName}.iife.js`;
    case "umd":
      return `${baseName}.umd.js`;
    default:
      return `${baseName}.js`;
  }
};
var cleanOutDir = async (outDir) => {
  try {
    const resolvedOutDir = resolvePath(outDir);
    if (await import_fs2.promises.stat(resolvedOutDir).catch(() => false)) {
      await import_fs2.promises.rm(resolvedOutDir, { recursive: true, force: true });
      logger.info(`Cleaned output directory: ${outDir}`);
    }
  } catch (error) {
    logger.warn(`Failed to clean output directory: ${error}`);
  }
};
var buildFormat = async (config, format) => {
  const formatConfig = getFormatConfig(format);
  const entryPoints = config.entry.map((entryFile) => {
    const resolvedEntry = resolvePath(entryFile);
    if (!fileExists(resolvedEntry)) {
      throw new Error(`Entry file not found: ${entryFile}`);
    }
    return resolvedEntry;
  });
  const isESM = format === "esm";
  const outputFiles = [];
  let buildOptions;
  if (isESM && formatConfig.splitting) {
    const formatOutDir = import_path2.default.join(config.outDir, format);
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
    };
    entryPoints.forEach((entryFile) => {
      const outputFileName = getOutputFileName(entryFile, format);
      outputFiles.push(import_path2.default.join(formatOutDir, outputFileName));
    });
  } else {
    if (entryPoints.length > 1) {
      throw new Error(`Format ${format} does not support multiple entry points`);
    }
    const outputFileName = getOutputFileName(config.entry[0], format);
    const outfile = import_path2.default.join(config.outDir, outputFileName);
    outputFiles.push(outfile);
    buildOptions = {
      entryPoints,
      outfile,
      bundle: true,
      ...formatConfig,
      ...config.esbuildOptions,
      minify: config.minify,
      sourcemap: config.sourcemap,
      external: config.external,
      metafile: true,
      write: true
    };
  }
  logger.debug(`Building ${config.entry.join(", ")} \u2192 ${format} format`);
  const result = await (0, import_esbuild.build)(buildOptions);
  return {
    format,
    result,
    outputFiles
  };
};
var bundle = async (config) => {
  const startTime = Date.now();
  try {
    logger.info("\u{1F680} Starting build...");
    if (config.clean) {
      await cleanOutDir(config.outDir);
    }
    const resolvedOutDir = resolvePath(config.outDir);
    await import_fs2.promises.mkdir(resolvedOutDir, { recursive: true });
    const buildPromises = config.format.map((format) => buildFormat(config, format));
    const buildResults = await Promise.all(buildPromises);
    const allOutputFiles = buildResults.flatMap((result) => result.outputFiles);
    const duration = Date.now() - startTime;
    logger.success(`\u2728 Build completed in ${duration}ms`);
    for (const result of buildResults) {
      logger.info(`\u{1F4E6} ${result.format.toUpperCase()}: ${result.outputFiles.length} file(s)`);
      for (const file of result.outputFiles) {
        const relativePath = normalizePath(import_path2.default.relative(process.cwd(), file));
        try {
          const stats = await import_fs2.promises.stat(file);
          const sizeKB = (stats.size / 1024).toFixed(1);
          logger.info(`   ${relativePath} (${sizeKB} KB)`);
        } catch {
          logger.info(`   ${relativePath}`);
        }
      }
    }
    return {
      success: true,
      outputFiles: allOutputFiles,
      errors: [],
      warnings: [],
      duration
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("\u274C Build failed:");
    logger.error(errorMessage);
    return {
      success: false,
      outputFiles: [],
      errors: [errorMessage],
      warnings: [],
      duration
    };
  }
};
var BuildContext = class {
  constructor(config, isWatch = false) {
    this.config = config;
    this.isWatch = isWatch;
  }
  async build() {
    return bundle(this.config);
  }
  // TODO: 实现监听模式
  async watch() {
    throw new Error("Watch mode not implemented yet");
  }
  dispose() {
  }
};

// src/index.ts
var version = "1.0.0";

// src/cli.ts
var program = new import_commander.Command();
var parseFormats = (formatStr) => {
  return formatStr.split(",").map((f) => f.trim()).filter((f) => ["esm", "cjs", "iife", "umd"].includes(f));
};
var parseTargets = (targetStr) => {
  return targetStr.split(",").map((t) => t.trim());
};
var parseExternals = (externalStr) => {
  return externalStr.split(",").map((e) => e.trim());
};
var showVersion = () => {
  console.log(import_chalk2.default.blue("my-tsup"), import_chalk2.default.gray(`v${version}`));
  console.log(import_chalk2.default.gray("A fast build tool based on esbuild"));
};
var showHelp = () => {
  console.log(`
${import_chalk2.default.blue("my-tsup")} ${import_chalk2.default.gray(`v${version}`)}

${import_chalk2.default.bold("Usage:")}
  my-tsup [entry] [options]

${import_chalk2.default.bold("Options:")}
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

${import_chalk2.default.bold("Examples:")}
  my-tsup                           # Build src/index.ts
  my-tsup src/main.ts               # Build specific file
  my-tsup --format esm,cjs          # Multiple formats
  my-tsup --watch                   # Watch mode
  my-tsup --minify --sourcemap      # Production build
  my-tsup --external react,lodash   # Exclude dependencies

${import_chalk2.default.bold("Config file:")}
  Create a ${import_chalk2.default.cyan("tsup.config.js")} or ${import_chalk2.default.cyan("tsup.config.ts")} file:

  ${import_chalk2.default.gray("export default {")}
  ${import_chalk2.default.gray('  entry: "src/index.ts",')}
  ${import_chalk2.default.gray('  format: ["esm", "cjs"],')}
  ${import_chalk2.default.gray('  target: "node14",')}
  ${import_chalk2.default.gray('  outDir: "dist"')}
  ${import_chalk2.default.gray("}")}
`);
};
var main = async () => {
  try {
    program.name("my-tsup").version(version, "-v, --version", "Show version number").description("A fast build tool based on esbuild").argument("[entry...]", "Entry files", ["src/index.ts"]).option("-o, --out-dir <dir>", "Output directory", "dist").option("-f, --format <format>", "Output format (esm,cjs,iife,umd)", "esm").option("-t, --target <target>", "Build target", "node14").option("-m, --minify", "Minify output", false).option("-s, --sourcemap", "Generate sourcemap", false).option("-w, --watch", "Watch mode", false).option("-c, --clean", "Clean output directory", false).option("-d, --dts", "Generate declaration files", false).option("--external <deps>", "External dependencies").option("--config <file>", "Config file path").option("-h, --help", "Show help", false);
    program.parse(process.argv);
    const args = program.args;
    const options = program.opts();
    if (options.help) {
      showHelp();
      process.exit(0);
    }
    if (options.version) {
      showVersion();
      process.exit(0);
    }
    const cliOptions = {
      entry: args.length > 0 ? args : ["src/index.ts"],
      outDir: options.outDir,
      format: options.format,
      target: options.target,
      minify: options.minify,
      sourcemap: options.sourcemap,
      watch: options.watch,
      clean: options.clean,
      dts: options.dts,
      config: options.config
    };
    const config = resolveConfig(cliOptions);
    if (!config) {
      logger.error("Configuration failed");
      process.exit(1);
    }
    logger.info("Build configuration:");
    console.log(import_chalk2.default.gray("  Entry:"), import_chalk2.default.cyan(Array.isArray(config.entry) ? config.entry.join(", ") : config.entry));
    console.log(import_chalk2.default.gray("  Output:"), import_chalk2.default.cyan(config.outDir));
    console.log(import_chalk2.default.gray("  Format:"), import_chalk2.default.cyan(Array.isArray(config.format) ? config.format.join(", ") : config.format));
    console.log(import_chalk2.default.gray("  Target:"), import_chalk2.default.cyan(Array.isArray(config.target) ? config.target.join(", ") : config.target));
    if (config.minify) {
      console.log(import_chalk2.default.gray("  Minify:"), import_chalk2.default.green("enabled"));
    }
    if (config.sourcemap) {
      console.log(import_chalk2.default.gray("  Sourcemap:"), import_chalk2.default.green("enabled"));
    }
    if (config.watch) {
      console.log(import_chalk2.default.gray("  Watch:"), import_chalk2.default.green("enabled"));
    }
    if (config.dts) {
      console.log(import_chalk2.default.gray("  TypeScript declarations:"), import_chalk2.default.green("enabled"));
    }
    if (config.external.length > 0) {
      console.log(import_chalk2.default.gray("  External:"), import_chalk2.default.cyan(config.external.join(", ")));
    }
    if (config.watch) {
      const buildContext = new BuildContext(config, true);
      logger.info("\u{1F4C1} Watch mode enabled - watching for changes...");
      try {
        await buildContext.watch();
      } catch (error) {
        logger.error("Watch mode failed:");
        if (error instanceof Error) {
          logger.error(error.message);
        }
        process.exit(1);
      }
    } else {
      const result = await bundle(config);
      if (!result.success) {
        logger.error("Build failed!");
        result.errors.forEach((error) => logger.error(error));
        process.exit(1);
      }
      if (result.warnings.length > 0) {
        result.warnings.forEach((warning) => logger.warn(warning));
      }
      logger.success("\u{1F389} Build completed successfully!");
    }
  } catch (error) {
    logger.error("CLI parsing failed:");
    if (error instanceof Error) {
      console.error(import_chalk2.default.red(error.message));
    } else {
      console.error(import_chalk2.default.red(String(error)));
    }
    process.exit(1);
  }
};
if (require.main === module) {
  main().catch((error) => {
    logger.error("Unexpected error:");
    console.error(error);
    process.exit(1);
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  main,
  parseExternals,
  parseFormats,
  parseTargets
});
//# sourceMappingURL=cli.js.map
