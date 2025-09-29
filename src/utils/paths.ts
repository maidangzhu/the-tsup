import path from 'path'
import { existsSync } from 'fs'

/**
 * 解析相对于当前工作目录的路径
 */
export const resolvePath = (filePath: string): string => {
  return path.isAbsolute(filePath) 
    ? filePath 
    : path.resolve(process.cwd(), filePath)
}

/**
 * 检查文件是否存在
 */
export const fileExists = (filePath: string): boolean => {
  return existsSync(resolvePath(filePath))
}

/**
 * 获取文件扩展名
 */
export const getExtension = (filePath: string): string => {
  return path.extname(filePath)
}

/**
 * 移除文件扩展名
 */
export const removeExtension = (filePath: string): string => {
  return path.join(
    path.dirname(filePath),
    path.basename(filePath, path.extname(filePath))
  )
}

/**
 * 规范化路径分隔符
 */
export const normalizePath = (filePath: string): string => {
  return filePath.replace(/\\/g, '/')
}

/**
 * 获取相对路径
 */
export const getRelativePath = (from: string, to: string): string => {
  return normalizePath(path.relative(from, to))
}
