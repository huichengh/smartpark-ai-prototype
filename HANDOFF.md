# 园智汇 ParkOS 项目交接

**v1.1.0 · 2026-12-30**　[项目首页](README.md) · [更新日志](CHANGELOG.md) · [项目变更说明](docs/项目变更影响分析.md)

本版从 `main` 的 `3748c4a` 继续开发。接手时先验证“园区负责人提交变更、集团管理员审批、项目概况与审计记录同步”这条流程。它覆盖项目管理、权限、计算、数据保存及前后端交互。

## 1. 首次运行

建议使用 Python 3.11 以上、Node.js 22 或 24、npm 和 Git。以下命令从仓库根目录开始，适用于 Windows PowerShell，不要求修改脚本执行策略。

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run typecheck
npm.cmd run build
Set-Location ../backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe check_release.py
.\.venv\Scripts\python.exe run.py
```

macOS 或 Linux 使用 `npm` 和 `.venv/bin/python`。启动完成后打开 [本地首页](http://127.0.0.1:8010)、[健康检查](http://127.0.0.1:8010/api/health) 和 [接口文档](http://127.0.0.1:8010/docs)。健康检查应返回 `healthy`，新演示库有 4 个园区、21 个项目和 29 个用户。登录页、侧栏和健康检查应显示同一个版本。

- 开发前端时在 `frontend` 运行 `npm run dev`。开发和预览端口分别为 5173、4173，代理默认指向 8010。云环境的 `PORT` 会覆盖启动端口。
- 单端口部署先构建前端。后端依次查找 `frontend/dist` 与 `backend/webui` 的 `index.html`，两者都缺失时根路径返回 JSON。仅上传 backend 的环境还需带上 `backend/VERSION` 和由本次构建生成的 `webui`。
- 线上展示环境独立部署。推送 GitHub 后，要在目标环境再次核对版本、健康检查与登录结果。

## 2. 数据与配置

| 场景 | 处理方式 |
|---|---|
| 空 SQLite 库 | 普通启动自动建表、生成演示数据。模型表中已有数据就跳过填充。 |
| 从原版升级 | 停服后备份数据库及其同名 WAL、SHM 文件，再升级依赖并重建前端。未增删表和列。已有审批记录不会自动补写历史快照。 |
| 原库的项目经理看不到项目 | 新种子补了 4 条项目范围绑定，原库需按实际职责核对 `user_project_scopes`。要体验新样本，可在单独的 PowerShell 窗口中设 `$env:DATABASE_URL='sqlite:///./data/v110-demo.db'`，再从 backend 启动，保留原库。 |
| 主动重建演示库 | `python run.py --seed` 和直接运行种子模块都会清空该 SQLite 库的业务表。确认数据库路径并备份后，仅用于可丢弃的演示库。 |
| PostgreSQL | 另装 psycopg，单独准备迁移和业务数据。自动填充与重建只支持 SQLite，本次未验收 PostgreSQL。 |
| 登录状态 | 外部配置固定的随机 `SECRET_KEY` 才能跨重启、跨实例保持会话。未设置、为空或沿用旧示例值时，后端每个进程使用临时密钥，重启后须重新登录。 |
| AI 模式 | 建议先用 `AGENT_MODE=rule`。接入兼容服务时配置 `LLM_BASE_URL`、`LLM_MODEL`、`LLM_API_KEY`。自动回退用 `auto`，模型排查用 `llm`。 |

配置优先级为系统环境变量、用户目录下的 `.workbuddy/smartpark.env`、`backend/.env`。敏感值由部署环境注入。公开演示仅使用模拟数据与独立数据库。共享演示账号可以写入，正式试点前需关闭公开账号入口、分发独立账号并验证访问范围。

## 3. 五分钟验收

演示账号统一密码见 [README](README.md)。使用两个浏览器配置文件或普通窗口与隐私窗口，避免共享登录状态。

1. 用 `p1_manager` 打开「项目管理中心 → A栋厂房改造工程」，记下计划完工日和批准预算。顶栏只显示本园区。
2. 进入「变更影响分析」，选择关键叶子任务，顺延 4 天，日成本填 1200。确认工期增加 4 天、成本增加 4,800 元。改任一输入后旧结果应消失。再次推演并提交。
3. 页面转到「问题与变更」。申请人可见本人申请，无审批按钮。此时计划与预算保持原值。
4. 用 `admin` 在同一项目打开「问题与变更」，按单号核对并确认批准。计划和基线完工日均顺延 4 天，批准预算增加 4,800 元。审批记录展示前后值，在日志审计中按对象 `ProjectChange` 追溯。
5. 新建一次日成本为 0 的同类申请，批准后日期累计顺延 8 天，预算不再增加。日成本留空时显示“未测算”。驳回不改计划。若旧申请返回 409，请先核对当前计划，驳回过期申请后重新推演。
6. 在新演示库用 `p1_pm` 查看列表，仅有 A栋厂房改造工程。`p2_pm` 对应 3#定制厂房建设，`pm_digital` 对应数字化平台父子项目。

项目变更在项目详情中审批。综合审批中心的模拟流程单独存储。此次审批更新项目级计划、预算及审计记录，WBS 与里程碑仍需单独排程。

## 4. 代码入口和回归

| 需要调整的内容 | 先看哪些文件 |
|---|---|
| 启动、静态托管、连接与版本 | `backend/run.py`、`backend/app/main.py`、`backend/app/core/config.py`、`backend/VERSION` |
| 角色、范围和演示账号 | `backend/app/core/security.py`、`backend/app/seed/reference.py`、`backend/app/seed/seed_data.py` |
| 项目变更 | `backend/app/api/v1/project.py`、`backend/app/services/change_impact_engine.py`、`backend/app/services/project_engine.py`、`frontend/src/pages/ProjectDetail.tsx` |
| AI 与经营决策 | `backend/app/agent/`、`backend/app/services/llm_client.py`、`backend/app/api/v1/operating.py` |
| 前端鉴权与入口 | `frontend/src/context/AuthContext.tsx`、`frontend/src/layout/AppLayout.tsx`、`frontend/src/api/modules.ts` |

在 backend 的 Python 环境执行。第一组使用临时库或纯函数，无需另起服务。

```bash
python check_release.py
python check_operating.py
python check_change_impact.py
python check_intent.py
python check_fields.py
```

第二组在单独的演示库中执行，先在另一个终端启动 8010 服务。两端设置相同的 `DATABASE_URL` 与 `AGENT_MODE=rule`。接口测试会创建会话及日志。

```bash
python check_routes.py
python check_permissions.py
python check_tools.py
python check_enum_mismatch.py
python smoke_test.py
python check_intent_e2e.py
```

`check_enum_columns.py` 是候选清单，扫描出中文列时退出码为 1。当前演示库命中 19 列，配套错配检查未发现英文比较导致的统计偏差。新字段仍需结合消费代码判断。

## 5. 下一轮优先级

| 顺序 | 改进项 | 验收标准 |
|---|---|---|
| P0 · 真实试点前 | 隔离公开演示与真实业务，收紧跨域来源，逐模块回归角色与数据范围 | 企业、项目、园区三组账号在列表、详情、导出、AI 取数中可见范围一致，演示账号不能进入业务环境 |
| P1 · 项目管理 | 将变更推演、项目审批和 WBS 重排连接起来 | 同一单号可对照变更前后任务网络、里程碑、计划版本与实际偏差，已完成任务保持原日期 |
| P1 · 交付 | 将前端构建、临时库回归与浏览器角色测试接入持续集成 | 每次提交自动给出结果，前后端枚举不一致时能阻止发布 |
| P2 · 经营分析 | 补小时级能耗、真实回访结论和规则复核记录 | 月表与小时表不重复累计，续租风险规则能按真实结果复盘 |

## 6. 版本、打包与回退

1. 更新 `backend/VERSION`、前端包版本与锁文件。前端可运行 `npm version <新版本> --no-git-tag-version`。同步本文件、README 与 [CHANGELOG](CHANGELOG.md)。
2. 在 backend 重新导出 OpenAPI，检查差异后运行上面的回归和前端构建。

   ```bash
   python -c "import json,pathlib; from app.main import app; pathlib.Path('../frontend/openapi.json').write_text(json.dumps(app.openapi(),ensure_ascii=False,indent=1)+'\n',encoding='utf-8',newline='\n')"
   ```

3. 提交后在根目录执行 `python tools/pack_project.py`。源码包以版本和短提交号命名，只读取已提交内容。核对变更、创建对应版本标签并推送，再确认 GitHub 的分支与标签指向同一提交。
4. 回退时先停服、备份现库，在独立目录检出上个已验证版本，重装对应依赖并重建前端。此次升级前的代码基线为 `3748c4a`。代码回退不会撤销审批产生的业务变化。需要恢复数据时先核对备份时间和此后新增记录。
