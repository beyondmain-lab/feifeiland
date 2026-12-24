# feifeiland

长期开发的纯前端网页小游戏，无后端。仓库按可供多人协作的方式组织，游戏正式名称待决。

当前有一个[海岛首页 Demo](index.html)。从「开始航行」进入小岛，探访三个标记，在「纪念档案」回看纪念物。标题、文案和互动仅为演示。

从首页进入「纪念档案」即可打开两个相册，无需解锁，也不影响收集进度。

- **场景相册**支持缩略图、翻页按钮和左右方向键切换，点图放大。
- **人物相册**默认连播眨眼、呼吸、发梢或耳坠轻摆、跳跃、原地行走和转身。选择一个动作可单独循环，切换角色时保留动作。播放时点人物可跳一次，暂停后点人物可逐帧查看。开启「减少动态效果」时默认展示原画，只能手动换帧。

## 从这里开始

- [开发变更日志](CHANGELOG.md)按日期汇总功能、修复和工程变化。
- [业务上下文](CONTEXT.md)记录已确认的游戏定位和待决事项。
- [路线图与需求池](docs/roadmap.md)记录当前进度和下一步。
- [像素素材与场景搭建指南](docs/pixel-scenes.md)从角色复原、物件绘制讲到场景拼装和交互定位。
- [像素角色动效制作指南](docs/pixel-motion.md)介绍新人物导入、表情、轻摆、跳跃、步态、转身和图集交接。
- [文档地图](docs/README.md)按任务指向设计、工程规范及计划。
- [Agent 工作入口](AGENTS.md)适用于 Codex 和 Claude Code。

## 文字脑洞

在[首页](index.html)进入「纪念档案 → 文字脑洞」，点标题展开正文。所有访客都可直接阅读，无需解锁。本地首页、GitHub Pages、itch.io 和小红书小工具共用同一份内容。

只在[候选构思](docs/ideas/anniversary.md)中修改原稿，二级标题及其正文会公开展示。执行 `node tools/ideas.cjs` 生成 `src/view/ideas.generated.js` 并刷新本地预览 `dist/design/index.html`。生成脚本随原稿提交，禁止手改。用 `node tests/ideas.cjs` 核对章节、页签与打包内容。

## 开发与验证

开发者可直接用浏览器打开 `index.html`。页面从 `src/view/`、`src/platform/`、`assets/island/` 和 `assets/pixel/` 加载本地文件，无需安装依赖、构建或启动服务器。设置与收集进度尽量保存在当前环境，存储不可用时仅在本次打开期间保留。

海岛素材的权威来源是 [tools/island.cjs](tools/island.cjs)。修改绘制规则后在仓库根目录执行 `node tools/island.cjs`，一并提交重新生成的 `assets/island/*.png`，不要手改 PNG。页面运行不需要 Node。

相册的[场景图块](tools/scenes.cjs)和[角色动作](tools/albums.cjs)共用[像素画布](tools/pixels.cjs)。修改后执行 `node tools/albums.cjs`，同步交付 `assets/pixel/scenes/` 和 `assets/pixel/characters/motion.png`。改公共画布时同时复核海岛。素材清单与分层建议见[场景指南](docs/pixel-scenes.md#相册素材清单)。

静态验证可执行 `node --check src/view/home.js` 与 `node --check tools/island.cjs`。由开发者检查横竖屏、航行与返回、档案、昼夜切换和减少动效。

## 三平台打包

在仓库根目录使用 Node.js 执行，无需安装第三方依赖。下列命令不会启动页面或发布。

| 命令 | 用途 |
| --- | --- |
| `node tools/release.cjs` | 一次生成全部平台产物，包含静态预检 |
| `node tools/release.cjs --check` | 只做内存预检，不写文件 |
| `node tests/release.cjs` | 检查适配器、异常处理及打包规则，不加载游戏 |
| `node tests/albums.cjs` | 核对静止原画、动作与图集覆盖、落点、场景尺寸和包内素材，不加载页面 |

GitHub Pages 使用 `dist/web/`，itch.io 使用相同内容的 `dist/itch.zip`。小红书小工具使用 `dist/xhs.zip`，解包内容也保留在 `dist/xhs/` 便于核对。产物不纳入 Git。部署默认关闭，平台限制、开发者验收与后续启用方式见[三平台适配与交付](docs/release.md)。
