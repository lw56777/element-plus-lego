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

## 发布 npm 包

1. 将常规 PR 合入 `main`，确保合并后的提交标题保留类型。Release Please 会累计未发布的改动，创建或更新发版 PR。普通 `fix:` 和 `perf:` 升补丁版本，`feat:` 升次版本，`feat!:` 等破坏性变更升主版本。单独的 `docs:`、`test:`、`ci:` 和 `chore:` 通常不会触发发版。
2. 准备发布时，检查发版 PR 中的 `package.json`、`.release-please-manifest.json` 和 [CHANGELOG.md](./CHANGELOG.md)，按仓库审核规则合并。保留机器人生成的标题、说明和标签，无需手动改版本或运行 `npm publish`。
3. 打开 [Release 工作流](https://github.com/lw56777/element-plus-lego/actions/workflows/release.yml)。创建 Git 标签和 GitHub Release 后，工作流对发布提交执行类型检查、单元测试和构建，再通过 npm 受信任发布上传同一份压缩包。用 `npm view element-plus-lego version` 核对结果。

首次自动发版从 [1.8.2 的提交](https://github.com/lw56777/element-plus-lego/commit/09116365ab8bfeb92b8d417fe8974a0b3eeb6e56) 开始。该版本没有 Git 标签。首次查看版本差异时，若自动对比链接中的 `v1.8.2` 无法解析，可将它替换为 `09116365ab8bfeb92b8d417fe8974a0b3eeb6e56`。

### 维护与重试

- GitHub Actions 需允许创建 PR。GitHub 环境 `npm` 只允许 `main` 分支部署。发布任务通过 OIDC 获取临时凭证，无需配置 NPM_TOKEN。
- [npm 受信任发布者](https://docs.npmjs.com/trusted-publishers/) 绑定仓库 `lw56777/element-plus-lego`、工作流文件 `release.yml` 和环境 `npm`。新绑定须在 2 天内首次成功发布。若已过期，在 npm 包设置中只删除对应的过期绑定，再用下面的命令重新绑定。
- 若 GitHub Release 已创建但 npm 发布失败，先核对 npm 上是否已有该版本。确认缺失并解决错误后，在原工作流中选择 **Re-run failed jobs**，保留首次运行的发版输出。打包产物保留 7 天。

```sh
npm trust github element-plus-lego --repo lw56777/element-plus-lego --file release.yml --environment npm --allow-publish
```

<p align="center">
  <img width="200px" src="images/bricklaying.GIF" />
</p>

<p align="center">少写点烂代码，多摸点真·鱼。加油！！！</p>

<p align="center">
  <img width="100px" src="images/slow.GIF" /> 
  <img width="100px" src="images/fast.GIF" />
</p>
