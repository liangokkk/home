/* =========================================================
   页面渲染与交互（内容全部来自 content/ 下的数据文件）
   ========================================================= */
(function(){
  var D = window.SITE_DATA;
  if (!D) {
    document.body.innerHTML = '<p style="padding:60px 20px;text-align:center;font-family:sans-serif">数据没有加载成功，请检查 content/ 下的 js 文件是否齐全。</p>';
    return;
  }

  /* 容错：某个数据文件被改坏或漏字段时，不至于整页白屏 */
  D.blogs = D.blogs || [];
  D.dynamics = D.dynamics || [];
  D.tech = D.tech || [];
  D.friends = D.friends || [];
  D.danmaku = D.danmaku || [];
  D.playlist = D.playlist || [];
  D.footer = D.footer || { links: [], copyright: '' };

  /* 博客和动态合并成一个信息流，按 date 倒序（最新的在上面） */
  D.posts = D.blogs.concat(D.dynamics).sort(function(a, b){
    return String(b.date || '').localeCompare(String(a.date || ''));
  });

  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function(s){
    return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  var mmss = function(sec){
    sec = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  };

  /* ===================== 本地状态（点赞 / 收藏 / 主题） ===================== */
  var store = {
    read: function(k, def){
      try { var v = localStorage.getItem('lgo:' + k); return v == null ? def : JSON.parse(v); }
      catch (e){ return def; }
    },
    write: function(k, v){
      try { localStorage.setItem('lgo:' + k, JSON.stringify(v)); } catch (e){}
    }
  };

  /* ===================== Toast ===================== */
  var toastTimer = null;
  function toast(msg){
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 1900);
  }

  /* ===================== 站点信息 ===================== */
  document.title = D.site.title;
  $('#logoMark').textContent = D.site.logoMark;
  $('#logoText').textContent = D.site.logoText;
  $('#logoAccent').textContent = D.site.logoAccent;
  $('#heroImg').src = D.site.banner;
  $('#heroAvatar').src = D.site.avatar;
  $('#heroName').textContent = D.site.name;
  $('#heroBadge').textContent = D.site.badge;
  $('#heroSign').textContent = D.site.signature;
  $('#aboutBio').textContent = D.site.bio;
  $('#noticeText').innerHTML = D.site.notice;
  $('#lastUpdate').textContent = '最近更新 · ' + D.site.lastUpdate;
  $('#copyright').innerHTML = esc(D.footer.copyright) + ' <span class="heart">♥</span>';

  var blogCount = D.posts.filter(function(p){ return p.type === 'blog'; }).length;
  var dynCount = D.posts.filter(function(p){ return p.type === 'dynamic'; }).length;

  $('#heroStats').innerHTML = [
    { v: blogCount, l: '篇博客' },
    { v: dynCount, l: '条动态' },
    { v: D.site.likeTotal, l: '获赞' }
  ].map(function(s){
    return '<div class="stat"><b data-num="' + s.v + '">0</b><span>' + s.l + '</span></div>';
  }).join('');

  $('#aboutNums').innerHTML = [
    { v: D.site.follows, l: '关注' },
    { v: D.site.fans, l: '粉丝' },
    { v: D.site.likeTotal, l: '获赞' }
  ].map(function(s){
    return '<div><b>' + s.v + '</b><span>' + s.l + '</span></div>';
  }).join('');

  $('#techTags').innerHTML = D.tech.map(function(t){
    return '<span>' + esc(t) + '</span>';
  }).join('');

  $('#friendLinks').innerHTML = D.friends.map(function(f){
    return '<a href="' + esc(f.url) + '" target="_blank" rel="noopener"><em>' + esc(f.mark) + '</em><span>' + esc(f.name) + '</span></a>';
  }).join('');

  $('#footLinks').innerHTML = D.footer.links.map(function(l){
    return '<a href="' + esc(l.href) + '"><span>' + esc(l.text) + '</span></a>';
  }).join('');

  /* 数字滚动 */
  $$('[data-num]').forEach(function(el){
    var target = parseInt(el.dataset.num, 10) || 0;
    var start = performance.now(), dur = 1100;
    function fmt(v){ return v >= 1000 ? (v / 1000).toFixed(1).replace('.0', '') + 'k' : v; }
    function step(now){
      var t = Math.min((now - start) / dur, 1);
      el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

  /* ===================== 图标 ===================== */
  var ICON = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 20.3l-1.4-1.3C5.4 14.3 2 11.2 2 7.9 2 5.2 4.2 3 6.9 3c1.5 0 3 .7 3.9 1.9L12 6.2l1.2-1.3C14.1 3.7 15.6 3 17.1 3 19.8 3 22 5.2 22 7.9c0 3.3-3.4 6.4-8.6 11.1L12 20.3z"/></svg>',
    cmt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L4 20.5l1.4-4.3A8.5 8.5 0 1 1 21 11.5z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l2.1-2.1a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-2.1 2.1a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'
  };

  /* ===================== 评论渲染 ===================== */
  function cmtTotal(p){
    return (p.comments || []).reduce(function(n, c){
      return n + 1 + ((c.replies && c.replies.length) || 0);
    }, 0);
  }

  function avaColor(name){
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return 'linear-gradient(135deg,hsl(' + h + ',68%,74%),hsl(' + ((h + 46) % 360) + ',64%,66%))';
  }

  function commentHTML(c){
    var replies = (c.replies || []).map(function(r){
      return '<div class="cmt-reply"><b>' + esc(r.name) + '</b>：' + esc(r.text) + '</div>';
    }).join('');
    return '' +
      '<div class="cmt">' +
        '<div class="cmt-ava" style="background:' + avaColor(c.name) + '">' + esc(c.name.slice(0, 1)) + '</div>' +
        '<div class="cmt-body">' +
          '<div class="cmt-head"><b>' + esc(c.name) + '</b><span>' + esc(c.time) + '</span></div>' +
          '<p class="cmt-text">' + esc(c.text) + '</p>' +
          '<button class="cmt-act" data-act="reply-toggle">回复</button>' +
          (replies ? '<div class="cmt-replies">' + replies + '</div>' : '') +
          '<div class="reply-box">' +
            '<input class="cmt-input" data-role="reply" placeholder="回复 @' + esc(c.name) + '">' +
            '<button class="cmt-send" data-act="send-reply" data-name="' + esc(c.name) + '">发送</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function commentsHTML(p){
    var list = (p.comments || []).map(commentHTML).join('');
    return '' +
      '<div class="cmt-wrap">' +
        '<div class="cmt-list">' + (list || '<p class="cmt-empty">还没有评论，来抢个沙发～</p>') + '</div>' +
        '<div class="cmt-editor">' +
          '<input class="cmt-input" data-role="new" placeholder="说点什么…">' +
          '<button class="cmt-send" data-act="send-new">发送</button>' +
        '</div>' +
      '</div>';
  }

  /* ===================== 卡片渲染 ===================== */
  function bodyHTML(p){
    var h = p.paragraphs.map(function(t){ return '<p>' + esc(t) + '</p>'; }).join('');
    if (p.quote) h += '<div class="quote">“' + esc(p.quote) + '”</div>';
    return h;
  }

  function imgHTML(p){
    if (!p.image) return '';
    return '<div class="card-img"><img src="' + esc(p.image.src) + '" alt="配图" loading="lazy">' +
           '<span class="img-tag">' + esc(p.image.tag) + '</span></div>';
  }

  function tagsHTML(p){
    if (!p.tags || !p.tags.length) return '';
    return '<div class="chips">' + p.tags.map(function(t){
      return '<a class="chip ' + (t.c || '') + '" href="#"><span># ' + esc(t.t) + '</span></a>';
    }).join('') + '</div>';
  }

  function footHTML(p){
    return '' +
      '<div class="card-foot">' +
        '<button class="act like" data-act="like" title="点赞">' +
          '<span class="ico">' + ICON.heart + '</span><span>点赞</span><em data-base="' + (p.likes || 0) + '">' + (p.likes || 0) + '</em>' +
        '</button>' +
        '<button class="act" data-act="comment" title="展开评论">' +
          '<span class="ico">' + ICON.cmt + '</span><span>评论</span><em>' + cmtTotal(p) + '</em>' +
        '</button>' +
        '<button class="act" data-act="share" title="复制本页链接">' +
          '<span class="ico">' + ICON.link + '</span><span>转发</span>' +
        '</button>' +
        '<div class="foot-right">' +
          '<button class="act" data-act="fav" title="收藏"><span class="ico">' + ICON.star + '</span></button>' +
        '</div>' +
      '</div>' + commentsHTML(p);
  }

  function cardHTML(p){
    var typeLabel = p.type === 'blog' ? '博客' : '动态';
    var badgeCls = p.type === 'blog' ? 'diary' : 'dyn';

    if (p.type === 'blog'){
      var b = p.dateBlock || { d: '--', m: '', w: '' };
      return '' +
        '<article class="card is-blog reveal" data-type="blog" data-id="' + esc(p.id) + '">' +
          '<div class="blog-grid">' +
            '<div class="date-block">' +
              '<span class="d">' + esc(b.d) + '</span>' +
              '<span class="m">' + esc(b.m) + '</span>' +
              '<span class="w">' + esc(b.w) + '</span>' +
            '</div>' +
            '<div class="blog-main">' +
              '<div class="card-meta">' +
                '<div class="name">' +
                  '<span class="badge ' + badgeCls + '">' + typeLabel + '</span>' +
                  '<span class="time"><span>' + esc(p.time) + '</span><i>·</i><span>' + esc(p.mins || '') + '</span></span>' +
                '</div>' +
              '</div>' +
              '<h2 class="blog-title">' + esc(p.title) + '</h2>' +
              '<div class="card-body">' + bodyHTML(p) + '</div>' +
              imgHTML(p) + tagsHTML(p) + footHTML(p) +
            '</div>' +
          '</div>' +
        '</article>';
    }

    return '' +
      '<article class="card reveal" data-type="dynamic" data-id="' + esc(p.id) + '">' +
        '<div class="card-head">' +
          '<div class="avatar"><img src="' + esc(D.site.avatar) + '" alt="头像"></div>' +
          '<div class="card-meta">' +
            '<div class="name"><strong>' + esc(D.site.name) + '</strong><span class="badge ' + badgeCls + '">' + typeLabel + '</span></div>' +
            '<div class="time"><span>' + esc(p.time) + '</span><i>·</i><span>来自 ' + esc(p.from || '') + '</span></div>' +
          '</div>' +
          '<button class="more" aria-label="更多">' + ICON.more + '</button>' +
        '</div>' +
        '<div class="card-body">' + bodyHTML(p) + '</div>' +
        imgHTML(p) + tagsHTML(p) + footHTML(p) +
      '</article>';
  }

  /* ===================== 列表渲染 + 分页 ===================== */
  var listEl = $('#postList');
  var emptyEl = $('#empty');
  var moreWrap = $('#loadMoreWrap');
  var moreBtn = $('#loadMore');
  var endEl = $('#feedEnd');
  var PAGE_SIZE = D.site.pageSize || 3;

  /* 搜索文本预存到数据上，避免每次输入都读 DOM */
  D.posts.forEach(function(p){
    p._search = [
      p.title || '',
      p.from || '',
      (p.paragraphs || []).join(' '),
      (p.tags || []).map(function(t){ return t.t; }).join(' '),
      (p.comments || []).map(function(c){ return c.text; }).join(' ')
    ].join(' ').toLowerCase();
  });

  /* 本地状态：点赞 / 收藏 / 夜间模式 */
  var liked = store.read('likes', {});
  var faved = store.read('favs', {});
  if (store.read('theme', 'light') === 'dark') document.body.classList.add('dark');

  function applyStates(card){
    var id = card.dataset.id;
    if (liked[id]){
      var lb = card.querySelector('[data-act="like"]');
      if (lb){
        lb.classList.add('liked');
        var le = lb.querySelector('em');
        le.textContent = (parseInt(le.dataset.base, 10) || 0) + 1;
      }
    }
    if (faved[id]){
      var fb = card.querySelector('[data-act="fav"]');
      if (fb) fb.classList.add('liked');
    }
  }

  function revealCards(nodes){
    nodes.forEach(function(el, i){
      el.style.transitionDelay = Math.min(i * 45, 260) + 'ms';
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('in'); });
      });
    });
  }

  var filter = 'dynamic';
  var kw = '';
  var matched = [];    /* 当前筛选命中的文章 */
  var shown = 0;       /* 已渲染条数 */

  function match(p){
    if (p.type !== filter) return false;
    return !kw || p._search.indexOf(kw) > -1;
  }

  function syncMore(){
    var rest = matched.length - shown;
    var hasMore = rest > 0;
    moreWrap.style.display = hasMore ? '' : 'none';
    moreBtn.disabled = !hasMore;
    var label = moreBtn.querySelector('span');
    if (label) label.textContent = hasMore ? '加载更早的记录（还有 ' + rest + ' 条）' : '已经是最早的记录啦';
    /* 到底时给一行收尾，别让列表下方空得发慌 */
    endEl.style.display = (!hasMore && matched.length) ? 'block' : 'none';
    endEl.textContent = '到这里就是全部了 · 共 ' + matched.length + ' 条';
  }

  /* 只追加下一页，不重建已有卡片——已经写下的评论不会被打断 */
  function appendPage(){
    var from = shown;
    shown = Math.min(shown + PAGE_SIZE, matched.length);
    var slice = matched.slice(from, shown);
    if (!slice.length) return;
    var before = listEl.children.length;
    listEl.insertAdjacentHTML('beforeend', slice.map(cardHTML).join(''));
    var nodes = $$('#postList .card').slice(before);
    nodes.forEach(applyStates);
    revealCards(nodes);
  }

  function paint(){
    matched = D.posts.filter(match);
    shown = 0;
    listEl.innerHTML = '';
    appendPage();
    emptyEl.style.display = matched.length ? 'none' : 'block';
    syncMore();
  }

  moreBtn.addEventListener('click', function(){
    appendPage();
    syncMore();
  });

  /* 入场动画：头图（卡片由 revealCards 单独处理） */
  $$('.reveal').filter(function(el){ return !el.closest('.card'); }).forEach(function(el, i){
    el.style.transitionDelay = Math.min(i * 45, 260) + 'ms';
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){ el.classList.add('in'); });
    });
  });

  /* ===================== Tab / 搜索 ===================== */
  var uiTabs = $('#tabs');
  uiTabs.innerHTML = [
    { k: 'dynamic', label: '动态', n: dynCount },
    { k: 'blog', label: '博客', n: blogCount }
  ].map(function(t, i){
    return '<button class="tab' + (i === 0 ? ' on' : '') + '" data-filter="' + t.k + '">' +
           '<span>' + t.label + '</span><em>' + t.n + '</em></button>';
  }).join('');

  var qEl = $('#q');

  function selectFilter(next){
    filter = next;
    $$('.tab', uiTabs).forEach(function(x){ x.classList.toggle('on', x.dataset.filter === next); });
    paint();
  }

  uiTabs.addEventListener('click', function(e){
    var t = e.target.closest('.tab');
    if (!t) return;
    selectFilter(t.dataset.filter);
  });

  qEl.addEventListener('input', function(){
    kw = (qEl.value || '').trim().toLowerCase();
    paint();
  });

  $$('.mainnav a[data-nav]').forEach(function(a){
    a.addEventListener('click', function(){ selectFilter(a.dataset.nav); });
  });

  paint();

  /* ===================== 点赞 / 评论 / 转发 ===================== */
  function copyLink(){
    var url = location.href;
    function done(){ toast('链接已复制，去发给朋友吧'); }
    function fail(){
      try {
        var ta = document.createElement('textarea');
        ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy');
        document.body.removeChild(ta); done();
      } catch (e){
        toast('复制失败，请手动复制地址栏');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done, fail);
    } else {
      fail();
    }
  }

  function updateCmtCount(card){
    var em = card.querySelector('.card-foot [data-act="comment"] em');
    if (!em) return;
    em.textContent = card.querySelectorAll('.cmt').length + card.querySelectorAll('.cmt-reply').length;
  }

  $('#postList').addEventListener('click', function(e){
    /* 标签是 <a href="#">，不拦默认行为会滚回页面顶部 */
    if (e.target.closest('a.chip')){ e.preventDefault(); return; }
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var act = btn.dataset.act;
    var card = btn.closest('.card');

    if (act === 'like'){
      var em = btn.querySelector('em');
      var base = parseInt(em.dataset.base, 10) || 0;
      var on = btn.classList.toggle('liked');
      em.textContent = base + (on ? 1 : 0);
      liked[card.dataset.id] = on;
      store.write('likes', liked);
      if (on){
        em.animate(
          [{ transform: 'translateY(3px)', opacity: .3 }, { transform: 'translateY(0)', opacity: 1 }],
          { duration: 300, easing: 'cubic-bezier(.34,1.56,.64,1)' }
        );
      }
    }

    if (act === 'comment'){
      var wrap = card.querySelector('.cmt-wrap');
      wrap.classList.toggle('open');
      if (wrap.classList.contains('open')){
        var input = wrap.querySelector('[data-role="new"]');
        if (input) input.focus();
        wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    if (act === 'share') copyLink();

    if (act === 'fav'){
      var starred = btn.classList.toggle('liked');
      faved[card.dataset.id] = starred;
      store.write('favs', faved);
      toast(starred ? '已收藏这一条' : '已取消收藏');
    }

    if (act === 'reply-toggle'){
      var box = btn.parentElement.querySelector('.reply-box');
      box.classList.toggle('open');
      if (box.classList.contains('open')) box.querySelector('input').focus();
    }

    if (act === 'send-new'){
      var editor = btn.closest('.cmt-editor');
      var val = editor.querySelector('input').value.trim();
      if (!val){ toast('先写点什么吧'); return; }
      var list = card.querySelector('.cmt-list');
      var blank = list.querySelector('.cmt-empty');
      if (blank) blank.remove();
      var div = document.createElement('div');
      div.className = 'cmt';
      div.innerHTML =
        '<div class="cmt-ava" style="background:' + avaColor(D.site.name) + '">' + esc(D.site.name.slice(0, 1)) + '</div>' +
        '<div class="cmt-body">' +
          '<div class="cmt-head"><b>' + esc(D.site.name) + '（我）</b><span>刚刚</span></div>' +
          '<p class="cmt-text">' + esc(val) + '</p>' +
          '<button class="cmt-act" data-act="reply-toggle">回复</button>' +
          '<div class="reply-box">' +
            '<input class="cmt-input" data-role="reply" placeholder="回复 @' + esc(D.site.name) + '">' +
            '<button class="cmt-send" data-act="send-reply" data-name="' + esc(D.site.name) + '">发送</button>' +
          '</div>' +
        '</div>';
      list.insertBefore(div, list.firstChild);
      editor.querySelector('input').value = '';
      updateCmtCount(card);
      toast('评论已发布');
    }

    if (act === 'send-reply'){
      var box2 = btn.closest('.reply-box');
      var v = box2.querySelector('input').value.trim();
      if (!v){ toast('回复内容不能为空'); return; }
      var cmt = btn.closest('.cmt');
      var replies = cmt.querySelector('.cmt-replies');
      if (!replies){
        replies = document.createElement('div');
        replies.className = 'cmt-replies';
        cmt.querySelector('.cmt-text').after(replies);
      }
      var r = document.createElement('div');
      r.className = 'cmt-reply';
      r.innerHTML = '<b>' + esc(D.site.name) + '</b>：' + esc(v);
      replies.appendChild(r);
      box2.querySelector('input').value = '';
      box2.classList.remove('open');
      updateCmtCount(card);
      toast('回复成功');
    }
  });

  /* 输入框回车提交 */
  $('#postList').addEventListener('keydown', function(e){
    if (e.key !== 'Enter') return;
    var input = e.target.closest('.cmt-input');
    if (!input) return;
    e.preventDefault();
    var btn = input.parentElement.querySelector('button[data-act]');
    if (btn) btn.click();
  });

  /* ===================== Lo-Fi 合成器 ===================== */
  var synth = (function(){
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx = null, master = null, timer = null, running = false;
    var bpm = 74, beat = 60 / bpm, nextTime = 0, step = 0;
    var startedAt = 0, elapsedBefore = 0;
    var chords = [[57,60,64,67],[50,53,57,60],[55,58,62,65],[48,52,55,59]];
    var pent = [0,2,4,7,9,12];
    var CYCLE = 16 * beat;

    function mtof(m){ return 440 * Math.pow(2, (m - 69) / 12); }
    function now(){ return ctx.currentTime; }

    function voice(type, freq, t, dur, peak, cut){
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      var node = o;
      if (cut){
        var f = ctx.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = 0.5;
        o.connect(f); node = f;
      }
      node.connect(g); g.connect(master);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + Math.min(0.35, dur * 0.35));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.05);
    }

    function pad(notes, t, dur){
      notes.forEach(function(n, i){ voice('triangle', mtof(n), t + i * 0.012, dur, 0.042, 1600); });
    }
    function bass(n, t){ voice('sine', mtof(n), t, beat * 1.5, 0.12, 380); }
    function bell(n, t){ voice('sine', mtof(n), t, 0.9, 0.05); }

    function noise(){
      var len = Math.floor(ctx.sampleRate * 2);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.3;
      var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1000;
      var g = ctx.createGain(); g.gain.value = 0.025;
      src.connect(f); f.connect(g); g.connect(master); src.start();
    }

    function schedule(){
      var horizon = now() + 0.45;
      while (nextTime < horizon){
        var bar = Math.floor(step / 8) % 4;
        var pos = step % 8;
        if (pos === 0){
          pad(chords[bar], nextTime, beat * 4 * 0.94);
          bass(chords[bar][0] - 12, nextTime);
        }
        if (pos === 4) bass(chords[bar][0] - 12, nextTime);
        if (pos % 4 === 2 && Math.random() < 0.75){
          var base = chords[bar][0] + 12;
          bell(base + pent[Math.floor(Math.random() * pent.length)], nextTime);
        }
        step++;
        nextTime += beat / 2;
      }
    }

    return {
      ok: !!AC,
      start: function(){
        if (!AC) return false;
        if (!ctx){
          ctx = new AC();
          master = ctx.createGain(); master.gain.value = 0.0001; master.connect(ctx.destination);
          noise();
          nextTime = ctx.currentTime + 0.15;
        }
        if (ctx.state === 'suspended') ctx.resume();
        nextTime = Math.max(nextTime, now() + 0.12);
        master.gain.cancelScheduledValues(now());
        master.gain.setTargetAtTime(0.85, now(), 0.35);
        startedAt = now();
        running = true;
        schedule();
        timer = setInterval(schedule, 150);
        return true;
      },
      stop: function(){
        if (!ctx || !running) return;
        elapsedBefore += now() - startedAt;
        clearInterval(timer); timer = null;
        running = false;
        master.gain.setTargetAtTime(0.0001, now(), 0.15);
      },
      progress: function(){
        if (!running) return 0;
        return ((now() - startedAt) % CYCLE) / CYCLE;
      },
      elapsed: function(){
        return running ? elapsedBefore + (now() - startedAt) : elapsedBefore;
      }
    };
  })();

  /* ===================== 播放器 + 歌单 ===================== */
  (function(){
    var list = D.playlist || [];
    var idx = 0, playing = false, useAudio = false;
    /* 优先用页面里的 <audio> 元素：只有写在 HTML 里的音视频才会被发布流程打包 */
    var audio = document.getElementById('trackAudio') || new Audio();
    audio.loop = true;
    audio.volume = 0.7;

    var btn = $('#playBtn'), stateEl = $('#playState'), barEl = $('#playBar');
    var timeEl = $('#playTime'), titleEl = $('#npTitle');
    var listEl = $('#playlist'), moreEl = $('#plMore');
    var PL_PAGE = D.site.playlistPageSize || 5;   /* 歌单每页条数 */
    var plShown = 0;

    function track(){ return list[idx] || null; }

    function syncMoreBtn(){
      var rest = list.length - plShown;
      moreEl.hidden = rest <= 0;
      var label = moreEl.querySelector('span');
      if (label) label.textContent = '展开更多（还有 ' + rest + ' 首）';
    }

    function syncStat(){
      var stat = $('#plStat');
      if (!stat) return;
      stat.textContent = list.length ? '共 ' + list.length + ' 首' : '还没放歌';
    }

    function renderList(){
      if (!list.length){
        listEl.innerHTML = '<p class="pl-empty">歌单还在整理中</p>';
        moreEl.hidden = true;
        syncStat();
        return;
      }
      plShown = Math.min(plShown || PL_PAGE, list.length);
      listEl.innerHTML = list.slice(0, plShown).map(function(s, i){
        var cur = i === idx;
        var num = (i < 9 ? '0' : '') + (i + 1);
        return '<button class="pl-item' + (cur ? ' on' : '') + (cur && playing ? ' live' : '') +
            '" data-track="' + i + '" style="animation-delay:' + (i * 45) + 'ms">' +
          '<span class="pl-art"><span class="pl-num">' + num + '</span>' +
            '<span class="pl-eq"><b></b><b></b><b></b></span></span>' +
          '<span class="pl-meta"><b>' + esc(s.title) + '</b></span>' +
          '<span class="pl-dur">' + esc(s.duration || '') + '</span>' +
          '<svg class="pl-go" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>' +
        '</button>';
      }).join('');
      syncMoreBtn();
      syncStat();
    }

    moreEl.addEventListener('click', function(){
      plShown = Math.min(plShown + PL_PAGE, list.length);
      renderList();
    });

    function syncTitle(){
      var t = track();
      titleEl.textContent = t ? t.title : '暂无歌曲';
    }

    function markPlaying(){
      playing = true;
      btn.classList.add('playing');
      stateEl.innerHTML = '<i><b></b><b></b><b></b></i>正在播放';
      renderList();
      startTick();
    }

    /* 音频不可用时退回实时合成，别让播放器卡成哑巴 */
    function playSynth(msg){
      if (!synth.ok){ toast('音频加载失败，当前浏览器也不支持音频合成'); return; }
      useAudio = false;
      synth.start();
      markPlaying();
      if (msg) toast(msg);
    }

    function start(){
      var t = track();
      if (!t){ toast('歌单还是空的'); return; }
      if (!t.src){ playSynth(); return; }
      useAudio = true;
      if (audio.getAttribute('src') !== t.src) audio.src = t.src;
      var pr = audio.play();
      markPlaying();
      if (pr && pr.catch){
        pr.catch(function(){
          if (useAudio && playing) playSynth('音频加载失败，已切回合成音色');
        });
      }
    }

    audio.addEventListener('error', function(){
      if (useAudio && playing) playSynth('音频加载失败，已切回合成音色');
    });

    function stop(){
      if (useAudio) audio.pause(); else synth.stop();
      playing = false;
      btn.classList.remove('playing');
      stateEl.textContent = '已暂停 · 点击继续';
      renderList();
      stopTick();
    }

    btn.addEventListener('click', function(){ playing ? stop() : start(); });

    listEl.addEventListener('click', function(e){
      var item = e.target.closest('.pl-item');
      if (!item) return;
      var i = parseInt(item.dataset.track, 10);
      if (i === idx){
        playing ? stop() : start();
        closeDrawer();
        return;
      }
      if (playing && useAudio) audio.pause();
      if (playing) synth.stop();
      idx = i;
      syncTitle();
      playing = false;
      renderList();
      start();
      closeDrawer();
    });

    /* 歌单抽屉：从右往左滑出，点一首就换歌并自动播放 */
    var mask = $('#plMask'), drawer = $('#plDrawer');
    function openDrawer(){
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      mask.classList.add('on');
      document.body.classList.add('drawer-open');
    }
    function closeDrawer(){
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      mask.classList.remove('on');
      document.body.classList.remove('drawer-open');
    }
    $('#plOpen').addEventListener('click', openDrawer);
    $('#plClose').addEventListener('click', closeDrawer);
    mask.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
    });

    var tickTimer = null;
    function tick(){
      var pct = 0, secs = 0;
      if (useAudio){
        var d = audio.duration || 0;
        secs = audio.currentTime || 0;
        pct = d ? (secs / d) * 100 : 0;
      } else {
        pct = synth.progress() * 100;
        secs = synth.elapsed();
      }
      barEl.style.width = Math.min(pct, 100).toFixed(1) + '%';
      timeEl.textContent = mmss(secs);
    }
    function startTick(){ if (!tickTimer) tickTimer = setInterval(tick, 250); }
    function stopTick(){ clearInterval(tickTimer); tickTimer = null; }

    syncTitle();
    renderList();
  })();

  /* ===================== 弹幕 / 樱花 / 主题 / 按钮 ===================== */
  (function(){
    var box = $('#danmaku');
    (D.danmaku || []).forEach(function(txt, i){
      var s = document.createElement('span');
      s.className = 'dm';
      s.textContent = txt;
      s.style.top = (12 + (i % 4) * 24) + 'px';
      s.style.animationDuration = (16 + i * 2.4) + 's';
      s.style.animationDelay = (-i * 3.1) + 's';
      s.style.opacity = (0.55 + (i % 3) * 0.15).toFixed(2);
      box.appendChild(s);
    });
  })();

  (function(){
    var box = $('#petals');
    for (var i = 0; i < 14; i++){
      var p = document.createElement('i');
      p.className = 'petal';
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDuration = (9 + Math.random() * 8).toFixed(1) + 's';
      p.style.animationDelay = (-Math.random() * 12).toFixed(1) + 's';
      var s = (7 + Math.random() * 7).toFixed(1);
      p.style.width = s + 'px';
      p.style.height = s + 'px';
      p.style.opacity = (0.25 + Math.random() * 0.35).toFixed(2);
      box.appendChild(p);
    }
  })();

  $('#themeBtn').addEventListener('click', function(){
    var dark = document.body.classList.toggle('dark');
    store.write('theme', dark ? 'dark' : 'light');
  });

  function toggleFollow(btn, onText, offText){
    return function(){
      var on = btn.dataset.on === '1';
      btn.dataset.on = on ? '0' : '1';
      var span = btn.querySelector('span');
      if (span) span.textContent = on ? onText : offText;
      if (!on) toast('已关注，谢谢喜欢');
    };
  }
  $('#followBtn').addEventListener('click', toggleFollow($('#followBtn'), '关注', '已关注'));
  $('#followBtn').addEventListener('click', function(){ this.style.opacity = this.dataset.on === '1' ? '.82' : '1'; });

  function sayHi(btn){
    var span = btn.querySelector('span');
    var old = span.textContent;
    span.textContent = '已发送 ✿';
    toast('私信已送达（演示）');
    setTimeout(function(){ span.textContent = old; }, 1800);
  }
  $('#msgBtn').addEventListener('click', function(){ sayHi(this); });

})();