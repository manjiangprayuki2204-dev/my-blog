# 开发者指南 (DEV_GUIDE.md)

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 结构 | HTML5 | 4 个页面：首页、博客列表、作品集、文章详情 |
| 样式 | 纯 CSS3 | 单文件 `css/style.css`，使用 CSS 自定义属性（变量）实现主题切换 |
| 逻辑 | 原生 JavaScript (ES5) | 单主文件 `js/main.js` + 博客专用 `js/blog.js`，IIFE 模块化 |
| 动画 | AOS.js (CDN) | 滚动进入动画 |
| 字体 | Google Fonts (CDN) | Noto Serif SC（衬线） |
| Markdown | marked.js (CDN) | 文章详情页 Markdown→HTML 渲染 |

## 文件结构

```
├── index.html          # 首页：Hero + 精选项目 + 最新文章
├── blog.html           # 博客列表页：标签筛选 + 文章卡片
├── projects.html       # 作品集页：从 JSON 动态加载项目
├── post.html           # 文章详情页：URL 参数 ?id= 加载 Markdown
├── css/
│   └── style.css       # 全局样式（1569 行）
├── js/
│   ├── main.js         # 主逻辑（~790 行）：i18n/主题/光标/设置/粒子/音乐
│   └── blog.js         # 博客逻辑（~185 行）：列表渲染/标签筛选/文章加载
├── assets/
│   ├── avatar-placeholder.svg  # 默认头像
│   └── 玫瑰.webp               # 示例图片
├── posts/
│   ├── posts.json      # 文章元数据列表（id/title/tags/date/file）
│   ├── projects.json   # 项目元数据列表
│   ├── hello-world.md  # 示例文章 Markdown
│   └── static-site-guide.md
├── README.md           # 访客向说明
└── DEV_GUIDE.md        # 本文件
```

## CSS 架构 (`css/style.css`)

### 主题变量系统（第 1-93 行）

样式文件最核心的设计：所有颜色都通过 CSS 自定义属性定义，暗色模式切换只靠一个属性选择器。

- **第 7-62 行 `:root`**：定义了所有浅色主题的 CSS 变量（`--cream`、`--pink-light`、`--glass-bg`、`--text-primary` 等约 30 个变量）
- **第 65-93 行 `:root[data-theme="dark"]`**：覆盖上述变量为暗色值。当 `<html>` 元素拥有 `data-theme="dark"` 属性时自动生效
- 所有组件（卡片、按钮、导航栏）的颜色都引用 `var(--xxx)`，不需要单独写暗色样式

### CSS 模块分区（按注释分隔线）

| 行范围 | 模块 | 关键选择器 |
|--------|------|-----------|
| 96-109 | 粒子画布背景 | `#particle-canvas`（fixed, z-index:0） |
| 111-172 | 花卉装饰元素 | `.decor-flower`（固定定位的浮动装饰） |
| 174-244 | 基础重置 + 排版 + 容器 | `body`, `h1-h4`, `.container` |
| 249-346 | 导航栏 + 主题/语言按钮 | `.navbar`, `.theme-toggle`, `.lang-toggle` |
| 351-430 | Hero 区 | `.hero`, `.hero-avatar`, `.hero-title` |
| 434-467 | 区域标题 + 分割线 | `.section`, `.section-header`, `.section-divider` |
| 472-550 | 玻璃拟态卡片 + 标签 | `.card`, `.project-card`, `.tag` |
| 553-631 | 文章列表项 | `.post-item`, `.post-date`, `.post-info` |
| 636-675 | 按钮 | `.btn`, `.btn-primary`, `.btn-outline` |
| 680-781 | 文章详情页内容区 | `.article`, `.article-content`（含 code/pre/blockquote） |
| 795-821 | 筛选标签 | `.filter-tags`, `.filter-tag` |
| 826-974 | 设置面板 | `.settings-gear`, `.settings-overlay`, `.settings-panel` |
| 980-1164 | 自定义光标 | `.custom-cursor`（含 ::before ::after 高光、hover/click 状态） |
| 1169-1245 | 左侧画廊 | `.side-gallery`（竖向布局，hover 展开） |
| 1250-1417 | 右侧音乐播放器 | `.music-player`（含封面旋转动画） |
| 1421-1475 | 图片灯箱 | `.lightbox` |
| 1480-1568 | 响应式断点 | 1100px / 900px / 768px / 600px / 480px |

### 响应式策略

- **> 900px**：画廊和音乐播放器固定在左右两侧
- **≤ 900px**：画廊和播放器移到底部，画廊切为横向滚动
- **≤ 768px**：单列项目网格，文章日期从竖排变横排
- **≤ 600px**：画廊和播放器进一步缩小
- **≤ 480px**：导航链接和标题缩小字号

## JS 主逻辑 (`js/main.js`) 模块地图

文件整体包裹在一个 IIFE（立即执行函数）中，使用 `'use strict'` 严格模式。所有模块按从上到下的顺序依次初始化。

### 模块 1：多语言系统 i18n（第 10-180 行）
- **数据**：`i18n` 对象包含 `zh` 和 `en` 两个词典，key 值对应 HTML 中 `data-i18n` 属性
- **核心函数**：
  - `t(key)` — 根据 `currentLang` 返回对应翻译
  - `applyLanguage()` — 遍历所有 `[data-i18n]` 元素替换文字，更新按钮文字和页面标题
  - `toggleLanguage()` — 切换 `currentLang`，存入 localStorage，调用 `applyLanguage()`
- **初始化**：页面加载时立即调用 `applyLanguage()`，从 localStorage 恢复上次语言
- **事件**：`#lang-toggle` 按钮的 click 事件绑定

### 模块 2：站点配置系统（第 162-320 行）
- **数据**：`defaults` 对象定义了站点名称、头像、社交链接等默认值
- **核心函数**：
  - `getConfig()` — 合并 localStorage 中的自定义值和默认值
  - `applyConfig(config)` — 将配置写入 DOM（`#site-name`、`#hero-title`、社交链接等）
  - `openPanel()` / `closePanel()` — 设置面板的显示/隐藏（添加/移除 `open` 类）
  - `saveAndApply()` — 每次输入框内容变化时实时保存并应用到页面
- **事件**：齿轮按钮 click → `openPanel`；关闭/遮罩/Esc → `closePanel`；输入框 input → `saveAndApply`

### 模块 3：暗色模式切换（第 322-400 行）
- **原理**：在 `<html>` 上设置/移除 `data-theme="dark"` 属性。CSS 的 `:root[data-theme="dark"]` 选择器自动切换颜色变量
- **持久化**：localStorage 的 `theme` 键
- **初始化**：页面加载时读取 localStorage，如有 'dark' 则预应用暗色主题
- **按钮图标**：亮色模式显示 🌓，暗色模式显示 ☀️

### 模块 4：自定义光标（第 368-520 行）
- **检测**：通过 `matchMedia('pointer: coarse')` 判断是否为纯触屏设备，触屏则跳过
- **跟随算法**：`mousemove` 更新目标坐标 → `requestAnimationFrame` 循环中做橡皮筋缓动（`cursorX += (mouseX - cursorX) * 0.16`）
- **悬停检测**：事件委托，`mouseover` 时向上遍历 DOM 树，匹配选择器列表（a/button/.card 等），命中则添加 `.hover` 类放大光标
- **点击反馈**：`mousedown` 添加 `.click` 收缩类，`mouseup`/`mouseleave` 移除

### 模块 5：粒子网络动画（第 458-585 行）
- **数据**：80 个粒子，每个有随机位置/速度/半径
- **绘制**：`requestAnimationFrame` 循环 → `clearRect` 清空 → 画粒子圆点 → 画距离 <150px 的近邻连线
- **鼠标交互**：鼠标周围 130px 内的粒子被轻微吸引，半径增大
- **主题响应**：每帧调用 `isDarkMode()` 检测当前主题，切换粒子颜色和连线颜色

### 模块 6：音乐播放器（第 564-735 行）
- **播放列表**：`playlist` 数组，每首有 src/cover/title/artist
- **核心函数**：`loadTrack(index)`、`togglePlay()`、`formatTime(seconds)`
- **UI 更新**：播放时封面旋转（`.playing` 类启动 `spinCover` 动画），按钮变为暂停图标
- **自动切歌**：当前曲目播放结束自动切到下一首

### 模块 7：其他
- **导航高亮**（第 402-416 行）：根据 `window.location.pathname` 给当前页导航链接添加 `.active`
- **全局暴露**（第 773-775 行）：`window.__t` 和 `window.__currentLang` 供 `blog.js` 使用

## JS 博客逻辑 (`js/blog.js`) 

- **博客列表页**：从 `posts/posts.json` fetch 文章元数据 → 动态生成筛选标签 → 渲染 `.post-item` 卡片 → 标签点击筛选
- **文章详情页**：从 URL 获取 `?id=` 参数 → 在 posts.json 中匹配 → fetch 对应 .md 文件 → `marked.parse()` 渲染为 HTML → 插入 `.article-content`
- **语言联动**：监听 `langChanged` 自定义事件（main.js 发出），重新渲染列表文字
- **工具函数**：`escapeHtml(text)` 防 XSS，`parseDate(dateStr)` 格式化日期

## 如何新增功能

### 新增一篇博客文章

1. 在 `posts/` 目录下创建 Markdown 文件，例如 `my-new-post.md`
2. 编辑 `posts/posts.json`，在数组中添加一项：
   ```json
   {
     "id": 4,
     "title": "我的新文章 / My New Post",
     "summary": "文章摘要...",
     "tags": ["标签名"],
     "date": "2026-06-25",
     "file": "my-new-post.md"
   }
   ```
3. 无需修改任何 JS/CSS，博客列表页会自动加载新条目

### 新增一个项目卡片

1. 编辑 `posts/projects.json`，在数组中添加一项：
   ```json
   {
     "title": "项目名称",
     "summary": "简短描述",
     "tags": ["React", "Node.js"],
     "link": "https://项目链接",
     "image": "assets/project-screenshot.webp",
     "emoji": "🚀",
     "bgGradient": "linear-gradient(135deg, #eee, #ddd)"
   }
   ```
2. 如果有 `image` 就显示图片，否则显示 `emoji` + `bgGradient` 作为占位
3. 无需修改 JS，作品集页的 `fetch` + 动态渲染逻辑会自动处理

### 新增一个页面

1. 复制 `blog.html` 或 `projects.html` 作为模板
2. 保留 `<head>` 中的 CSS 引用和 `<body>` 中的 `<nav>`、`<canvas>`、`<footer>`、设置面板、自定义光标等共享组件
3. 替换中间的内容区（`<section>` 部分）
4. 在导航栏的 `.nav-links` 中添加新链接
5. 如果新页面需要 JS 逻辑，创建独立的 `.js` 文件并在页面底部用 `<script>` 引入

### 修改颜色主题

编辑 `css/style.css` 第 7-62 行（`:root` 块）中的 CSS 变量即可，所有组件自动跟随变化。暗色主题对应修改第 65-93 行。

### 添加新的 i18n 翻译 key

1. 在 HTML 元素上添加 `data-i18n="your.key.name"` 属性
2. 在 `js/main.js` 的 `i18n.zh` 和 `i18n.en` 对象中添加对应翻译
3. 刷新页面即可生效

## 调试技巧

- 打开 `F12` 控制台，页面加载后会输出带 ✅ 的模块初始化日志
- 导航栏名称（Your Name）下方出现绿色下划线 = JS 已成功加载
- 所有用户配置保存在浏览器 `localStorage` 中，清除网站数据可重置
