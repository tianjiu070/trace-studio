# TRACE · Figma 本地计数插件

这是独立、可选的 Figma Desktop 开发插件。映射和导出已用可控的事件源验证。还没有在真实 Figma 文档中安装测试。浏览器扩展不依赖这个插件。

1. 下载完整 **trace-live-capture 分支**，在 Figma Desktop 中为此用途创建一个全新的本地开发插件，选 Figma Design 和自定义界面。保存 Figma 分配的开发插件清单。不要使用已有作品或已发布插件的 ID。
2. 在仓库根目录使用 Node 22+ 执行 `npm run figma -- "/path/to/new-plugin/manifest.json"`。将引号里的路径替换成上一步的清单路径。只读取这个新插件的公开数字 ID，无需令牌，原清单不会被改写。
3. 在开发插件管理中选择 Import plugin from manifest，导入生成的 `figma-build/manifest.json`。如果本地仍登记着同 ID 的空白开发模板，先从开发列表移除该空白模板的登记，保留原文件。也可以把生成的三个文件放入刚新建的空白开发插件目录，用模板的本地登记运行。不要上传生成目录。
4. 在专用测试页运行 **TRACE · Local counts**。确认当前页面后点击 **Allow this page & start**。新增一个图形、移动它，再删除。点 **Stop**，检查汇总次数，点 **Export JSON**。切换页面会自动停止。**Clear** 清空计数后才可重新开始。关闭插件会丢弃未导出的数据。
5. 打开浏览器 TRACE 扩展，结束正在进行的浏览器会话，用 **Manage data → Import JSON** 导入。新项目 Figma study 会在 Develop 显示每批修改的计数。你可以改标题、补充原因、另行标记决策或设置阶段。

## 范围

仅在同意时绑定当前页面的 [nodechange 事件](https://developers.figma.com/docs/plugins/api/properties/PageNode-on/)。只检查 [官方类型声明](https://github.com/figma/plugin-typings/blob/master/plugin-api.d.ts) 中的 `origin` 和 `type`，只计 `LOCAL`。本地工具或插件引起的变化也可能被计入，嵌套节点操作可能合并。不能以次数推断工作量、实际想法或作者身份。

在最多 48 个有变化的 30 秒时间段里分别统计创建、属性修改和删除通知。每段只保留第一条变化的毫秒时间与三项汇总。无页面名、文件名、节点 ID、图层文本、属性值、图片、用户 ID 或云端传输。不写设计文件，不监视其他页面，不合并到既有项目。导出为明文，时间和计数仍可能泄露工作节奏，请自行保管。

[插件清单](https://developers.figma.com/docs/plugins/manifest/) 使用 dynamic-page 和禁止网络访问的 allowedDomains。所有界面代码在插件内，未引用远程依赖。
