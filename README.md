# liango 的小站 · 本地源码

双击 `index.html` 即可在浏览器打开（图片走线上链接，需要联网）。

纯 HTML + CSS + 原生 JS，没有框架、没有构建步骤。改完文件直接刷新浏览器就能看到效果。

## 目录结构

```
home/
├─ index.html          # 只有页面结构（HTML），干净
├─ style.css           # 全部样式（配色、布局、动效）
├─ app.js              # 渲染与交互逻辑（遍历数据、点赞、评论、播放器）
└─ content/            # 👈 维护内容只动这里
   ├─ dynamics.js      #   动态列表 ← 数组，一个元素 = 一条动态
   ├─ blogs.js         #   博客列表 ← 数组，一个元素 = 一篇文章
   ├─ site.js          #   昵称、头像、横幅、签名、公告、每页条数
   ├─ tech.js          #   技术栈标签
   ├─ danmaku.js       #   首屏飘过的弹幕文案
   ├─ playlist.js      #   歌单
   ├─ friends.js       #   朋友链接
   └─ footer.js         #   页脚链接与版权
```

每个文件都是同一个套路：往 `window.SITE_DATA` 上挂一个键。`index.html` 按顺序引入它们，`app.js` 读取后渲染。

内容只在 `dynamics.js` / `blogs.js` 两个数组里维护，删掉的内容直接删，没有存档目录 —— 要留底就靠 Git 提交历史。

## 改内容的流程

1. 打开 `content/dynamics.js` 或 `content/blogs.js`
   - 加一条：复制数组里的一个 `{ ... }`，改内容，用逗号分隔
   - 删一条：整段 `{ ... }` 连逗号删掉
2. 保存，刷新浏览器

没有构建、没有生成物，改哪看哪。

> 页面会把博客和动态合并，按 `date` 倒序排（最新的在上面）；`type` 决定它进「动态」还是「博客」标签页（`dynamic` / `blog`）。

## 一条内容的字段

```js
{
  id: 'p8',
  type: 'dynamic',
  time: '今天 21:48',
  date: '2026-12-07 21:48',
  from: '书桌前',
  paragraphs: ['第一段', '第二段'],
  quote: '',
  image: null,
  tags: [{ t: '日常', c: '' }],
  likes: 0,
  comments: [
    { name: '阿满', time: '今天 22:02', text: '评论内容', replies: [] }
  ]
}
```

- `type`：`dynamic` 动态 / `blog` 博客
- `date`：用来排序，格式固定 `年-月-日 时:分`，**顺序别写错**，否则排序会乱
- `image`：要配图写成 `{ src: '图片链接', tag: '图注' }`，不需要就 `null`
- `tags[].c`：标签颜色，可填 `''`（粉）/ `'b'`（蓝）/ `'g'`（绿）；不想要标签就写 `tags: []`

博客（`type: 'blog'`）额外需要三个字段：

```js
dateBlock: { d: '06', m: 'DEC', w: '周日·晴' },
mins: '约 1 分钟',
title: '文章标题'
```

## 音乐

`content/playlist.js` 里把 `src` 填成 mp3 链接即可：

```js
[{ title: 'Your call', duration: '03:42', src: 'https://example.com/your-call.mp3' }]
```

字段只有四个：`title`（歌名）、`duration`（时长，纯展示）、`src`（mp3 地址，留空则用合成音色）。歌单不显示歌手名，想标歌手就写进 `title` 里。

`src` 留空时播放的是浏览器实时合成的 Lo-Fi 音色（没有音频文件也不会报错）。

