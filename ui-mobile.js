/* ============================================================
   ui-mobile.js —— 手机端界面（< 768px）
   依赖 core.js：App.Bank / App.Stats / App.grade
   ============================================================ */
(function () {
  'use strict';
  const { Bank, Stats, grade, escapeHtml } = App;

  const CSS = `
  .m-app{height:100dvh;display:flex;flex-direction:column;background:#fff}
  .m-head{flex:0 0 auto;display:flex;align-items:center;gap:8px;background:#F7F7F7;
    border-bottom:.5px solid #E5E5E5;padding:12px 16px;font-size:16px;font-weight:600}
  .m-head .back{color:#666;font-size:18px;padding:0 6px 0 0}
  .m-head .meta{margin-left:auto;font-size:13px;font-weight:400;color:#999}
  .m-body{flex:1 1 auto;min-height:0;overflow-y:auto;background:#fff}
  .m-nav{flex:0 0 auto;display:flex;background:#F7F7F7;border-top:.5px solid #E5E5E5;
    padding-bottom:env(safe-area-inset-bottom)}
  .m-nav button{flex:1;padding:8px 0 6px;font-size:11px;color:#7A7A7A}
  .m-nav button.on{color:#07C160}
  .m-app.in-session .m-nav{display:none}
  .m-app.in-session .m-composer{display:flex}
  .m-composer{display:none;flex:0 0 auto;align-items:flex-end;gap:8px;
    padding:8px 12px;background:#F7F7F7;border-top:.5px solid #E0E0E0}
  .m-composer textarea{flex:1}
  .m-item{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #F2F2F2}
  .m-item .t{flex:1;font-size:16px}
  .m-item .s{font-size:13px;color:#999;margin-top:2px}
  .m-item .arr{color:#C7C7CC}
  .m-quiz{padding:16px}
  .m-quiz .qtext{margin:10px 0 16px}
  .m-score{display:flex;align-items:center;gap:10px;margin:4px 0 14px}
  .m-score .num{font-size:28px;font-weight:700}
  .m-score .num.ok{color:#07C160}
  .m-score .num.bad{color:#FA5151}
  .m-actions{display:flex;gap:10px;margin-top:16px}
  .m-chap{padding:12px 16px 12px 32px;font-size:15px;border-bottom:1px solid #F5F5F5;color:#333}
  .placeholder{padding:60px 20px;text-align:center;color:#999;font-size:14px;line-height:2}
  `;

  const state = {
    tab: 'quiz',
    screen: 'list',     // list | quiz | result
    quiz: [],
    idx: 0,
    results: [],
    answered: false,
    type: 'all',
    count: 5,
    origOnly: false
  };

  let rootEl = null;

  function sheet(node) { return node; }

  /* ---------- 渲染外壳 ---------- */
  function render() {
    const el = document.createElement('div');
    el.className = 'm-app' + (state.screen === 'quiz' ? ' in-session' : '');

    const head = document.createElement('div');
    head.className = 'm-head';
    if (state.screen === 'quiz') {
      const back = document.createElement('button');
      back.className = 'back';
      back.textContent = '‹';
      back.onclick = exitQuiz;
      head.appendChild(back);
      head.appendChild(document.createTextNode('答题'));
      const meta = document.createElement('span');
      meta.className = 'meta';
      meta.textContent = (state.idx + 1) + ' / ' + state.quiz.length;
      head.appendChild(meta);
    } else if (state.screen === 'result') {
      head.appendChild(document.createTextNode('本轮结束'));
    } else {
      head.appendChild(document.createTextNode(headTitle()));
    }
    el.appendChild(head);

    const body = document.createElement('div');
    body.className = 'm-body';
    if (state.screen === 'list') body.appendChild(renderList());
    else if (state.screen === 'quiz') body.appendChild(renderQuiz());
    else body.appendChild(renderResult());
    el.appendChild(body);

    // 输入条（仅答题）
    const composer = document.createElement('div');
    composer.className = 'm-composer composer';
    if (state.screen === 'quiz' && !state.answered) {
      const ta = document.createElement('textarea');
      ta.id = 'mInput';
      ta.rows = 1;
      ta.placeholder = '输入答案…';
      const btn = document.createElement('button');
      btn.className = 'send-btn';
      btn.textContent = '发送';
      btn.onclick = submit;
      composer.appendChild(ta);
      composer.appendChild(btn);
      el.appendChild(composer);
    }

    el.appendChild(renderNav());

    rootEl.innerHTML = '';
    rootEl.appendChild(el);
    bindKeyboard(el);
    return el;
  }

  function headTitle() {
    return { quiz: '答题', recite: '背题', bank: '题库', stats: '统计' }[state.tab] || '答题';
  }

  function renderNav() {
    const nav = document.createElement('div');
    nav.className = 'm-nav';
    [['quiz', '答题'], ['recite', '背题'], ['bank', '题库'], ['stats', '统计']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      if (state.tab === k) b.className = 'on';
      b.onclick = () => { state.tab = k; state.screen = 'list'; render(); };
      nav.appendChild(b);
    });
    return nav;
  }

  /* ---------- 列表 ---------- */
  function renderList() {
    const wrap = document.createElement('div');
    if (state.tab === 'quiz') {
      Bank.groups().forEach((g) => {
        const ids = g.chapters.map((c) => c.id);
        const total = Bank.pool(ids, { type: state.type, origOnly: state.origOnly }).length;
        const row = document.createElement('div');
        row.className = 'm-item';
        row.innerHTML = '<div class="t">' + escapeHtml(g.name) +
          '<div class="s">' + g.chapters.length + ' 章 · ' + total + ' 题</div></div><div class="arr">›</div>';
        row.onclick = () => startQuiz(ids);
        wrap.appendChild(row);
      });
      const tip = document.createElement('div');
      tip.className = 'placeholder';
      tip.textContent = '点科目直接开始答题\n（设置面板将在下一阶段接入）';
      wrap.appendChild(tip);
    } else {
      wrap.innerHTML = '<div class="placeholder">' + headTitle() + '：下一阶段实现</div>';
    }
    return wrap;
  }

  /* ---------- 答题 ---------- */
  function startQuiz(chapterIds) {
    const pool = Bank.pool(chapterIds, { type: state.type, origOnly: state.origOnly });
    if (!pool.length) { alert('该条件下暂无题目'); return; }
    state.quiz = App.buildQuiz(pool, state.count);
    state.idx = 0;
    state.results = [];
    state.answered = false;
    state.screen = 'quiz';
    render();
    setTimeout(() => { const ta = document.getElementById('mInput'); if (ta) ta.focus(); }, 50);
  }

  function renderQuiz() {
    const q = state.quiz[state.idx];
    const wrap = document.createElement('div');
    wrap.className = 'm-quiz';

    const meta = document.createElement('div');
    meta.className = 'qmeta';
    const ch = Bank.chapterName(q.chapterId);
    meta.innerHTML = '<span class="badge green">' + escapeHtml(q.type || '') + '</span>' +
      (ch.name ? '<span class="badge">' + escapeHtml(ch.name) + '</span>' : '');
    wrap.appendChild(meta);

    const qt = document.createElement('div');
    qt.className = 'qtext';
    qt.textContent = q.question || '';
    wrap.appendChild(qt);

    const answered = state.results[state.idx];
    if (answered) {
      wrap.appendChild(renderScoreBlock(answered, q));
    }
    return wrap;
  }

  function renderScoreBlock(res, q) {
    const box = document.createElement('div');

    const score = document.createElement('div');
    score.className = 'm-score';
    score.innerHTML = '<span class="num ' + (res.pass ? 'ok' : 'bad') + '">' + res.score + '</span>' +
      '<span class="badge ' + (res.pass ? 'green' : '') + '">' + (res.pass ? '达标' : '未达标') + '</span>';
    box.appendChild(score);

    const label = document.createElement('div');
    label.className = 'qmeta';
    label.textContent = '标准答案';
    box.appendChild(label);

    const std = document.createElement('div');
    std.className = 'std-box';
    std.textContent = q.answer || '';
    box.appendChild(std);

    const actions = document.createElement('div');
    actions.className = 'm-actions';
    const next = document.createElement('button');
    next.className = 'btn btn-primary';
    next.textContent = state.idx === state.quiz.length - 1 ? '查看结果' : '下一题';
    next.onclick = nextQuestion;
    actions.appendChild(next);
    box.appendChild(actions);
    return box;
  }

  function submit() {
    const ta = document.getElementById('mInput');
    const val = ta ? ta.value.trim() : '';
    const q = state.quiz[state.idx];
    if (!val) { alert('先写点答案'); return; }
    const res = grade(val, q.answer || '');
    state.results[state.idx] = res;
    Stats.record(q.id, res.score, res.pass);
    state.answered = true;
    render();
  }

  function nextQuestion() {
    if (state.idx < state.quiz.length - 1) {
      state.idx += 1;
      state.answered = !!state.results[state.idx];
      render();
      if (!state.answered) { const ta = document.getElementById('mInput'); if (ta) ta.focus(); }
    } else {
      state.screen = 'result';
      render();
    }
  }

  function exitQuiz() {
    state.screen = 'list';
    state.quiz = [];
    state.results = [];
    render();
  }

  function renderResult() {
    const wrap = document.createElement('div');
    wrap.className = 'm-quiz';
    const avg = state.results.length
      ? Math.round(state.results.reduce((s, r) => s + (r ? r.score : 0), 0) / state.results.length) : 0;
    const pass = state.results.filter((r) => r && r.pass).length;
    wrap.innerHTML = '<div class="m-score"><span class="num ' + (avg >= 50 ? 'ok' : 'bad') + '">' + avg +
      '</span><span class="badge">平均分</span></div>' +
      '<div class="qmeta">答对 ' + pass + ' / ' + state.quiz.length + ' 题</div>';
    const actions = document.createElement('div');
    actions.className = 'm-actions';
    const again = document.createElement('button');
    again.className = 'btn btn-primary';
    again.textContent = '再来一轮';
    again.onclick = () => { state.screen = 'list'; render(); };
    actions.appendChild(again);
    wrap.appendChild(actions);
    return wrap;
  }

  /* ---------- 键盘 ---------- */
  function bindKeyboard(el) {
    const vv = window.visualViewport;
    if (!vv) return;
    const apply = () => {
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      el.style.height = (vv.height ? vv.height : window.innerHeight) + 'px';
      if (kb > 120) {
        el.classList.add('kb');
        const body = el.querySelector('.m-body');
        if (body) body.scrollTop = body.scrollHeight;
      } else {
        el.classList.remove('kb');
      }
    };
    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
  }


  function ensureStyle() {
    if (document.getElementById('ui-mobile-style')) return;
    const s = document.createElement('style');
    s.id = 'ui-mobile-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  window.MobileApp = {
    mount(root) {
      ensureStyle();
      rootEl = root;
      state.tab = 'quiz';
      state.screen = 'list';
      render();
    }
  };
})();
