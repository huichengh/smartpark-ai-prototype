# 园智汇 · AI 产业园区智慧运营管理平台

**v1.2.0** · [在线预览新版](https://huichengh.github.io/smartpark-ai-prototype/) · [原在线演示](https://smartpark-prototype.app.workbuddy.host/?sharecode=OZRLZ6WAJN) · [交接文档与待办](HANDOFF.md) · [更新日志](CHANGELOG.md) · [项目变更说明](docs/项目变更影响分析.md)

园智汇是「基于 AI Agent 的产业园区项目管理研究」配套的原型验证平台。它用四个模拟园区的数据演示经营决策、项目变更、多人审批与 AI 辅助分析。默认运行本地规则引擎，无需配置大模型。

**演示环境只用于功能验证。** 初次启动会生成演示账号和业务数据。公开演示请使用独立的 SQLite 库，不接入真实企业资料。在线演示独立部署，当前代码版本请以登录页与 `/api/health` 为准。

## v1.2.0 使用入口

**[直接打开园智汇 v1.2.0](https://huichengh.github.io/smartpark-ai-prototype/)**，无需登录。可切换 4 个模拟园区，浏览 23 个页面。GitHub Pages 展示只读快照。保存、审批、实时推演和 AI 对话需要启动第二节的前后端服务。

左栏「全部」显示当前账号可用的功能数。集团管理员有 **7 组、21 个入口**，加上登录和项目详情共 **23 个页面**。分组可折叠，点击星标可收藏，最近访问保留 5 个模块。按 `Ctrl + K` 或 `⌘ + K` 查找功能，手机端打开左侧菜单搜索。

进入「经营与财务 → 经营决策工作台」，切换园区后核对可出租面积、空置房源、续租风险、待审批任务和超期数。切换园区会清除上一次测算结果。审批中心和消息通知采用当前账号的可见范围。

本地交互预览可在构建前端后运行 `python tools/build_preview.py` 生成。打开 `.workbuddy/ParkOS-v1.2.0.html` 浏览四个模拟园区的快照。正式交互需按第二节启动本地服务。详见 [交接与验收](HANDOFF.md)。

---

## 原 WorkBuddy 在线演示

**<https://smartpark-prototype.app.workbuddy.host/?sharecode=OZRLZ6WAJN>**

该站点独立部署，版本可能与 GitHub 不同。登录页有三个一键填充的演示账号（密码统一 `Park@2026`）：

| 账号 | 视角 | 能看到什么 |
|---|---|---|
| `admin` | 集团管理员 · 全部园区 | 全部 23 个页面，207 个权限点 |
| `p1_manager` | 园区负责人 · 单园区 | 园区运营视角，无系统管理 |
| `tenant1` | 企业管理员 · 本企业 | 入驻企业自助视角 |

建议的体验动线（约 8 分钟）：

1. **经营决策工作台（差异化核心）** —— 三栏：左「今天要处理 / 续租风险」、中「资产收益机会」、
   右「推荐行动」。点任一空置空间的「测算招商方案」，看三套方案的净贡献、现金流回正月份与敏感性；
   点高风险企业可展开证据链，或直接创建回访任务（须经审批才执行）。
2. **续租风险 → 任务闭环** —— 在「续租风险」看规则权重与证据，确认或解除误报；
   在「执行任务」里查看状态机、超期标记与催办。
3. **AI 智能体** —— 问「某空置楼层怎样出租收益更高？」，它会真调计算引擎并返回
   `source_ids / model_version / assumptions / requires_approval`；
   问「本月园区经营情况如何」则路由到经营分析AI 做跨模块取数。
4. **项目管理中心 → 任一项目 → 变更影响分析** —— 选关键任务、填顺延天数，看工期、关键路径、
   里程碑与成本影响；**模拟不改计划**。用 `p1_manager` 提交，再用 `admin` 到该项目「问题与变更」核对并审批，查看计划完工日与批准预算变化。
5. **数据驾驶舱** —— 点任一 KPI 卡片看计算口径；展开“全部指标”查看其余指标，在顶栏切换园区后核对图表。
6. 换 `tenant1` 登录一次 —— 菜单与数据范围立刻收窄，验证多租户数据隔离
   （企业管理员只看得到本企业的合同、账单、工单与会议室预定）。

> 演示环境为按需启动的沙箱，**首次访问可能需要十几秒冷启动**；数据为模拟生成的演示数据。
> 若链接不可用，按下面「快速启动」在本地跑一份即可。
> 历史截图演示见 `docs/demo/园智汇-平台演示.html`（11 张真实运行截图，自包含单文件）。

---

## 一、技术栈

| 层 | 选型 |
|---|---|
| 后端 | Python 3.11+ / FastAPI / SQLAlchemy 2.0 / Pydantic v2 |
| 数据库 | SQLite（内置演示数据） / PostgreSQL（另装驱动并自行迁移数据） |
| 前端 | React 18 / TypeScript / Vite 5 / Tailwind CSS / React Router 6 |
| 可视化 | ECharts（趋势、漏斗、分布、账龄、甘特）+ 手写 2.5D 等轴测 SVG 数字孪生 |
| 认证 | JWT（HS256）+ RBAC 权限点 + 数据范围过滤双层模型 |

**规模**：149 个 OpenAPI 操作 / 144 条路径（含根路径） / 68 张表 / 17 个路由模块 /
23 个前端页面 / 15 个角色 / 207 个权限点 / 12 个 AI 子智能体 + 25 个工具。

面向**多园区、多租户**场景的一体化运营平台原型。整合空间资产、招商运营、企业经营、合同财务、
项目管理与物业运维，由 AI 智能体贯穿数据洞察、风险预警与决策建议；高风险动作强制走人工审批。

---

## 二、快速启动

> **最省事的方式：一个进程跑起来。** 后端会在 `frontend/dist` 存在时直接托管前端产物
> 并处理 SPA 路由回落，所以只要先构建一次前端，之后 `python run.py` 一个命令就能访问完整平台。

```bash
# 在仓库根目录执行。先构建前端，再运行后端。
cd frontend
npm ci
npm run typecheck
npm run build

cd ../backend
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS / Linux 请用 source .venv/bin/activate
python -m pip install -r requirements.txt
python run.py
```

访问 <http://127.0.0.1:8010>，接口文档在 <http://127.0.0.1:8010/docs>。首次启动自动建表并填充空 SQLite 库。**`python run.py --seed` 会清空已有业务数据**，仅供明确需要重建的演示库使用。已有数据的升级方法见 [交接文档](HANDOFF.md)。

**开发模式**（改前端代码热更新）则前后端各起一个：

```bash
cd backend  && python run.py     # → http://127.0.0.1:8010
cd frontend && npm run dev       # → http://127.0.0.1:5173（已配 /api 代理到 8010）
```

> 端口只在 `backend/app/core/config.py` 的 `BACKEND_PORT` 定义一次（默认 8010），
> `run.py` 与前端 vite 代理（`vite.config.ts` 的 `/api` target）都从同一约定出发。
> 若要换端口，改 `BACKEND_PORT` 环境变量后**同步**改 `vite.config.ts` 的 `target`，
> 否则开发模式下整站 `/api` 会 404（单端口模式下不受影响）。

### 3. 演示账号（密码统一 `Park@2026`）

| 账号 | 角色 | 数据范围 | 说明 |
|---|---|---|---|
| `admin` | 集团管理员 | 全部园区 | 207 个权限点，全模块可用 |
| `p1_manager` | 园区负责人 | 单园区 | 园区运营视角，看不到系统管理 |
| `tenant1` | 企业管理员 | 本企业 | 入驻企业自助视角，仅 9 个模块 |

登录页提供三个一键填充入口，便于快速切换视角验证数据隔离。

### 4. 想看演示但不方便跑环境？

打开 [v1.2.0 在线预览](https://huichengh.github.io/smartpark-ai-prototype/)，也可以[下载单文件预览](https://raw.githubusercontent.com/huichengh/smartpark-ai-prototype/gh-pages/index.html)后用浏览器本地打开。

`docs/demo/园智汇-平台演示.html` 是按 `docs/演示脚本.md` 录制的关键动线（11 张真实运行截图，
图片内联的自包含单文件），双击即可打开。

---

## 三、目录结构

```
.
├── backend/
│   ├── app/
│   │   ├── api/v1/          17 个路由模块
│   │   ├── core/            config / database / security / permissions / enums / audit
│   │   ├── models/          68 张表的 ORM 定义
│   │   ├── services/        跨模块聚合服务（驾驶舱、EVM、报表…）
│   │   ├── agent/           主 Agent 编排器 + 12 个子智能体 + 25 个工具
│   │   ├── schemas/         请求 / 响应模型
│   │   └── seed/            演示数据生成器（全部 is_demo=True）
│   ├── data/smartpark.db    SQLite 演示库（不入库，由 --seed 生成）
│   ├── run.py               启动入口（--seed 可重建演示数据）
│   └── check_*.py           接口、角色、计算和版本回归（见第五节）
├── frontend/
│   └── src/
│       ├── api/             client（统一鉴权/错误/query 序列化）+ 各模块 SDK
│       ├── components/      ui.tsx（设计系统）+ Charts.tsx（ECharts 封装）
│       ├── config/nav.ts    7 组、21 个菜单与权限点绑定
│       ├── context/         登录态与权限上下文
│       ├── layout/          侧边栏 + 顶栏 + 全局 AI 抽屉
│       └── pages/           23 个页面（含登录页）
├── tools/e2e/               ★ 浏览器巡检工具（生成批次 / 解析健康报告 / 打包演示页）
└── docs/
    ├── 演示脚本.md           分角色的演示动线
    └── demo/                录制的演示动线截图 + 自包含演示页
```

---

## 四、关键设计

### 4.0 经营决策闭环（2026-10 新增）

在原有"看数据"的 22 个页面之外，补了一条**可算、可判、可执行**的决策链：

```
经营指标（每项带口径）→ 收益沙盘（三方案可复现）→ 续租风险（规则+证据）→ 任务闭环（审批/验收）
```

- **算与判分离**：所有金额、比率、回本月份由 `app/services/operating_engine.py` 的**纯函数**算出，
  任何地方都不调用大模型生成财务数字；风险由 `renewal_risk_engine.py` 的规则产出，
  结果固定带 `is_probability=false`——没有带标签的数据，就不输出"退租概率"。
- **空置期计入现金流**：现金流从今天起算，空置期只有成本没有租金。否则"等更久"的方案会显得回本更快。
- **决策必须由人做**：沙盘只给方案与差额，不下结论；任务状态机 `DRAFT→待审批→已批准→执行中→待验收→已关闭`，
  越级迁移被拒，**审批人不能是创建人**。
- **缺失即缺失**：指标算不出来返回 `null + unavailable_reason`，不填 0。
- **AI 会算也会说清来路**：新增第 12 个子智能体「经营优化AI」，问「某空置楼层怎样出租收益更高」
  会真调引擎计算（不是生成数字），并在回答里附 `source_ids / model_version / assumptions /
  data_quality / requires_approval`，任何结论都能回答"这个数从哪来、要不要人签字"。

完整的功能说明见 [`docs/平台功能详细介绍.md`](docs/平台功能详细介绍.md)。

详见 [`docs/经营决策模块说明.md`](docs/经营决策模块说明.md)；金标准用例 `backend/check_operating.py`（33 条）。

**项目变更影响分析（提示词 08）**：项目详情页新增「变更影响分析」——推演审批延误/停工/资源冲突
对工期、关键路径、里程碑与成本的影响。**只推演不落地**：模拟不改计划，要改必须走变更申请 + 人工审批，
且服务端重算、不采信前端数字；不输出"延期概率"。与甘特图共用同一份 CPM 实现。
详见 [`docs/项目变更影响分析.md`](docs/项目变更影响分析.md)；金标准 `backend/check_change_impact.py`（30 条）。

### 4.1 权限：RBAC + 数据范围双模型

- **功能权限**：15 角色 × 9 动作（VIEW/ADD/EDIT/DELETE/IMPORT/EXPORT/APPROVE/AI/CONFIG）
  × 23 模块 = 207 权限点。
- **数据范围**：GROUP（集团）/ PARK（园区）/ DEPARTMENT / PROJECT / ENTERPRISE / SELF，
  由后端在每次查询时下推过滤条件，**不依赖前端隐藏**。
- 前端菜单与路由守卫按同一权限点收敛（`nav.ts` 的 `perm` 与 `App.tsx` 的
  `RequirePerm`），无权限时给出可读提示而非白屏；真正的边界始终在后端
  `auth.require(module, action)`。

### 4.2 AI 权限三级 + 八段式输出

| 级别 | 能力 | 约束 |
|---|---|---|
| L1 | 信息查询 | 只读 |
| L2 | 分析与建议 | 可生成建议、洞察、预警 |
| L3 | 高影响动作 | **必须人工审批，AI 不得自行执行**；前端显式阻断并引导至审批中心 |

所有 AI 输出统一为八段式：结论 / 关键数据 / 原因分析 / 建议措施 / 影响范围 / 风险 /
责任部门（角色）/ 决策状态，并附证据链与计算口径。

### 4.3 演示数据必须显式标注

需求硬性要求：所有模拟数据必须可见地标注「演示数据」。实现上双保险——
后端每个响应带 `data_label: "演示数据"`，前端以 `DemoBadge` / `PageHeader demo`
渲染角标与水印。

### 4.4 AI Agent 运行模式

`AGENT_MODE=rule`（默认）为**本地确定性推理**：同一问题在相同数据下必然得到同一结论，
可直接用于评审与回归；不依赖外部大模型，演示环境零外部依赖。
接入大模型时改为 `llm` 并补齐 provider 配置即可，编排层无需改动。

---

## 五、质量保障

优先运行 `cd backend` 后的 `python check_release.py`。它会创建并清理临时 SQLite 库，校验版本、OpenAPI 路径、首次启动、已有数据保留、经营任务与时限的园区范围、待办计数、项目范围、双人审批和审计。无需另起服务。

其他脚本分工如下。

| 脚本 | 拦截的缺陷 | 典型后果 |
|---|---|---|
| `check_fields.py` | 组件属性 / 构造参数 / 字典键 / 推导式键 / 路由 | 前端运行时白屏 |
| `check_routes.py` | 前端调用了后端不存在的路由 | 运行时必然 404 |
| `check_permissions.py` | 前端权限键与后端 RBAC 模块名不一致 | 守卫恒为 false → 页面/按钮不可达 |
| `check_enum_columns.py` | 枚举列里存了展示用中文标签 | 统计静默归零 |
| `check_enum_mismatch.py` | 中文存值 × 英文比较的组合 | 同上，但只在真有英文比较时报警 |
| `check_tools.py` | **Agent 工具层内部异常**（把 25 个工具逐个真跑） | 工具抛错被包装成"数据不足"，整个业务能力静默失效 |
| `check_intent.py` | AI 意图路由误判（50 条问句用例，离线） | 问经营情况却回答项目分析 |
| `check_intent_e2e.py` | 同上，但走真实 HTTP（认证 → 路由 → 工具 → 落库） | 纯函数通过但链路仍可能断 |

```bash
cd backend
python check_release.py          # 隔离的版本和项目变更回归
python check_operating.py        # 经营决策计算
python check_change_impact.py    # 工期影响计算
# 以下包含访问运行中服务的检查，请在独立演示库上先启动 8010 服务。
python smoke_test.py             # 端到端冒烟，含三方角色权限隔离验证（92 项）
python check_fields.py           # 四维字段校验
python check_routes.py           # 前后端路由交叉校验
python check_permissions.py      # 权限键一致性校验（前端 + 后端双向）
python check_enum_columns.py     # 枚举列中文值扫描
python check_enum_mismatch.py    # 中英错配风险判定
python check_tools.py            # Agent 工具层 25 个工具全量巡检
python check_intent.py           # 意图路由离线用例（50 条）
python check_intent_e2e.py       # 意图路由端到端（需服务已启动）
```

`check_enum_columns.py` 是宽口径扫描，发现中文字段即返回 1。结合 `check_enum_mismatch.py` 判断是否存在中文存值与英文比较不一致。冒烟和问答测试会写入演示数据，勿指向业务库。

> `check_tools.py` 的价值最直接：`get_safety_risks` 曾因漏导入 `SafetyHazard`、
> `get_policy_matches` 曾因 `Policy.conditions` 存成字符串而抛错，两处都被
> `call_tool` 包装成"数据缺失：xxx"返回给前端，页面上看起来只是"没有数据"，
> 实际上是安全AI 与政策AI 整块失效。该脚本会把这两种情况判为 FAIL。

---

## 六、浏览器端到端验收

`tools/e2e/` 下有一套基于 `agent-browser` 的巡检工具，按路由逐个访问并采集
控制台错误与页面异常：

```bash
# 需先启动后端(8010) 与前端（dev 5173 或 preview 4173）
cd tools/e2e
python gen_tour2.py http://127.0.0.1:4173            # 生成 21 页巡检批次（自动匹配等待时长）
agent-browser --session park batch < tour2.json > tour2.out
python check_pages.py tour2.out                      # 输出页面健康报告

python gen_role_batch.py p1_manager Park@2026 role.json   # 按角色巡检
```

**等待时长按环境自动取值**：dev（5173）给 9s，构建产物（4173）给 5.5s。dev 模式要对每个
模块即时编译，多请求页面（驾驶舱/财务）首屏实测 3–7s，等待给短了会把"慢"误报成
`STILL_LOADING`。**正式验收请打 `vite build` + `npx vite preview`**，没有编译开销、结果稳定。

**关键：探针必须只看 `<main>`。** 早期版本用 `document.body.innerText` 的长度判断
页面是否"有内容"，而侧边栏菜单与顶栏本身就有大量文字，于是两个真实缺陷
被判为健康：
- 合同管理页渲染抛错、`<main>` 完全为空；
- 安全页在「全部园区」下所有 KPI 都是 `0` / `—`。

现在的探针只统计 `<main>` 正文，并区分 `NEARLY_EMPTY`（真空白）、`STILL_LOADING`、
`BAD_PLACEHOLDER`（`undefined` / `NaN`）、`ALL_DASH`（**KPI 区几乎没有数字**且出现 ≥3 个
占位符）。`ALL_DASH` 必须同时看"有没有数字"——否则一个页面有几项真实指标、少数几项为空
也会被误报；表格里的空单元格则完全不算。

历史巡检记录（早期 `dist/` 构建产物，v1.1.0 验收见 [更新日志](CHANGELOG.md)）：**21/21 页全部渲染、0 FAIL、页面级 JS 异常 0 条**；
p1_manager 19 个可见路由全部通过，越权访问 `/system` 被正确拒绝且与其菜单隐藏一致；
tenant1 8/8 通过；控制台零 error（仅 vite / react-router 的版本提示）。

---

## 七、已知取舍

- **部署到反向代理后面时，`Authorization` 头可能被网关改写**：本项目在线上实测到
  网关会把 `Authorization` 覆盖掉，导致"登录成功但所有接口 401"。因此前端会**同时**发送
  `X-Token`，后端按「多来源候选、取第一个能验通的」处理（`app/core/security.py`）。
  本地直连不受影响。启动日志与 `/api/meta` 的 `runtime` 字段会打印实际生效的
  JWT / 密码哈希实现，便于排查环境差异。
- **路由已按需加载**。登录页同步加载，登录后的页面按路由拆包，ECharts 和 React 各自独立打包。首次打开图表页仍需下载图表库。
- **能耗的「时段 / 峰谷」维度在演示数据中为空**：`energy_records.record_hour` 全为 NULL
  （演示数据是**月度**台账，`record_date` 只有 24 个月份，没有小时）。因此
  `night_consumption_ratio` 后端返回 `null`（不是 0）、明细表「时刻 / 时段 / 电价时段」
  显示 `—`，并给出 `has_hourly_detail=false` 与口径说明。
  **这是有意的**：返回 0 会被读成"夜间用电占比为零"，而事实是"没有小时级数据"。
  要让该维度真正可用，需要把 seeder 的月度记录改为覆盖最近 31 天的小时级记录
  （注意同时下掉当月的月度记录，否则 30 天窗口内会重复计数）。
- **`月经营收入` 的同比/环比波动大**：该指标口径是「本月**实收**」，当月尚未结束
  时与完整月份对比天然偏低，口径已在指标的 `basis` 中说明。
- **驾驶舱首屏在 dev 模式下约 1 秒**：`/dashboard/summary` 单次约 0.5s（已把账单聚合
  下推 SQL），dev server 还要即时编译，浏览器端实测 1–5s 不等；用 `vite build` +
  `vite preview` 会明显更快。
- **演示库为 SQLite**：改用 PostgreSQL 前需安装驱动、准备数据库迁移和并发写入验证。自动填充和重置演示库仅适用于 SQLite。

---

## 八、合规与边界

- AI 可以记录会话、建议和审批请求。项目计划与预算的实际调整须由另一位具备 `project:APPROVE` 权限的人员在项目详情中确认。
- 项目变更审批日志记录审批人、单据、计划完工日、基线完工日与预算的前后值。
