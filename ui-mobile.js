/* ============================================================
   ui-mobile.js —— 手机端界面（< 768px）
   ============================================================ */
(function () {
  'use strict';
  const { Bank, Stats, grade, escapeHtml } = App;

  const CSS = `
  .m-app{height:100dvh;display:flex;flex-direction:column;background:#fff}
  .m-head{flex:0 0 auto;display:flex;align-items:center;gap:8px;background:#F7F7F7;
    border-bottom:.5px solid #E5E5E5;padding:12px 16px;font-size:16px;font-weight:600}
  .m-head .back{color:#666;font-size:20px;line-height:1;padding:0 6px 0 0}
  .m-head .meta{margin-left:auto;font-size:13px;font-weight:400;color:#999}
  .m-head .act{margin-left:auto;font-size:14px;font-weight:400;color:#07C160}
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
  .m-item:active{background:#F7F7F7}
  .m-item .t{flex:1;min-width:0;font-size:16px}
  .m-item .s{font-size:13px;color:#999;margin-top:2px}
  .m-item .arr{color:#C7C7CC}
  .m-pad{padding:16px}
  .m-pad .qtext{margin:10px 0 14px}
  .m-score{display:flex;align-items:center;gap:10px;margin:4px 0 14px}
  .m-score .num{font-size:30px;font-weight:700}
  .m-score .num.ok{color:#07C160}
  .m-score .num.bad{color:#FA5151}
  .m-actions{display:flex;gap:10px;margin-top:16px}
  .m-btn-solo{width:100%;margin-top:12px}
  .placeholder{padding:60px 20px;text-align:center;color:#999;font-size:14px;line-height:2}
  .m-field{margin-bottom:14px}
  .m-field label{display:block;font-size:13px;color:#999;margin-bottom:6px}
  .m-field input[type=text],.m-field textarea,.m-field select{
    width:100%;padding:10px 12px;border:.5px solid #E5E5E5;border-radius:6px;
    background:#fff;font-size:15px;line-height:1.6}
  .m-field textarea{min-height:120px;resize:vertical}
  .m-check{display:flex;align-items:center;gap:8px;font-size:15px;color:#333}
  .m-stat-row{display:flex;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #F2F2F2}
  .m-stat-row .k{color:#333}
  .m-stat-row .v{color:#999;font-size:13px}
  .m-search{padding:10px 16px;border-bottom:.5px solid #E5E5E5;background:#F7F7F7}
  .m-search input{width:100%;padding:8px 12px;border-radius:6px;border:0;background:#fff;font-size:15px}
  .m-sec{padding:12px 16px;font-size:13px;color:#999;background:#F7F7F7}
  `;

  const state = {
    tab: 'quiz', screen: 'list',
    quiz: [], idx: 0, results: [], answered: false,
    recite: [], rIdx: 0, rShow: false,
    keyword: '', editing: null
  };

  let rootEl = null;

  function ensureStyle() {
    if (document.getElementById('ui-mobile-style')) return;
    const s = document.createElement('style');
    s.id = 'ui-mobile-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------------- 渲染 ---------------- */
  function render() {
    const app = el('div', 'm-app' + (state.screen === 'quiz' ? ' in-session' : ''));
    app.appendChild(renderHead());

    const body = el('div', 'm-body');
    body.appendChild(renderScreen());
    app.appendChild(body);

    if (state.screen === 'quiz' && !state.results[state.idx]) app.appendChild(renderComposer());
    app.appendChild(renderNav());

    rootEl.innerHTML = '';
    rootEl.appendChild(app);
    bindKeyboard(app);

    const ta = document.getElementById('mInput');
    if (ta && state.screen === 'quiz' && !state.results[state.idx]) {
      setTimeout(() => ta.focus(), 60);
    }
  }

  function renderHead() {
    const h = el('div', 'm-head');
    const titles = { quiz: '答题', recite: '背题', bank: '题库', stats: '统计' };

    if (state.screen === 'quiz') {
      const back = el('button', 'back', '‹');
      back.onclick = () => { state.screen = 'list'; state.quiz = []; state.results = []; render(); };
      h.appendChild(back);
      h.appendChild(document.createTextNode('答题'));
      h.appendChild(el('span', 'meta', (state.idx + 1) + ' / ' + state.quiz.length));
    } else if (state.screen === 'recite') {
      const back = el('button', 'back', '‹');
      back.onclick = () => { state.screen = 'list'; state.recite = []; render(); };
      h.appendChild(back);
      h.appendChild(document.createTextNode('背题'));
      h.appendChild(el('span', 'meta', (state.rIdx + 1) + ' / ' + state.recite.length));
    } else if (state.screen === 'editor') {
      const back = el('button', 'back', '‹');
      back.onclick = () => { state.screen = 'list'; state.editing = null; render(); };
      h.appendChild(back);
      h.appendChild(document.createTextNode(state.editing ? '编辑题目' : '新增题目'));
    } else {
      h.appendChild(document.createTextNode(titles[state.tab] || '答题'));
      if (state.tab === 'bank') {
        const add = el('button', 'act', '+ 新增');
        add.onclick = () => { state.editing = newQuestion(); state.screen = 'editor'; render(); };
        h.appendChild(add);
      }
    }
    return h;
  }

  function renderNav() {
    const nav = el('div', 'm-nav');
    [['quiz', '答题'], ['recite', '背题'], ['bank', '题库'], ['stats', '统计']].forEach(([k, label]) => {
      const b = el('button', state.tab === k ? 'on' : '', label);
      b.onclick = () => { state.tab = k; state.screen = 'list'; render(); };
      nav.appendChild(b);
    });
    return nav;
  }

  function renderScreen() {
    if (state.screen === 'quiz') return renderQuiz();
    if (state.screen === 'recite') return renderRecite();
    if (state.screen === 'editor') return renderEditor();
    if (state.tab === 'quiz') return renderQuizList();
    if (state.tab === 'recite') return renderReciteList();
    if (state.tab === 'bank') return renderBankList();
    return renderStats();
  }

  /* ---------------- 答题 ---------------- */
  function renderQuizList() {
    const wrap = el('div');
    Bank.groups().forEach((g) => {
      const ids = g.chapters.map((c) => c.id);
      const total = Bank.pool(ids, {}).length;
      const row = el('div', 'm-item');
      row.innerHTML = '<div class="t">' + escapeHtml(g.name) +
        '<div class="s">' + g.chapters.length + ' 章 · ' + total + ' 题</div></div><div class="arr">›</div>';
      row.onclick = () => startQuiz(ids);
      wrap.appendChild(row);
    });
    if (!Bank.questions().length) wrap.appendChild(el('div', 'placeholder', '题库还是空的\n请等待题库包下载完成，或到「题库」里新增'));
    return wrap;
  }

  function startQuiz(ids) {
    const pool = Bank.pool(ids, {});
    if (!pool.length) { alert('该条件下暂无题目'); return; }
    state.quiz = App.buildQuiz(pool, 5);
    state.idx = 0; state.results = [];
    state.screen = 'quiz';
    render();
  }

  function renderQuiz() {
    const q = state.quiz[state.idx];
    const wrap = el('div', 'm-pad');
    wrap.appendChild(metaLine(q));
    wrap.appendChild(el('div', 'qtext', q.question || ''));
    const res = state.results[state.idx];
    if (res) {
      const score = el('div', 'm-score');
      score.innerHTML = '<span class="num ' + (res.pass ? 'ok' : 'bad') + '">' + res.score + '</span>' +
        '<span class="badge ' + (res.pass ? 'green' : '') + '">' + (res.pass ? '达标' : '未达标') + '</span>';
      wrap.appendChild(score);
      wrap.appendChild(el('div', 'qmeta', '标准答案'));
      wrap.appendChild(el('div', 'std-box', q.answer || ''));
      const actions = el('div', 'm-actions');
      const next = el('button', 'btn btn-primary', state.idx === state.quiz.length - 1 ? '完成本轮' : '下一题');
      next.onclick = nextQuestion;
      actions.appendChild(next);
      wrap.appendChild(actions);
    }
    return wrap;
  }

  function metaLine(q) {
    const m = el('div', 'qmeta');
    m.appendChild(el('span', 'badge green', q.type || ''));
    const ch = Bank.chapterName(q.chapterId);
    if (ch.name) m.appendChild(el('span', 'badge', ch.name));
    return m;
  }

  function renderComposer() {
    const c = el('div', 'm-composer composer');
    const ta = document.createElement('textarea');
    ta.id = 'mInput'; ta.rows = 1; ta.placeholder = '输入答案…';
    const btn = el('button', 'send-btn', '发送');
    btn.onclick = submitQuiz;
    c.appendChild(ta); c.appendChild(btn);
    return c;
  }

  function submitQuiz() {
    const ta = document.getElementById('mInput');
    const val = ta ? ta.value.trim() : '';
    if (!val) { alert('先写点答案'); return; }
    const q = state.quiz[state.idx];
    const res = grade(val, q.answer || '');
    state.results[state.idx] = res;
    Stats.record(q.id, res.score, res.pass);
    render();
    const body = document.querySelector('.m-body');
    if (body) body.scrollTop = 0;
  }

  function nextQuestion() {
    if (state.idx < state.quiz.length - 1) {
      state.idx += 1;
      render();
    } else {
      const avg = Math.round(state.results.reduce((s, r) => s + (r ? r.score : 0), 0) / state.results.length);
      alert('本轮结束，平均 ' + avg + ' 分');
      state.screen = 'list'; state.quiz = []; state.results = [];
      render();
    }
  }

  /* ---------------- 背题 ---------------- */
  function renderReciteList() {
    const wrap = el('div');
    Bank.groups().forEach((g) => {
      const ids = g.chapters.map((c) => c.id);
      const total = Bank.pool(ids, {}).length;
      const row = el('div', 'm-item');
      row.innerHTML = '<div class="t">' + escapeHtml(g.name) +
        '<div class="s">' + g.chapters.length + ' 章 · ' + total + ' 题</div></div><div class="arr">›</div>';
      row.onclick = () => {
        const pool = Bank.pool(ids, {});
        if (!pool.length) { alert('该条件下暂无题目'); return; }
        state.recite = App.buildQuiz(pool, Math.min(5, pool.length));
        state.rIdx = 0; state.rShow = false;
        state.screen = 'recite';
        render();
      };
      wrap.appendChild(row);
    });
    return wrap;
  }

  function renderRecite() {
    const q = state.recite[state.rIdx];
    const wrap = el('div', 'm-pad');
    wrap.appendChild(metaLine(q));
    wrap.appendChild(el('div', 'qtext', q.question || ''));

    if (state.rShow) {
      wrap.appendChild(el('div', 'qmeta', '标准答案'));
      wrap.appendChild(el('div', 'std-box', q.answer || ''));
      const hide = el('button', 'btn m-btn-solo', '收起答案');
      hide.onclick = () => { state.rShow = false; render(); };
      wrap.appendChild(hide);
    } else {
      const show = el('button', 'btn m-btn-solo', '👁 显示答案');
      show.onclick = () => { state.rShow = true; render(); };
      wrap.appendChild(show);
    }

    const actions = el('div', 'm-actions');
    const prev = el('button', 'btn', '上一题');
    prev.onclick = () => {
      if (state.rIdx > 0) { state.rIdx -= 1; state.rShow = false; render(); }
    };
    const next = el('button', 'btn btn-primary', '下一题');
    next.onclick = () => {
      if (state.rIdx < state.recite.length - 1) { state.rIdx += 1; state.rShow = false; render(); }
      else { state.screen = 'list'; state.recite = []; render(); }
    };
    actions.appendChild(prev); actions.appendChild(next);
    wrap.appendChild(actions);
    return wrap;
  }

  /* ---------------- 题库 ---------------- */
  function renderBankList() {
    const wrap = el('div');
    const search = el('div', 'm-search');
    const inp = document.createElement('input');
    inp.type = 'text'; inp.placeholder = '搜索题目或答案…'; inp.value = state.keyword;
    inp.oninput = () => { state.keyword = inp.value; render(); if (state.keyword) { const t = document.querySelector('.m-search input'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } } };
    search.appendChild(inp);
    wrap.appendChild(search);

    const kw = state.keyword.trim().toLowerCase();
    const list = Bank.questions().filter((q) => !kw ||
      (q.question || '').toLowerCase().includes(kw) || (q.answer || '').toLowerCase().includes(kw));

    wrap.appendChild(el('div', 'm-sec', '共 ' + list.length + ' 题'));
    list.slice(0, 200).forEach((q) => {
      const row = el('div', 'm-item');
      const ch = Bank.chapterName(q.chapterId);
      row.innerHTML = '<div class="t">' + escapeHtml(String(q.question || '').slice(0, 30)) +
        '<div class="s">' + escapeHtml(q.type || '') + (ch.name ? ' · ' + escapeHtml(ch.name) : '') + '</div></div><div class="arr">›</div>';
      row.onclick = () => { state.editing = JSON.parse(JSON.stringify(q)); state.screen = 'editor'; render(); };
      wrap.appendChild(row);
    });
    if (!list.length) wrap.appendChild(el('div', 'placeholder', '没有符合条件的题目'));
    return wrap;
  }

  function newQuestion() {
    const subj = Bank.subjects()[0] || { id: '', chapters: [] };
    const ch = (subj.chapters || [])[0] || { id: '' };
    return {
      id: 'q' + Date.now(), subjectId: subj.id, chapterId: ch.id,
      type: '名词解释', question: '', answer: '', isOriginal: false
    };
  }

  function renderEditor() {
    const q = state.editing;
    const wrap = el('div', 'm-pad');

    const f1 = el('div', 'm-field');
    f1.appendChild(el('label', '', '题目'));
    const qIn = document.createElement('textarea');
    qIn.value = q.question || '';
    f1.appendChild(qIn);
    wrap.appendChild(f1);

    const f2 = el('div', 'm-field');
    f2.appendChild(el('label', '', '答案'));
    const aIn = document.createElement('textarea');
    aIn.value = q.answer || '';
    f2.appendChild(aIn);
    wrap.appendChild(f2);

    const f3 = el('div', 'm-field');
    f3.appendChild(el('label', '', '题型'));
    const tSel = document.createElement('select');
    ['名词解释', '简答题', '论述题'].forEach((v) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = v; o.selected = (q.type === v);
      tSel.appendChild(o);
    });
    f3.appendChild(tSel);
    wrap.appendChild(f3);

    const f4 = el('div', 'm-field');
    f4.appendChild(el('label', '', '章节'));
    const cSel = document.createElement('select');
    Bank.subjects().forEach((s) => {
      (s.chapters || []).forEach((c) => {
        const o = document.createElement('option');
        o.value = s.id + '|' + c.id;
        o.textContent = s.name + ' · ' + c.name;
        o.selected = (q.subjectId === s.id && q.chapterId === c.id);
        cSel.appendChild(o);
      });
    });
    f4.appendChild(cSel);
    wrap.appendChild(f4);

    const f5 = el('div', 'm-field');
    const label = el('label', 'm-check');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = !!q.isOriginal;
    label.appendChild(cb);
    label.appendChild(document.createTextNode('标记为原题'));
    f5.appendChild(label);
    wrap.appendChild(f5);

    const actions = el('div', 'm-actions');
    const save = el('button', 'btn btn-primary', '保存');
    save.onclick = () => {
      const [sid, cid] = cSel.value.split('|');
      Bank.upsert({
        id: q.id, subjectId: sid, chapterId: cid, type: tSel.value,
        question: qIn.value.trim(), answer: aIn.value.trim(), isOriginal: cb.checked
      });
      state.screen = 'list'; state.editing = null; render();
    };
    actions.appendChild(save);

    if (Bank.questions().some((x) => x.id === q.id)) {
      const del = el('button', 'btn', '删除');
      del.style.color = '#FA5151';
      del.onclick = () => {
        if (confirm('确定删除这道题？')) { Bank.remove(q.id); state.screen = 'list'; state.editing = null; render(); }
      };
      actions.appendChild(del);
    }
    wrap.appendChild(actions);
    return wrap;
  }

  /* ---------------- 统计 ---------------- */
  function renderStats() {
    const wrap = el('div');
    wrap.appendChild(el('div', 'm-sec', '每日汇总'));
    const days = Stats.dayList();
    if (!days.length) wrap.appendChild(el('div', 'placeholder', '暂无答题记录'));
    days.forEach((d) => {
      const row = el('div', 'm-stat-row');
      const rate = d.total ? Math.round((d.right / d.total) * 100) : 0;
      row.innerHTML = '<span class="k">' + d.day + '</span><span class="v">' + d.total + ' 次 · 正确率 ' + rate + '%</span>';
      wrap.appendChild(row);
    });

    wrap.appendChild(el('div', 'm-sec', '题目正确率'));
    const qs = Stats.questionList().slice(0, 100);
    if (!qs.length) wrap.appendChild(el('div', 'placeholder', '暂无题目记录'));
    qs.forEach((s) => {
      const q = Bank.questions().find((x) => x.id === s.id);
      if (!q) return;
      const row = el('div', 'm-stat-row');
      const rate = s.total ? Math.round((s.right / s.total) * 100) : 0;
      row.innerHTML = '<span class="k">' + escapeHtml(String(q.question || '').slice(0, 18)) +
        '</span><span class="v">' + s.total + ' 次 · ' + rate + '%</span>';
      wrap.appendChild(row);
    });

    const reset = el('button', 'btn m-btn-solo', '重置统计');
    reset.style.color = '#FA5151';
    reset.onclick = () => { if (confirm('确定重置全部统计？')) { Stats.reset(); render(); } };
    wrap.appendChild(reset);

    const ver = el('div', 'm-sec', (App.VERSION || '') + ' · 共 ' + Bank.questions().length + ' 题');
    ver.style.textAlign = 'center';
    ver.style.paddingTop = '20px';
    ver.style.background = 'transparent';
    ver.style.color = '#bbb';
    wrap.appendChild(ver);
    return wrap;
  }

  /* ---------------- 键盘 ---------------- */
  function bindKeyboard(app) {
    const vv = window.visualViewport;
    if (!vv) return;
    const apply = () => {
      const h = vv.height || window.innerHeight;
      app.style.height = h + 'px';
      const kb = Math.max(0, window.innerHeight - h - vv.offsetTop);
      if (kb > 120) {
        const body = app.querySelector('.m-body');
        if (body) setTimeout(() => { body.scrollTop = body.scrollHeight; }, 30);
      }
    };
    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
    apply();
  }

  window.MobileApp = {
    mount(root) {
      ensureStyle();
      rootEl = root;
      state.tab = 'quiz'; state.screen = 'list';
      render();
    }
  };
})();
