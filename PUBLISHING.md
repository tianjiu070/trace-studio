# TRACE · 最新版 GitHub 发布包

基于你最后确认的 **Visual Source Preview** 网站，保留当前布局、五个项目、Four layers、Signature、Workflow 文件夹链、Story、节点悬停预览和已有交互。原网站及其历史版本没有改动。

原站：https://trace-visual-source-preview.tianjiu070.chatgpt.site  
对应线上版本：1  
原始源码提交：83a669435309982c2d2123cde85cfa30a4e510db

## 最简单的发布方式：不用安装任何软件

1. 在 GitHub 新建仓库，例如 `trace-studio`。
2. 解压发布包，把**里面的文件和文件夹**上传到仓库根目录。不要只上传 ZIP，也不要在仓库里再套一层 `trace-github-pages-20261104` 文件夹。仓库首页应直接看到 `index.html`、`studio.js` 和 `README.md`。
3. 打开仓库 **Settings → Pages**，Source 选择 **Deploy from a branch**，Branch 选择 **main**，目录选择 **/(root)**，点击 **Save**。
4. 等待 GitHub 的发布任务完成，在 Pages 页面点击生成的地址。

地址形式为 `https://你的用户名.github.io/仓库名/`。根入口、`studio/` 入口和 `#/workflow/define` 等子页面都已适配仓库路径，刷新时不需要服务器重写。

这种方式直接使用已生成的 `studio.js`。如果以后修改了拆分源码，请先运行下面的 `npm run build`，再上传更新后的文件。

## 可选：使用自动检查和发布

已附带 `.github/workflows/deploy.yml`。要用这个方式，在 **Settings → Pages → Source** 选择 **GitHub Actions**。确认隐藏目录 `.github` 也已上传，然后到 **Actions → Publish TRACE to GitHub Pages → Run workflow** 手动运行首次发布。以后推送到 `main` 会检查并发布。

两种发布方式任选一种。如果不使用 Actions 方式，可不上传 `.github` 目录。

使用 Git 上传整个目录时会自动包括隐藏文件：

```powershell
git init -b main
git add .
git commit -m "Publish TRACE website"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

把上面地址中的用户名和仓库名替换成你自己的。这个包没有配置任何 GitHub 账户，也还没有替你上传或生成新的线上地址。

## 本地查看与继续编辑

需要 Node.js 22 或更新版本，无第三方依赖，不用安装 npm 包：

```powershell
npm test
npm run preview
```

打开终端显示的 `http://127.0.0.1:4190/`。这只是本地预览；GitHub Pages 发布后的地址由 GitHub 提供，不依赖电脑保持开机。

`npm run dev` 提供本地网页封面元数据服务；`npm run preview` 模拟 GitHub Pages 的纯静态环境。

- `studio.baseline.js`：项目、记录、基本界面与操作。
- `scene-functions.js`、`trace-topology.mjs`、`filament-renderer.js`：四层主视觉与合并图形。
- `process-atlas.js`：单阶段过程画布和本地辅助操作。
- `collections.js`、`thought-chains.js`：Workflow、文件夹链和媒体预览。
- `*.css`：现有样式。
- `apply-scene.mjs`：把拆分源码组合成 `studio.js`；`npm run build` 会调用。
- `dist/`：运行构建后生成的可部署目录。
- `site-config.js`：可选网页元数据接口地址，静态版默认留空。

## 功能范围与数据

- GitHub Pages 版保留项目切换、新建、重命名、过程记录、移动节点、原始/自定义排列、精选收藏、Story 导出、Signature 导出、节点悬停的图片/视频预览。
- 右侧预览仍然只在悬停或聚焦真实节点时出现，默认不显示。
- 原站的自动网页封面抓取需要服务器。GitHub Pages 不能执行这段后台程序，因此本版默认使用记录里已有的图片、视频、保存的封面，或明确标注的关联素材；原网站链接仍可打开。不会一直显示“正在加载”，也不会请求不存在的接口。
- `preview-service.mjs` 保留了原始服务逻辑，`npm run dev` 可在本地使用。若将来另外部署该服务，可在 `site-config.js` 填入支持当前域名 CORS 的 HTTPS 接口地址。不要把密钥写到网页配置中。
- 本地辅助建议是已有的规则原型，不是在线 AI 模型；不会监控 Figma、Rhino 或电脑中的其他应用。
- 项目内容仍保存在各访客的当前浏览器里。此包包含网站和原有演示数据，不包含旧网址下浏览器私有保存的数据。换网址后这类内容不会自动搬迁。
- 打开外部网站、外部影片或在线文件仍取决于来源本身的可访问性及嵌入许可。

## 附带素材

`flow-study.png` 是项目原有材质研究图。  
`ted-slime-reference.jpg` 是原站已有的 TED 示例影片封面；对应 Heather Barnett 的 “What humans can learn from semi-intelligent slime”：https://www.youtube.com/watch?v=2UxGrde1NDA 。界面继续保留示例媒体标识。其版权属于原权利人，本包不扩大素材授权范围。

## 发布参考

- [GitHub 官方：配置 Pages 发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub 官方：自定义 Pages 工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

发布适配日期：2026-11-04。完整对应信息见 `SOURCE_VERSION.json`。

