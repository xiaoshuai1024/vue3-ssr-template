# vue3-ssr-template

面向 **Nuxt SSR** 的自有初始化脚手架设计仓库：在首次创建项目时支持 **路由模式二选一**、可选 **i18n / cache / SEO / CDN**、以及 **API 与页面降级**（内存缓存、键含 `lang` / `deviceType` / `url`、用户相关不缓存；降级时响应头 + `?degraded=true`，正常路径无头无参）。与官方 **create-vue** 的定位不同——create-vue 无法在不 fork 的前提下扩展「多语言、路由组织」等自定义业务维度；本仓库规划以 **`nuxi init` 或自有 CLI** 为入口，而非 `npm create vue@latest`。



> 与官方 create-vue 对比时提到的 `npm create vue@latest` 仅指**上游工具**的调用方式；**本仓库开发一律用 pnpm**（约定见 [CONTRIBUTING.md](./CONTRIBUTING.md)）。
>
> **当前状态**：以 [设计计划](./docs/plan/nuxt-ssr-scaffold-plan.md) 为主；实现与 CLI 落地以该文档及后续 Issue/PR 为准。

## 如何使用本模板

### 现在可以怎么用

本仓库**现阶段以规格与设计为主**，尚未附带可一键生成的完整 Nuxt 应用包。你可以这样使用：

1. **当规格说明书**：按 [设计计划](./docs/plan/nuxt-ssr-scaffold-plan.md) 中的路由二选一、可选模块、降级约定与工程化选项，在你自己的 Nuxt SSR 项目里逐项落地。
2. **当 GitHub 模板仓库**：在 GitHub 打开本仓库，使用 **Use this template** 生成你的新仓库，再在新仓库里实现 CLI、starter 子树或文档分支；适合 fork 后维护自有脚手架而不直接改上游。
3. **当普通克隆**：`git clone` 后本地阅读、改 `docs/`、或把你的生成器/模板代码放进同一仓库；与第 2 种一样，**需自行添加** 生成逻辑与 Nuxt 工程（见计划中「下一步选项」B/C）。

### 脚手架就绪后（规划中的用法）

自有 CLI 经 **`pnpm dlx`** 发布后（**无 scope** 包名，例如 `pnpm dlx create-vue3-ssr`），预期用法包括：

- **交互式**：运行包名对应的 create 命令，按向导依次选择**项目名与包管理器** → **路由模式**（约定式 `pages/` 或显式中央路由表）→ **产品功能多选**（i18n、cache、SEO、CDN、API/页面降级等）→ **工程化多选**（ESLint、Prettier、单测、E2E）→ **全局状态**（无 / Pinia / Vuex）。未实现的 flag 可在发布说明中查阅。
- **CI / 无TTY**：使用 **`--defaults`** 或文档中列出的**完整 flag**（例如计划中提到的 `--i18n`、`--cache`、`--seo`、`--cdn`、`--api-degrade`、`--page-degrade`、`--state=pinia` 等）在非交互环境生成项目；**具体命令与参数以正式发布时的 `--help` 为准**。

#### presets（规划）

为降低选择成本，CLI 计划提供一键预设。预设只是若干 flag 的快捷组合（底层仍是同一套生成器）。

| preset | 适用场景 | 等价开关（示意） |
|--------|----------|------------------|
| `minimal` | 只要 Nuxt SSR 基线 | 仅路由二选一；不开 i18n/SEO/CDN/降级；不开 lint/test；`state=none` |
| `standard` | 通用业务站点默认 | `i18n + eslint + prettier + vitest + state=pinia`（可选：SEO） |
| `content-seo` | 内容站 / 强 SEO | `i18n + seo(robots/sitemap) + cdn + eslint + prettier + vitest`（可选：page-degrade） |

#### 非交互（规划）

未来 CLI 将支持非交互模式，便于在 CI / 脚本中创建项目（无 TTY）。

- **默认值模式**：`--defaults`（全部用推荐默认，无需回答交互问题）
- **全 flag 模式**：显式写出所有选择（推荐用于可复现的脚手架生成）

> 说明：当前仓库仍以“可运行 Nuxt 示例 + 规格文档”为主，CLI 形态以计划文档为单一真相并逐步落地。

### 环境与构建

本仓库根目录为可运行的 **Nuxt 3** 应用（见 `package.json`）。统一使用 **pnpm**（版本见 `packageManager` 字段）：

```bash
pnpm install
pnpm dev
pnpm run build
pnpm run test:unit
pnpm run lint
```

翻译文件位于 **`i18n/locales/`**（`@nuxtjs/i18n` 默认与 `langDir: 'locales'` 组合为 `i18n/locales/*.json`）。显式路由示例：`NUXT_ROUTING_MODE=explicit pnpm dev`。

## cache + CDN 的关系（建议默认）

这三者解决的问题不同，容易混淆：

- **CDN（静态资源）**：通过 `app.cdnURL`（本仓库为 `NUXT_APP_CDN_URL`）给 `/_nuxt/*` 等构建产物加前缀，让静态资源走 CDN；这不等于页面/接口缓存。
- **HTTP/routeRules（缓存头）**：通过 `routeRules` 设置 `cache-control` 等响应头，告诉浏览器/CDN 如何缓存某条路由的响应（例：`/api/**`）。
- **降级 stale-on-error（内存回退）**：只在上游失败/熔断时回放“最近一次成功内容”；它不参与正常链路的缓存命中，更不替代 CDN/HTTP 缓存。

推荐默认路径：

- **静态资源**：交给 CDN（`app.cdnURL`）与长缓存策略\n+- **动态接口**：用 `routeRules` 明确 cache-control；对“必须实时”的接口保持 `no-store`\n+- **降级能力**：仅用于故障回退，并默认启用“减压策略”（请求合并 + 熔断退避 + 超时）

## 目标概览

| 维度 | 说明 |
|------|------|
| **路由** | **约定式**（`pages/` 文件即路由）与 **显式中央路由表**（如 `app/router.options.ts` + `views/`）二选一，生成期分支，非运行时开关。 |
| **产品能力（可多选）** | i18n、Nuxt 层 cache、SEO（robots/sitemap）、静态资源 CDN、API 降级、页面降级。 |
| **降级约定（冻结）** | 仅进程内内存；键维度含 `lang`、`deviceType`、`url`；**禁止缓存用户相关数据**；降级回退时返回 `X-Degraded: true`；页面降级通过 **302** 显式跳转到 `?degraded=true`，无缓存则 **302 去掉该 query**；API/数据层默认引入 **请求合并（singleflight）+ 熔断退避（circuit breaker）+ 超时** 以减轻上游压力。 |
| **工程化（可选）** | ESLint、Prettier、Vitest、E2E（Playwright 或 Cypress 二选一）。 |
| **状态** | 全局 store：**无 / Pinia / Vuex** 四选一（互斥）。 |

更细的语义表、与 create-vue 的关系、CLI 建议与 v1 必测组合（G1–G3）见 [计划文档](./docs/plan/nuxt-ssr-scaffold-plan.md)。

## 文档

- [Nuxt SSR 脚手架设计计划](./docs/plan/nuxt-ssr-scaffold-plan.md) — 路由模式、可选模块、降级规范、工程化矩阵与下一步选项。

## 参与贡献

请参阅 [CONTRIBUTING.md](./CONTRIBUTING.md) 与 [行为准则](./CODE_OF_CONDUCT.md)。安全相关问题请见 [SECURITY.md](./SECURITY.md)。

## 许可证

[MIT](./LICENSE)
