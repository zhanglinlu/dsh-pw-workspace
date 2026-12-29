import React from "react";
import { PwWorkspacesPage } from "./page.jsx";

const NS = "dshPwWorkspace";
const PANEL_ID = "pw-workspaces";

const zh = {
  panel: "PW 工作区",
  title: "pw 工作区",
  subtitle: "从多个仓库选择分支，一次生成 pw worktree 组，并直接登记为 DSH 工作区。",
  rootLine: "仓库根目录：{root}",
  rootLabel: "仓库根目录",
  rootNotChosen: "尚未选择",
  chooseRoot: "选择根目录",
  changeRoot: "切换根目录",
  pickingRoot: "正在选择…",
  selectRootTitle: "选择仓库根目录",
  selectRootDescription:
    "选择一个包含多个 git 仓库的文件夹（该文件夹本身不需要是 git 仓库）。插件只会扫描它下面一层的仓库。",
  refresh: "刷新",
  refreshing: "刷新中…",
  back: "返回会话",
  loading: "加载中…",
  loadFailed: "加载失败：{message}",
  retry: "重试",
  close: "关闭",
  actionFailed: "操作失败：{message}",
  pwMissing: "找不到 pw 入口：{path}。请确认 .worktrees/pw.mjs 存在。",

  formTitle: "新建 pw 工作区",
  nameLabel: "工作区名称",
  namePlaceholder: "例如 pay-review",
  pathPreview: "将创建：{path}",
  pathPreviewIdle: "填写名称后显示将创建的组目录。",
  nameEmpty: "请填写工作区名称。",
  nameTooLong: "名称不能超过 60 个字符。",
  nameDash: "名称不能以 - 开头。",
  nameCharacters: "名称不能包含 \\ / : * ? \" < > | 或控制字符。",
  nameEdges: "名称不能以点或空格开头或结尾。",

  repoSection: "选择仓库",
  repoSelected: "已选 {n} 个",
  selectVisible: "全选",
  clearSelection: "清空",
  searchRepos: "搜索仓库或当前分支…",
  repoNone: "根目录下没有发现 git 仓库。",
  repoNoneFound: "没有匹配的仓库。",
  repoDirty: "有改动",
  repoDetached: "detached",
  repoError: "读取失败：{message}",

  branchSection: "分支设置",
  branchModeLabel: "目标分支名",
  branchUnified: "统一分支名",
  branchPerRepo: "逐仓填写",
  branchNameLabel: "分支名",
  branchPlaceholder: "例如 feature/xxx",
  branchShowOptions: "显示分支候选",
  branchOptionsLabel: "分支候选",
  branchSearchHint: "输入可模糊搜索，或直接使用新分支名。",
  branchNoMatches: "没有匹配的分支，可直接使用输入的名称。",
  branchHint: "点击下拉选择，或输入分支名进行模糊搜索。目标分支已存在就直接检出；不存在就从源分支新建。",
  branchTemplateHint: "留空将按模板生成：{branch}",
  sourceModeLabel: "源分支",
  sourceUnified: "统一源分支",
  sourcePerRepo: "逐仓填写",
  sourceLabel: "源分支",
  sourcePlaceholder: "例如 master 或 origin/master",
  sourceHint:
    "点击下拉选择，或输入分支名进行模糊搜索。只在目标分支不存在、需要新建时使用；留空使用默认源分支，按本地优先、否则 origin 同名分支解析。",

  previewTitle: "创建预览",
  previewEmpty: "选择仓库后在这里预览每个仓库的计划。",
  previewRepo: "仓库",
  previewBranch: "目标分支",
  previewSource: "源分支",
  planNew: "将新建 {branch} ← {base}",
  planCheckout: "将检出现有分支 {branch}",
  planCheckoutRemote: "将从 origin/{branch} 创建并检出本地分支",
  planOccupied: "分支 {branch} 已在 {path} 检出，换个新分支名",
  planMissingBranch: "请填写目标分支名",
  planMissingBase: "源分支 {base} 不存在",
  planInvalidBranch: "{branch} 不是合法的 Git 分支名",
  planSummary: "新建 {createCount} 个，检出 {checkoutCount} 个",

  createButton: "创建 {n} 个 worktree 并登记工作区",
  creating: "正在创建…",
  createHint: "创建前 pw 会再做一次完整校验；不会改动工作区里的已有仓库。",
  fillName: "请填写工作区名称。",
  selectAtLeastOne: "请至少选择一个仓库。",
  fixPreview: "请先修正预览里的错误。",
  jobProgress: "正在创建 {name}",
  phaseCheck: "① 校验分支与仓库（pw add --dry-run）",
  phaseCreate: "② 创建 worktree（pw add）",
  phaseWorkspace: "③ 登记为 DSH 工作区",
  logs: "查看日志",
  errorTitle: "创建失败",
  pollRetry: "暂时无法获取进度（{message}），创建任务可能仍在运行；正在重试…",
  jobLost: "创建任务的状态已过期（可能因 Host 重启）。请查看工作区列表确认是否已创建。",

  successCreated: "已创建 pw 工作区：{name}",
  successPath: "路径：{path}",
  openWorkspace: "打开并新建会话",
  registeredNotice: "已将 {name} 登记为 DSH 工作区",
  listTitle: "当前 pw 工作区",
  groupCount: "{n} 个组",
  listEmpty: "还没有 pw 工作区。在创建区选择仓库创建第一个。",
  badgeRegistered: "已登记 DSH 工作区",
  badgeUnregistered: "未登记",
  incomplete: "初始化未完成",
  incompleteHint: "该组有 worktree 初始化未完成，请先执行 pw remove <组名> 清理后重建；暂不能登记或打开。",
  worktreeCount: "{n} 个 worktree",
  sessionCount: "{n} 个会话",
  register: "登记为 DSH 工作区",
  registering: "登记中…",
  allWorkspaces: "全部 DSH 工作区（{n}）",
  allWorkspacesEmpty: "还没有 DSH 工作区。",
  deleteWorkspace: "删除工作区",
  deleteWorkspaceAria: "删除工作区：{name}",
  deletePwDesc:
    "将移除工作区“{name}”的 DSH 登记，并调用 pw remove 删除该组的 worktree 目录。未提交的改动会丢失；分支和会话记录会保留。",
  deletePwUnregisteredDesc:
    "pw 组“{name}”尚未登记为 DSH 工作区。将调用 pw remove 删除该组的 worktree 目录；未提交的改动会丢失，分支和会话记录会保留。",
  deleteRegistrationDesc:
    "将把“{name}”从 DSH 工作区列表移除。目录、worktree、分支和会话记录会保留，原会话会显示在“未分组”下。",
  deleteForceLabel: "强制删除 worktree（丢弃其中未提交的改动）",
  deleteConfirm: "确认删除",
  cancel: "取消",
  deleting: "正在删除…",
  deletedPwNotice: "已删除 pw 工作区“{name}”及 worktree 目录",
  deletedWorkspaceNotice: "已移除 DSH 工作区“{name}”",
  changesTitle: "变更文件",
  changesBack: "返回变更列表",
  changesHint: "按仓库展示 worktree 相对 HEAD 的未提交变更（含暂存、未暂存和未跟踪文件）。",
  changesLoading: "正在读取变更文件…",
  changesLoadingDiff: "正在加载文件差异…",
  changesCount: "共 {n} 个文件",
  changesNoRepos: "该组下没有可读取的仓库。",
  changesRepoEmpty: "该仓库没有未提交的变更。",
  changesFileBinary: "二进制",
  changesOpenFile: "查看 {repo} 的变更：{path}",
  changesRenamedFrom: "原路径：{path}",
  changesDiffBinary: "二进制文件，无法显示文本差异。",
  changesDiffOversized: "文件过大，无法显示差异（超过 2 MB）。",
  changesNoDiff: "没有可显示的差异。",
  changesDiffCoarse: "差异较大，已退化为整文件对比。",
  changesDiffRegion: "文件差异：{path}",
};

const en = {
  panel: "PW workspaces",
  title: "pw workspaces",
  subtitle: "Pick branches across repositories, create a pw worktree group in one go, and register it as a DSH workspace.",
  rootLine: "Repository root: {root}",
  rootLabel: "Repository root",
  rootNotChosen: "Not selected",
  chooseRoot: "Choose root folder",
  changeRoot: "Change root folder",
  pickingRoot: "Choosing…",
  selectRootTitle: "Choose a repository root",
  selectRootDescription:
    "Pick a folder that contains multiple git repositories (the folder itself does not need to be a git repository). Only repositories directly under it are discovered.",
  refresh: "Refresh",
  refreshing: "Refreshing…",
  back: "Back to conversation",
  loading: "Loading…",
  loadFailed: "Load failed: {message}",
  retry: "Retry",
  close: "Close",
  actionFailed: "Action failed: {message}",
  pwMissing: "pw entry not found: {path}. Make sure .worktrees/pw.mjs exists.",

  formTitle: "New pw workspace",
  nameLabel: "Workspace name",
  namePlaceholder: "e.g. pay-review",
  pathPreview: "Will create: {path}",
  pathPreviewIdle: "Enter a name to preview the group folder.",
  nameEmpty: "Enter a workspace name.",
  nameTooLong: "Name must be at most 60 characters.",
  nameDash: "Name cannot start with a dash.",
  nameCharacters: "Name cannot contain \\ / : * ? \" < > | or control characters.",
  nameEdges: "Name cannot start or end with a dot or whitespace.",

  repoSection: "Repositories",
  repoSelected: "{n} selected",
  selectVisible: "Select all",
  clearSelection: "Clear",
  searchRepos: "Search repositories or current branch…",
  repoNone: "No git repositories found under the root.",
  repoNoneFound: "No matching repositories.",
  repoDirty: "dirty",
  repoDetached: "detached",
  repoError: "Read failed: {message}",

  branchSection: "Branches",
  branchModeLabel: "Target branch",
  branchUnified: "One for all",
  branchPerRepo: "Per repo",
  branchNameLabel: "Branch name",
  branchPlaceholder: "e.g. feature/xxx",
  branchShowOptions: "Show branch options",
  branchOptionsLabel: "Branch options",
  branchSearchHint: "Type to fuzzy-search, or use a new branch name.",
  branchNoMatches: "No matching branches. You can use the name you typed.",
  branchHint:
    "Open the dropdown or type to fuzzy-search a branch name. An existing target branch is checked out directly; a missing one is created from the source branch.",
  branchTemplateHint: "Leave blank to use the template: {branch}",
  sourceModeLabel: "Source branch",
  sourceUnified: "One for all",
  sourcePerRepo: "Per repo",
  sourceLabel: "Source branch",
  sourcePlaceholder: "e.g. master or origin/master",
  sourceHint:
    "Open the dropdown or type to fuzzy-search a branch name. Only used when the target branch is new. Leave blank to use the default source branch; bare names resolve locally first, then from origin.",

  previewTitle: "Preview",
  previewEmpty: "Select repositories to preview each repo's plan here.",
  previewRepo: "Repository",
  previewBranch: "Target branch",
  previewSource: "Source branch",
  planNew: "Create {branch} ← {base}",
  planCheckout: "Check out existing branch {branch}",
  planCheckoutRemote: "Create and check out local branch from origin/{branch}",
  planOccupied: "Branch {branch} is already checked out at {path}; choose another name",
  planMissingBranch: "Enter a target branch name",
  planMissingBase: "Source branch {base} does not exist",
  planInvalidBranch: "{branch} is not a valid Git branch name",
  planSummary: "{createCount} new, {checkoutCount} checked out",

  createButton: "Create {n} worktrees and register workspace",
  creating: "Creating…",
  createHint: "pw validates the whole plan again before creating anything; source repositories stay untouched.",
  fillName: "Enter a workspace name.",
  selectAtLeastOne: "Select at least one repository.",
  fixPreview: "Fix the errors in the preview first.",
  jobProgress: "Creating {name}",
  phaseCheck: "1 · Validate repos and branches (pw add --dry-run)",
  phaseCreate: "2 · Create worktrees (pw add)",
  phaseWorkspace: "3 · Register the DSH workspace",
  logs: "Show log",
  errorTitle: "Creation failed",
  pollRetry: "Cannot read progress right now ({message}); the create job may still be running — retrying…",
  jobLost: "The create job state has expired (possibly after a Host restart). Check the workspace list for the result.",

  successCreated: "Created pw workspace: {name}",
  successPath: "Path: {path}",
  openWorkspace: "Open and start a session",
  registeredNotice: "Registered {name} as a DSH workspace",
  listTitle: "Current pw workspaces",
  groupCount: "{n} groups",
  listEmpty: "No pw workspaces yet. Pick repositories in the creation area to create the first one.",
  badgeRegistered: "Registered as DSH workspace",
  badgeUnregistered: "Not registered",
  incomplete: "Init incomplete",
  incompleteHint: "A worktree in this group did not finish initializing. Run pw remove <name> and recreate it first; it cannot be registered or opened yet.",
  worktreeCount: "{n} worktrees",
  sessionCount: "{n} sessions",
  register: "Register as DSH workspace",
  registering: "Registering…",
  allWorkspaces: "All DSH workspaces ({n})",
  allWorkspacesEmpty: "No DSH workspaces yet.",
  deleteWorkspace: "Delete workspace",
  deleteWorkspaceAria: "Delete workspace: {name}",
  deletePwDesc:
    "This removes the DSH registration for “{name}” and calls pw remove to delete this group's worktree directories. Uncommitted changes in those worktrees will be lost; branches and session logs will be kept.",
  deletePwUnregisteredDesc:
    "pw group “{name}” is not registered as a DSH workspace yet. pw remove will delete its worktree directories; uncommitted changes will be lost, while branches and session logs will be kept.",
  deleteRegistrationDesc:
    "This removes “{name}” from the DSH workspace list. Directories, worktrees, branches, and session logs will be kept; its sessions will appear under Ungrouped.",
  deleteForceLabel: "Force delete worktrees (discard uncommitted changes inside them)",
  deleteConfirm: "Delete",
  cancel: "Cancel",
  deleting: "Deleting…",
  deletedPwNotice: "Deleted pw workspace “{name}” and its worktree directories",
  deletedWorkspaceNotice: "Removed DSH workspace “{name}”",
  changesTitle: "Changed files",
  changesBack: "Back to changed files",
  changesHint: "Grouped by repository, showing uncommitted worktree changes against HEAD (staged, unstaged, and untracked files).",
  changesLoading: "Loading changed files…",
  changesLoadingDiff: "Loading file diff…",
  changesCount: "{n} files",
  changesNoRepos: "No repositories found in this group.",
  changesRepoEmpty: "No uncommitted changes in this repository.",
  changesFileBinary: "binary",
  changesOpenFile: "View changes in {repo}: {path}",
  changesRenamedFrom: "Previous path: {path}",
  changesDiffBinary: "Binary file — text diff is unavailable.",
  changesDiffOversized: "File is too large to diff (over 2 MB).",
  changesNoDiff: "No differences to show.",
  changesDiffCoarse: "The diff was too large and degraded to a whole-file comparison.",
  changesDiffRegion: "File diff: {path}",
};

/** The sidebar entry glyph: one shared stem branching into three checkouts. */
function PwGlyph(props) {
  const size = props?.size ?? 18;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={props?.className}
    >
      <path d="M8 8v20" />
      <path d="M8 8h9" />
      <path d="M8 18h9" />
      <path d="M8 28h9" />
      <rect x="17" y="4.5" width="13.5" height="7" rx="2.2" />
      <rect x="17" y="14.5" width="13.5" height="7" rx="2.2" />
      <rect x="17" y="24.5" width="13.5" height="7" rx="2.2" />
    </svg>
  );
}

export const inject = ["slots", "locale", "layout", "uiWorkspace"];

export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-pw-workspace: dictionaries");
  const t = ctx.locale.bind(NS);

  const makePage = () => {
    function PwPage() {
      return <PwWorkspacesPage ctx={ctx} t={t} />;
    }
    return PwPage;
  };

  ctx.slots.inject("main", () =>
    ctx.slots.register({ name: "main", key: PANEL_ID, locale: NS }, makePage()),
  );

  ctx.slots.inject("sidebar.panellist", () =>
    ctx.slots.register(
      { name: "sidebar.panellist", id: PANEL_ID, order: 13, label: () => t("panel"), locale: NS },
      PwGlyph,
    ),
  );
}
