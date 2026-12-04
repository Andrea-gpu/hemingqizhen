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

1. 登录 GitHub，新建一个名称为 `你的用户名.github.io` 的公开空仓库。
2. 在本地的 `my-website` 文件夹打开终端。把下面网址里的两个 `你的用户名` 换成自己的 GitHub 用户名，再逐行运行。如果浏览器打开了 GitHub 登录页面，按提示完成登录。

   ```powershell
   git remote add origin https://github.com/你的用户名/你的用户名.github.io.git
   git push -u origin main
   ```

3. 在仓库的 **Settings → Pages** 中把 **Source** 选为 **GitHub Actions**。
4. 在 **Actions** 中打开 **Deploy to GitHub Pages**，点 **Run workflow** 运行 `main` 分支。部署成功后可打开 `https://你的用户名.github.io/`，也可以在本次运行的部署结果里找到实际网址。以后推送到 `main` 会自动触发更新。

[GitHub Pages 官方发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)

## 发布日常更新

编辑并预览后，在网站文件夹的终端逐行运行这些命令。把引号里的文字改成这次更新的内容。

```powershell
git add -A
git commit -m "更新课程笔记"
git push
```

如果 Git 首次要求填写提交人信息，用 `git config user.name "你的 GitHub 用户名"` 和 `git config user.email "你的 GitHub 提交邮箱"` 设置，再重新提交。
