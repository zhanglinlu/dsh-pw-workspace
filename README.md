# dsh-pw-workspace — pw 工作区

[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）的多仓库 Git worktree 面板：选择一个包含多个仓库的根目录，多选仓库，指定目标分支与源分支，一键用 `pw` 创建 worktree，并自动登记为 DSH 工作区。

插件自带 `pw` CLI（`vendor/pw.mjs`），**不需要另外安装 pw**。

## 功能

1. 多选根目录下发现的 git 仓库（支持搜索、全选、清空）；
2. 目标分支名可以**统一填一个**，也可以**逐仓填写**；源分支同样可以统一或逐仓指定；
3. 点「创建」后由 `pw add` 为每个选中仓库创建 worktree：目标分支已存在就检出，不存在就从源分支新建；
4. 创建成功后自动把 `pw` 的组目录（`<root>/.worktrees/workspace/<组名>`）登记为 DSH 工作区；
5. 右侧列出当前 pw 工作区（仓库、分支、路径、是否已登记 DSH 工作区），可直接打开并新建会话；底部可展开全部 DSH 工作区。
6. 目标分支和源分支都使用可搜索的下拉组合框：点击箭头或聚焦展开候选，输入分支名进行模糊搜索；也可直接输入候选之外的新分支名。
7. 「当前 pw 工作区」卡片和「全部 DSH 工作区」列表都可以删除工作区：删除前二次确认；属于 pw 组的会调用 `pw remove` 删除 worktree 目录并移除 DSH 登记，其他非 pw 工作区只移除 DSH 登记，目录和会话记录保留。
8. 每个 pw 工作区提供「变更文件」：按仓库分组展示 worktree 相对 HEAD 的未提交变更，点开文件查看统一 diff；快照、Git tree 对比和文本比较复用 DSH 内置 `@deepseek-ai/dsh-workspace-changes` 的实现。

入口：DSH 左侧边栏的 **PW 工作区**（`pw-workspaces` 面板）。

## 安装

要求 DSH `^0.3.0-rc.5 || ^0.4.0-rc.1`（见 `package.json` 的 `engines.dsh`）。DSH 0.4 起使用工作区环境模型，插件会从 `workspaceRegistry.environments.mainDirectory()` 读取工作区目录，同时保留对 0.3 `workspace.path` 的兼容读取。

- **DSH Desktop / Web UI**：打开 **Plugins → Add plugin**，输入 `dsh-pw-workspace`，点 Install，再 Enable。
- **CLI（`dsh web`）**：

  ```sh
  dsh plugin --profile web add dsh-pw-workspace
  ```

首次打开面板会要求选择一个**仓库根目录**：一个包含多个 git 仓库的普通文件夹（它本身不需要是 git 仓库）。插件只扫描它下面一层的仓库。选择结果保存在当前浏览器的 `localStorage`，之后可用顶部的「切换根目录」修改。

> 在 `dsh plugin add` 里刚发布的版本可能因 pnpm 的发布龄策略不被自动选中；需要立刻测试自己的版本时写精确版本，例如 `dsh-pw-workspace@0.3.0`。

## 页面行为

- **目标分支名**：「统一分支名」时全部选中仓库使用同一个分支名；「逐仓填写」时在预览表里每个仓库单独填写。
- **源分支**：「统一源分支」时使用同一个输入；「逐仓填写」时在预览表里逐仓填写。输入框留空时使用默认源分支。默认源分支取 `bases[repo] ?? baseBranch`；若它在该仓库不存在，则回退到当前检出分支（再不行取本地第一个分支）。
- **分支解析规则**（与 `pw` 一致）：目标分支本地或 `origin` 上已有 → 直接检出（只有 `origin` 有则从 `origin/<分支>` 建本地分支）；都没有 → 使用源分支新建。目标分支已被某个 worktree（含主检出）检出时，预览会直接标红，`pw add` 也会再次拒绝。
- **分支候选与搜索**：统一目标分支的候选是所选仓库候选的并集，统一源分支的候选是所选仓库共有的分支，逐仓分支使用该仓库的候选。输入不区分大小写，按顺序子序列即可匹配（例如 `mstr` 匹配 `master`）；下拉支持鼠标点击、方向键、Enter 选择和 Esc 关闭。
- 目标分支名会做常见 Git ref 合法性预检（空格、`..`、`.lock`、`@{` 等）；非法名称在预览里标红并禁用提交，最终仍由 `pw`/git 再校验。
- 统一分支名留空时，按 `pw.config.json` 的 `branchTemplate`（`{date}` / `{name}`）生成。
- 创建分三个阶段显示：`pw add --dry-run` 校验 → `pw add` 创建 → 登记 DSH 工作区。失败时显示 `pw` 的错误和日志。
- 创建期间表单锁定；任务 ID 存在浏览器 `localStorage`，刷新页面、离开再回到面板或 POST 响应丢失（由 `/state.activeJob` 补回）后都会继续轮询。`GET /job` 偶发网络错误不会把任务当成失败，只显示「重试中」并继续轮询；404 过期时提示查看列表确认结果。
- 仅当组目录还不是 DSH 工作区时，列表里显示「登记为 DSH 工作区」按钮；已登记的显示「打开并新建会话」（调用 DSH 的 `uiWorkspace.openWorkspace`，即打开该工作区的空白新会话）。
- 每个 pw 组卡片和「全部 DSH 工作区」的每一项都提供「删除工作区」按钮。删除 pw 组会先调用随包 `pw remove` 删除该组 worktree 目录，再移除 DSH 工作区登记；worktree 中未提交的改动默认会被拒绝删除，确认弹窗内勾选「强制删除 worktree」后才丢弃这些改动并继续。分支、DSH 会话记录都保留，原会话会显示在「未分组」。
- 不属于当前 pw 组的 DSH 工作区只能移除登记（与 DSH 内置「删除工作区」一致），不会删除其目录、worktree 或会话；删除确认弹窗会显示对应说明。
- 有 worktree 初始化未完成（`incomplete`）的组不会提供登记/打开入口，但仍可通过「删除工作区」调用 `pw remove` 清理。
- 每个 pw 组卡片的「变更文件」按钮会读取各 worktree 相对 `HEAD` 的未提交变更（含已暂存、未暂存和未跟踪文件），按仓库分组列出文件及增删行数。点击文件后显示与内置 `workspace-changes` `WorkspaceFileDiff` 相同结构的三行上下文统一 diff；可返回列表或刷新。变更列表按需读取，不修改仓库、索引或工作树。

## 配置文件

根目录下的 `.worktrees/pw.config.json` 是可选的（旧 `pw` 的配置文件格式）；没有也可以直接用。

```json
{
  "baseBranch": "main",
  "branchTemplate": "feature/{date}/{name}",
  "worktreeDir": "workspace",
  "bases": {},
  "groups": {}
}
```

- 不设置时默认 `baseBranch=main`、`branchTemplate=feature/{date}/{name}`、`worktreeDir=workspace`。
- 插件不修改这个文件；`pw add` 的组目录为 `<root>/.worktrees/<worktreeDir>/<组名>/<repo>/`。
- 创建 worktree 固定调用随包的 `vendor/pw.mjs`：`pw add <组名> --repos ... --branch-by-repo ... --base-by-repo ...`（带 `--dry-run` 预检）。

## 独立使用 pw CLI

随包还提供 `pw` 命令（原 `pw` 批量 git worktree 工具）。它用 `--root` 或 `PW_ROOT` 指定仓库根：

```sh
# 已全局安装本包后
pw --root D:/repos repos
pw --root D:/repos add demo --repos alpha,beta --branch-by-repo "alpha=feature/a,beta=feature/b" --base-by-repo "alpha=main,beta=main"
pw --root D:/repos list
pw --root D:/repos status demo
pw --root D:/repos remove demo

# 或者
PW_ROOT=D:/repos pw add demo --repos alpha,beta
```

不指定 `--root` / `PW_ROOT` 时保留旧布局：`pw` 脚本必须位于 `<root>/.worktrees/pw.mjs`，根目录取脚本上一级。

## Host API

同源 JSON 路由（DSH web server）：

| 路由 | 方法 | 作用 |
| --- | --- | --- |
| `/dsh-pw-workspace/api/state?root=<绝对路径>` | GET | 返回仓库、pw 工作区组、全部 DSH 工作区 |
| `/dsh-pw-workspace/api/create` | POST | 启动异步 `pw add` 任务：`{ root, name, repos, branchByRepo, baseByRepo }` |
| `/dsh-pw-workspace/api/job?id=<id>` | GET | 轮询任务状态、阶段、日志和结果 |
| `/dsh-pw-workspace/api/register` | POST | 把一个已存在的 pw 组目录登记为 DSH 工作区：`{ root, name }` |
| `/dsh-pw-workspace/api/delete` | POST | 删除工作区：`{ root, name?, workspaceId?, force? }`。pw 组先 `pw remove` 删 worktree 再移除 DSH 登记；非 pw 工作区只移除 DSH 登记 |
| `/dsh-pw-workspace/api/changes?root=&name=` | GET | 按仓库返回该组各 worktree 相对 `HEAD` 的未提交变更文件列表 |
| `/dsh-pw-workspace/api/changes/diff?root=&name=&repo=&path=[&oldPath=]` | GET | 返回单个变更文件的前后 diff，结构同内置 `WorkspaceFileDiff` |

`root` 必须是绝对路径且为已存在的文件夹；缺失或非法会得到 HTTP 400。Host 侧通过 `ctx.workspaceRegistry.create(path, title)` 登记工作区，既有的 `workspaceController.follow` 订阅会收到更新。DSH 0.4 的工作区目录保存在默认环境中（`workspaceRegistry.environments.mainDirectory(workspace.defaultEnvironmentId)`），0.3 直接读取 `workspace.path`。

## 已知限制

- 只能发现 `root` 下一层的 git 仓库（与 `pw repos` 的发现规则一致）。
- 分支候选来自本地分支与 `origin` 的远端跟踪分支；其它 remote 的候选不在列表中（`pw` 的基线解析也只用 `origin`）。
- 创建前不做 `git fetch`（与 `pw` 一致）；要基于最新远端分支，请先在源仓库 fetch。
- 一个组里每个仓库一个 worktree；同一仓库的多个分支需要建多个组。
- 不会自动创建会话；点击「打开并新建会话」由 DSH 打开该工作区的空白新会话（第一条消息提交后成为正式会话）。
- 删除 pw 组会保留 Git 分支和 DSH 会话记录（会话显示在「未分组」）；不会删除源仓库。非 pw 的 DSH 工作区删除只移除登记，不删除其目录。
- 「变更文件」的基线是当前 `HEAD`，不是 DSH 内置按对话轮次快照的 `workspaceChanges.summary`；已提交的历史改动不在列表里。单个文本文件超过内置默认的 2 MB 或内容为二进制时只显示无法比较提示；复用内置 `dsh-workspace-changes` 的模块路径，在 DSH `0.4.0-rc.1` 上验证。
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
index.js              Host 入口：路由、任务、DSH workspace 登记/删除、变更文件路由
lib/pw.js             只读 git/pw 状态读取与参数校验/拼装
lib/workspace-changes.js 复用 DSH 内置 workspace-changes helpers 的多仓库变更适配
vendor/pw.mjs         随包分发的 pw CLI（支持 --root / PW_ROOT）
src/client/index.jsx  Client 入口：locale、main panel、左侧 panellist icon
src/client/page.jsx   面板组件
src/client/WorkspaceChangesDialog.jsx 按仓库分组的变更文件与 diff 弹窗
src/client/logic.js   纯逻辑（分支判定、模板、名称校验）
src/client/api.js     同源 API 封装
src/client/styles.css 主题 token 样式
client.js             构建产物
```

发布步骤与插件市场条目录入见 [RELEASING.md](./RELEASING.md)。
