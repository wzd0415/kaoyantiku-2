/* ============================================================
   ui-pc.js —— 电脑端界面（≥ 768px）
   三栏：图标 64 / 列表 300 / 详情自适应
   ============================================================ */
(function () {
  'use strict';
  const { Bank, Stats, grade, escapeHtml } = App;

  const CSS = `
  .p-app{display:grid;grid-template-columns:64px 300px minmax(0,1fr);height:100dvh;overflow:hidden;background:#fff}
  .p-rail{background:#F7F7F7;border-right:.5px solid #E5E5E5;display:flex;flex-direction:column;
    align-items:center;padding:12px 0;gap:4px}
  .p-rail button{width:48px;padding:10px 0;border-radius:6px;color:#7A7A7A;font-size:11px}
  .p-rail button.on{color:#07C160;background:#F2FBF5}
  .p-list{border-right:.5px solid #E5E5E5;display:flex;flex-direction:column;min-height:0}
  .p-list-head{padding:12px 16px;border-bottom:.5px solid #E5E5E5;font-size:15px;font-weight:600;
    background:#F7F7F7;display:flex;align-items:center;gap:8px}
  .p-list-head .act{margin-left:auto;font-size:13px;font-weight:400;color:#07C160}
  .p-list-body{flex:1;overflow-y:auto}
  .p-item{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #F2F2F2;cursor:pointer}
  .p-item:hover{background:#F9F9F9}
  .p-item.on{background:#F2FBF5}
  .p-item .t{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .p-item .s{font-size:12px;color:#999}
  .p-search{padding:10px 12px;border-bottom:.5px solid #E5E5E5}
  .p-search input{width:100%;padding:8px 10px;border:.5px solid #E5E5E5;border-radius:6px;font-size:14px}
  .p-detail{display:flex;flex-direction:column;min-height:0;min-width:0}
  .p-detail-head{padding:12px 20px;border-bottom:.5px solid #E5E5E5;font-size:15px;font-weight:600;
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
  .p-empty{height:100%;display:flex;align-items:center;justify-content:center;color:#999;font-size:14px}
  .p-quiz .qtext{margin:10px 0 16px}
  .p-field{margin-bottom:14px}
  .p-field label{display:block;font-size:13px;color:#999;margin-bottom:6px}
  .p-field input[type=text],.p-field textarea,.p-field select{
    width:100%;padding:9px 11px;border:.5px solid #E5E5E5;border-radius:6px;font-size:14px;line-height:1.6;background:#fff}
  .p-field textarea{min-height:110px;resize:vertical}
  .p-check{display:flex;align-items:center;gap:8px;font-size:14px;color:#333}
  .p-actions{display:flex;gap:10px;margin-top:16px}
  .p-stat-row{display:flex;justify-content:space-between;padding:11px 20px;border-bottom:1px solid #F2F2F2}
  .p-stat-row .k{font-size:14px}
  .p-stat-row .v{font-size:13px;color:#999}
  `;

  const state = {
    tab: 'quiz', quiz: [], idx: 0, results: [],
    recite: [], rIdx: 0, rShow: false,
    keyword: '', editing: null, statsSel: null
  };

  let rootEl = null;

  function ensureStyle() {
    if (document.getElementById('ui-pc-style')) return;
    const s = document.createElement('style');
    s.id = 'ui-pc-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function render() {
    const app = el('div', 'p-app');
    app.appendChild(renderRail());
    app.appendChild(renderList());

    const detail = el('div', 'p-detail');
    detail.appendChild(renderDetail());
    app.appendChild(detail);

    rootEl.innerHTML = '';
    rootEl.appendChild(app);

    const ta = document.getElementById('pInput');
    if (ta && state.tab === 'quiz' && state.quiz.length && !state.results[state.idx]) setTimeout(() => ta.focus(), 30);
  }

  function renderRail() {
    const rail = el('nav', 'p-rail');
    [['quiz', '答题'], ['recite', '背题'], ['bank', '题库'], ['stats', '统计']].forEach(([k, label]) => {
      const b = el('button', state.tab === k ? 'on' : '', label);
      b.onclick = () => {
        if (k !== state.tab) {
          // 离开答题/背题即退出本轮，回到科目列表
          state.quiz = []; state.results = []; state.idx = 0;
          state.recite = []; state.rIdx = 0; state.rShow = false;
        }
        state.tab = k;
        render();
      };
      rail.appendChild(b);
    });
    const ver = el('div', '', App.VERSION || '');
    ver.style.marginTop = 'auto';
    ver.style.fontSize = '10px';
    ver.style.color = '#BBB';
    ver.style.textAlign = 'center';
    ver.style.padding = '0 4px';
    rail.appendChild(ver);
    return rail;
  }

  /* ---------- 中间列表 ---------- */
  function renderList() {
    const wrap = el('div', 'p-list');
    const head = el('div', 'p-list-head');
    const titles = { quiz: '答题', recite: '背题', bank: '题库', stats: '统计' };
    head.appendChild(document.createTextNode(titles[state.tab]));
    if (state.tab === 'bank') {
      const add = el('button', 'act', '+ 新增');
      add.onclick = () => { state.editing = newQuestion(); render(); };
      head.appendChild(add);
    }
    wrap.appendChild(head);

    const body = el('div', 'p-list-body');

    const activeList = state.tab === 'quiz' ? state.quiz : (state.tab === 'recite' ? state.recite : []);

    if ((state.tab === 'quiz' || state.tab === 'recite') && activeList.length) {
      // 答题/背题进行中：只显示本轮题目
      activeList.forEach((q, i) => {
        const cur = state.tab === 'quiz' ? state.idx : state.rIdx;
        const row = el('div', 'p-item' + (i === cur ? ' on' : ''));
        row.innerHTML = '<div class="t">' + (i + 1) + '. ' + escapeHtml(String(q.question || '').slice(0, 18)) + '</div>';
        row.onclick = () => {
          if (state.tab === 'quiz') { state.idx = i; render(); }
          else { state.rIdx = i; state.rShow = false; render(); }
        };
        body.appendChild(row);
      });
      const back = el('div', 'p-item');
      back.style.color = '#07C160';
      back.style.justifyContent = 'center';
      back.textContent = '← 返回科目';
      back.onclick = () => { state.quiz = []; state.results = []; state.idx = 0; state.recite = []; state.rIdx = 0; state.rShow = false; render(); };
      body.appendChild(back);
    } else if (state.tab === 'quiz' || state.tab === 'recite') {
      Bank.groups().forEach((g) => {
        const ids = g.chapters.map((c) => c.id);
        const total = Bank.pool(ids, {}).length;
        const row = el('div', 'p-item');
        row.innerHTML = '<div class="t">' + escapeHtml(g.name) + '<div class="s">' + g.chapters.length +
          ' 章 · ' + total + ' 题</div></div>';
        row.onclick = () => state.tab === 'quiz' ? startQuiz(ids) : startRecite(ids);
        body.appendChild(row);
      });

    } else if (state.tab === 'bank') {
      const search = el('div', 'p-search');
      const inp = document.createElement('input');
      inp.type = 'text'; inp.placeholder = '搜索题目 / 答案…'; inp.value = state.keyword;
      inp.oninput = () => { state.keyword = inp.value; render(); };
      search.appendChild(inp);
      body.appendChild(search);

      const kw = state.keyword.trim().toLowerCase();
      const list = Bank.questions().filter((q) => !kw ||
        (q.question || '').toLowerCase().includes(kw) || (q.answer || '').toLowerCase().includes(kw));
      list.slice(0, 300).forEach((q) => {
        const row = el('div', 'p-item' + (state.editing && state.editing.id === q.id ? ' on' : ''));
        const ch = Bank.chapterName(q.chapterId);
        row.innerHTML = '<div class="t">' + escapeHtml(String(q.question || '').slice(0, 18)) +
          '<div class="s">' + escapeHtml(q.type || '') + (ch.name ? ' · ' + escapeHtml(ch.name) : '') + '</div></div>';
        row.onclick = () => { state.editing = JSON.parse(JSON.stringify(q)); render(); };
        body.appendChild(row);
      });
      if (!list.length) body.appendChild(el('div', 'p-empty', '没有符合条件的题目'));
    } else {
      const days = Stats.dayList();
      if (!days.length) body.appendChild(el('div', 'p-empty', '暂无答题记录'));
      days.forEach((d) => {
        const row = el('div', 'p-item' + (state.statsSel === d.day ? ' on' : ''));
        const rate = d.total ? Math.round((d.right / d.total) * 100) : 0;
        row.innerHTML = '<div class="t">' + d.day + '<div class="s">' + d.total + ' 次 · ' + rate + '%</div></div>';
        row.onclick = () => { state.statsSel = d.day; render(); };
        body.appendChild(row);
      });
    }

    wrap.appendChild(body);
    return wrap;
  }

  /* ---------- 右侧详情 ---------- */
  function renderDetail() {
    const head = el('div', 'p-detail-head');
    const body = el('div', 'p-detail-body');
    const wrap = document.createDocumentFragment();

    if (state.tab === 'quiz') {
      if (!state.quiz.length) {
        head.textContent = '答题';
        body.appendChild(el('div', 'p-empty', '从左侧选择一个科目开始'));
        wrap.appendChild(head); wrap.appendChild(body);
        return wrap;
      }
      const q = state.quiz[state.idx];
      head.innerHTML = '答题<span class="meta">' + (state.idx + 1) + ' / ' + state.quiz.length + '</span>';
      const inner = el('div', 'p-quiz');
      inner.appendChild(metaLine(q));
      inner.appendChild(el('div', 'qtext', q.question || ''));
      const res = state.results[state.idx];
      if (res) {
        const score = el('div', 'p-score');
        score.innerHTML = '<span class="num ' + (res.pass ? 'ok' : 'bad') + '">' + res.score + '</span>' +
          '<span class="badge ' + (res.pass ? 'green' : '') + '">' + (res.pass ? '达标' : '未达标') + '</span>';
        inner.appendChild(score);
        inner.appendChild(el('div', 'qmeta', '标准答案'));
        inner.appendChild(el('div', 'std-box', q.answer || ''));
        const actions = el('div', 'p-actions');
        const next = el('button', 'btn btn-primary', state.idx === state.quiz.length - 1 ? '完成本轮' : '下一题');
        next.onclick = () => {
          if (state.idx < state.quiz.length - 1) { state.idx += 1; render(); }
          else { state.quiz = []; state.results = []; state.idx = 0; render(); }
        };
        actions.appendChild(next);
        inner.appendChild(actions);
      }
      body.appendChild(inner);
      wrap.appendChild(head); wrap.appendChild(body);

      if (!res) {
        const foot = el('div', 'p-detail-foot composer');
        const ta = document.createElement('textarea');
        ta.id = 'pInput'; ta.rows = 1; ta.placeholder = '输入答案…（Ctrl+Enter 提交）';
        ta.onkeydown = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') submitQuiz(); };
        const btn = el('button', 'send-btn', '发送');
        btn.onclick = submitQuiz;
        foot.appendChild(ta); foot.appendChild(btn);
        wrap.appendChild(foot);
      }
      return wrap;
    }

    if (state.tab === 'recite') {
      if (!state.recite.length) {
        head.textContent = '背题';
        body.appendChild(el('div', 'p-empty', '从左侧选择一个科目开始背题'));
        wrap.appendChild(head); wrap.appendChild(body);
        return wrap;
      }
      const q = state.recite[state.rIdx];
      head.innerHTML = '背题<span class="meta">' + (state.rIdx + 1) + ' / ' + state.recite.length + '</span>';
      const inner = el('div', 'p-quiz');
      inner.appendChild(metaLine(q));
      inner.appendChild(el('div', 'qtext', q.question || ''));
      if (state.rShow) {
        inner.appendChild(el('div', 'qmeta', '标准答案'));
        inner.appendChild(el('div', 'std-box', q.answer || ''));
      }
      const actions = el('div', 'p-actions');
      const toggle = el('button', 'btn', state.rShow ? '收起答案' : '👁 显示答案');
      toggle.onclick = () => { state.rShow = !state.rShow; render(); };
      const prev = el('button', 'btn', '上一题');
      prev.onclick = () => { if (state.rIdx > 0) { state.rIdx -= 1; state.rShow = false; render(); } };
      const next = el('button', 'btn btn-primary', '下一题');
      next.onclick = () => {
        if (state.rIdx < state.recite.length - 1) { state.rIdx += 1; state.rShow = false; render(); }
        else { state.recite = []; render(); }
      };
      actions.appendChild(toggle); actions.appendChild(prev); actions.appendChild(next);
      inner.appendChild(actions);
      body.appendChild(inner);
      wrap.appendChild(head); wrap.appendChild(body);
      return wrap;
    }

    if (state.tab === 'bank') {
      const q = state.editing;
      if (!q) {
        head.textContent = '题库';
        body.appendChild(el('div', 'p-empty', '从左侧选择一道题，或点「+ 新增」'));
        wrap.appendChild(head); wrap.appendChild(body);
        return wrap;
      }
      head.textContent = Bank.questions().some((x) => x.id === q.id) ? '编辑题目' : '新增题目';

      const f1 = el('div', 'p-field');
      f1.appendChild(el('label', '', '题目'));
      const qIn = document.createElement('textarea');
      qIn.value = q.question || '';
      f1.appendChild(qIn); body.appendChild(f1);

      const f2 = el('div', 'p-field');
      f2.appendChild(el('label', '', '答案'));
      const aIn = document.createElement('textarea');
      aIn.value = q.answer || '';
      f2.appendChild(aIn); body.appendChild(f2);

      const f3 = el('div', 'p-field');
      f3.appendChild(el('label', '', '题型'));
      const tSel = document.createElement('select');
      ['名词解释', '简答题', '论述题'].forEach((v) => {
        const o = document.createElement('option');
        o.value = v; o.textContent = v; o.selected = q.type === v;
        tSel.appendChild(o);
      });
      f3.appendChild(tSel); body.appendChild(f3);

      const f4 = el('div', 'p-field');
      f4.appendChild(el('label', '', '章节'));
      const cSel = document.createElement('select');
      Bank.subjects().forEach((s) => (s.chapters || []).forEach((c) => {
        const o = document.createElement('option');
        o.value = s.id + '|' + c.id;
        o.textContent = s.name + ' · ' + c.name;
        o.selected = q.subjectId === s.id && q.chapterId === c.id;
        cSel.appendChild(o);
      }));
      f4.appendChild(cSel); body.appendChild(f4);

      const f5 = el('div', 'p-field');
      const label = el('label', 'p-check');
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!q.isOriginal;
      label.appendChild(cb);
      label.appendChild(document.createTextNode('标记为原题'));
      f5.appendChild(label); body.appendChild(f5);

      const actions = el('div', 'p-actions');
      const save = el('button', 'btn btn-primary', '保存');
      save.onclick = () => {
        const [sid, cid] = cSel.value.split('|');
        Bank.upsert({
          id: q.id, subjectId: sid, chapterId: cid, type: tSel.value,
          question: qIn.value.trim(), answer: aIn.value.trim(), isOriginal: cb.checked
        });
        state.editing = null; render();
      };
      actions.appendChild(save);
      if (Bank.questions().some((x) => x.id === q.id)) {
        const del = el('button', 'btn', '删除');
        del.style.color = '#FA5151';
        del.onclick = () => { if (confirm('确定删除？')) { Bank.remove(q.id); state.editing = null; render(); } };
        actions.appendChild(del);
      }
      body.appendChild(actions);

      wrap.appendChild(head); wrap.appendChild(body);
      return wrap;
    }

    // 统计
    head.textContent = state.statsSel ? '明细 · ' + state.statsSel : '答题统计';
    if (!state.statsSel) {
      body.appendChild(el('div', 'p-empty', '从左侧选择日期查看当日明细'));
    } else {
      const qs = Stats.questionList().slice(0, 200);
      if (!qs.length) body.appendChild(el('div', 'p-empty', '暂无题目记录'));
      qs.forEach((s) => {
        const q = Bank.questions().find((x) => x.id === s.id);
        if (!q) return;
        const row = el('div', 'p-stat-row');
        const rate = s.total ? Math.round((s.right / s.total) * 100) : 0;
        row.innerHTML = '<span class="k">' + escapeHtml(String(q.question || '').slice(0, 22)) +
          '</span><span class="v">' + s.total + ' 次 · ' + rate + '%</span>';
        body.appendChild(row);
      });
      const reset = el('button', 'btn', '重置全部统计');
      reset.style.color = '#FA5151';
      reset.style.marginTop = '16px';
      reset.onclick = () => { if (confirm('确定重置全部统计？')) { Stats.reset(); render(); } };
      body.appendChild(reset);
      const ver = el('div', 'p-stat-row');
      ver.style.color = '#BBB';
      ver.style.fontSize = '12px';
      ver.style.border = '0';
      ver.textContent = (App.VERSION || '') + ' · 共 ' + Bank.questions().length + ' 题';
      body.appendChild(ver);
    }
    wrap.appendChild(head); wrap.appendChild(body);
    return wrap;
  }

  function metaLine(q) {
    const m = el('div', 'qmeta');
    m.appendChild(el('span', 'badge green', q.type || ''));
    const ch = Bank.chapterName(q.chapterId);
    if (ch.name) m.appendChild(el('span', 'badge', ch.name));
    return m;
  }

  function startQuiz(ids) {
    const pool = Bank.pool(ids, {});
    if (!pool.length) { alert('该条件下暂无题目'); return; }
    state.quiz = App.buildQuiz(pool, 5);
    state.idx = 0; state.results = [];
    render();
  }

  function startRecite(ids) {
    const pool = Bank.pool(ids, {});
    if (!pool.length) { alert('该条件下暂无题目'); return; }
    state.recite = App.buildQuiz(pool, Math.min(5, pool.length));
    state.rIdx = 0; state.rShow = false;
    render();
  }

  function submitQuiz() {
    const ta = document.getElementById('pInput');
    const val = ta ? ta.value.trim() : '';
    if (!val) { alert('先写点答案'); return; }
    const q = state.quiz[state.idx];
    const res = grade(val, q.answer || '');
    state.results[state.idx] = res;
    Stats.record(q.id, res.score, res.pass);
    render();
  }

  function newQuestion() {
    const subj = Bank.subjects()[0] || { id: '', chapters: [] };
    const ch = (subj.chapters || [])[0] || { id: '' };
    return {
      id: 'q' + Date.now(), subjectId: subj.id, chapterId: ch.id,
      type: '名词解释', question: '', answer: '', isOriginal: false
    };
  }

  window.PCApp = {
    mount(root) {
      ensureStyle();
      rootEl = root;
      state.tab = 'quiz';
      state.quiz = []; state.results = []; state.idx = 0;
      state.recite = []; state.rIdx = 0; state.rShow = false;
      state.editing = null; state.keyword = ''; state.statsSel = null;
      render();
    }
  };
})();
