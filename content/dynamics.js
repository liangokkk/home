/* 动态：随手发的东西，数组顺序无所谓，页面按 date 倒序排（最新在上） */
window.SITE_DATA = window.SITE_DATA || {};
window.SITE_DATA.dynamics = [
  {
    id: 'p1',
    type: 'dynamic',
    time: '11-12 22:05',
    date: '2026-11-12 22:05',
    from: '书桌前',
    paragraphs: [
      '这是我的个人主页，刚折腾上线。',
      '技术栈说出来挺朴素的：纯 HTML + CSS + 原生 JS，没有框架、没有 node_modules，一个文件就能跑起来。做这个的初衷很简单，想给自己留一块不被打扰的地方，把想法都存下来。'
    ],
    quote: '',
    image: null,
    tags: [
      { t: '上线啦', c: '' },
      { t: '个人主页', c: 'b' },
      { t: 'vibe coding', c: 'g' }
    ],
    likes: 128,
    comments: [
      {
        name: '阿满',
        time: '11-12 22:19',
        text: '第一版就做成这样，可以的。',
        replies: [{ name: 'liango', text: '还在补细节，先上个能看的版本 😂' }]
      }
    ]
  },
  {
    id: 'p7',
    type: 'dynamic',
    time: '今天 21:48',
    date: '2026-12-06 21:48',
    from: '家里',
    paragraphs: [
      '头像换成水豚噜噜了。上班摸鱼的时候看一眼，感觉 KPI 都没那么凶了。',
      '它头上永远顶着一颗橘子，好像什么天大的事都跟它没关系。希望我也能这样。'
    ],
    quote: '',
    image: null,
    tags: [
      { t: '水豚噜噜', c: '' },
      { t: '摸鱼', c: 'b' }
    ],
    likes: 203,
    comments: [
      { name: '水豚饲养员', time: '今天 22:31', text: '噜噜保佑你不加班。', replies: [] }
    ]
  }
];