# 我的网站

用 MkDocs 和 Material 主题搭建的中文个人网站。内容是 `docs` 文件夹里的 Markdown 文件，用记事本也可以编辑。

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

## 修改内容

- 改网站名时，编辑 `mkdocs.yml` 里的 `site_name`，主页大标题也会随之更新。
- 改课程笔记时，编辑 `docs/course/example.md`。想加一篇文章，可以复制这个文件，换个英文文件名，然后在 `mkdocs.yml` 的 `nav` 和 `docs/course/index.md` 的文章列表中各加一条链接。
- 编辑 `docs/friends/index.md` 可以换成自己的友链，编辑 `docs/about/index.md` 可以写自己的介绍。

## 发布到 GitHub Pages

网站源码保存在 [hemingqizhen 仓库](https://github.com/jfv5j7k6wd-sys/hemingqizhen)，网站地址为 [GitHub Pages](https://jfv5j7k6wd-sys.github.io/hemingqizhen/)。

每次推送到 `main` 分支，GitHub Actions 会重新构建并发布网站。打开 [Actions 页面](https://github.com/jfv5j7k6wd-sys/hemingqizhen/actions)，可以查看发布进度。需要手动发布时，在 **Deploy to GitHub Pages** 中点 **Run workflow** 并选择 `main` 分支。

如果仓库需要重新启用 Pages，在 [Pages 设置](https://github.com/jfv5j7k6wd-sys/hemingqizhen/settings/pages) 中把 **Source** 选为 **GitHub Actions**。

[GitHub Pages 官方发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)

## 发布日常更新

编辑并预览后，在网站文件夹的终端逐行运行这些命令。把引号里的文字改成这次更新的内容。

```powershell
git add -A
git commit -m "更新课程笔记"
git push
```

如果 Git 首次要求填写提交人信息，用 `git config user.name "你的 GitHub 用户名"` 和 `git config user.email "你的 GitHub 提交邮箱"` 设置，再重新提交。
