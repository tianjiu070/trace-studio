# TRACE · 本地采集版

这个分支在扩展内加载与公开站点相同的 TRACE Studio。浏览器扩展是记录入口。站点首页、`/studio/` 和已有示例仍可单独使用。两种模式各自存储，互不读取浏览器中原站的项目。**无服务器、无账户、无 API 密钥。**

## 安装与第一条轨迹

1. [下载 trace-live-capture 分支 ZIP](https://github.com/tianjiu070/trace-studio/archive/refs/heads/trace-live-capture.zip)，解压后保留完整文件夹。开发者也可以克隆这个分支。
2. 在桌面 Chrome 打开 `chrome://extensions` 或在 Edge 打开 `edge://extensions`，开启开发者模式，选择「加载已解压的扩展程序」。选择包含根目录 `manifest.json`、`capture/` 和 `studio.js` 的文件夹。不要只选 `capture/` 或 `dist/`。建议用独立测试配置。无需 npm。
3. 固定 **TRACE · Local capture**。打开普通公开网页 A，点击扩展图标。快捷键默认为 Ctrl+Shift+Y，macOS 为 Command+Shift+Y，遇到冲突可用图标。
4. 输入不含个人信息的项目别名，点 **Create**。确认当前域名后点 **Allow this page & start**。只打开弹窗不会开始记录。**REC** 表示正在计时，**WAIT** 表示等待授权页回到前台，**II** 表示暂停，空白表示已结束。
5. 可输入自己写的短标签，点 **Save reference**。另开一个标签页 B，点 **Allow this page**。回到 A。检查页面切换与回访。点 **Turning point** 主动确认转折，或 **Mark an outcome** 标记成果。
6. 用 **Pause** 暂停，**Resume** 恢复，**End** 结束本次授权。换项目或导入前先结束。导航或刷新后重新授权。浏览器重启后须手动开始。
7. 点 **Open TRACE**。在 Four layers 悬停或点开节点，在 Record 里写判断理由、调整 Stage、连接来源、Set aside 或 Mark a decision。**Trace Map** 查看实际顺序，**Workflow** 查看精选材料，**Story** 导出 Markdown，**Signature → Export imprint** 导出 SVG。左上角 **Local** 状态按钮可暂停、结束、刷新或导出设备 JSON。
8. **Manage data → Export JSON** 保存当前项目的采集日志。**Import JSON** 创建独立副本，永不覆盖已有项目。可先导入 [合成演示日志](tests/paper-study.json)，不用开启采集就能检查四层。**Open sample studio** 打开原有五个示例项目，原版 Track on/off 仅表示该示例中的手工操作状态。

推荐复测第一步使用两个公开、无登录信息的普通网页。切到第三个未授权标签页时应显示 WAIT。记录中的 Page 01 仅是项目内的匿名别名。需要可点击的原始网址时，在自己的画布选择 **Website** 手动附加公开链接。不要粘贴带访问权限的地址。

## Scope and privacy

The browser grants temporary access through [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab). TRACE separately requires **Allow** for each tab. The worker checks the selected project, tab, foreground window, idle state and per-project page fingerprint. It revokes the tab on a reported URL change, loading, replacement, discard or close, even within the same origin. The extension has no host permissions, content scripts, history, scripting, downloads, clipboard or external messaging permissions. Incognito is disallowed. It does not inspect DOM, passwords, form inputs, selected text, screenshots, cookies or browser history.

- A popup checks the current tab for eligibility to show its hostname and bind consent to the page. Non-HTTP(S), incognito, embedded credentials, common authentication, payment and other sensitive routes are rejected. This heuristic cannot recognize every private site or path. Only approve public material. The app ignores query and fragment for identity. Search results or hash-based routes on the same path can share a page alias.
- The durable identifier is SHA-256 of a random per-project salt and origin + pathname. This is **pseudonymization**. Someone with access to the local profile could guess known addresses. No raw URL, page title or tab ID is saved in the event archive. Labels are entered by the creator. Time patterns and written labels may still identify a person.
- [storage.local](https://developer.chrome.com/docs/extensions/reference/api/storage) holds the project, event log, salt and fingerprint index. Only storage.session holds the current grants, active span and paused state. Studio edits, manual attachments and local review history use a separate extension-local key per project. No sync storage, no remote model, no network metadata preview. Extension CSP blocks external fonts, frames, images and connections. Explicitly opening a manually added link navigates a browser tab.
- **Manage data → Clear selected project and edits → Delete project** erases the selected capture and its review data. Deleting a single derived node in Studio hides it from that view and preserves the underlying log. Importing the log recreates those nodes. Clearing does not remove previously downloaded files, the demo workspace or the website's separate local storage. Remove exported files separately. Review data before sharing.
- The worker uses the browser's idle signal with a 60-second query threshold and a 30-second [alarm](https://developer.chrome.com/docs/extensions/reference/api/alarms) to checkpoint only the focused, approved tab. Pauses, idle/lock and window loss close a span. A gap over 45 seconds is discarded. Browser scheduling, profile termination and sleep can undercount time. Foreground time is an estimate of activity, never proof of attention.

## Data and interpretation

[model.js](capture/model.js) owns the schema, validation, evidence mapping and device export. [worker.js](capture/worker.js) serializes operations and receives only extension UI messages. [popup.js](capture/popup.js) handles consent and transfer. [studio.js](capture/studio.js) adapts the original renderer in the extension entry only.

`trace.capture/1` has exactly `format`, `name` and `events`. Events are in chronological order. Each has an integer `at` in Unix milliseconds and a 1-based project-local `page` number. A foreground interval uses `type: "visit"` and integer `ms`. A deliberate `save`, `point` or `deliver` uses `label`. A page must first appear in a visit. Imports reject unknown fields, invalid chronology, private-looking labels and malformed data. Imported fingerprints are empty, so future visits start with new page numbers and require fresh consent.

| Evidence | Initial placement | What the reader can check |
| --- | --- | --- |
| First approved interval | Discover | A page record with accumulated active milliseconds and foreground intervals |
| Save reference | Discover | Label and link to the preceding record on the same page |
| Turning point | Define | A decision explicitly marked by the creator |
| A → B → A in the approved visit sequence | Develop | A comparison suggestion, aggregated per pair. Other activity between approved intervals is unknown |
| Mark an outcome | Deliver | Creator-marked outcome linked to its preceding record |

One page has one source anchor. A resumed foreground interval counts as another visit, including after pause. Weight starts at 1, gains up to 3 for returns and up to 2 for complete 30-second intervals, with a cap of 6. Saved references and outcomes weigh 3, turning points 5. A comparison candidate starts at 2 and increases with each alternating return up to 6. Larger pins, filament opacity and signature anchors express weight. Fine organic branches and specks are visual texture. They do not represent additional visits. The same evidence generates the same layout seed. Solid map connections follow record links. Dotted connections represent an observed sequence or an inferred comparison. You can revise the stage, unlink, annotate or exclude a record. Local rules suggest possibilities. They cannot know why someone acted. A Trace Mark is a process symbol and does not establish authorship or copyright.

`trace.device/1` is a separate one-way export. Nodes carry an opaque ID, kind, layer 0–3, normalized plane coordinates `u,v` and weight. Directed edges carry from/to, type (`source`, `sequence`, `candidate`) and count. Set-aside records are excluded. No project name, notes, page fingerprints or event timestamps are included. This is a hardware input format. There is no device driver or live holographic stream.

**Limits** · 16 projects, 4,000 events and 96 derived records per project, 60-character labels, 768 KiB per import, subject to browser quota. On storage failure capture stops. Export before clearing or uninstalling. The capture JSON is for raw evidence. It excludes manual Studio edits, added media, review decisions made on the canvas, custom arrangements and page matching data. Save Story/SVG and the device file separately. Use one editor tab per project. The worker avoids replacing an open editor on updates. Use Local → Refresh records after saving edits.

## Reproduce

- Node 22+ · `npm test` runs the existing build and publication checks, followed by the capture tests. The website still runs with `npm run preview`. It has no background recording feature.
- Optional developer test · install Playwright separately with `npm install --no-save --package-lock=false playwright`, then `npx playwright install chromium` and `npm run test:browser`. Alternatively set `CHROMIUM_PATH` to a local compatible executable. Set `TRACE_COMPARE=1` in a clone containing commit `0fb55ffa650eba1e1d31ee3ffb27e98e1e1d71c1` to include the original web screenshot comparison. The test writes only synthetic screenshots to ignored `evidence/`. It blocks all external requests including the original website's Google font import and compares both sides under identical fallback fonts.
- The controlled UI test opens the real popup, worker logic and Studio code. [platform.mjs](tests/platform.mjs) supplies simulated extension APIs, including active-tab and focus events. This test cannot certify native extension loading, permission prompts, OS idle signals, actual alarm timing, worker suspension or Edge compatibility. Follow the installation steps above to check those in a desktop browser. No Figma plugin, cloud AI, store publication or physical device is required for this browser edition.

The original hosting instructions in PUBLISHING.md refer to the demo. Installing the local capture edition requires no Pages or deployment changes.
