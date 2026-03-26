# 项目说明（供 AI / IDE 工具）

> **人类贡献者请勿依赖本文件**：协作流程与包管理约定以 [CONTRIBUTING.md](./CONTRIBUTING.md) 为准。

## 包管理器：pnpm

本仓库及后续在本仓库内维护的文档、脚本说明、CI 示例中：

- **安装依赖**：使用 `pnpm install`（**不要**使用 `npm install` 或 `yarn` 生成本仓库的锁文件）。
- **运行脚本**：使用 `pnpm run <script>` 或 `pnpm <script>`（与 `package.json` 中 `scripts` 一致）。
- **一次性执行远程 CLI**：使用 `pnpm dlx <包名>`（等价于旧习惯里的 `npx`，但由 pnpm 解析与缓存）。

**说明**：包仍可发布到 **npm 公共仓库**（registry.npmjs.org）；「pnpm」指的是**本地与自动化流程使用的客户端**，与「是否 scoped」无关。

**锁定版本**：根目录 `package.json` 中的 `packageManager` 字段用于声明期望的 pnpm 版本；若已启用 [Corepack](https://nodejs.org/api/corepack.html)，可用其自动对齐。

若你修改了依赖，请提交 **`pnpm-lock.yaml`**，**不要**提交 `package-lock.json` 或 `yarn.lock`。

## 计划文档同步（供 AI / IDE 工具）

- 本仓库的 **Nuxt SSR 脚手架与实现计划** 见 [docs/plan/nuxt-ssr-scaffold-plan.md](./docs/plan/nuxt-ssr-scaffold-plan.md)。
- **完成与本计划相关的开发后**（新功能、里程碑、或显著改变「已做 / 部分 / 未做」边界），应在 **同一批变更** 中更新该文档内的 **「实现进度（与仓库同步）」**（表格、说明与必要时 frontmatter `todos`），避免计划与代码长期脱节。
- 纯重构、与计划条目无关的局部修复，可不强制改计划；若用户明确要求同步，仍应更新。
