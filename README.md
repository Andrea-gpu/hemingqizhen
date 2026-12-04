# 鹤鸣启真

浙江大学学长学姐与浙江省乐清中学同学的交流站。公开网页、名录和已发布资料由 GitHub Pages 提供。

## 两项功能

- 「兴趣卡匹配」从已发布的学长学姐资料中提取可选标签。学生可以添加自己的标签，匹配结果在浏览器中计算。
- 「资料库」公开搜索、查看和下载已发布的资料。PDF 支持在浏览器中打开。
- 学长学姐从「学长学姐入口」登记公开资料或选择文件，再把网页生成的 JSON 投稿包发给宣讲负责人。

## 审核投稿

从网站页脚打开 [投稿管理](https://andrea-gpu.github.io/hemingqizhen/review/)。使用 Andrea-gpu 账号创建细粒度 GitHub 访问令牌，范围选 hemingqizhen 这一个仓库，仓库的 Contents 权限选 Read and write。令牌只保存在打开的页面内存中，刷新或关闭页面后需要重新输入。

选中收到的 JSON 投稿包。核对报名信息，或下载原文件核对资料，确认公开发布后 GitHub Pages 会自动更新。需要撤下时，在同一个页面点「下架」。

## 在电脑上预览

安装 Python 3.11 或更新版本后，在本文件夹空白处右键，点「在终端中打开」。在 PowerShell 第一次运行以下命令来安装网站依赖。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

每次想打开预览时，在同一个文件夹里运行下面这行。

```powershell
.\.venv\Scripts\python.exe -m mkdocs serve
```

浏览器打开 [本地预览](http://127.0.0.1:8000/)。改完文件并保存，浏览器会刷新。想关闭预览时，在终端按 `Ctrl + C`。

## 修改页面

- 页面布局和文案在 `overrides/portal/`。
- Logo 位于 `docs/images/heming-qizhen.jpg`，配色和排版在 `docs/stylesheets/portal.css`。
- 匹配、资料库和投稿工具在 `docs/javascripts/`。已公开的名录索引在 `docs/data/catalog.json`。

## 发布到 GitHub Pages

网站源码位于 [hemingqizhen 仓库](https://github.com/Andrea-gpu/hemingqizhen)。部署成功后可以通过 [GitHub Pages](https://andrea-gpu.github.io/hemingqizhen/) 访问。

每次推送到 `main` 分支，GitHub Actions 会重新构建并发布网站。打开 [Actions 页面](https://github.com/Andrea-gpu/hemingqizhen/actions)，可以查看发布进度。需要手动发布时，在 **Deploy to GitHub Pages** 中点 **Run workflow** 并选择 `main` 分支。

如果仓库需要重新启用 Pages，在 [Pages 设置](https://github.com/Andrea-gpu/hemingqizhen/settings/pages) 中把 **Source** 选为 **GitHub Actions**。

[GitHub Pages 官方发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)

## 发布日常更新

编辑并预览后，在网站文件夹的终端逐行运行这些命令。把引号里的文字改成这次更新的内容。

```powershell
git add -A
git commit -m "更新课程笔记"
git push
```

如果 Git 首次要求填写提交人信息，用 `git config user.name "你的 GitHub 用户名"` 和 `git config user.email "你的 GitHub 提交邮箱"` 设置，再重新提交。
