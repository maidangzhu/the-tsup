// 测试入口文件
export const greet = (name: string): string => {
  return `Hello, ${name}! This is built with my-tsup.`
}

export const add = (a: number, b: number): number => {
  return a + b
}

export default {
  greet,
  add,
  version: '1.0.0'
}

// 如果直接运行，打印测试信息
if (require.main === module) {
  console.log(greet('World'))
  console.log('2 + 3 =', add(2, 3))
}
