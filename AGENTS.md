# AGENTS.md

给 AI 看的项目须知。

## 各文件放什么

| 文件 | 放什么 |
| --- | --- |
| `index.html` | 页面骨架和 id，不放正文 |
| `style.css` | 全部样式 |
| `app.js` | 渲染与交互：分页、点赞、评论、播放器、主题 |
| `content/site.js` | 昵称、签名、头像、横幅、公告、粉丝数、每页条数 |
| `content/dynamics.js` | 动态数组 |
| `content/blogs.js` | 博客数组 |
| `content/tech.js` | 技术栈标签 |
| `content/danmaku.js` | 首屏弹幕文案 |
| `content/playlist.js` | 歌单 |
| `content/friends.js` | 友链 |
| `content/footer.js` | 页脚链接与版权 |

数据文件统一这样开头：

```js
window.SITE_DATA = window.SITE_DATA || {};
window.SITE_DATA.xxx = ...;
```

`app.js` 启动时把 `blogs` 和 `dynamics` 合并成 `D.posts`，按 `date` 倒序（`YYYY-MM-DD HH:MM` 字符串比较）。

## 约束

1. **不许硬编码**。文案、数字、链接、头像地址、歌单、友链一律写在 `content/` 里，`index.html` 和 `app.js` 里不许出现具体内容。新增板块就新增一个数据文件。
2. **不许引入依赖**。没有框架、打包器、`node_modules`、构建步骤。改完保存刷新即可。
3. **不许用 ES Module / `fetch` 读本地文件**。`file://` 下会被 CORS 拦死，页面白屏。数据靠 `<script src>` 顺序加载。
4. 新增样式用 `:root` 里的色值变量（`--pink`、`--blue`、`--ink` 等），别写死色值。
5. 插入 DOM 的文本走 `esc()` 转义。

## 内容规范

- `id` 唯一；删内容时全局搜一下 id 有没有被引用。
- `date` 决定顺序，格式不能乱。

## 别做

- 不要编造假内容凑排版。