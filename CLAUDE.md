# GameHub 游戏化工作管理平台

## 技术栈
- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- shadcn/ui 组件库 + Zustand 状态管理
- Mock 数据（无后端）

## 产品架构（三层）
1. **工作管理（核心）**：项目/任务管理，AI 任务拆解（Phase 2）
2. **透明度**：团队总览，项目进度，贡献可视化
3. **游戏化激励**：积分自动发放，段位，周排行榜，商店兑换

## 项目结构
- `src/app/login/` — 登录页
- `src/app/(main)/dashboard/` — 我的工作台（今日待办 + 积分/段位 + 团队动态）
- `src/app/(main)/tasks/` — 项目看板（按项目分组的任务管理）
- `src/app/(main)/leaderboard/` — 排行榜（周排行 + 总排行）
- `src/app/(main)/shop/` — 兑换商店
- `src/app/(main)/admin/` — 团队总览（老板视角：项目进度 + 团队工作量 + 手动加分）
- `src/stores/` — Zustand stores（auth, task, points, shop）
- `src/mock/` — Mock 数据（users, tasks, projects, activities, points, shop-items）
- `src/lib/types.ts` — 类型定义（User, Project, Task, ActivityRecord 等）
- `src/lib/constants.ts` — 段位体系、难度积分、优先级常量

## 核心数据模型
- **Project**: 项目（name, status, members）
- **Task**: 任务（assigneeId, projectId?, priority P0-P3, difficulty, status: todo/in_progress/done）
- **积分自动化**: 完成任务自动发积分（简单50/中等150/困难350/传说750），按时完成+20%

## 段位体系
- 青铜 0-999 (#CD7F32) | 白银 1000-2999 (#C0C0C0) | 黄金 3000-5999 (#FFD700) | 钻石 6000-9999 (#B9F2FF)

## 测试账号
- 管理员: admin / admin123
- 员工: 张三 / 123456

## 开发规则
- 所有 Agent / Team 子 agent 必须使用 `model: "opus"` 参数，确保使用 1M context

---
