/* ============================================================
   ui-pc.js —— 电脑端界面（≥ 768px）
   三栏：图标栏 64 / 列表 300 / 详情 自适应
   ============================================================ */
(function () {
  'use strict';
  const { Bank, Stats, grade, escapeHtml } = App;

  const CSS = `
  .p-app{display:grid;grid-template-columns:64px 300px minmax(0,1fr);
    height:100dvh;overflow:hidden;background:#fff}
  .p-rail{background:#F7F7F7;border-right:.5px solid #E5E5E5;display:flex;flex-direction:column;
    align-items:center;padding:12px 0;gap:4px}
  .p-rail button{width:48px;padding:10px 0;border-radius:6px;color:#7A7A7A;font-size:11px}
  .p-rail button.on{color:#07C160;background:#F2FBF5}
  .p-list{border-right:.5px solid #E5E5E5;display:flex;flex-direction:column;min-height:0}
  .p-list-head{padding:14px 16px;border-bottom:.5px solid #E5E5E5;font-size:16px;font-weight:600;
    background:#F7F7F7}
  .p-list-body{flex:1;overflow-y:auto}
  .p-item{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #F2F2F2;cursor:pointer}
  .p-item:hover{background:#F9F9F9}
  .p-item.on{background:#F2FBF5}
  .p-item .t{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .p-item .s{font-size:12px;color:#999}
  .p-detail{display:flex;flex-direction:column;min-height:0;min-width:0}
  .p-detail-head{padding:14px 20px;border-bottom:.5px solid #E5E5E5;font-size:16px;font-weight:600;
    background:#F7F7F7;display:flex;align-items:center;gap:10px}
  .p-detail-head .meta{margin-left:auto;font-size:13px;font-weight:400;color:#999}
  .p-detail-body{flex:1;overflow-y:auto;padding:20px 24px}
  .p-detail-foot{flex:0 0 auto;padding:10px 16px;background:#F7F7F7;border-top:.5px solid #E0E0E0;
    display:flex;gap:8px;align-items:flex-end}
  .p-detail-foot textarea{flex:1}
  .p-score{display:flex;align-items:center;gap:10px;margin:6px 0 16px}
  .p-score .num{font-size:32px;font-weight:700}
  .p-score .num.ok{color:#07C160}
  .p-score .num.bad{color:#FA5151}
  .p-empty{margin:auto;color:#999;font-size:14px}
  .p-quiz .qtext{margin:10px 0 16px}
  `;

  const state = {
    tab: 'quiz',
    group: -1,
    quiz: [],
    idx: 0,
    results: [],
    answered: false,
    count: 5,
    type: 'all',
    origOnly: false,
    detail: 'quiz'
  };

  let rootEl = null;

  function render() {
    const el = document.createElement('div');
    el.className = 'p-app';

    el.appendChild(renderRail());
    el.appendChild(renderList());

    const detail = document.createElement('div');
    detail.className = 'p-detail';
    detail.appendChild(renderDetail());
    el.appendChild(detail);

    rootEl.innerHTML = '';
    rootEl.appendChild(el);
  }

  function renderRail() {
    const rail = document.createElement('nav');
    rail.className = 'p-rail';
    [['quiz', '答题'], ['recite', '背题'], ['bank', '题库'], ['stats', '统计']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      if (state.tab === k) b.className = 'on';
      b.onclick = () => { state.tab = k; render(); };
      rail.appendChild(b);
    });
    return rail;
  }

  function renderList() {
    const wrap = document.createElement('div');
    wrap.className = 'p-list';
    const head = document.createElement('div');
    head.className = 'p-list-head';
    head.textContent = { quiz: '答题', recite: '背题', bank: '题库', stats: '统计' }[state.tab];
    wrap.appendChild(head);

    const body = document.createElement('div');
    body.className = 'p-list-body';

    if (state.tab === 'quiz') {
      const groups = Bank.groups();
      groups.forEach((g, i) => {
        const ids = g.chapters.map((c) => c.id);
        const total = Bank.pool(ids, { type: state.type, origOnly: state.origOnly }).length;
        const row = document.createElement('div');
        row.className = 'p-item' + (state.group === i ? ' on' : '');
        row.innerHTML = '<div class="t">' + escapeHtml(g.name) + '<div class="s">' + g.chapters.length +
          ' 章 · ' + total + ' 题</div></div>';
        row.onclick = () => { startQuiz(ids); };
        body.appendChild(row);
      });

      if (state.quiz.length) {
        const sep = document.createElement('div');
        sep.className = 'p-list-head';
        sep.textContent = '本轮题目';
        body.appendChild(sep);
        state.quiz.forEach((q, i) => {
          const row = document.createElement('div');
          row.className = 'p-item' + (state.idx === i ? ' on' : '');
          row.innerHTML = '<div class="t">' + (i + 1) + '. ' + escapeHtml(String(q.question || '').slice(0, 20)) + '</div>';
          row.onclick = () => { state.idx = i; state.answered = !!state.results[i]; render(); };
          body.appendChild(row);
        });
      }
    } else {
      body.innerHTML = '<div class="p-empty" style="padding:40px 16px;text-align:center">下一阶段实现</div>';
    }

    wrap.appendChild(body);
    return wrap;
  }

  function renderDetail() {
    const head = document.createElement('div');
    head.className = 'p-detail-head';
    const body = document.createElement('div');
    body.className = 'p-detail-body';
    const wrap = document.createElement('div');
    wrap.style.display = 'contents';

    if (!state.quiz.length) {
      head.textContent = { quiz: '答题', recite: '背题', bank: '题库', stats: '统计' }[state.tab];
      body.innerHTML = '<div class="p-empty" style="display:flex;height:100%;align-items:center;justify-content:center">从左侧选择一个科目开始</div>';
      wrap.appendChild(head);
      wrap.appendChild(body);
      return wrap;
    }

    const q = state.quiz[state.idx];
    head.innerHTML = '答题<span class="meta">' + (state.idx + 1) + ' / ' + state.quiz.length + '</span>';

    const inner = document.createElement('div');
    inner.className = 'p-quiz';

    const meta = document.createElement('div');
    meta.className = 'qmeta';
    const ch = Bank.chapterName(q.chapterId);
    meta.innerHTML = '<span class="badge green">' + escapeHtml(q.type || '') + '</span>' +
      (ch.name ? '<span class="badge">' + escapeHtml(ch.name) + '</span>' : '');
    inner.appendChild(meta);

    const qt = document.createElement('div');
    qt.className = 'qtext';
    qt.textContent = q.question || '';
    inner.appendChild(qt);

    const res = state.results[state.idx];
    if (res) {
      const score = document.createElement('div');
      score.className = 'p-score';
      score.innerHTML = '<span class="num ' + (res.pass ? 'ok' : 'bad') + '">' + res.score + '</span>' +
        '<span class="badge ' + (res.pass ? 'green' : '') + '">' + (res.pass ? '达标' : '未达标') + '</span>';
      inner.appendChild(score);

      const label = document.createElement('div');
      label.className = 'qmeta';
      label.textContent = '标准答案';
      inner.appendChild(label);

      const std = document.createElement('div');
      std.className = 'std-box';
      std.textContent = q.answer || '';
      inner.appendChild(std);

      const actions = document.createElement('div');
      actions.className = 'p-detail-foot';
      actions.style.background = 'transparent';
      actions.style.borderTop = '0';
      const next = document.createElement('button');
      next.className = 'btn btn-primary';
      next.textContent = state.idx === state.quiz.length - 1 ? '完成本轮' : '下一题';
      next.onclick = () => {
        if (state.idx < state.quiz.length - 1) { state.idx += 1; state.answered = !!state.results[state.idx]; render(); }
        else { state.quiz = []; state.results = []; state.idx = 0; state.answered = false; render(); }
      };
      actions.appendChild(next);
      inner.appendChild(actions);
    }

    body.appendChild(inner);
    wrap.appendChild(head);
    wrap.appendChild(body);

    if (!res) {
      const foot = document.createElement('div');
      foot.className = 'p-detail-foot composer';
      const ta = document.createElement('textarea');
      ta.id = 'pInput';
      ta.rows = 1;
      ta.placeholder = '输入答案…（Ctrl+Enter 提交）';
      ta.onkeydown = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') submit(); };
      const btn = document.createElement('button');
      btn.className = 'send-btn';
      btn.textContent = '发送';
      btn.onclick = submit;
      foot.appendChild(ta);
      foot.appendChild(btn);
      wrap.appendChild(foot);
    }
    return wrap;
  }

  function startQuiz(chapterIds) {
    const pool = Bank.pool(chapterIds, { type: state.type, origOnly: state.origOnly });
    if (!pool.length) { alert('该条件下暂无题目'); return; }
    state.quiz = App.buildQuiz(pool, state.count);
    state.idx = 0;
    state.results = [];
    state.answered = false;
    render();
    setTimeout(() => { const ta = document.getElementById('pInput'); if (ta) ta.focus(); }, 30);
  }

  function submit() {
    const ta = document.getElementById('pInput');
    const val = ta ? ta.value.trim() : '';
    if (!val) { alert('先写点答案'); return; }
    const q = state.quiz[state.idx];
    const res = grade(val, q.answer || '');
    state.results[state.idx] = res;
    Stats.record(q.id, res.score, res.pass);
    state.answered = true;
    render();
  }


  function ensureStyle() {
    if (document.getElementById('ui-pc-style')) return;
    const s = document.createElement('style');
    s.id = 'ui-pc-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  window.PCApp = {
    mount(root) {
      ensureStyle();
      rootEl = root;
      state.tab = 'quiz';
      state.quiz = [];
      state.results = [];
      render();
    }
  };
})();
