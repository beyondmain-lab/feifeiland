# feifeiland

长期开发的纯前端网页小游戏，无后端。仓库按可供多人协作的方式组织，游戏正式名称待决。

**试玩角色小游戏**　打开 [首页](index.html)，点「角色剧场」即可自选韩雪、穗禾、萧情、霍染、姒婴或陆筱杉的小游戏。入口地址加上 `#theatre` 可以直接打开选片页。六段均可重玩，首次完成会收藏胶片。操作与地点入口见[试玩设计](docs/gdd.md)。

**试玩韩雪的时尚编辑部**　[直接进入工位](index.html#editor)，也可以从「角色剧场」选择《今天也想准时下班》。整理和试色可以拖动，也可以分两次点选。下班前随时能回工位歇一会儿。

**试玩萧府灯俗志**　[直接进入萧府](index.html#lantern)，也可从地图的湖畔栈台进入。点金色标记寻页，翻阅灯俗志解谜。通关后可继续寻访、回看结局或自在游府。声音可关闭。

**试玩穗羽扇**　[直接进入云桥](index.html#cloud)，左右移动，长按跳得更高。到扇架即可通关，集齐两根白羽和一根金羽可获得完整穗羽扇。选片页可以回看收藏。

**全局横屏**　手机可直接横过来。如果窗口保持竖屏，点首页右上角「横屏」，将手机向左转。地图、纪念档案、设置和角色剧场会沿用这个方向，也能随时点「竖屏」恢复。切换不重开游戏，刷新后跟随窗口。

打开[海岛首页 Demo](index.html)，点「登上小岛」从南岸码头出发。点地面、建筑或地名，人物会沿路行走。也可以按底部提示逐站前进，途中能停下或改道。到达选定地点才打开预览，路过不会打断行走。

拖动地图查看远处，点「归位」回到人物，点「全岛」查看路线。竖屏默认近看。开启「减少动态效果」后直接抵达。探访花田、灯塔和广场可以收集纪念物，在「纪念档案」回看。位置只在当前页面保留，刷新后从码头出发。

从首页进入「纪念档案」即可打开两个相册，无需解锁，也不影响收集进度。

- **场景相册**支持缩略图、翻页按钮和左右方向键切换，点图放大。
- **人物相册**首次打开时显示王一菲，可滚动切换 27 位人物，默认连播眨眼、呼吸、饰品或发梢轻摆、跳跃、原地行走和转身。选择一个动作可单独循环，切换角色时保留动作。播放时点人物可跳一次，暂停后点人物可逐帧查看。开启「减少动态效果」时默认展示原画，只能手动换帧。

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

开发者可直接用浏览器打开 `index.html`。页面从 `src/core/`、`src/view/`、`src/platform/`、`assets/island/`、`assets/lantern/` 和 `assets/pixel/` 加载本地文件，无需安装依赖、构建或启动服务器。设置与收集进度尽量保存在当前环境，存储不可用时仅在本次打开期间保留。

首页海岛由 [tools/island.cjs](tools/island.cjs) 绘制，执行 `node tools/island.cjs`。修改[漫游路线](src/core/trails.js)或[地图绘制源](tools/map.cjs)后执行 `node tools/map.cjs`，同步更新 `assets/island/` 下的地图和海水。不要手改 PNG。页面运行不需要 Node。

相册的[场景图块](tools/scenes.cjs)和[角色动作](tools/albums.cjs)共用[像素画布](tools/pixels.cjs)。修改后执行 `node tools/albums.cjs`，同步交付 `assets/pixel/scenes/` 和 `assets/pixel/characters/` 中的单图、静态横排图与动作图集。改公共画布时同时复核海岛。素材清单与分层建议见[场景指南](docs/pixel-scenes.md#相册素材清单)。

静态验证可执行 `node --check src/view/home.js` 与 `node --check tools/island.cjs`。由开发者检查横竖屏、登岛与返回、档案、昼夜切换和减少动效。

## 三平台打包

在仓库根目录使用 Node.js 执行，无需安装第三方依赖。下列命令不会启动页面或发布。

| 命令 | 用途 |
| --- | --- |
| `node tools/release.cjs` | 一次生成全部平台产物，包含静态预检 |
| `node tools/release.cjs --check` | 只做内存预检，不写文件 |
| `node tests/release.cjs` | 检查适配器、异常处理及打包规则，不加载游戏 |
| `node tests/albums.cjs` | 核对静止原画、动作与图集覆盖、落点、场景尺寸和包内素材，不加载页面 |
| `node tests/map.cjs` | 核对主路与支路、任意两站间的路径、建筑落点、横竖屏坐标与拖动方向及打包素材 |
| `node tests/reels.cjs` | 核对六组角色规则、横竖屏布局选择与落点换算、胶片兼容和剧场资源引用 |
| `node tests/ideas.cjs` | 核对文字脑洞、页签与三平台资源 |

GitHub Pages 使用 `dist/web/`，itch.io 使用相同内容的 `dist/itch.zip`。小红书小工具使用 `dist/xhs.zip`，解包内容也保留在 `dist/xhs/` 便于核对。产物不纳入 Git。部署默认关闭，平台限制、开发者验收与后续启用方式见[三平台适配与交付](docs/release.md)。
