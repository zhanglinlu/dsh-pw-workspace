# 发布到 DSH 插件市场

目标仓库：`https://github.com/zhanglinlu/dsh-pw-workspace`；npm 包名：`dsh-pw-workspace`。

## 1. 前置检查

```powershell
cd /path/to/dsh-pw-workspace
npm test
node --check index.js
node --check client.js
npm pack --dry-run        # 查看实际会发布哪些文件；prepack 会重建 client.js
```

发布前必须让 `git status` 干净，并确认 `package.json` 的 `repository.url` 就是这个公开仓库。

## 2. 建立公开 GitHub 仓库并推送

在 GitHub 建一个公开仓库 `zhanglinlu/dsh-pw-workspace`（不要勾选 README / .gitignore / LICENSE，本地已有），并加 topic `dsh-plugin`。

```powershell
git remote add origin https://github.com/zhanglinlu/dsh-pw-workspace.git
git push -u origin main
```

清单要求仓库创建满 1 天，提交 awesome-dsh-plugin 前先等待满足。

## 3. 发布 npm

```powershell
npm login
npm publish --access public
npm view dsh-pw-workspace dist-tags.latest dist.tarball
```

确认 `dist-tags.latest` 是刚发布的版本，并且 `dist.tarball` 能下载。新包刚发布时 registry / 镜像可能短暂返回占位包或 404。

用干净 profile 实装验证（刚发布不足 24 小时时写精确版本）：

```powershell
dsh plugin --profile web add dsh-pw-workspace@0.1.0
# 在桌面端：Plugins → Add plugin → dsh-pw-workspace → Install
```

## 4. 提交到 awesome-dsh-plugin（dshmarket 的目录）

dshmarket（社区插件市场 App）的目录来自
<https://github.com/awesome-dsh-plugin/awesome-dsh-plugin>。在那边开 PR，加入下面这一个文件（内容在仓库的 `market/awesome-entry.yml`）：

`data/plugins/zhanglinlu__dsh-pw-workspace.yml`

```yaml
url: https://github.com/zhanglinlu/dsh-pw-workspace
name: zhanglinlu/dsh-pw-workspace
category: git
description:
  en: Visual pw worktree groups: pick repositories and branches, create worktrees, and register the folder as a DSH workspace.
  zh: 可视化 pw worktree 分组：多选仓库与分支，创建 worktree，并登记为 DSH 工作区。
icon: https://raw.githubusercontent.com/zhanglinlu/dsh-pw-workspace/main/assets/icon.png
```

注意：

- `category` 必须在官方列表中；本插件用 `git`（Git 分类）。
- `icon` 必须是 GitHub 托管的 png/jpg/jpeg/webp，不能用 SVG 或第三方图床。
- 文件里不要写注释（上面的示例无注释）；一个 PR 最多 3 条。
- 贡献指南：<https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md>。
- 可选：以后有真实界面截图时，在仓库根放 `screenshots.json`（1–8 张图，GitHub 托管），不用改市场 PR。

## 5. DSH 内置「自定义插件索引」（可选）

DSH 自带的是自定义索引：用户要打开 **Plugins → 实验性插件 → 自定义插件索引**，再在「发现」里添加索引源 URL。把 `market/index.template.json` 的
`__PUBLISH_TIMESTAMP__` 换成 npm 发布时刻的 Unix 秒，把文件名放到自己的静态站点（例如
`https://cdn.jsdelivr.net/npm/dsh-pw-workspace@0.1.0/market/index.json` 或 GitHub Pages），并让 `icon` 指向可访问的 PNG。

## 6. 发布后检查

- 干净 profile 安装成功，打开左侧「PW 工作区」；
- 第一次进入显示「选择仓库根目录」，选一个包含多个 git 仓库的目录后能列出仓库；
- 建一个测试组，确认 worktree 创建成功、登记 DSH 工作区、列表中可打开会话；
- 检查 Plugins → 该插件的图标/标题/描述。

## 回滚

- `dsh plugin --profile web remove dsh-pw-workspace` 或桌面端 Plugins 页面 Remove 卸载；
- 已创建的 worktree：`pw --root <root> list`，`pw --root <root> remove <组名>`（保留分支）；
- 已登记的 DSH 工作区在侧栏中移除登记即可，不会删目录或会话。
