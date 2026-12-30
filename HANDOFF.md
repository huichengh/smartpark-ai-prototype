# 园智汇 ParkOS 项目交接

**v1.2.0 · 2026-12-30**　[项目首页](README.md) · [更新日志](CHANGELOG.md) · [项目变更说明](docs/项目变更影响分析.md)

本版基于 `main` 的 `aa7af75`（v1.1.0）。源码分支为 `main`，版本标签为 `v1.2.0`。[新版在线预览](https://huichengh.github.io/smartpark-ai-prototype/) 由 `gh-pages` 分支独立发布。[原 WorkBuddy 演示](https://smartpark-prototype.app.workbuddy.host/?sharecode=OZRLZ6WAJN) 保持独立部署。前后端须配套升级。数据库表结构和应用依赖保持不变，原有数据库可直接使用，不要执行重建种子命令。

## v1.2.0 导航与界面

集团管理员使用「全部」时，左栏默认展开以下 7 组。其他角色只显示授权入口。登录页和项目详情独立于菜单，页面合计为 23 个。若只看到少量入口，先切到「全部」并点「全部展开」，再核对角色和滚动区域。

| 分组 | 入口 |
|---|---|
| 首页总览 | 数据驾驶舱、园区数字孪生 |
| 资产与招商 | 空间资产管理、招商运营管理、企业服务中心 |
| 经营与财务 | 经营决策工作台、合同管理、财务与账单 |
| 项目管理 | 项目管理中心、审批中心 |
| 园区运营 | 物业运维、能源管理、安全管理、停车与通行、会议室与活动 |
| AI 与数据 | AI 智能体、数据中心、报表中心 |
| 系统管理 | 消息通知、日志审计、系统管理 |

收藏、分组折叠与最近 5 个模块按账号保存在当前浏览器，不跨设备同步。最近访问仅保存模块路径。收起左栏时仍保留全部已授权图标。桌面端可用 Ctrl/⌘ + K 搜索，方向键选择，回车跳转，Esc 退出。

| 位置 | 维护要点 |
| --- | --- |
| `frontend/tailwind.config.js`、`frontend/src/index.css` | 颜色、透明度、数字字体、卡片宽度适配与减弱动效 |
| `frontend/src/components/ui.tsx`、`Charts.tsx` | 公共面板、指标、表格、分段选项及图表样式 |
| `frontend/src/components/ParkScene.tsx`、`pages/Login.tsx` | 本地 SVG 园区示意图和登录交互。插画不代表真实楼栋。 |
| `frontend/src/layout/AppLayout.tsx`、`layout/SideNavigation.tsx`、`config/nav.ts`、`pages/AiAgent.tsx` | 导航按权限过滤。顶栏只传递问题草稿，不自动发送。 |
| `frontend/src/pages/Dashboard.tsx`、`components/OverviewCharts.tsx` | 接口提供 18 项指标。趋势只含已结束月份，金额转为万元，欠费折线默认隐藏，可点击图例开启。 |
| `frontend/src/pages/Projects.tsx`、`ProjectDetail.tsx` | 进度矩阵的虚线表示实际进度等于计划进度。健康诊断读取四个分项和风险信号。 |

### 界面验收

1. 切换三个演示角色，确认账号填充、密码遮罩和按权限展示的菜单。登录后从顶部切换园区，核对数据范围。
2. 在驾驶舱切换近 6 月和近 12 月。核对环图总数和分类合计。展开全部指标，打开一个指标，检查口径、明细跳转和 Esc 关闭。
3. 在项目管理中心筛选项目，核对长金额、风险图例和进度参考线。打开项目核对四项健康诊断，按下文复测变更审批。
4. 用顶栏搜索“数字孪生”，然后试填一个业务问题，确认进入 AI 草稿。窄屏下检查侧栏、分段选项、发送按钮和表格内部滚动。
5. 在「经营决策工作台」从全部园区切至两个不同园区，再返回全部。核对指标、房源、风险、任务和时限统计。打开收益沙盘生成方案，修改参数或切换园区，旧结果应清除。风险和执行任务每页 15 条，翻页时核对数据范围。
6. 在「空间资产管理」打开房间详情，点击有权限访问的企业档案。Esc 可退出，快速关掉尚在加载的抽屉后不应再次弹出。检查审批中心的角标与「我的待办」数相等，消息标记已读后未读数减少。

### 接口与数据范围

| 接口 | v1.2.0 约定 |
|---|---|
| `GET /api/operating/actions` | 支持可选 `park_id`。每条任务新增 `is_creator`，供界面提示申请人等待他人审批。服务端仍校验审批权限及双人原则。 |
| `GET /api/operating/sla-summary` | 使用与任务列表相同的企业和园区限制。超期数覆盖全部未结束任务，概览最多返回 10 个例子。 |
| `GET /api/approvals/todo-count` | 返回当前用户可审批单据的 `total`。与待办列表共用审批步骤和角色判定。 |
| `GET /api/notification/unread-count` | 顶栏铃铛和侧栏读取同一个 `unread`。页面可见时每 60 秒刷新角标，审批或消息处理后主动刷新。 |

省略 `park_id` 代表账号有权查看的范围。园区负责人访问其他园区的任务和时限接口返回 403。项目详情按项目授权，审批、消息、审计、数据中心和系统管理按账号范围展示。数字孪生一次显示一个园区，未指定时使用可见列表首项。

### 离线预览与真实交互

1. 从仓库根目录完成下文的前端构建和后端依赖安装后，运行 `backend\.venv\Scripts\python.exe tools/build_preview.py`。工具新建临时 SQLite 演示库，使用规则模式采集页面数据，完成后清理临时库。
2. 用浏览器直接打开 `.workbuddy/ParkOS-v1.2.0.html`。兼容旧链接的 `.workbuddy/ParkOS-preview.html` 指向同一份内容。预览复用实际应用路由、组件与菜单。上方列表可快速检查 23 个页面。
3. 预览固定为集团只读视角，切换园区使用 4 个演示园区的快照。仅收录首屏与部分明细，不提供真实登录、在线问答、写入、审批、实时推演或任意条件查询。完整流程请运行本地服务。旧版截图演示保留为历史资料。
4. 若本机已有 Node 版 Playwright 和 Chromium，可从根目录执行 `node tools/e2e/check_preview.cjs`，检查页面数、菜单数、园区切换、脚本异常与外部请求。生成器、测试与文档在源码分支，压缩包保留在本地。

### 更新 GitHub Pages

预览分支只保存根目录的 `index.html` 和 `.nojekyll`。本次页面内容对应 `gh-pages` 提交 `cbbddac`。以后升级时，先构建、生成并检查新预览，再在独立工作树中将新 HTML 复制为 `index.html`，提交并推送 `gh-pages`。确认 GitHub Actions 的 Pages 工作流成功，再从公开链接复查版本、菜单与园区切换。只推送 `main` 不会替换在线预览或原 WorkBuddy 服务。

## 1. 首次运行

本地压缩包 `SmartPark-v1.2.0-local.zip` 包含源码、`frontend/dist` 和根目录下的 `ParkOS-v1.2.0.html`。只看页面可直接打开 HTML。使用随包前端和完整接口时，可从解压后的项目根目录直接进入 `backend`，按下方 Python 步骤安装依赖并启动。修改前端源码后需重新构建。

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
| 原库的项目经理看不到项目 | 新种子补了 4 条项目范围绑定，原库需按实际职责核对 `user_project_scopes`。要体验新样本，可在单独的 PowerShell 窗口中设 `$env:DATABASE_URL='sqlite:///./data/v120-demo.db'`，再从 backend 启动，保留原库。 |
| 主动重建演示库 | `python run.py --seed` 和直接运行种子模块都会清空该 SQLite 库的业务表。确认数据库路径并备份后，仅用于可丢弃的演示库。 |
| PostgreSQL | 另装 psycopg，单独准备迁移和业务数据。自动填充与重建只支持 SQLite，本次未验收 PostgreSQL。 |
| 登录状态 | 外部配置固定的随机 `SECRET_KEY` 才能跨重启、跨实例保持会话。未设置、为空或沿用旧示例值时，后端每个进程使用临时密钥，重启后须重新登录。 |
| AI 模式 | 建议先用 `AGENT_MODE=rule`。接入兼容服务时配置 `LLM_BASE_URL`、`LLM_MODEL`、`LLM_API_KEY`。自动回退用 `auto`，模型排查用 `llm`。 |

配置优先级为系统环境变量、用户目录下的 `.workbuddy/smartpark.env`、`backend/.env`。敏感值由部署环境注入。公开演示仅使用模拟数据与独立数据库。共享演示账号可以写入，正式试点前需关闭公开账号入口、分发独立账号并验证访问范围。

## 3. 五分钟验收

演示账号统一密码见 [README](README.md)。使用两个浏览器配置文件或普通窗口与隐私窗口，避免共享登录状态。

1. 用 `p1_manager` 打开「项目管理中心 → A栋厂房改造工程」，记下计划完工日和批准预算。项目列表显示本园区，进入详情页后顶栏显示「当前项目」。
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

3. 获准发布并完成本地提交后，在根目录执行 `python tools/pack_project.py`。源码包以版本和短提交号命名，只读取已提交内容。核对变更、创建对应版本标签并推送，再确认 GitHub 的分支与标签指向同一提交。
4. 回退时先停服、备份现库，在独立目录检出上个已验证版本，重装对应依赖并重建前端。此次升级前的代码基线为 `aa7af75`。代码回退不会撤销审批产生的业务变化。需要恢复数据时先核对备份时间和此后新增记录。
