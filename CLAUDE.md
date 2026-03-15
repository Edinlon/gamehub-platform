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