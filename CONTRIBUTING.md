# 参与贡献

感谢你对本项目的关注。在提交代码或开启讨论前，请先阅读本说明与 [行为准则](./CODE_OF_CONDUCT.md)。

## 当前阶段

仓库以 **设计计划与脚手架规格** 为主；若尚未有 `package.json` 或 CLI 包，贡献形式以 **文档修订、Issue 讨论、计划对齐** 为主。实现落地后，将在此补充分支命名、提交信息格式与本地开发步骤。

## 本地开发（有 `package.json` 时）

本仓库**统一使用 pnpm**（勿用 `npm install` / `yarn` 生成本仓库的锁文件）。

- **安装依赖**：`pnpm install`
- **运行脚本**：`pnpm run <script>` 或 `pnpm <script>`（与 `package.json` 的 `scripts` 一致）
- **一次性 CLI**：`pnpm dlx <包名>`（替代常见的 `npx`）
- **发布说明**：包仍可发布到 npm 公共仓库；`pnpm` 仅指本地/CI 使用的客户端，与包是否 scoped 无关。
- **版本锁定**：以根目录 `package.json` 的 `packageManager` 为准；可选用 [Corepack](https://nodejs.org/api/corepack.html) 对齐 pnpm 版本。
- **提交锁文件**：变更依赖后提交 **`pnpm-lock.yaml`**，勿提交 `package-lock.json` 或 `yarn.lock`。

常用：`pnpm install`、`pnpm dev`、`pnpm build`、`pnpm run lint`。

## 如何贡献

1. **Issue**：功能建议、规格澄清、风险与边界（尤其 **降级缓存与用户数据**）欢迎在 Issue 中讨论；请尽量说明场景与期望行为。
2. **Pull Request**：
   - 小步提交，说明「改了什么、为什么」。
   - 文档类改动请与 [设计计划](./docs/plan/nuxt-ssr-scaffold-plan.md) 术语一致（约定式路由 / 显式路由、降级头与 `degraded=true` 等）。
3. **规格变更**：若涉及行为变更（例如降级头名称、`degraded=true` 的实现路径），请同步更新计划文档或 README 中的摘要，并在 PR 描述中写明。

## 代码风格（实现可用后补充）

计划对齐方向包括但不限于：与 Nuxt 官方推荐一致的 ESLint 配置、Pinia 为默认推荐的 store 方案、测试矩阵以计划中 **G1–G3** 代表性组合为 v1 门禁参考。

如有疑问，先在 Issue 中沟通再大块改动，避免与已有设计冲突。
