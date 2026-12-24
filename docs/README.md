# 文档地图

从 [AGENTS.md](../AGENTS.md) 开始，按本次任务选读。下表中的链接指向现有文件，反引号中的未来路径按需创建。

## 按任务查找

| 任务 | 阅读顺序 |
| --- | --- |
| 初次了解项目 | [项目首页](../README.md) → [业务上下文](../CONTEXT.md) → [路线图](roadmap.md) |
| 继续开发 | [路线图](roadmap.md) → 对应执行计划 → Git 差异与实际文件 |
| 讨论或修改玩法 | [业务上下文](../CONTEXT.md) → 已有 GDD → [影响映射](ownership.yaml) |
| 修改实现或修复问题 | [操作手册](harness-playbook.md)中的变更表 → [影响映射](ownership.yaml) → 相关实现与测试 |
| 调整模块边界 | [依赖规则](architecture-rules.yaml) → [影响映射](ownership.yaml) → 相关决策 |
| 修改协作流程 | [Agent 入口](../AGENTS.md) → [操作手册](harness-playbook.md) → 受影响配置 |

## 权威来源

| 信息 | 维护位置 |
| --- | --- |
| 工作边界、Git 规范与交付要求 | [AGENTS.md](../AGENTS.md)，[CLAUDE.md](../CLAUDE.md) 只引用它 |
| 游戏术语、实体关系和已确认需求 | [CONTEXT.md](../CONTEXT.md) |
| 项目进度、需求池与计划索引 | [roadmap.md](roadmap.md) |
| 实际可用的开发与检查命令 | [项目首页](../README.md) |
| 任务流程、验证级别、Harness 建设顺序 | [harness-playbook.md](harness-playbook.md) |
| 路径归属及关联文档与测试 | [ownership.yaml](ownership.yaml) |
| 模块依赖许可 | [architecture-rules.yaml](architecture-rules.yaml)，通过模块 ID 引用路径归属 |

## 按需建立

| 路径 | 创建时机与职责 |
| --- | --- |
| `docs/gdd.md` | 有具体玩法后记录详细规则、交互流程和美术规范，引用统一术语 |
| `docs/decisions.md` | 首个重要决策时开始记录精简 ADR，保留原因、代价和替代关系 |
| `docs/plans/active/` | 复杂任务的当前进度与接续步骤 |
| `docs/plans/completed/` | 已验收计划的历史记录 |
| `docs/generated/` | 有稳定生成器后存放可复现的派生资料，禁止手改 |

前两节所列 Markdown 均由人工或 Agent 维护。配置本身是规则来源。能从源码或配置提取的清单、参数和实际依赖图不重复手写。
新增正式文档时将其加入本地图并核对路径映射。
