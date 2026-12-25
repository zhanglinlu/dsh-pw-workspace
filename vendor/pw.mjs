#!/usr/bin/env node
/**
 * pw — 批量 git worktree
 *
 * 把「多个独立 git 仓库」的 worktree 一次开出来，摆进同一个组目录：
 *   <root>/.worktrees/<name>/<repo>/...   每个 repo 都是真 git worktree
 *
 * 用法: pw [--root <dir>] <command> [args]
 *   也可用环境变量 PW_ROOT 指定子仓库根目录。
 *   add <name> [--group g|--repos a,b|--all] [--base ref] [--branch br] [--dry-run]
 *   list                            列出全部组及其仓库/分支
 *   status [name]                   逐仓 git status 摘要
 *   branch <name>                   逐仓当前分支
 *   exec <name|--all> -- <cmd>      在组内每个 worktree 执行命令
 *   remove <name> [--force]         移除 worktree（含 prune）并删除组目录
 *   prune                           清理 worktree 元数据残留
 *   path <name>                     输出组目录绝对路径（供 IDE / Paseo 使用）
 *   repos                           列出自动发现的仓库与分组
 *   help
 *
 * 无第三方依赖，Node >= 16，Windows / macOS / Linux 通用。
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const RAW_ARGS = process.argv.slice(2);
let rootOverride = process.env.PW_ROOT;
let argStart = 0;
if (RAW_ARGS[0] === '--root') {
  if (!RAW_ARGS[1]) {
    console.error('错误: --root 需要目录路径');
    process.exit(2);
  }
  rootOverride = RAW_ARGS[1];
  argStart = 2;
} else if (RAW_ARGS[0] && RAW_ARGS[0].startsWith('--root=')) {
  rootOverride = RAW_ARGS[0].slice('--root='.length);
  argStart = 1;
}
// When bundled with the DSH plugin, the script lives inside the package; the
// user's multi-repo root is passed explicitly via --root or PW_ROOT. When the
// script sits at <root>/.worktrees/pw.mjs, the old layout still works.
const HERE_SCRIPT = SCRIPT_DIR;
const ROOT = path.resolve(rootOverride || path.resolve(HERE_SCRIPT, '..')); // 子仓库根目录
const HERE = rootOverride ? path.join(ROOT, '.worktrees') : HERE_SCRIPT;
const CONFIG_FILE = path.join(HERE, 'pw.config.json');
const IS_WIN = process.platform === 'win32';
const SKIP_DIRS = new Set(['.worktrees', '.git', 'node_modules']);

const DEFAULTS = {
  baseBranch: 'main',
  branchTemplate: 'feature/{date}/{name}',
  worktreeDir: 'workspace',
  bases: {},
  groups: {},
  postCreate: {},
  paseoProjectId: null,
};

/* ------------------------------------------------------------------ 基础设施 */

function die(msg, code = 1) {
  console.error(`错误: ${msg}`);
  process.exit(code);
}
const log = (...a) => console.log(...a);

function loadConfig() {
  let user = {};
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      user = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    } catch (e) {
      die(`配置文件解析失败 ${CONFIG_FILE}: ${e.message}`);
    }
  }
  return {
    ...DEFAULTS,
    ...user,
    bases: { ...DEFAULTS.bases, ...(user.bases || {}) },
    groups: { ...DEFAULTS.groups, ...(user.groups || {}) },
    postCreate: { ...DEFAULTS.postCreate, ...(user.postCreate || {}) },
  };
}

function git(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
  if (r.error) die(`无法执行 git（是否在 PATH 中？）: ${r.error.message}`);
  return r;
}

/** 配置写回格式：字符串数组保持单行，其余 2 空格缩进 */
function formatConfigValue(value, indent) {
  if (Array.isArray(value)) {
    if (value.every((item) => typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean')) {
      return `[${value.map((item) => JSON.stringify(item)).join(', ')}]`;
    }
    const pad = '  '.repeat(indent + 1);
    return `[\n${value.map((item) => pad + formatConfigValue(item, indent + 1)).join(',\n')}\n${'  '.repeat(indent)}]`;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value);
    if (!entries.length) return '{}';
    const pad = '  '.repeat(indent + 1);
    return `{\n${entries.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${formatConfigValue(v, indent + 1)}`).join(',\n')}\n${'  '.repeat(indent)}}`;
  }
  return JSON.stringify(value);
}

/** 写回 pw.config.json，保持键顺序与可读排版 */
function saveConfig(cfg) {
  const order = ['baseBranch', 'branchTemplate', 'worktreeDir', 'bases', 'groups', 'paseoProjectId', 'postCreate'];
  const out = {};
  for (const key of order) if (cfg[key] !== undefined) out[key] = cfg[key];
  for (const key of Object.keys(cfg)) if (!(key in out) && cfg[key] !== undefined) out[key] = cfg[key];
  fs.writeFileSync(CONFIG_FILE, `${formatConfigValue(out, 0)}\n`, 'utf8');
}

function gitOut(args, cwd) {
  const r = git(args, cwd);
  return r.status === 0 ? r.stdout.trim() : null;
}

function parseArgs(argv) {
  const out = { _: [], flags: {}, rest: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') {
      out.rest = argv.slice(i + 1);
      break;
    }
    if (a.startsWith('--') && a.length > 2) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        out.flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith('--')) {
          out.flags[a.slice(2)] = next;
          i++;
        } else {
          out.flags[a.slice(2)] = true;
        }
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

/** 基线解析：ref 存在就用；否则回退 origin/<ref>。返回实际可用的 ref 或 null */
function resolveBase(repoAbs, ref) {
  const candidates = ref.startsWith('origin/') ? [ref] : [ref, `origin/${ref}`];
  for (const c of candidates) {
    if (gitOut(['rev-parse', '--verify', '--quiet', `${c}^{commit}`], repoAbs) !== null) return c;
  }
  return null;
}

/** 单个参数的安全引号包装；含空格/特殊字符时按平台转义 */
function quoteArg(a) {
  if (IS_WIN) {
    if (!/[\s"&|<>^]/.test(a)) return a;
    return `"${a.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, '$1$1')}"`;
  }
  if (!/[\s"'$`\\!*?()[\]{}|&;<>#~]/.test(a)) return a;
  return `'${a.split("'").join(`'\\''`)}'`;
}

/** git 分支名校验（空格、~^:?*[ 等非法字符会被拒） */
function isValidBranchName(branch) {
  if (!branch || /\s/.test(branch)) return false;
  const r = spawnSync('git', ['check-ref-format', '--branch', branch], {
    cwd: ROOT,
    encoding: 'utf8',
    windowsHide: true,
  });
  return r.status === 0;
}

function renderTemplate(tpl, name) {
  const d = new Date();
  const date = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return String(tpl).split('{name}').join(name).split('{date}').join(date);
}

/** 组目录的父目录：默认 .worktrees/workspace；worktreeDir 为 . 时退回 .worktrees 本身 */
function worktreeBase(cfg) {
  const dir = cfg.worktreeDir;
  return !dir || dir === '.' ? HERE : path.join(HERE, dir);
}

/* ------------------------------------------------------------------ 仓库发现 */

function discoverRepos() {
  return fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !SKIP_DIRS.has(d.name))
    .map((d) => d.name)
    .filter((repo) => fs.existsSync(path.join(ROOT, repo, '.git')))
    .sort();
}

/** 解析某仓库的 git worktree 列表（含主工作区） */
function worktrees(repoAbs) {
  const out = gitOut(['worktree', 'list', '--porcelain'], repoAbs);
  if (!out) return [];
  return out
    .split(/\r?\n\r?\n/)
    .filter((b) => b.trim())
    .map((block) => {
      const rec = { path: null, branch: null, detached: false, locked: false, lockReason: null, head: null };
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith('worktree ')) rec.path = path.resolve(line.slice(9));
        else if (line.startsWith('branch ')) rec.branch = line.slice(7).replace(/^refs\/heads\//, '');
        else if (line === 'detached') rec.detached = true;
        else if (line === 'locked') rec.locked = true;
        else if (line.startsWith('locked ')) {
          rec.locked = true;
          rec.lockReason = line.slice(7);
        } else if (line.startsWith('HEAD ')) rec.head = line.slice(5);
      }
      return rec;
    })
    .filter((r) => r.path);
}

/** 组名 -> [{ repo, path, branch, incomplete }] */
function nameMap(cfg) {
  const base = worktreeBase(cfg);
  const map = new Map();
  for (const repo of discoverRepos()) {
    for (const wt of worktrees(path.join(ROOT, repo))) {
      const rel = path.relative(base, wt.path);
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) continue;
      const name = rel.split(path.sep)[0];
      if (!fs.existsSync(path.join(base, name))) continue;
      const arr = map.get(name) || [];
      arr.push({
        repo,
        path: wt.path,
        branch: wt.detached ? '(detached)' : wt.branch,
        incomplete: wt.lockReason === 'initializing',
      });
      map.set(name, arr);
    }
  }
  for (const arr of map.values()) arr.sort((a, b) => a.repo.localeCompare(b.repo));
  return map;
}

/* ------------------------------------------------------------------ 命令实现 */

function cmdRepos() {
  const cfg = loadConfig();
  const repos = discoverRepos();
  log(`子仓库目录 ${ROOT}`);
  log(`发现 ${repos.length} 个 git 仓库:`);
  for (const repo of repos) {
    const abs = path.join(ROOT, repo);
    const branch = gitOut(['rev-parse', '--abbrev-ref', 'HEAD'], abs) || '?';
    const dirty = gitOut(['status', '--porcelain', '--untracked-files=no'], abs) ? '*' : ' ';
    log(`  ${dirty} ${repo.padEnd(34)} ${branch}`);
  }
  const groups = Object.entries(cfg.groups);
  if (groups.length) {
    log('');
    log('仓库分组 (pw add <name> --group <分组>):');
    for (const [group, list] of groups) log(`  ${group.padEnd(14)} ${list.join(', ')}`);
  }
  log('');
  log('* 表示该仓库当前分支有未提交改动');
}

function cmdList() {
  const cfg = loadConfig();
  const base = worktreeBase(cfg);
  const map = nameMap(cfg);
  if (!map.size) {
    log('暂无 worktree 组，用 pw add <name> --group <分组> 创建');
    return;
  }
  for (const [name, items] of [...map.entries()].sort()) {
    log('');
    log(`${name}    ${items.length} 仓    ${path.join(base, name)}`);
    for (const it of items) log(`  - ${it.repo.padEnd(34)} ${it.branch}${it.incomplete ? '  [未初始化完成]' : ''}`);
  }
}

function cmdStatus(argv) {
  const { _ } = parseArgs(argv);
  const only = _[0];
  const map = nameMap(loadConfig());
  if (!map.size) return log('暂无 worktree 组');
  let dirtyTotal = 0;
  for (const [name, items] of [...map.entries()].sort()) {
    if (only && name !== only) continue;
    log('');
    log(name);
    for (const it of items) {
      const head = gitOut(['status', '--porcelain=v1', '-b', '--untracked-files=no'], it.path) || '';
      const lines = head.split(/\r?\n/).filter(Boolean);
      const info = (lines[0] || '').replace(/^##\s*/, '');
      const changes = lines.length - 1;
      if (changes > 0) dirtyTotal++;
      log(`  ${it.repo.padEnd(34)} ${info}${changes ? `   [${changes} 处改动]` : ''}${it.incomplete ? '  [未初始化完成]' : ''}`);
    }
  }
  log('');
  log(dirtyTotal ? `${dirtyTotal} 个 worktree 有未提交改动` : '全部干净');
}

function cmdBranch(argv) {
  const { _ } = parseArgs(argv);
  const name = _[0] || die('用法: pw branch <name>');
  const items = nameMap(loadConfig()).get(name) || die(`未找到 worktree 组: ${name}`);
  const branches = new Set(items.map((i) => i.branch));
  for (const it of items) log(`${it.repo.padEnd(34)} ${it.branch}`);
  log('');
  log(branches.size === 1 ? `分支一致: ${[...branches][0]}` : `分支不一致: ${[...branches].join(', ')}`);
}

function cmdPath(argv) {
  const { _ } = parseArgs(argv);
  const name = _[0] || die('用法: pw path <name>');
  log(path.join(worktreeBase(loadConfig()), name));
}

function printPaseoHint(cfg, name) {
  const dir = path.join(worktreeBase(cfg), name);
  log('');
  log('接入 Paseo（桌面端 New workspace → Isolation 选 Local，路径填下面这个；或让 AI 调用）:');
  log(
    JSON.stringify(
      {
        isolation: 'local',
        path: dir.split(path.sep).join('/'),
        ...(cfg.paseoProjectId ? { projectId: cfg.paseoProjectId } : {}),
        title: name,
      },
      null,
      2
    )
  );
}

function runPostCreate(cfg, repo, dir) {
  const cmds = [...(cfg.postCreate['*'] || []), ...(cfg.postCreate[repo] || [])];
  for (const cmd of cmds) {
    log(`  $ ${cmd}`);
    const r = spawnSync(cmd, { cwd: dir, stdio: 'inherit', shell: true, windowsHide: true });
    if (r.status !== 0) console.error(`  ! 命令失败（退出码 ${r.status}）: ${cmd}`);
  }
}

/** 名字校验：允许中文与其他 Unicode，禁止路径分隔符、Windows 保留字符与首尾点/空格 */
function validateName(name) {
  if (!name.trim()) return '名字不能为空';
  if (name.length > 60) return '名字不能超过 60 个字符';
  if (/[\\/:*?"<>|\x00-\x1f]/.test(name)) return '名字不能包含 \\ / : * ? " < > | 或控制字符';
  if (/^[.\s]/.test(name)) return '名字不能以点或空格开头';
  if (/[.\s]$/.test(name)) return '名字不能以点或空格结尾';
  return null;
}

function cmdAdd(argv) {
  const { _, flags } = parseArgs(argv);
  const name = _[0];
  if (!name)
    die(
      '用法: pw add <name> [--group g|--repos a,b|--all] [--base ref] [--base-by-repo repo=ref,repo=ref] [--branch br | --checkout br | --branch-by-repo repo=br,repo=br] [--dry-run]'
    );
  const nameError = validateName(name);
  if (nameError) die(nameError);

  const cfg = loadConfig();
  const allRepos = discoverRepos();
  if (!allRepos.length) die(`未在 ${ROOT} 下发现 git 仓库`);

  let repos;
  if (flags.repos) repos = String(flags.repos).split(',').map((s) => s.trim()).filter(Boolean);
  else if (flags.group) repos = cfg.groups[flags.group] || die(`未知分组: ${flags.group}`);
  else if (flags.all) repos = allRepos;
  else
    die(
      `必须指定仓库范围: --group <${Object.keys(cfg.groups).join('|') || '无已配置分组'}> | --repos a,b | --all\n可用仓库: ${allRepos.join(', ')}`
    );
  repos = [...new Set(repos)];

  const unknown = repos.filter((r) => !allRepos.includes(r));
  if (unknown.length) die(`仓库不存在或不是 git 仓库: ${unknown.join(', ')}`);

  const nameDir = path.join(worktreeBase(cfg), name);
  if (fs.existsSync(nameDir) && fs.readdirSync(nameDir).length) die(`目标目录已存在且非空: ${nameDir}`);

  const checkout = flags.checkout ? String(flags.checkout) : null;
  if (checkout && flags.branch) die('--checkout 与 --branch 不能同时使用');
  const defaultBranch = checkout ?? (flags.branch ? String(flags.branch) : renderTemplate(cfg.branchTemplate, name));
  if (!isValidBranchName(defaultBranch)) {
    die(`分支名不合法: ${defaultBranch}（不能含空格与 ~ ^ : ? * [ 等字符，用 --branch 指定合法分支名）`);
  }

  // 按仓指定基线：--base-by-repo "core=origin/daily,bff=origin/master"
  const baseByRepo = new Map();
  if (flags['base-by-repo']) {
    for (const pair of String(flags['base-by-repo']).split(',')) {
      const text = pair.trim();
      if (!text) continue;
      const eq = text.indexOf('=');
      if (eq <= 0 || eq === text.length - 1) die(`--base-by-repo 格式应为 repo=ref,repo=ref: ${text}`);
      const repo = text.slice(0, eq).trim();
      const ref = text.slice(eq + 1).trim();
      if (!repos.includes(repo)) die(`--base-by-repo 里的仓库不在本次范围: ${repo}`);
      baseByRepo.set(repo, ref);
    }
  }

  // 按仓指定分支：--branch-by-repo "core=feat-new,bff=bd-home-metrics"
  // 每仓自动判定：本地有→检出；仅远端有→从 origin 建本地分支；都没有→从基线切新分支
  const branchByRepo = new Map();
  if (flags['branch-by-repo']) {
    for (const pair of String(flags['branch-by-repo']).split(',')) {
      const text = pair.trim();
      if (!text) continue;
      const eq = text.indexOf('=');
      if (eq <= 0 || eq === text.length - 1) die(`--branch-by-repo 格式应为 repo=branch,repo=branch: ${text}`);
      const repo = text.slice(0, eq).trim();
      const branch = text.slice(eq + 1).trim();
      if (!repos.includes(repo)) die(`--branch-by-repo 里的仓库不在本次范围: ${repo}`);
      if (!isValidBranchName(branch)) die(`分支名不合法: ${branch}`);
      branchByRepo.set(repo, branch);
    }
  }
  const perRepo = branchByRepo.size > 0;
  if (perRepo && !checkout && !flags.branch) {
    const uncovered = repos.filter((r) => !branchByRepo.has(r));
    if (uncovered.length) {
      die(`--branch-by-repo 未覆盖的仓库用 --branch 指定统一新分支: ${uncovered.join(', ')}`);
    }
  }

  const plan = [];
  for (const repo of repos) {
    const repoAbs = path.join(ROOT, repo);
    // 目录被手工删掉后 git 仍会保留注册，先 prune 否则会误报“分支已检出”
    git(['worktree', 'prune'], repoAbs);
    const problems = [];
    const target = path.join(nameDir, repo);

    const override = branchByRepo.get(repo);
    const branch = override ?? defaultBranch;
    const hasLocal = gitOut(['rev-parse', '--verify', '--quiet', `refs/heads/${branch}`], repoAbs) !== null;
    const hasRemote = gitOut(['rev-parse', '--verify', '--quiet', `refs/remotes/origin/${branch}`], repoAbs) !== null;
    // override 走自动判定；否则 --checkout 检出、--branch/模板新建
    const mode = override ? (hasLocal || hasRemote ? 'checkout' : 'new') : checkout ? 'checkout' : 'new';

    const inUse = worktrees(repoAbs).find((w) => w.branch === branch);
    if (inUse) problems.push(`该分支已在其他 worktree 检出: ${inUse.path}（同一分支不能同时在两处检出，可改用“从该分支切新分支”）`);

    let base = null;
    let args = null;

    if (mode === 'checkout') {
      if (hasLocal) {
        base = `${branch}（本地）`;
        // 已有分支不能用 --no-track（git 只允许在建新分支时使用）
        args = ['worktree', 'add', target, branch];
      } else if (hasRemote) {
        base = `origin/${branch}`;
        args = ['worktree', 'add', '-b', branch, '--no-track', target, `origin/${branch}`];
      } else {
        problems.push(`分支不存在: ${branch}（本地与 origin 都没有）`);
      }
    } else {
      const wanted = baseByRepo.get(repo) || (flags.base ? String(flags.base) : cfg.bases[repo] || cfg.baseBranch);
      const resolved = resolveBase(repoAbs, wanted);
      base = resolved;
      if (resolved === null) problems.push(`基线不存在: ${wanted}（也没有 origin/${wanted}），用 --base / --base-by-repo 指定`);
      if (hasLocal) problems.push(`本地分支已存在: ${branch}（要检出旧分支用 --checkout，或在 --branch-by-repo 里自动判定）`);
      if (resolved !== null) args = ['worktree', 'add', '-b', branch, '--no-track', target, resolved];
    }

    plan.push({ repo, repoAbs, branch, mode, base, args, target, problems });
  }

  log(`组名     ${name}`);
  log(`目录     ${nameDir}`);
  log(
    perRepo
      ? `分支     每仓不同（见下表）`
      : `分支     ${defaultBranch}${checkout ? '（检出已有分支）' : '（新建分支）'}`
  );
  log('');
  for (const p of plan) {
    const extra = perRepo ? `  [${p.branch} · ${p.mode === 'checkout' ? '检出' : '新建'}]` : '';
    log(`  ${p.problems.length ? 'x' : 'v'} ${p.repo.padEnd(34)} ${p.base === null ? '(未解析)' : p.base}  -> ${p.repo}${extra}`);
  }
  const bad = plan.filter((p) => p.problems.length);
  if (bad.length) {
    log('');
    for (const p of bad) for (const msg of p.problems) log(`  ! ${p.repo}: ${msg}`);
    die('前置校验未通过，未创建任何 worktree（分支被占用时换名字，或用 --checkout 检出旧分支）');
  }

  if (flags['dry-run']) {
    log('');
    log('dry-run：未执行任何写操作');
    printPaseoHint(cfg, name);
    return;
  }

  fs.mkdirSync(nameDir, { recursive: true });
  const created = [];
  const failed = [];
  for (const p of plan) {
    const r = git(p.args, p.repoAbs);
    if (r.status !== 0) {
      failed.push(p.repo);
      console.error(`x ${p.repo} 创建失败: ${(r.stderr || r.stdout || '').trim()}`);
      continue;
    }
    created.push(p.repo);
    log(`v ${p.repo}`);
    runPostCreate(cfg, p.repo, p.target);
  }

  log('');
  log(`完成 ${created.length}/${plan.length}`);
  if (!created.length) {
    removeDir(nameDir);
    die(`全部失败，已清理空目录 ${nameDir}`, 2);
  }
  if (failed.length) log(`失败: ${failed.join(', ')}（修正后用 pw remove ${name} 清理已建部分再重试）`);
  printPaseoHint(cfg, name);
}

function cmdExec(argv) {
  const { _, flags, rest } = parseArgs(argv);
  const target = _[0];
  const all = !!flags.all || target === 'all';
  const command = rest || (flags.all ? _ : []);
  if ((!target && !all) || !command.length) die('用法: pw exec <name|--all> -- <命令...>');
  const map = nameMap(loadConfig());
  let targets;
  if (all) {
    targets = [...map.entries()].flatMap(([name, items]) => items.map((i) => ({ name, ...i })));
  } else {
    const items = map.get(target) || die(`未找到 worktree 组: ${target}`);
    targets = items.map((i) => ({ name: target, ...i }));
  }
  if (!targets.length) die('没有可执行的 worktree');
  let failed = 0;
  for (const t of targets) {
    log('');
    log(`[${t.name}/${t.repo}] $ ${command.join(' ')}`);
    const r = spawnSync(command.map(quoteArg).join(' '), {
      cwd: t.path,
      stdio: 'inherit',
      shell: true,
      windowsHide: true,
    });
    if (r.status !== 0) {
      failed++;
      log(`  ! 退出码 ${r.status}`);
    }
  }
  log('');
  log(failed ? `${failed}/${targets.length} 个失败` : `${targets.length} 个全部成功`);
  if (failed) process.exit(1);
}

function cmdRemove(argv) {
  const { _, flags } = parseArgs(argv);
  const name = _[0] || die('用法: pw remove <name> [--force]');
  const nameDir = path.join(worktreeBase(loadConfig()), name);
  if (!fs.existsSync(nameDir)) die(`不存在: ${nameDir}`);
  const force = !!flags.force;
  const repos = discoverRepos();
  let failed = 0;
  let removed = 0;
  const keptBranches = new Set();
  for (const repo of repos) {
    const repoAbs = path.join(ROOT, repo);
    for (const wt of worktrees(repoAbs)) {
      const rel = path.relative(nameDir, wt.path);
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) continue;
      const args = ['worktree', 'remove', ...(force ? ['--force'] : []), wt.path];
      // 上次 add 被中断会留下 locked initializing，属于可安全解除的瞬时锁
      if (wt.lockReason === 'initializing') {
        git(['worktree', 'unlock', wt.path], repoAbs);
        log(`  解除残留锁 ${repo}（initializing）`);
      }
      const r = git(args, repoAbs);
      if (r.status !== 0) {
        failed++;
        const msg = (r.stderr || r.stdout || '').trim();
        console.error(`x ${repo}: ${msg}`);
        if (/locked/i.test(msg)) console.error(`  先执行: git -C "${repoAbs}" worktree unlock "${wt.path}"`);
      } else {
        removed++;
        if (wt.branch) keptBranches.add(wt.branch);
        log(`v 移除 ${repo}  (${wt.detached ? 'detached' : wt.branch})`);
      }
    }
  }
  for (const repo of repos) git(['worktree', 'prune'], path.join(ROOT, repo));
  if (failed) {
    console.error('');
    die(`${failed} 个 worktree 未移除（通常是存在未提交改动或目录被占用），加 --force 强制删除`, 2);
  }
  if (fs.existsSync(nameDir)) {
    const leftover = removeDir(nameDir);
    if (leftover) {
      log('');
      log(`已移除 ${removed} 个 worktree，但目录未能删除：${nameDir}`);
      log(`  原因：${leftover}`);
      log('  git 元数据已清理；关掉占用该目录的程序（编辑器 / 终端 / Paseo 工作区）后再删目录即可');
      if (keptBranches.size) log(`  分支仍保留在源仓库: ${[...keptBranches].join(', ')}`);
      process.exit(3);
    }
  }
  log('');
  log(`已移除 ${removed} 个 worktree 并删除目录 ${nameDir}`);
  if (keptBranches.size) log(`分支仍保留在源仓库: ${[...keptBranches].join(', ')}（需要删就 git branch -D）`);
}

/** 删除目录，失败时重试几次；返回 null 表示成功，否则返回原因 */
function removeDir(dir) {
  let reason = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 2, retryDelay: 120 });
      return null;
    } catch (error) {
      reason = error && error.code ? `${error.code}: ${error.message}` : String(error);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
    }
  }
  return reason;
}

function cmdGroup(argv) {
  const { _, flags } = parseArgs(argv);
  const sub = _[0] || 'list';
  const cfg = loadConfig();

  if (sub === 'list' || sub === 'ls') {
    const entries = Object.entries(cfg.groups);
    if (!entries.length) {
      log('还没有分组，用 pw group add <name> --repos a,b 创建');
      return;
    }
    for (const [name, list] of entries) {
      log(`${name.padEnd(14)} ${list.join(', ')}`);
      log(`  用法: pw add <组名> --group ${name}`);
    }
    return;
  }

  const name = _[1];
  if (!name) die('用法: pw group add <name> --repos a,b | pw group rm <name>');
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) die('分组名只能用字母、数字、点、下划线、连字符，且不能以符号开头');

  if (sub === 'add' || sub === 'set') {
    const raw = flags.repos ? String(flags.repos) : null;
    if (!raw) die('必须指定仓库: --repos a,b,c');
    const all = discoverRepos();
    const list = [...new Set(raw.split(',').map((s) => s.trim()).filter(Boolean))];
    if (!list.length) die('仓库列表为空');
    const unknown = list.filter((r) => !all.includes(r));
    if (unknown.length) die(`仓库不存在或不是 git 仓库: ${unknown.join(', ')}\n可用仓库: ${all.join(', ')}`);
    const existed = Boolean(cfg.groups[name]);
    cfg.groups[name] = list;
    saveConfig(cfg);
    log(`${existed ? '已更新' : '已创建'}分组 ${name}: ${list.join(', ')}`);
    log(`用法: pw add <组名> --group ${name}`);
    return;
  }

  if (sub === 'rm' || sub === 'remove' || sub === 'del') {
    if (!cfg.groups[name]) die(`分组不存在: ${name}`);
    delete cfg.groups[name];
    saveConfig(cfg);
    log(`已删除分组 ${name}`);
    return;
  }

  die(`未知子命令: ${sub}（pw group list | add <name> --repos a,b | rm <name>）`);
}

function cmdPrune() {
  let total = 0;
  for (const repo of discoverRepos()) {
    const out = gitOut(['worktree', 'prune', '-v'], path.join(ROOT, repo));
    if (out) {
      total++;
      log(`${repo}:`);
      for (const line of out.split(/\r?\n/)) log(`  ${line}`);
    }
  }
  log(total ? `已清理 ${total} 个仓库的残留元数据` : '无残留元数据需要清理');
}

function cmdHelp() {
  const cfg = loadConfig();
  const base = worktreeBase(cfg);
  const rows = [
    ['pw add <name> --group <g>', '为一组仓库创建同名分支的 worktree'],
    ['pw add <name> --repos a,b,c', '指定仓库'],
    ['pw add <name> --all', '全部仓库'],
    ['    --base <ref>', '统一基线（支持 origin/xxx）'],
    ['    --base-by-repo <r=ref,r=ref>', '按仓指定基线，如 core=origin/daily,bff=origin/master'],
    ['    --branch <br>', '新建分支并检入 worktree'],
    ['    --checkout <br>', '检出已有分支（本地优先，否则 origin/<br>）'],
    ['    --branch-by-repo <r=br,r=br>', '按仓指定分支：有就检出，没有就切新分支（可与 --branch 混用）'],
    ['    --dry-run', '只校验不写盘'],
    ['pw list', '列出全部组及其仓库/分支'],
    ['pw status [name]', '逐仓改动摘要'],
    ['pw branch <name>', '逐仓当前分支'],
    ['pw exec <name|--all> -- <cmd>', '组内 worktree 顺序执行命令'],
    ['pw remove <name> [--force]', '移除 worktree 并删目录（分支保留）'],
    ['pw prune', '清理 worktree 元数据残留'],
    ['pw path <name>', '输出组目录路径（供 IDE / Paseo）'],
    ['pw repos', '列出自动发现的仓库与分组'],
    ['pw group', '列出全部分组'],
    ['pw group add <name> --repos a,b', '新建或覆盖分组，写入 pw.config.json'],
    ['pw group rm <name>', '删除分组'],
  ];
  log('pw — 批量 git worktree（多仓库同时开工）');
  log('');
  log('  可选: --root <dir>（或 PW_ROOT 环境变量）指定子仓库根目录');
  log('');
  for (const [cmd, desc] of rows) log(`  ${cmd.padEnd(34)}${desc}`);
  log('');
  log(`子仓库  ${ROOT}/<repo>`);
  log(`产物    ${base}/<name>/<repo>`);
  log(`配置    ${CONFIG_FILE}`);
}

/* ------------------------------------------------------------------ 入口 */

const [command = 'help', ...rest] = RAW_ARGS.slice(argStart);

switch (command) {
  case 'repos':
    cmdRepos();
    break;
  case 'add':
  case 'new':
    cmdAdd(rest);
    break;
  case 'list':
  case 'ls':
    cmdList();
    break;
  case 'status':
    cmdStatus(rest);
    break;
  case 'branch':
    cmdBranch(rest);
    break;
  case 'exec':
    cmdExec(rest);
    break;
  case 'remove':
  case 'rm':
    cmdRemove(rest);
    break;
  case 'group':
    cmdGroup(rest);
    break;
  case 'prune':
    cmdPrune();
    break;
  case 'path':
    cmdPath(rest);
    break;
  case 'help':
  case '--help':
  case '-h':
    cmdHelp();
    break;
  default:
    die(`未知命令: ${command}（pw help 查看用法）`);
}
