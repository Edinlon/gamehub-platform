# GameHub 游戏化激励平台

## 技术栈
- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- shadcn/ui 组件库 + Zustand 状态管理
- Mock 数据（无后端）

## 项目结构
- `src/app/login/` — 登录页
- `src/app/(main)/dashboard/` — 个人主页（段位、KPI、积分、任务）
- `src/app/(main)/leaderboard/` — 排行榜
- `src/app/(main)/tasks/` — 任务悬赏池
- `src/app/(main)/shop/` — 兑换商店
- `src/app/(main)/admin/` — 管理后台（tasks/kpi/points/shop）
- `src/stores/` — Zustand stores（auth, task, points, shop）
- `src/mock/` — Mock 数据
- `src/lib/types.ts` — 类型定义
- `src/lib/constants.ts` — 段位体系、难度等级常量

## 段位体系
- 青铜 0-999 (#CD7F32) | 白银 1000-2999 (#C0C0C0) | 黄金 3000-5999 (#FFD700) | 钻石 6000-9999 (#B9F2FF)

## 测试账号
- 管理员: admin / admin123
- 员工: 张三 / 123456

---

<!-- dev-manager:start -->
## 端口管理（Dev Manager）

本项目的端口由 Dev Manager 统一分配，避免多项目端口冲突。
当前前端端口: **10099** | Playwright 目录: `/tmp/pw-gamehub-platform`

**启动前端前**，先确认分配的端口（如果 Dev Manager 没运行则使用上面的端口）：
```bash
curl -sf -X POST http://localhost:9900/api/claim-port   -H 'Content-Type: application/json'   -d '{"path":"/Users/linliu/Claude/gamehub-platform","service":"frontend"}'   | python3 -c "import sys,json; d=json.load(sys.stdin); print('前端端口:', d['port'])"   || echo "Dev Manager 未运行，使用默认端口 10099"
```

Dev Manager 面板: http://localhost:9900
<!-- dev-manager:end -->