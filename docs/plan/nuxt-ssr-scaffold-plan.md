---
name: Nuxt SSR 脚手架设计计划
overview: 自有 Nuxt 初始化工具：路由二选一；产品能力含 i18n、cache、SEO、CDN、API/页面降级（**内存缓存**、键含 lang/deviceType/url、**用户相关不缓存**；降级时 **响应头 + `?degraded=true`**，正常时 **无头无参**）；工程化与状态库同前。create-vue 不适用。
todos: [{"id":"v1-matrix-g","content":"v1 必测三组：G1 约定式无 i18n+双降级、G2 约定式+i18n+双降级、G3 显式+i18n+双降级（install/build/冒烟+降级路径）"},{"id":"cli-m0-workspace","content":"M0：建立 pnpm workspace 结构（packages/create-*、templates/starter、template-parts、apps/playground 占位）"},{"id":"cli-m1-options","content":"M1：实现 CLI 选项 schema（单一真相）+ 交互 prompts + 非交互 flags（--defaults、--i18n、--seo、--cdn、--api-degrade、--page-degrade、--state=...）"},{"id":"cli-m2-generator","content":"M2：实现生成管道（copy → 条件删除 → 合并 package.json → 片段化注入 nuxt.config/modules）并覆盖路由二选一 + i18n + 双降级"},{"id":"cli-m3-upstream-sync","content":"M3：加入 scripts/sync-nuxt-baseline.mjs + Renovate/Dependabot（可选）+ 生成物抽样 build 门禁（对齐 G1–G3）"},{"id":"cli-m4-playground-dev","content":"M4：本地调试闭环：playground 生成/刷新 + dev 脚本；template:dev 渲染到临时目录并启动 Nuxt dev（推荐 A+B）"}]
isProject: true
---

# 初始化可选配置（多语言、路由组织等）与 create-vue 的关系

## 你的目标（已对齐）

重点不是叫「prompts」还是别的名字，而是：**用户在第一次创建项目时就能选择**，例如：

- 是否接入多语言（i18n）——见下文 **可选功能列表** 第 1 项
- 路由的组织方式（例如按 feature、flat `pages/`、约定式路由变体等）
- **路由模式二选一（本次讨论重点）**：使用 **显式路由配置文件**，还是 **Nuxt 默认的基于文件路径的约定式路由**（`pages/` 目录即路由）；用户选择直接决定 **生成哪些文件、目录结构如何**
- 其他你定义的架构选项（状态管理、API 层、目录规范等）

这些属于 **脚手架/模板层的「可配置维度」**，需要 **模板分支 + 生成逻辑**（交互问答、CLI 参数、或配置文件三选一或组合）来落地。

## 与官方 create-vue 的关系

- **create-vue 只提供它自己已经实现的那一组初始化选项**（TypeScript、Vue Router、Pinia、测试、ESLint 等，以 `npm create vue@latest -- --help` 为准）。**没有**对外插件机制让你在 **不改官方包** 的情况下追加「多语言开关」「路由组织方式」这类 **自定义业务选项**。
- 若坚持用 create-vue 作为基底：**要么 fork** [vuejs/create-vue](https://github.com/vuejs/create-vue) 并在其模板与生成流程里增加你的维度，**要么** 单独做一个 `create-your-ssr`（或 `npx your-org/init`），在内部拷贝/合并官方模板后再按用户选择改写文件。

## Nuxt SSR 场景（与你的目标更一致）

- **Nuxt 不由 create-vue 生成**。若脚手架是 **Nuxt + SSR**，初始化入口应是 `**nuxi init` 或你们自己的 CLI**，而不是 `npm create vue@latest`。
- 实现「初始化时可选多语言 / 路由组织」的常见做法：
  - **自有 CLI**：启动时根据选择生成或删减目录（例如是否加 `@nuxtjs/i18n`、路由是 `pages/` 约定还是自定义 `router.options` 等），可配合 **模板引擎** 或 **多份 starter 子树**。
  - **单一仓库 + 条件生成**：一个模板仓库里用脚本根据 flag 写入 `nuxt.config`、插件列表和示例页面结构。
  - **社区模式参考**：类似在 create-vue 上叠选项的 fork（思路可借鉴，但实现应落在 **Nuxt starter** 上）。

## 路由模式：显式路由文件 vs Nuxt 约定式（文件路径）

这是可落地的 **初始化维度**：用户选择后，**脚手架生成不同的文件集合**（不是运行时开关，而是生成期分支）。

### 语义对齐（避免歧义）


| 用户选择                 | 含义                                                                                | 典型生成物                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nuxt 默认 / 文件路径路由** | 使用 Nuxt 的 **约定式路由**：URL 由 `pages/`（及可选 `app/router.options.ts` 里对滚动行为等全局扩展）反映目录结构 | 主要维护 `**pages/**/*.vue`**（如 `pages/index.vue`、`pages/about.vue`）；可附带 `layouts/`、`middleware/` 示例；**不**强调中央 `routes` 数组                                                        |
| **显式「路由文件」**         | 路由表集中在一处（类似 Vue SPA 的 `router.ts`），路径与组件的映射在 **代码里声明**                            | 在 Nuxt 3 中通常通过 `**app/router.options.ts`**（或项目约定的单文件）用 Vue Router 的 `routes` / `pages:extend` 等与框架集成；可能配合 `**views/`** 或 `**components/pages/**` 放页面组件，而不是仅靠 `pages/` 文件名推断路由 |


**实现注意**：Nuxt 仍以 Vue Router 为底层；「约定式」与「显式路由表」的差别在于 **路由来源是目录扫描还是你写的 `routes` 列表**。

**已确认的产品偏好（讨论结果）**：在「显式路由文件」模式下，采用 **以中央 `routes` 列表为主、弱化文件路径即路由** 的方向。实现上通常意味着：以 `**app/router.options.ts`（或等价单文件）** 集中声明路由，视图组件放在 `**views/`** 或 `**components/pages/`** 等约定目录，由路由表 `component` 字段引用；并需在目标 Nuxt 版本中查清 **如何与默认 `pages/` 扫描协同或关闭冲突**（例如通过 `pages:extend`、仅保留占位 `pages/`、或查阅官方文档中「自定义路由 / router options」的推荐写法）。脚手架应对该分支生成 **中央路由文件 + 示例视图 + 最小 `nuxt.config` 片段**，并在 README 中说明与「纯 `pages/` 约定式」分支的差异。

**说明**：「约定式」分支仍可完全是 `pages/` 驱动；上面仅锁定 **显式分支** 的默认实现方向为 **中央路由表优先**，而不是「`pages/` 为主、router 文件只做全局扩展」的 hybrid（若你日后希望显式分支也支持 hybrid，可再作为子选项）。

### 脚手架层怎么「按选择改要创建的文件」

1. **两套模板子树**（或同一套 + 条件拷贝）：例如 `templates/routing-file-based/` 与 `templates/routing-explicit/`，CLI 根据选择拷贝其一。
2. **单模板 + 生成后脚本**：统一基础项目，根据 flag **删除**不需要的目录、**写入** `app/router.options.ts` 或 **清空/不生成** 某些 `pages/`。
3. **文档与示例一致**：README 里说明两种模式的适用场景（小站用约定式；复杂动态路由、与后端路由表对齐时用显式表）。

该需求 **无法** 通过官方 create-vue 的选项完成；属于 **你们自有初始化工具** 的设计项。

## 可选功能模块（独立勾选，可任意组合）

设计约定：**下列每一项都是初始化时的独立开关**；用户可同时勾选多项，脚手架只 **合并** 对应依赖、`nuxt.config` 片段与生成文件（需注意模块之间的兼容性，例如 i18n 与 SEO 的 `hreflang`/URL 需在实现阶段验证）。


| #     | 功能                       | 用户得到什么（脚手架侧）                                                                                                                                                                                                                             | 实现时注意                                                                       |
| ----- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **1** | **i18n + 配置文件**          | 集成 `**@nuxtjs/i18n`**（或你们锁定的版本）；生成 `**i18n.config.ts`** 或等价配置入口；示例 `**locales/**`（如 `en.json` / `zh.json`）；在 `nuxt.config` 中注册模块；可选示例 `**lang` 切换**与路由策略（`strategy`）注释                                                                   | 与「显式路由 / 约定式路由」两分支都要能合并；中央路由表分支需确认 i18n 的 `customRoutes` 等是否与团队规则一致         |
| **2** | **Nuxt cache**           | 按目标 Nuxt 版本写入 **缓存相关配置**：常见做法包括 `**routeRules`** 中的 `headers`/ISR 式缓存、`nitro` 存储/缓存、或选用 **官方/社区缓存模块**（具体包名在实现前对照 Nuxt 文档定稿）                                                                                                              | 「cache」一词可对应多层（页面缓存、API 缓存、静态资源缓存）；计划层保留为 **可配置项**，实现时选定一种默认策略并在 README 说明  |
| **3** | **SEO（robots、sitemap）**  | 集成 `**@nuxtjs/robots`** + `**@nuxtjs/sitemap`**（或当前生态推荐的 `**nuxt-simple-robots` / `nuxt-simple-sitemap**` 等，实现时二选一并锁版本）；生成 `**robots.txt` 行为**与 `**sitemap.xml` 生成**所需配置；可选 `**site.url`**、`trailingSlash` 等与 SEO 相关的 `runtimeConfig` 占位 | 若同时启用 i18n，sitemap 常需 **多语言条目**（`i18n` 模块与 sitemap 模块的集成方式需在实现时核对）          |
| **4** | **CDN for static files** | 在 `**nuxt.config`** 中配置 `**app.cdnURL`**（及必要时 `**buildAssetsDir**` / Nitro `publicAssets` 相关说明），使 `**_nuxt` 等构建静态资源**指向 CDN 前缀；可选 `**.env.example`** 中 `NUXT_APP_CDN_URL` 或你们统一的环境变量名；README 中说明 **部署到 CDN 的路径与缓存策略**                    | 与「SEO 的绝对 URL」、`site.url` 一致，避免 sitemap 里域名与 CDN 域名混淆（文档中写清：页面域名 vs 资源 CDN） |
| **5** | **API degradation（接口降级）** | 启用后生成 **可复用的服务端逻辑**：对指定 API 请求 **在成功时把响应写入缓存**；当 **上游不可用或请求失败**（超时、5xx、连接失败等，阈值可配置）时 **返回最近一次成功缓存的 body**。见下文 **「降级约定（已确认）」**：**仅进程内内存**、**键维度**、**正常/降级时 URL 与响应头**、**禁止缓存用户相关数据** | **与第 2 项区别**：第 2 项偏 **路由/静态资源层** 的通用 cache；本项是 **数据/API 层** 的「stale-on-error」语义。写操作、强一致场景勿默认套用 |
| **6** | **Page degradation（页面降级）** | 启用后生成 **整页 SSR HTML 缓存与异常回退**：渲染成功时写入内存缓存；异常时返回上次成功 HTML。与 **#5** 共用 **「降级约定（已确认）」** 中的 **内存存储、键、URL/头、用户数据不缓存** 规则 | 与 CDN / ISR 并存时注意 **缓存层级**；**登录态 / 用户相关页面** 不得走整页缓存（与约定一致） |


### 降级约定（已确认）

- **存储**：**仅使用内存（in-process）**，**不**为降级能力引入 Redis 等 **额外依赖**；接受 **多实例间不共享** 与 **进程重启丢失** 的限制，README 中写明；若日后要上共享存储，作为 **可选升级路径** 而非脚手架默认。
- **缓存键维度**（可组合）：**`lang`**、**`deviceType`**、**`url`**（及实现时约定的规范化形式，如去 query 中除 `degraded` 外的顺序等）。**与用户相关的数据不得进入缓存**（含 API 响应体与整页 HTML）；含 **session / user id / 个性化** 的请求路径 **必须绕过** 降级缓存或 **直接视为不可缓存**。
- **降级可见性（响应头 + query）**：当 **本次响应为降级结果**（使用 stale 缓存替代失败）时，同时 **设置约定响应头**（具体头名实现时定，如 `X-Degraded: true`）且 **URL 带查询参数 `degraded=true`**（实现方式可为 **302 到带参 URL** 或在 **同请求链路中** 保证地址栏呈现该 query，由实现选型）；当 **应用为正常路径**（非降级、新鲜内容）时，**不**设置该降级头，且 **不**保留 `degraded=true`（通过 **redirect 去掉 query** 或 **middleware 剥离** 等，实现时二选一并写清）。
- **与第 2 项（Nuxt cache）的关系**：第 2 项仍为 **路由/静态** 等通用配置；**5 / 6** 为 **显式降级语义**，**默认共享同一内存缓存实现**（或分模块两个 Map，仍无外部依赖）。

**CLI 交互建议**：用多选（checkbox）或等价 flag，例如 `--i18n --cache --seo --cdn --api-degrade --page-degrade`，未传则交互询问；全不选则生成最简基线项目。

## 工程化与测试、状态管理（可选；与 Nuxt「是否自带」的关系）

Nuxt **核心**提供 SSR/路由/构建等，**不**强制附带 ESLint、Prettier、测试框架或 Pinia——这些与 **create-vue** 类似，属于 **按需叠加** 的开发者工具链；你的脚手架可以把它们做成 **独立开关**，与上文「产品功能」四项 **同样都是可选、可组合**。

### 独立开关（每项可不选）

| # | 能力 | 用户得到什么（脚手架侧） | 说明 |
|---|------|-------------------------|------|
| **A** | **ESLint** | 添加 ESLint 依赖与 **`eslint.config.*`**（或 `.eslintrc`）；优先采用 **`@nuxt/eslint`** 等与 Nuxt 对齐的官方/推荐方案（实现时锁版本）；可选 `lint` npm script | 与 Prettier 同时启用时，通常加 **`eslint-config-prettier`** 避免规则冲突 |
| **B** | **Prettier** | 添加 Prettier、**`.prettierrc`** / **`.prettierignore`**；`format` script；若启用 ESLint 则文档中说明 **先 lint 再 format** 或 **lint-staged** 顺序 | 纯格式化，**不**替代 ESLint |
| **C** | **Unit testing** | 常见组合：**Vitest** + **`@nuxt/test-utils`** + 示例 `*.spec.ts`（或 `*.test.ts`）；`test:unit` script；`vitest.config` 与 Nuxt 对齐 | 与 E2E **分开勾选**：可只单测、只 E2E、或两者都要 |
| **D** | **E2E testing** | 在 **Playwright** 与 **Cypress** 中 **实现时二选一**（计划层写「二选一」，CLI 可做成子选项）；生成最小 e2e 目录、示例用例、`test:e2e` script、CI 片段占位 | 体积与 CI 较重，建议保持 **独立开关** |

### 单选：用哪种「Vue store」

与 ESLint 等多选不同，**全局客户端状态**通常 **四选一**（互斥），避免同一项目装两套 store：

| 选项 | 含义 | 脚手架生成物 |
|------|------|--------------|
| **无 / 不用全局 store** | 仅用 `ref`/`composables`/服务端数据 | 不添加 pinia/vuex 依赖，可给一行 README 说明 |
| **Pinia** | Vue 3 / Nuxt 3 **推荐** | `**@pinia/nuxt`** + 示例 `stores/` + `nuxt.config` 注册 |
| **Vuex** | 遗留或团队约束 | `**vuex`** + 模块示例（需注明与 Nuxt 3 的集成方式及维护成本） |

**CLI 建议**：`--eslint`、`--prettier`、`--unit`、`--e2e` 为独立布尔；`--state=none|pinia|vuex`（或交互单选）。**E2E** 若勾选可再问 `playwright | cypress`。

**组合注意**：测试与 ESLint/Prettier 无冲突；Pinia 与「无 store」互斥；全不选则得到 **无 lint、无测试、无全局 store** 的最小基线（仍可有路由与 SSR）。

## 小结


| 需求               | 说明                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------- |
| 仅使用官方 create-vue | 只能选 **官方已提供的** 初始化项；**不能**在不 fork 的情况下增加「多语言 / 路由组织」等自定义项。                         |
| 需要上述自定义初始化选项     | **自建或 fork 脚手架**，在生成阶段根据用户选择落盘配置与目录结构；Nuxt 项目应以 **Nuxt 初始化链路** 为主，而非绑定 create-vue。 |


## 下一步选项（待你选择；不执行直至你拍板）

**已选：G** — 以下为 v1 **必测** 的 **3 个代表性组合**（来自「路由模式 × i18n × 双降级」子矩阵）；**其余组合**（如「显式路由 + 无 i18n + 双降级」、仅启用单一降级、再叠 SEO/CDN 等）标为 **后续 / v2**，不阻塞 v1 发布。

| ID | 路由模式 | i18n | API 降级 + 页面降级 | 覆盖意图 |
|----|----------|------|---------------------|----------|
| **G1** | **约定式**（`pages/`） | **关** | 开 ×2 | **最小交叉**：验证内存键（`lang` 取默认）、`degraded` 头与 query、用户态不缓存，不涉及 i18n 模块耦合。 |
| **G2** | **约定式** | **开** | 开 ×2 | **中等**：验证 **`lang` 参与缓存键**、i18n 与 SSR/页面缓存同开时的边界（含示例页）。 |
| **G3** | **显式**（中央 `routes`） | **开** | 开 ×2 | **最高**：验证 **显式路由 + i18n + 双降级** 同时存在时的路由键、回退 HTML 与 API 是否一致。 |

**v1 必测门禁（与 G 对齐）**：上述三组生成的项目均需 **`install` → `build` → 冒烟**；若降级已实现，每组至少走通 **「成功写入缓存 → 模拟故障 → 仍 200 + 降级头 + `degraded=true`」** 的手动或脚本路径（可只在 G1 自动化，G2/G3 手动）。

---

| 选项 | 内容 | 状态 |
|------|------|------|
| **A** | **冻结降级规范（已定稿）**：定死 **响应头名称**、**`degraded=true` 的跳转策略**、以及 **正常态下** 去 query 的 **唯一推荐路径**（避免双实现）；并引入“减压默认”以降低上游压力。 | **已冻结** |
| **B** | **先实现脚手架 CLI**：最小 **`npx create-xxx`**（交互 + flag），能生成 **空 Nuxt SSR 基线** + 路由二选一，再逐项挂选项。 | 待选 |
| **C** | **先实现「模板仓库」再包 CLI**：在 **单仓库** 内把 Nuxt + 降级/ i18n 等 **跑通**，CLI 只做拷贝与替换，降低工具链耦合。 | 待选 |
| **D** | **锁定版本**：锁定 **Nuxt 大版本**、SEO/i18n 等 **模块名与 semver**，并写入计划或 lockfile 策略。 | 待选 |
| **E** | **内存降级专项**：只写 **内存 LRU/TTL、键拼接（lang + deviceType + url）、用户态短路** 的参考实现 + README，**不**先做完整 CLI。 | 待选 |
| **F** | **测试与演练**：为降级写 **「关后端 → 仍 200 + 头 + query」** 的 **手动/自动化脚本** 与 **运维 Runbook**（可与实现并行）。 | 待选 |
| **G** | **全选项矩阵抽样**：从「路由 × i18n × 双降级」里选 **2～3 个代表性组合** 作为 v1 必测，其余标为「后续」。 | **已选** |

---

### 选项 B：脚手架 CLI（推荐方案：A + B + baseline sync）

目标：实现一个可发布的 `create-*` CLI，让用户在初始化时按向导/flag 选择功能组合；同时保证模板可持续跟随官方 Nuxt 初始化更新，并且在引入模板变量后仍可本地 `pnpm dev` 调试。

#### 1) 仓库结构（pnpm workspace）

- 新增 [pnpm-workspace.yaml](../../pnpm-workspace.yaml)
- 新增 CLI 包：`packages/create-vue3-ssr/`（包名以最终发布为准）
  - 入口：`src/index.ts`（或 `bin.mjs`）
  - `package.json` 声明 `bin`，支持 `pnpm dlx create-vue3-ssr`
- 模板目录：`templates/starter/`
- 片段目录：`template-parts/`（按功能拆分：i18n、SEO、降级、路由模式等）
- Playground（调试生成物）：`apps/playground/`

> 单一真相：尽量避免“根目录参考 Nuxt 应用”和 `templates/starter` 两套逻辑长期分叉；推荐把能力沉淀到 `template-parts/` + 生成器动作映射，模板与 playground 都由同一套片段拼装。

#### 2) 选项模型（单一真相）与交互

- 在 CLI 内维护 `options.ts`（或 `options.schema.json`）：\n  - 每个选项的 `id`、类型（boolean/enum）、默认值\n  - 互斥与依赖校验（如 store 互斥、E2E 框架子选项等）\n  - 与“生成动作”的映射（增删文件、写入依赖、patch 配置）
- 交互：无参数时按向导询问（顺序与本计划一致：项目名 → 路由模式 → 产品多选 → 工程化多选 → store）
- 非交互：提供 `--defaults` 与完整 flags（`--i18n`、`--seo`、`--cdn`、`--api-degrade`、`--page-degrade`、`--state=pinia|none|vuex` 等）

#### 3) 生成策略（copy + 条件删除 + 片段合并）

推荐生成管道：

1. `templates/starter/` 拷贝到目标目录
2. 按选项做 **条件删除**（未选 Cypress 则删 `cypress/`、`cypress.config.ts` 等）
3. 合并依赖与脚本（结构化读写 `package.json`）
4. `nuxt.config.ts` 优先采用“片段化导入 + 少量插入位”而非 AST 合并（v1 降低复杂度）

#### 4) 与官方 Nuxt minimal 保持更新（baseline sync）

引入可重复的同步流程（脚本负责“发现差异”，人工负责“决策合并”）：

- 增加脚本 `scripts/sync-nuxt-baseline.mjs`：\n  - 在临时目录运行 `pnpm dlx nuxi@latest init`（minimal）\n  - 保存快照到 `templates/starter/_upstream/`（或 `baseline/`）\n  - 输出 diff 指引（PR 审查合并）
- 依赖升级：启用 Renovate/Dependabot 仅更新 `package.json` 与 `pnpm-lock.yaml`
- 发布/合并门禁：抽样生成 fixture 项目并执行 `install → build`（对齐本计划的 G1–G3 思路）

#### 5) 本地调试策略（推荐 A + B）

- **A：Playground 应用（推荐）**\n  - CLI 在开发时可输出/刷新到 `apps/playground/`\n  - 根脚本 `pnpm dev:playground` → `pnpm --filter playground dev`\n  - 目的：最快验证“真实生成物”是否可跑、功能是否按选项组合生效
- **B：template:dev 渲染调试（补充）**\n  - 当模板含变量（EJS/Handlebars）时，通过 `pnpm run template:dev` 渲染到临时目录并启动 Nuxt dev\n  - 目的：快速 debug 模板变量与片段拼装，不必每次生成新目录手动进入

---

### 选项 A：冻结降级规范（单一真相）

目标：当上游故障时“能回退且可观测”，同时默认策略应**减轻上游压力**（避免故障期间打爆上游/自身）。

#### 1) 可观测性（响应头）

- 降级回退（返回 stale）时：**必须**设置 `X-Degraded: true`
- 正常路径（非降级）时：**不**设置 `X-Degraded`

#### 2) URL 与跳转策略（`degraded=true`）

统一采用 **302 重定向**（而不是 middleware 改写 URL）：

- SSR 渲染发生错误且本地命中缓存：**302 到同路径 `?degraded=true`**
  - 目的：让用户侧 URL 可见，并让后续中间件直接返回缓存 HTML，避免重复渲染
- 若请求已带 `degraded=true` 但本地**没有**可用缓存：**302 去掉 `degraded=true`**
  - 目的：避免用户长期停留在“降级 URL”，并允许系统恢复后走正常渲染
- 正常路径：URL **不**包含 `degraded=true`

#### 3) 减轻上游压力的默认策略（API / 数据层）

降级不是“无限重试”，默认应包含以下减压手段：

- **Singleflight（请求合并）**：同一上游目标在并发高峰时只发起**一次**请求，其余请求复用同一 Promise 结果，避免雪崩
- **Circuit breaker（熔断 + 退避）**：连续失败达到阈值后短时间内不再请求上游（指数退避、上限封顶），优先走 stale
- **超时**：上游请求必须有明确 timeout（避免大量挂起连接占用资源）

> 备注：v1 默认仍坚持“仅进程内内存，无外部依赖”。多实例不共享缓存属于已知限制。

### 历史：建议方向（仍可作为背景参考）

1. **技术栈锁定为 Nuxt SSR**：把「可选项」设计进 **自有 `npx ...` CLI 或 monorepo 模板生成器**，输出标准 Nuxt 项目结构。
2. **仍希望界面/体验贴近 create-vue**：复用的是 **「交互式多选 + 生成项目」** 这种模式，实现上仍走自有 CLI；不必依赖 create-vue 的包本身。
3. **锁定 Nuxt 大版本与模块版本**：为第 2 项（cache）与第 3 项（SEO 模块）选定具体 npm 包与版本，避免计划与实现漂移。
4. **组合测试**：至少验证「仅 i18n」「仅 SEO」「i18n + SEO + CDN」等组合的生成项目可安装、可构建；若启用 **API / 页面降级**，文档与示例需说明 **如何模拟后端故障** 与 **如何观察回退**，测试可只覆盖「有缓存 → 关后端 → 仍 200」的最短路径。
5. **工程化组合**：验证「ESLint+Prettier」「仅 Vitest」「Vitest+Playwright」「Pinia+单测」等常见组合可 `pnpm install` / `pnpm build` / `pnpm test`（按勾选）。
6. **状态库**：在 CLI 中保证 `none` / `pinia` / `vuex` 互斥；默认推荐文档指向 **Pinia**（Vue 3 官方推荐）。

## 实现进度（与仓库同步）

> 本节描述 **本仓库当前代码** 相对上文「目标 / 可选模块 / 下一步选项」的落地情况；随迭代更新。包管理与脚本约定以根目录 [README.md](../../README.md)、[CONTRIBUTING.md](../../CONTRIBUTING.md) 为准。
>
> **维护约定**：完成与本计划相关的开发后，应同步更新本节（及必要时文首 `todos`）。AI/IDE 助手的约定见 [AGENTS.md](../../AGENTS.md) 中的「计划文档同步」。

### 总体定位

- **已完成**：在 **单一 Nuxt 3 应用** 中实现计划里大部分 **运行时能力**（i18n、SEO、CDN 配置位、API/页面降级、路由双模式演示、ESLint/Prettier/Vitest、Cypress 脚本占位等），可 `pnpm install` / `pnpm dev` / `pnpm build`。
- **未做 / 不等价**：计划中的 **自有脚手架 CLI**（按勾选生成不同目录树、`pnpm dlx create-xxx`）**尚未实现**；当前用 **环境变量**（如 `NUXT_ROUTING_MODE`）在同一仓库内切换行为，**不是**「生成期拷贝两套模板」。

### 功能清单对照

| 计划项 | 进度 | 说明 |
|--------|------|------|
| 路由：约定式 `pages/` vs 显式中央路由表 | **部分** | `NUXT_ROUTING_MODE=explicit` 时通过 `pages:extend` + `config/explicit-routes.ts` + `views/`；默认使用 `pages/`。非脚手架分岔，而是单仓开关。 |
| **1** i18n + 配置 | **已做** | `@nuxtjs/i18n`，文案在 `i18n/locales/*.json`。 |
| **2** Nuxt cache（通用） | **部分** | `routeRules` 等对 API 有缓存头约束；**未**单独做 ISR/全站路由级缓存策略文档化的一整套。 |
| **3** SEO（robots、sitemap） | **已做** | `@nuxtjs/robots`、`@nuxtjs/sitemap`，`site.url` / `NUXT_PUBLIC_SITE_URL`。 |
| **4** CDN 静态资源 | **已做** | `app.cdnURL`、`runtimeConfig.public.cdnUrl`，`.env.example` 含 `NUXT_APP_CDN_URL`。 |
| **5** API 降级 | **已做** | `server/api/demo-proxy.get.ts`：内存缓存、失败回退、`X-Degraded`；含 singleflight / circuit breaker（演示）。 |
| **6** 页面降级 | **已做** | `modules/degradation.ts`（成功渲染写 HTML 缓存）、`server/error-handler.ts`、`server/middleware/00-degraded-page-serve.ts`；键与「用户相关不缓存」见 `server/utils/degradation-key.ts`。 |
| 工程化 ESLint / Prettier | **已做** | `@nuxt/eslint`、`eslint.config.mjs`、Prettier 配置、`pnpm run lint` / `format`。 |
| 工程化单测 | **已做** | Vitest + `test/*.spec.ts`（示例）。 |
| 工程化 E2E | **进行中** | `cypress`、`cypress.config.ts`、`pnpm run test:e2e*`，用例由并行工作流补全。 |
| 状态 Pinia / Vuex / 无 | **部分** | `@pinia/nuxt` 已接入；**无**示例 `stores/`、**无** Vuex 分支；计划中的「四选一脚手架」未实现。 |
| v1 矩阵 **G1–G3** | **未自动化** | 计划要求三组组合的 install/build/冒烟；当前**无**专门 CI 跑满三组，需**手工**切换 `NUXT_ROUTING_MODE` 与 i18n 场景验证。 |

### 下一步选项（A–G）与代码状态

| 选项 | 状态 |
|------|------|
| **A** 冻结降级规范 | 文档 **已冻结**（见上文「选项 A」）；实现与之一致，细节以代码为准。 |
| **B** 脚手架 CLI | **未做**。 |
| **C** 模板仓库再包 CLI | **部分**：单仓模板已具备，**CLI 包装**未做。 |
| **D** 锁定版本 | **部分**：`pnpm-lock.yaml` + `packageManager` 已存在；**未**单独写「最低 Nuxt / Node」发布说明。 |
| **E** 内存降级专项 | **已做**（与 **5/6** 合并进当前实现）。 |
| **F** 测试与 Runbook | **部分**：有单测与降级 demo；**未**单独运维 Runbook 文档。 |
| **G** v1 必测三组 | **未自动化**；见上表 G1–G3。 |

> 注：脚手架 CLI 的推荐实现路线见上文「选项 B：脚手架 CLI（推荐方案：A + B + baseline sync）」。完成 CLI 里程碑后，应同步更新本节的 B/C/D/F/G 状态与实现细节链接。

## Brainstorm（开放想法、风险与可扩展方向）

以下为 **发散讨论**，不全部等于当前里程碑必做；实现时按优先级裁剪。

### CLI / 产品形态

- **向导顺序**：先 **项目名 / 包管理器** → **路由模式（二选一）** → **产品功能多选**（i18n、cache、SEO、CDN）→ **工程化多选**（ESLint、Prettier、单测、E2E）→ **状态单选**；减少「先选了 store 又改路由」的返工。
- **预设（presets）**：除逐项勾选外，提供 **`minimal` / `standard` / `content-seo`** 等一键组合，降低决策疲劳；预设只是 flag 的快捷方式，底层仍是同一套生成器。
- **非交互 CI**：文档写清 **`--defaults`** 或 **全 flag** 示例，便于 `npx` 在 CI 里无 TTY 创建项目。
- **自举测试**：对生成器本身做 **快照或 smoke**：每种重要组合 `install` + `build` +（若勾选）`test`，在 release 前跑矩阵。

### 模板与维护

- **实现策略**：多子目录模板 **或** 单模板 + **条件拷贝/字符串替换**；选项多时后者更易漂移，需 **单一真相**（例如 JSON schema 描述选项与依赖映射）。
- **版本锁定**：`package.json` 用 **精确版本或 ranges** 的策略要统一；README 说明 **如何升级 Nuxt 小版本** 与模板跟进节奏。
- **破坏性升级**：Nuxt major 升级时，可考虑 **模板 major 对齐**，旧版脚手架仍可从 git tag 安装。

### 选项交叉与一致性

- **域名三元组**：`site.url`（SEO）、**页面访问域名**、`app.cdnURL`（静态资源）— 在 README 与 `.env.example` 里用 **同一套命名与示例**，避免 sitemap / OG 与 CDN 混用。
- **i18n + 显式路由**：`customRoutes`、默认 locale 前缀与中央 `routes` 表要 **一次设计清楚**，否则生成项目首屏路由易错。
- **cache + CDN**：浏览器缓存头、CDN 缓存、`routeRules` 三者关系最好在文档里有一张 **简图或表格**。

### 尚未列入计划、可后续加的功能

- **Git hooks**：Husky + lint-staged（与 ESLint/Prettier 强相关）。
- **CI 模板**：GitHub Actions / GitLab CI 片段（与 E2E 浏览器安装相关）。
- **容器化**：`Dockerfile` + **多阶段构建** + Nitro preset。
- **可访问性 / 图片**：`@nuxt/image`、a11y lint 规则。
- **API 与类型**：`nitro` 路由 + OpenAPI、或 **typed fetch** 示例。
- **认证**：`@sidebase/nuxt-auth` 等——独立大话题，建议单独里程碑。

### 风险清单（简短）

- 选项组合 **指数膨胀**，测试矩阵若全覆盖会爆炸 → 用 **代表性组合 + 关键路径** 平衡。
- 第三方模块 **弃用或更名**（如 SEO 生态）→ 文档注明 **模块可替换** 与最低 Nuxt 版本。
- 用户选 **Vuex** 与 **最新 Nuxt** 的长期维护成本 → README 明确 **何时仍选 Vuex**。
- **API / 页面降级**：缓存 **过期数据**、**安全敏感响应** 误缓存、与 **登录态** 混用导致串页 — README 与生成代码注释中必须写清 **适用范围** 与 **禁用场景**。

### Brainstorm 第二轮：降级深化、多实例、可观测与文档

- **降级可观测性**：回退到缓存时是否返回 **`X-Degraded: true`**（或结构化 JSON 字段），便于前端展示「离线/延迟数据」横幅；与 **Sentry / OpenTelemetry** 联动时给事件打 **`degraded: true`**，避免 on-call 把「预期内的 stale」误判为静默成功。
- **熔断 vs 朴素 try/cache**：API 层可演进为 **熔断器**（连续失败后短时间不再打上游），与「仅用最后一次成功响应」不同；计划层可记为 **后续增强**，首版用简单 try/cache 即可。
- **页面降级与 hydration**：缓存的 HTML 与 **新部署的 client bundle** 可能 **版本不一致** → 文档说明 **短 TTL**、**按部署版本号失效缓存**，或降级页 **关闭部分 client-only 交互**。
- **多实例与存储**：当前产品约定 **默认仅内存**、无额外依赖；多副本 **各自缓存** 属已知限制。若未来要「全局一致回退」，再 **可选接入 Redis/KV**（不作为脚手架默认）。
- **缓存键与隐私**：API 缓存键是否包含 **`Authorization` 哈希**、**tenant id**；页面缓存是否 **按 cookie 分桶** 或 **仅公开路由** — 生成器里用 **注释 + 空实现** 标出团队必须填的坑。
- **预热与主动失效**：上线后 **warmup** 关键路径；管理端 **purge** 接口（可不在 v1）。
- **运营文档**：模板附带 **Runbook 片段**——「后端全挂时用户看到什么」「如何强制关闭降级」。
- **合规**：缓存含 **个人数据** 时的保留期限与 GDPR — 与「API 降级」同一段风险说明。
