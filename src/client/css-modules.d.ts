/**
 * CSS Modules 的类型面：构建期由 lightningcss 哈希类名，运行时导出的是
 * 类名映射（见 tsdown.config.ts 的 pb-css-inline 插件），这里按只读
 * Record 声明，键写错会在运行时拿到 undefined 而不是编译错误——
 * 与 dsh-better-sidebar 的 css-modules.d.ts 同一约定。
 */
declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>
  export default classes
}
