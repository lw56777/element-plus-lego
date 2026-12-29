<p align="center">
  <img width="200px" src="images/logo.png" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/element-plus-lego">
    <img src="https://img.shields.io/npm/v/element-plus-lego.svg" alt="npm version">
  </a>
  <a href="https://www.npmjs.com/package/element-plus-lego">
    <img src="https://img.shields.io/npm/dm/element-plus-lego.svg" alt="npm downloads">
  </a>
  <a href="https://github.com/lw567/element-plus-lego/blob/main/LICENSE">
    <img src="https://img.shields.io/npm/l/element-plus-lego.svg" alt="license">
  </a>
</p>

## 🚀 项目介绍

Element Plus Lego 是一个基于 Vue3 + Element Plus 的开箱即用的二次封装组件库

## 🌐 演示地址

[查看文档](https://element-plus-lego.vercel.app/) ｜ [完整示例](https://bricklayer-admin.vercel.app)

## ✨ 特性

- 🎯 **开箱即用** - 提供完整的项目结构和配置
- 🧩 **组件封装** - 深度封装常用业务组件，减少重复代码
- 📱 **响应式设计** - 支持多种设备屏幕适配
- 🔧 **Hook 封装** - 提供常用业务逻辑 Hook
- 📦 **示例完善** - 每个组件都有对应的使用示例

## 单元测试

开发环境推荐 Node.js 24 和 pnpm 10.11.0。在仓库根目录运行 `pnpm install --frozen-lockfile` 安装依赖。

| 命令 | 用途 |
| --- | --- |
| `pnpm test` | 开发时监听文件变化 |
| `pnpm test:run` | 执行全部测试一次 |
| `pnpm test:run EplForm` | 只运行路径中包含 EplForm 的测试 |
| `pnpm test:types` | 检查测试和源码的 TypeScript 类型 |
| `pnpm test:coverage` | 生成覆盖率报告，在浏览器打开 `coverage/index.html` 查看 |

新增组件时，请同步补充 `play` 示例、`docs/components` 文档和组件目录下的 `__tests__/index.test.ts`。Hooks 和工具函数的测试放在各自的 `__tests__` 目录。优先验证组件库新增的行为，包括数据回写、插槽、异步操作和异常处理。

GitHub Actions 在推送和拉取请求时执行类型检查、覆盖率测试及库构建，并保留 7 天的覆盖率报告。发布前会自动运行单元测试，测试失败会中止构建和发布。

<p align="center">
  <img width="200px" src="images/bricklaying.GIF" />
</p>

<p align="center">少写点烂代码，多摸点真·鱼。加油！！！</p>

<p align="center">
  <img width="100px" src="images/slow.GIF" /> 
  <img width="100px" src="images/fast.GIF" />
</p>
