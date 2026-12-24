# MyhomeIndex

本项目使用 React 19、React Router 和 Vite。开发与构建需要 Node.js 20.19+、22.12+ 或 24.x。

## 浏览器语言

[语言匹配与翻译工具](src/app/i18n.tsx) 按浏览器偏好顺序选择简体中文、繁体中文、英语或日语。中文优先识别 Hans 和 Hant，未指定字形时港澳台地区使用繁体。没有匹配项时使用英语。浏览器发出 `languagechange` 事件后，当前页面直接更新。

静态预渲染和服务端首屏使用简体中文。React 接管页面后同步正文、标题、页面描述、文档语言和结构化数据，保留原 URL。动态帖子、文件原名、备案信息和外部地图内容按原文显示。

新增固定文案时，`translations(简中, 繁中, 英语, 日语)` 返回各语言的文本，`localize(locale, 简中, 繁中, 英语, 日语)` 返回当前语言的文本。首页自述见 [profile-copy.ts](src/app/components/sub-introduce-myself-window/profile-copy.ts)。

## 液态玻璃

项目内的 `GlassSurface` 默认通过浏览器的 `backdrop-filter: url(#…)` 处理控件下方的实时合成画面。中心由空心遮罩透出下方材质，正文窗体、栏位和弹窗按壁纸明暗叠加半透明底色与背景模糊，边缘按水的折射率 1.333 偏移采样。Canvas 生成位移图时，根据光程对曲面法线方向的相邻光线做加权平均来近似散射。这样浏览器每帧只需用一次 SVG 位移滤镜采样下层画面。反光用菲涅耳系数、两束环境光和漫射天光近似。浏览器不支持 SVG 背景滤镜时保留透明中心与曲面反光。

- 首页、近况、作品和联系页面中直接覆盖固定壁纸的窗体和卡片优先使用 WebGPU。WGSL 着色器按屏幕坐标和壁纸的居中覆盖比例采样，只绘制曲面边缘。首页正文悬停时单独绘制段落边缘，滚动时更新采样位置。导航水珠、通知和访达侧栏通过 SVG 采样实时合成的下层内容。
- WebGPU 需要安全上下文和可用的硬件适配器。缺少支持、使用软件适配器或设备丢失时回退到 WebGL 2，再回退到 SVG。可在开发者工具中查看主窗体 `canvas.glass-backdrop` 的 `data-backend` 属性，确认使用的是 `webgpu` 还是 `webgl2`。
- WebAssembly 批量计算边缘的法线、位移和高光。WebAssembly 模块加载期间或加载失败时，浏览器运行同一份 TypeScript 算法。运行 `npm start`、`npm test`、`npm run build` 或 `npm run watch` 前，npm 会自动使用 AssemblyScript 编译 `assembly/index.ts`。修改计算内核后可执行 `npm run build:wasm` 重新生成模块。
- `clear` 用于窗体，`lens` 用于受力控件，`trim` 用于窄边和标记。行内链接共用外层卡片。新增控件使用 `GlassButton`、`GlassPanel` 或 `GlassDialog`，自定义容器把 `GlassSurface` 作为直接子元素。
- 按压和拖动沿用 Rayleigh–Lamb 二阶模态的阻尼响应，短边映射到有效半径，额外接触阻尼用于限制回弹。每帧合并鼠标位移，按帧间隔计算拖动速度。独立玻璃层的回弹和通知滑动时的边缘裁剪由浏览器 Web Animations API 执行。尺寸和曲面参数不变时复用位移图与反光图，形变时同步调整轮廓、折射强度与反光亮度。系统开启减少动态效果时禁用回弹。
- 物理依据包括 [Walter 等，2007](https://www.cs.cornell.edu/~srm/publications/EGSR07-btdf.pdf) 的微表面折射模型和 [Shiratori 等，式 1](https://arxiv.org/abs/2612.08740) 汇总的水滴振荡公式。这里使用屏幕空间和单模态近似，光源、接触阻尼和时间尺度均为界面参数。

导航、文件菜单、搜索框和弹窗共用控件层。Wanderlist 的可拖动分段选择器改编自 [LeonardSEO/liquid-glass-react](https://github.com/LeonardSEO/liquid-glass-react/tree/33d4674/registry/glass)，并保留了 [MIT 许可](src/app/components/controls/LICENSE)。

## 文件链接检测

进入 `/files` 或点击 Ping 时，页面会在后台请求 `GET /api/file-status`，结果缓存 60 秒。服务端只检测 `src/app/data/files.ts` 中的公开 HTTPS 链接，跳过私有文件，不携带访问者凭据。绿色表示链接响应成功，橙色表示 404 或 410，灰色表示超时、重定向或其他无法确认的状态。链接可达不保证有文档阅读权限。

Vite、Express、Cloudflare Pages Functions 和 Vercel 均提供此接口。只上传静态构建目录时，文件页保留配置中的状态。

## Roadmap 配置

`/now` 右上角的 `roadmap` 按钮会打开路线图卡片。编辑
`src/app/data/roadmap.ts` 中的 `ROADMAP`，可选择以下任意一种写法。
配置修改后需要重新构建部署。

### 年份、月份与自定义分组

原来的「年份 → 月份 → 事项数组」写法保持兼容。分组名称也可以写成
`2027–2030`、`长期`、`年底前`、`持续进行` 等文字：

```ts
export const ROADMAP: RoadmapData = {
    2026: {
        11: ['简单事项', '另一件事项'],
        '年底前': [{title: '完成项目', description: '整理资料并发布版本。', status: '进行中'}],
    },
    '2027–2030': {
        '研究阶段': ['开展长期研究'],
    },
    '长期': {
        '持续进行': ['保持学习'],
    },
};
```

数字年份和月份自动升序排列，并补上「年」「月」；文字分组按填写顺序
排列在数字分组之后。需要完全控制展示顺序时，使用下面的阶段数组。

### 自由阶段与跨年时间段

阶段数组完全按填写顺序展示，不要求固定年份或月份。`period` 可写跨年区间、
季度、相对时间等任意文字，也可以省略。可以只写阶段说明，不填写事项列表：

```ts
export const ROADMAP: RoadmapData = [
    {
        period: '2027–2030',
        title: '自定义阶段名',
        description: '阶段整体说明。\n可以分行记录目标和想法。',
        items: [
            '简单事项',
            {
                title: '详细事项',
                description: '补充背景、目标或行动步骤。',
                status: '计划中',
                link: 'https://example.com/project',
            },
        ],
    },
    {
        title: '长期愿景',
        description: '没有明确期限的计划也可以放在这里。',
    },
];
```

阶段的 `title` 必填；`period`、`description`、`items` 均为可选字段。
事项可以写字符串，也可以写对象：

| 字段 | 必填 | 含义 |
| --- | --- | --- |
| `title` | 是 | 事项标题；有链接时可点击打开 |
| `description` | 否 | 详细说明，支持使用 `\n` 换行 |
| `status` | 否 | 自定义状态文字，例如「计划中」「进行中」「已完成」 |
| `link` | 否 | HTTP/HTTPS 链接，在新标签页打开；其他协议不生成链接 |

文字以纯文本显示，不执行 HTML 或解析 Markdown。事项保持数组顺序。
空白事项、没有说明或有效事项的阶段会跳过；没有有效内容时显示待更新提示。
配置文件内附有可直接修改的注释示例。

### 章节、未来选择与当前节点

每个阶段都是可折叠章节，点击章节标题即可展开或收起；默认展开
`state: 'current'` 的章节，其余章节默认收起。
章节与选择卡片内边距为 8px，正文和状态为 16px，章节标题为 18px。
时间线上只保留事件标题、状态和 `data-roadmap-description` 简述，不显示日期前缀；明确的计划日期在详情中展示。点击事件标题打开详情模态框，
查看事项、选项、理由及历史分支。详情可用关闭按钮、Esc 或点击遮罩关闭。

- `state`: `past`（已走过）、`current`（当前节点）、`future`（未来计划）。手动维护，不会因日期到来自动改变。
- `choices`: 可提前填写多个可能的方向，每项包含唯一 `id`、`title`，可选 `description` 和 `reason`（选择理由）。
- `preferredChoice`: 填写倾向选项的 `id`，显示「暂定选择」，可随时修改。
- `selectedChoice`: 只有实际决定后才填写，显示「已作选择」；同一选项同时被标记时以此为准。

尚未作出选择时，没有被标记的选项显示「备选方向」。选项和当前节点互相独立：到达节点不代表已经作出决定。
这些内容通过配置文件维护，不在页面内编辑或自动保存。

已经作出选择的事件仍会保留所有分支：选中的方向显示「已作选择」，其余显示
「未选走向」。`retrospective: true` 用于回看时补充的假设选项，额外标注
「回看补充的可能性」，不把它作为已经发生的经历或当时确曾考虑过的方向。

```ts
{
    period: '未来',
    title: 'DECISION · 下一步怎么走？',
    state: 'future',
    choices: [
        {id: 'research', title: '继续深造', description: '先填写大致设想。'},
        {id: 'alternative', title: '另一种可能', reason: '可以补充考虑这个方向的理由。'},
    ],
    preferredChoice: 'research',
    // 到达这个节点时，将 state 改为 'current'。
    // 实际决定后可添加 selectedChoice: 'research'。
}
```

卡片布局参考 [markdown-it-new 的 Roadmap cards](https://github.com/YohooSoft/markdown-it-new/tree/codex/neural-model-preview#roadmap-cards)，
当前使用 React 组件渲染。

## 开发与部署

```bash
npm ci
npm start
npm test
npm run build
npm run test:seo
npm run preview
```

开发和预览服务器默认使用 3000 端口。生产构建写入 `dist/myhomeIndex/browser`，可部署到 Cloudflare Pages 或 Vercel。托管时需要让 `/works` 等路径匹配对应的 `works.html` 文件。将全部请求重写到 `index.html` 会让爬虫在每个地址都读到首页。

### 搜索引擎抓取

`npm run build` 预渲染 `/home`、`/works`、`/travel`、`/now`、`/files` 和 `/contact`，并生成 `robots.txt`、`sitemap.xml`。根路径与 `/home` 共用首页 HTML，规范地址为 `/home`。

- 在 [pages.ts](src/app/config/pages.ts) 设置正式域名、标题和摘要。导航、规范链接、分享信息和站点地图共用这份配置。
- [page-metadata.tsx](src/app/page-metadata.tsx) 为首页生成个人资料结构化数据，为作品页列出公开项目。
- 近况页使用构建时的 `src/assets/discussions.json` 快照，浏览器加载后再刷新。关闭 JavaScript 时，文件页会列出未标记为私有的文件链接。
- 构建后运行 `npm run test:seo`，可在不执行页面脚本的情况下检查 HTML 正文、链接、元数据和站点地图。

如需用 Node.js 提供服务端渲染：

```bash
npm run build:ssr
npm run serve:ssr:myhomeIndex
```

SSR 默认使用 4000 端口，可通过 `PORT` 环境变量修改。
