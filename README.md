# @local/dsh-pw-workspace — pw 工作区

给工作区里的 `pw`（`.worktrees/pw.mjs`）加一个可视化入口：

1. 多选 `IdeaProjects` 根目录下发现的 git 仓库；
2. 目标分支名可以**统一填一个**，也可以**逐仓填写**；源分支同样可以统一或逐仓指定；
3. 点「创建」后由 `pw add` 为每个选中仓库创建 worktree：目标分支已存在就检出，不存在就从源分支新建；
4. 创建成功后自动把 `pw` 的组目录（`.worktrees/workspace/<组名>`）登记为 DSH 工作区；
5. 右侧列出当前 pw 工作区（仓库、分支、路径、是否已登记 DSH 工作区），可直接打开并新建会话；底部可展开全部 DSH 工作区。

入口：左侧边栏的 **PW 工作区**（`pw-workspaces` 面板）。

## 页面行为

- **目标分支名**：「统一分支名」时全部选中仓库使用同一个分支名；「逐仓填写」时在预览表里每个仓库单独填写。
- **源分支**：「统一源分支」时使用同一个输入；「逐仓填写」时在预览表里逐仓填写。输入框留空时使用默认源分支（统一模式为 `baseBranch`，逐仓模式为 `bases[repo] ?? baseBranch`）。源分支只在该仓库的目标分支不存在、需要新建时生效。
- **分支解析规则**（与 `pw` 完全一致）：目标分支本地或 `origin` 上已有 → 直接检出（只有 `origin` 有则从 `origin/<分支>` 建本地分支）；都没有 → 使用源分支新建。目标分支已被某个 worktree（含主检出）检出时，预览会直接标红，`pw add` 也会再次拒绝。
- 目标分支名会做常见 Git ref 合法性预检（空格、`..`、`.lock`、`@{` 等）；非法名称在预览里标红并禁用提交，最终仍由 `pw`/git 再校验。
- 统一分支名留空时，按 `pw.config.json` 的 `branchTemplate`（`{date}` / `{name}`）生成。
- 创建分三个阶段显示：`pw add --dry-run` 校验 → `pw add` 创建 → 登记 DSH 工作区。失败时显示 `pw` 的错误和日志。
- 创建期间表单锁定；任务 ID 存在浏览器 `localStorage`，刷新页面、离开再回到面板或 POST 响应丢失（由 `/state.activeJob` 补回）后都会继续轮询。`GET /job` 偶发网络错误不会把任务当成失败，只显示「重试中」并继续轮询；404 过期时提示查看列表确认结果。
- 仅当组目录还不是 DSH 工作区时，列表里显示「登记为 DSH 工作区」按钮；已登记的显示「打开并新建会话」（调用 DSH 的 `uiWorkspace.openWorkspace`，即打开该工作区的空白新会话）。
- 有 worktree 初始化未完成（`incomplete`）的组不会提供登记/打开入口，并提示用 `pw remove <组名>` 清理重建。

## 安装与配置

本插件作为普通本地 bundle 安装到 profile 后即生效，捆绑一个 Host 侧 HTTP 路由和 Web Client 面板。

`cordis.patch.yml` 的配置：

| 字段 | 默认值 | 含义 |
| --- | --- | --- |
| `root` | `C:\Users\Admin\IdeaProjects` | 发现子仓库的根目录；`pw` 位于 `<root>\.worktrees\pw.mjs`，配置位于 `<root>\.worktrees\pw.config.json` |

插件不修改 `pw.config.json`，也不越过 `pw` 做写入：创建 worktree 固定调用 `pw add <组名> --repos ... --branch-by-repo ... --base-by-repo ...`。

## Host API

同源 JSON 路由（DSH web server）：

| 路由 | 方法 | 作用 |
| --- | --- | --- |
| `/dsh-pw-workspace/api/state` | GET | 返回仓库、pw 工作区组、全部 DSH 工作区 |
| `/dsh-pw-workspace/api/create` | POST | 启动异步 `pw add` 任务：`{ name, repos, branchByRepo, baseByRepo }` |
| `/dsh-pw-workspace/api/job?id=<id>` | GET | 轮询任务状态、阶段、日志和结果 |
| `/dsh-pw-workspace/api/register` | POST | 把一个已存在的 pw 组目录登记为 DSH 工作区：`{ name }` |

Host 侧通过 `ctx.workspaceRegistry.create(path, title)` 登记工作区，既有的 `workspaceController.follow` 订阅会收到更新。

## 已知限制

- 只能发现 `root` 下一层的 git 仓库（与 `pw repos` 的发现规则一致）。
- 分支候选来自本地分支与 `origin` 的远端跟踪分支；其它 remote 的候选不在列表中（`pw` 的基线解析也只用 `origin`）。
- 创建前不做 `git fetch`（与 `pw` 一致）；要基于最新远端分支，请先在源仓库 fetch。
- 一个组里每个仓库一个 worktree；同一仓库的多个分支需要建多个组。
- 不会自动创建会话；点击「打开并新建会话」由 DSH 打开该工作区的空白新会话（第一条消息提交后成为正式会话）。
- 暂不支持在面板里移除 pw 组；继续使用 `pw remove <组名>`（会保留分支）。
- `pw add` 的 10 分钟超时只终止直接子进程；极少数情况下旧 git 子进程可能仍在运行，此时请稍后再试或检查 `pw list`。
- 由 pw 建出的组目录本身不是 git 仓库：DSH 内置的 worktree 工具/变更请求面板在这里不适用；本面板的创建、列表不依赖它们。

## 开发

```powershell
npm install --ignore-scripts
npm run build     # src/client -> client.js（esbuild，React 19，CJS 包装进 window.__ModuleLoader__）
npm test          # node --test：host 辅助 / 客户端纯逻辑 / 临时 git 仓库集成
npm run check     # node --check index.js
```

目录：

```text
index.js              Host 入口：路由、任务、Dsh workspace 登记
lib/pw.js             只读 git/pw 状态读取与参数校验/拼装
src/client/index.jsx  Client 入口：locale、main panel、左侧 panellist icon
src/client/page.jsx   面板组件
src/client/logic.js   纯逻辑（分支判定、模板、名称校验）
src/client/api.js     同源 API 封装
src/client/styles.css 主题 token 样式
client.js             构建产物
```
