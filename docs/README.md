# 文档地图

从 [AGENTS.md](../AGENTS.md) 开始，按本次任务选读。下表中的链接指向现有文件，反引号中的未来路径按需创建。

## 按任务查找

| 任务 | 阅读顺序 |
| --- | --- |
| 调整通关奖励 | [解锁条件](gdd.md#通关纪念册) → [纪念品清单和展示](../src/view/keepsakes.js) → [执行计划](plans/active/0023-keepsakes.md) |
| 调整十年归途 | [终章规则](gdd.md#十年归途) → [题库](../src/core/finale.js) → [长廊与立绘](../src/view/finale-art.js)和[交互](../src/view/finale.js) → [执行计划](plans/active/0022-homecoming.md) |
| 初次了解项目 | [项目首页](../README.md) → [业务上下文](../CONTEXT.md) → [路线图](roadmap.md) |
| 调整配乐和音效 | [全岛声音](gdd.md#全岛声音) → [声音控制](../src/view/audio.js) → [打包要求](release.md) → [计划](plans/active/0020-audio.md) |
| 回顾或记录重要变更 | [开发变更日志](../CHANGELOG.md) → [维护规则](harness-playbook.md#维护开发变更日志) |
| 制作素材或搭建场景 | [像素场景指南](pixel-scenes.md) → [角色矩阵](../art-source/pixel/characters.json) 或 [海岛绘制源](../tools/island.cjs) → [验证步骤](../README.md#开发与验证) |
| 导入新人物并制作动效 | [角色原画与锚点](pixel-scenes.md) → [角色动效制作指南](pixel-motion.md) → [角色矩阵](../art-source/pixel/characters.json) |
| 调整选片、换人、纪念手账 | [界面规范](art-direction.md) → [选片与换人](../src/view/selection.js)及[布局](../src/view/selection.css) → [手账](../src/view/scrapbook.css) → [进度](plans/active/0021-cinema-ui.md) |
| 修改纪念档案双相册 | [相册素材清单](pixel-scenes.md#相册素材清单) → [相册显示与动作时序](../src/view/albums.js) → [验证步骤](../README.md#三平台打包) |
| 调整全局横竖屏 | [方向规则](gdd.md#横屏操作) → [窗口与坐标](../src/view/viewport.js) → [方向样式](../src/view/viewport.css) → [地图测试](../tests/map.cjs)和[剧场测试](../tests/reels.cjs) |
| 调整登岛地图 | [地图计划](plans/active/0018-island-landmarks.md) → [路网](../src/core/trails.js) → [像素绘制](../tools/map.cjs) → [镜头与行走](../src/view/map.js) → [地图测试](../tests/map.cjs) |
| 调整两校相册 | [校园相册计划](plans/active/0024-campus.md) → [照片顺序和取景](../src/view/campus.js) → [三平台素材要求](release.md) |
| 统一界面、修改首页与子页 | [美术规范](art-direction.md) → [入口](../index.html) → [海岸首页](../src/view/cape.css) / [基础与弹窗](../src/view/home.css) / [公共控件](../src/view/cinema.css) → [计划](plans/active/0021-cinema-ui.md) |
| 修改平台适配、资源路径或打包 | [三平台规范](release.md) → [命令与产物](../README.md#三平台打包) → [打包工具](../tools/release.cjs) → [代码测试](../tests/release.cjs) |
| 继续开发 | [路线图](roadmap.md) → 对应执行计划 → Git 差异与实际文件 |
| 查阅未定创意 | [需求池](roadmap.md#需求池) → [王一菲出道十周年像素游戏构思](ideas/anniversary.md)（仅供讨论） → [文字脑洞](../README.md#文字脑洞) |
| 讨论或修改玩法 | [业务上下文](../CONTEXT.md) → [角色剧场试玩设计](gdd.md) → [核心规则](../src/core/reels.js) → [影响映射](ownership.yaml) |
| 调整韩雪的工位与样刊 | [编辑部玩法](gdd.md#韩雪的时尚编辑部) → [规则](../src/core/editor.js) → [像素绘制](../src/view/editor-art.js)与[交互](../src/view/editor.js) → [计划](plans/active/0007-editor.md) |
| 调整穗羽扇 | [关卡设计](gdd.md#穗羽扇) → [云桥规则](../src/core/reels.js) → [绘制](../src/view/cloud-art.js)与[交互](../src/view/theatre.js) → [计划](plans/active/0008-suiyu-fan.md) |
| 调整萧府灯俗志 | [灯会设计](gdd.md#萧府灯俗志) → [规则](../src/core/lantern.js) → [绘制](../src/view/lantern-art.js)和[界面与声音](../src/view/lantern.js) → [计划](plans/active/0009-lanterns.md) |
| 调整幕布大冒险 | [谢幕与收集](gdd.md#幕布大冒险) → [舞台规则](../src/core/curtain.js) → [像素绘制](../src/view/curtain-art.js)与[交互](../src/view/curtain.js) → [计划](plans/active/0010-curtain.md) |
| 调整红鸾的桃花糕 | [食铺设计](gdd.md#红鸾的桃花糕) → [制作规则](../src/core/hongluan.js) → [画面](../src/view/hongluan-art.js)与[操作](../src/view/hongluan.js) → [计划](plans/active/0019-hongluan.md) |
| 调整赤伞破阵 | [玩法](gdd.md#赤伞破阵) → [战斗规则](../src/core/siying.js) → [绘制](../src/view/siying-art.js)与[输入](../src/view/siying.js) → [计划](plans/active/0012-siying.md) |
| 调整霓虹衣橱 | [换装和收藏](gdd.md#霓虹衣橱) → [主题与存档](../src/core/neon.js) → [立绘与海报](../src/view/neon-art.js)和[交互](../src/view/neon.js) → [计划](plans/active/0013-neon.md) |
| 调整霍染射击 | [三幕设计](gdd.md#云城狙影) → [规则](../src/core/huo.js) → [画面](../src/view/huo-art.js)与[操作](../src/view/huo.js) → [计划](plans/active/0016-huo.md) |
| 调整恋爱番外 | [玩法和存档](gdd.md#恋爱番外) → [规则](../src/core/heart.js) → [互动绘制](../src/view/heart-art.js)和[操作](../src/view/heart.js) → [计划](plans/active/0014-heart.md) |
| 调整顺路而已 | [四季手账](gdd.md#顺路而已) → [剧本与进度](../src/core/detour.js) → [像素场景](../src/view/detour-art.js)和[三消界面](../src/view/detour.js) → [计划](plans/active/0017-detour.md) |
| 调整古琴单曲 | [玩法](gdd.md#一弦一菲) → [原创谱面和判定](../src/core/qin.js) → [播放与交互](../src/view/qin.js) → [计划](plans/active/0015-qin.md) |
| 修改实现或修复问题 | [操作手册](harness-playbook.md)中的变更表 → [影响映射](ownership.yaml) → 相关实现与测试 |
| 调整模块边界 | [依赖规则](architecture-rules.yaml) → [影响映射](ownership.yaml) → 相关决策 |
| 修改协作流程 | [Agent 入口](../AGENTS.md) → [操作手册](harness-playbook.md) → 受影响配置 |

## 权威来源

| 信息 | 维护位置 |
| --- | --- |
| 工作边界、Git 规范与交付要求 | [AGENTS.md](../AGENTS.md)，[CLAUDE.md](../CLAUDE.md) 只引用它 |
| 公共界面的色彩、排版、控件和首页绘图约定 | [美术规范](art-direction.md) |
| 游戏术语、实体关系和已确认需求 | [CONTEXT.md](../CONTEXT.md) |
| 项目进度、需求池与计划索引 | [roadmap.md](roadmap.md) |
| 已实现的重要变化与发布记录 | [CHANGELOG.md](../CHANGELOG.md) |
| 实际可用的开发与检查命令 | [项目首页](../README.md) |
| 容器能力差异、资源边界和发布开关 | [三平台适配与交付](release.md) |
| 任务流程、验证级别、Harness 建设顺序 | [harness-playbook.md](harness-playbook.md) |
| 路径归属及关联文档与测试 | [ownership.yaml](ownership.yaml) |
| 模块依赖许可 | [architecture-rules.yaml](architecture-rules.yaml)，通过模块 ID 引用路径归属 |

## 按需建立

| 路径 | 创建时机与职责 |
| --- | --- |
| `docs/decisions.md` | 首个重要决策时开始记录精简 ADR，保留原因、代价和替代关系 |
| `docs/plans/active/` | 复杂任务的当前进度与接续步骤 |
| `docs/plans/completed/` | 已验收计划的历史记录 |
| `docs/generated/` | 有稳定生成器后存放可复现的派生资料，禁止手改 |

前两节所列 Markdown 均由人工或 Agent 维护。配置本身是规则来源。能从源码或配置提取的清单、参数和实际依赖图不重复手写。
新增正式文档时将其加入本地图并核对路径映射。
