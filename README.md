# jichangvpn.wiki — 纯静态 HTML + 原生 CSS 网站

面向普通读者的「机场节点」信息整理站点，围绕「首选机场推荐」主题提供场景化方案对比、综合评分排行、单家测评、知识库、客户端使用教程与博客文章。

## 架构特点

- **零构建器、零框架依赖**：纯语义化 HTML + 原生 CSS（`css/style.css`）+ 极简原生 JS（`js/main.js`、`js/search-data.js`），页面达到秒开级加载速度。
- **100% 标准相对路径**：所有 CSS、JS、图片、图标及站内页面跳转链接均严格采用相对路径（如 `css/style.css`、`../css/style.css`、`../recommendations/index.html`），严禁使用 `/` 根绝对路径。
- **本地双击即看 + 直接上传即部署**：无需安装 Node.js 或执行构建命令，在本地直接双击 `index.html`（`file://` 协议）即可完整浏览、跳转、筛选、排序与搜索；直接上传整个目录即可部署上线。

## 页面与栏目路径表

| 栏目 / 页面 | 相对路径 | 说明 |
| --- | --- | --- |
| 首页 | `index.html` | 站点定位、主要栏目入口、精选推荐与近期更新 |
| 机场推荐 | `recommendations/index.html` | 支持场景筛选的方案与套餐明细 |
| 机场排行 | `rankings/index.html` | 支持多维度即时排序的综合评分榜单 |
| 机场测评 | `reviews/index.html` 及 `reviews/*.html` | 单家实测报告与测评快照 |
| 知识库 | `knowledge/index.html` 及 `knowledge/*.html` | 线路架构、协议对比与核心概念速览 |
| 使用教程 | `tutorials/index.html` 及 `tutorials/*.html` | 桌面端与手机端分步配置指南（含 HowTo 结构化数据） |
| 博客文章 | `blog/index.html` 及 `blog/*.html` | 选购思路、计费策略与避坑指南 |
| 站内搜索 | `search/index.html` | 兼容 `file://` 与线上环境的零延迟本地索引搜索 |
| 标签归档 | `tags/index.html` | 按主题标签交互筛选全站内容 |
| 关于 / 联系 / 隐私 | `about/index.html` · `contact/index.html` · `privacy/index.html` | 站点说明、纠错联系与隐私政策 |
| 404 页面 | `404.html` | 友好引导与常用栏目入口 |
| 文章模板 | `templates/article-template.html` | 新增文章时直接复制修改 |
| SEO 辅助 | `robots.txt` · `sitemap.xml` | 爬虫规则与完整站点地图 |

## 如何本地预览与新增文章

1. **本地预览**：直接双击根目录的 `index.html` 在浏览器中打开即可，所有样式、图片、导航跳转、排行排序与站内搜索均正常生效。
2. **新增文章**：
   - 复制 `templates/article-template.html` 到 `reviews/`、`knowledge/`、`tutorials/` 或 `blog/` 目录并重命名（如 `my-new-guide.html`）；
   - 更新标题、摘要、`canonical` URL、正文与日期；
   - 在对应栏目 `index.html`、`js/search-data.js` 与 `sitemap.xml` 中追加一条记录即可。

## 部署到 `jichangvpn.wiki`

无需任何 Build Command，直接将项目根目录作为静态站点根目录发布：
- **Cloudflare Pages**：直接上传文件夹或连接 Git 仓库（Build command 留空，Output directory 填 `.`），绑定自定义域名 `jichangvpn.wiki`。
- **Nginx / 静态服务器**：将整个目录上传至 `/var/www/jichangvpn.wiki`，配置 `index index.html; error_page 404 /404.html;` 并启用 HTTPS。
- 上线后在 Google Search Console 与 Bing Webmaster Tools 提交 `https://jichangvpn.wiki/sitemap.xml`。
