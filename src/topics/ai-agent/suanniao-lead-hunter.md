# 蒜鸟获客（suanniao-lead-hunter）

> 一个可跨 Harness 复用的本地自动获客技能包（v1.3.1），将「业务画像配置 → 拟人慢速采集 → 宿主模型筛选打分 → 待联系队列与 AI 自动回复」封装为完整工作流，并附带零外网依赖的本地可视化 Web UI 控制台。

## 资源下载

- <a href="./suanniao-lead-hunter.zip" download="suanniao-lead-hunter.zip"><strong>下载技能包：suanniao-lead-hunter.zip</strong></a>（约 87 KB，包含 `SKILL.md`、前端工作台、采集/打分/回复脚本与配置模板）

## 核心能力概览

| 维度 | 说明 |
| --- | --- |
| 适用平台 | 支持抖音、小红书、快手、B站、微博、知乎、TikTok、YouTube、X 等 16 个已登记渠道（详见包内 `references/platforms.json`） |
| 采集方式 | 支持 EGO 浏览器与 Playwright 双渠道，支持「同城优先 / 仅同城 / 关键词搜索」发现入口 |
| 筛选与打分 | 直接复用当前宿主 Harness 配置的大模型，无需额外填写外部 API Key；内置四层漏斗过滤、五维意向打分与营销话术生成 |
| 时效性门槛 | 采集时提取并归一化评论时间，超过 180 天的旧线索自动标记过期并在打分、合并、入队三道环节拦截 |
| 可视化工作台 | `assets/ui.html` + `scripts/server.py` 本地控制台，支持多业务画像切换、平台筛选、关键词搜索与分页（10 / 20 / 50 条） |
| 风控护栏 | 默认单日单号自动回复上限 20 条、随机间隔 45–120 秒，遇到验证码或平台风控提示立即暂停交由人工处理 |

## 快速启动工作台

解压 `suanniao-lead-hunter.zip` 后，进入 `suanniao-lead-hunter` 目录运行本地 Web UI 服务：

```bash
python3 scripts/server.py --host 127.0.0.1 --port 8765
```

然后在浏览器打开 `http://127.0.0.1:8765` 即可使用控制台进行画像配置、发起采集、查看打分线索、管理待联系队列及触发自动回复。

## 包内目录结构

```text
suanniao-lead-hunter/
├── SKILL.md                          # 技能主说明与完整操作流程
├── _user_meta.json                   # 元信息
├── assets/
│   └── ui.html                       # 离线零外网依赖 Web UI 工作台
├── references/
│   ├── platforms.json                # 16 个平台渠道与同城入口配置
│   ├── anticrawl_policy.json         # 反爬与频控策略
│   ├── business_profile.example.json # 业务画像示例
│   ├── business_profile.json         # 当前业务画像配置
│   ├── profiles.json                 # 多画像管理配置
│   ├── ego_config.yaml               # EGO 浏览器配置
│   ├── profile_onboarding.md         # 画像冷启动引导说明
│   ├── prompts_scoring.md            # 四层漏斗与五维意向打分提示词
│   ├── prompts_copywriting.md        # 评论回复与私信话术提示词
│   └── feedback_rules.md             # 反馈与调优规则
└── scripts/
    ├── server.py                     # 本地 Web UI 服务
    ├── crawl_leads.py                # 线索采集主脚本
    ├── browser_adapter.py            # 浏览器适配层
    ├── ego_shim.py                   # EGO 浏览器桥接层
    ├── prepare_batches.py            # 批次切分
    ├── merge_scores.py               # 打分结果合并与过期兜底
    ├── manage_queue.py               # 待联系队列管理
    ├── auto_reply.py                 # 自动回复与频控执行
    ├── risk_guard.py                 # 风控护栏
    ├── profile_paths.py              # 多画像路径解析
    └── render_board.py               # 看板数据渲染
```

## 使用注意

- 抖音、快手等平台在采集评论前需先在 EGO 浏览器中完成登录。
- 前端界面采用内联离线 Tailwind 兼容 CSS，无需联网加载外部 CDN。
- 请合理控制采集与回复频率，遵守目标平台规则；遇到验证码或风控提示时交由人工处理。
