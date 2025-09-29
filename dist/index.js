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

// src/index.ts
var src_exports = {};
__export(src_exports, {
  BuildContext: () => BuildContext,
  bundle: () => bundle,
  cleanOutDir: () => cleanOutDir,
  fileExists: () => fileExists,
  getExtension: () => getExtension,
  getRelativePath: () => getRelativePath,
  loadConfig: () => loadConfig,
  logger: () => logger,
  mergeConfig: () => mergeConfig,
  normalizePath: () => normalizePath,
  removeExtension: () => removeExtension,
  resolveConfig: () => resolveConfig,
  resolvePath: () => resolvePath,
  validateConfig: () => validateConfig,
  version: () => version
});
module.exports = __toCommonJS(src_exports);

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
var getExtension = (filePath) => {
  return import_path.default.extname(filePath);
};
var removeExtension = (filePath) => {
  return import_path.default.join(
    import_path.default.dirname(filePath),
    import_path.default.basename(filePath, import_path.default.extname(filePath))
  );
};
var normalizePath = (filePath) => {
  return filePath.replace(/\\/g, "/");
};
var getRelativePath = (from, to) => {
  return normalizePath(import_path.default.relative(from, to));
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BuildContext,
  bundle,
  cleanOutDir,
  fileExists,
  getExtension,
  getRelativePath,
  loadConfig,
  logger,
  mergeConfig,
  normalizePath,
  removeExtension,
  resolveConfig,
  resolvePath,
  validateConfig,
  version
});
//# sourceMappingURL=index.js.map
