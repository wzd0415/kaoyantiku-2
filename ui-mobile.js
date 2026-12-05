/* ============================================================
   ui-mobile.js —— 手机端界面（< 768px）
   ============================================================ */
(function () {
  'use strict';
  const { Bank, Stats, Settings, escapeHtml } = App;

  const CSS = `
  /* JS 驱动的按下态：不依赖浏览器 :active */
  .pressed{transform:scale(.96) !important;filter:brightness(.9) !important;transition:transform .06s,filter .06s}
  .m-item.pressed,.m-chap.pressed,.m-nav button.pressed{background:#E8E8E8 !important;transform:none !important;filter:none !important}

  .m-app{height:100dvh;display:flex;flex-direction:column;background:#fff}
  .m-head{flex:0 0 auto;display:flex;align-items:center;gap:8px;background:#F7F7F7;
    border-bottom:.5px solid #E5E5E5;padding:0 16px;font-size:16px;font-weight:600;height:50px}
  .m-head .back{color:#666;font-size:20px;line-height:1;padding:0 6px 0 0;transition:opacity .15s,transform .1s}
  .m-head .back:active{opacity:.45;transform:scale(.92)}
  .m-head .meta{margin-left:auto;font-size:13px;font-weight:400;color:#999}
  .m-timer{font-size:14px;font-weight:400;color:#07C160;font-variant-numeric:tabular-nums;margin-left:10px}
  .m-head .act{margin-left:auto;font-size:14px;font-weight:400;color:#07C160;padding:4px 8px;
    border-radius:6px;transition:background .15s,transform .1s}
  .m-head .act:active{background:#C4E9D4;transform:scale(.96)}
  .m-head .act + .act{margin-left:6px}
  .m-body{flex:1 1 auto;min-height:0;overflow-y:auto;background:#fff;contain:layout paint}
  .m-nav{flex:0 0 auto;display:flex;background:#F7F7F7;border-top:.5px solid #E5E5E5;
    padding-bottom:env(safe-area-inset-bottom);height:56px}
  .m-nav button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
    font-size:11px;color:#7A7A7A;transition:color .15s,background .15s;background:transparent}
  .m-nav button svg{display:block}
  .m-nav .ico{display:flex;align-items:center;justify-content:center;color:#8A8A8A;
    transition:color .18s;--fo:0}
  .m-nav .ico svg{transition:fill-opacity .18s ease}
  .m-nav button.on .ico{color:#07C160;--fo:1}
  .m-nav button.on{color:#07C160;background:transparent}
  .m-nav button:active .ico{color:#6B6B6B}
  .m-nav button.on:active .ico{color:#059a4a}
  .m-nav button.on:active{background:#C4E9D4}
  .m-nav button.on{color:#07C160}
  .m-result-head{display:flex;align-items:baseline;gap:10px;margin:6px 0 14px}
  .m-result-head .num{font-size:40px;font-weight:700}
  .m-result-head .num.ok{color:#07C160}
  .m-result-head .num.bad{color:#FA5151}
  .m-result-head .lbl{font-size:13px;color:#999}
  .m-result-stat{display:flex;gap:18px;font-size:13px;color:#666;padding:0 0 14px;border-bottom:.5px solid #F0F0F0}
  .m-result-stat b{color:#191919}
  .m-result-list{border-bottom:.5px solid #F0F0F0;border-top:.5px solid #F0F0F0}
  .m-result-row{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:.5px solid #F5F5F5;font-size:14px;
    transition:background .15s}
  .m-result-row:active{background:#F2F2F2}
  .m-result-row .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .m-result-row .s{font-weight:600}
  .m-result-row .s.ok{color:#07C160}
  .m-result-row .s.bad{color:#FA5151}
  .std-box.own{background:#DCF0E6;border-left:3px solid #07C160}
  .m-app.in-session .m-nav{display:none}
  .m-app.in-session .m-composer{display:flex}
  .m-composer{display:none;flex:0 0 auto;align-items:flex-end;gap:8px;
    padding:8px 12px;background:#F7F7F7;border-top:.5px solid #E0E0E0}
  .m-composer textarea{flex:1}
  .m-chapgroup{padding:6px 16px;font-size:12px;color:#999;background:#F7F7F7;border-bottom:.5px solid #EDEDED}
  .m-item{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #F2F2F2}
  .m-item:active{background:#EFEFEF}
  .m-item .t{flex:1;min-width:0;font-size:16px}
  .m-item .s{font-size:13px;color:#999;margin-top:2px}
  .m-item .arr{color:#C7C7CC}
  .m-chev{display:inline-flex;align-items:center;justify-content:center;background:transparent;
    width:52px;height:56px;margin:-14px 0 -14px -14px;color:#B2B2B2;
    transition:background .15s,color .2s ease;border-radius:8px}
  .m-chev svg{transition:transform .28s cubic-bezier(.4,0,.2,1);will-change:transform;transform-origin:50% 50%;backface-visibility:hidden}
  .m-chev.open{color:#07C160}
  .m-chev.open svg{transform:rotate(180deg)}
  .m-chaps{}
  .m-chap{display:flex;align-items:center;gap:10px;padding:13px 16px 13px 46px;border-bottom:1px solid #F5F5F5;
    font-size:15px;color:#333}
  .m-chap:active{background:#EFEFEF}
  .m-chap .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .m-chap .n{color:#B2B2B2;font-size:13px}

  .m-pad{padding:16px}
  .m-pad .qtext{margin:10px 0 14px}
  .m-score{display:flex;align-items:center;gap:10px;margin:4px 0 14px}
  .m-score .num{font-size:30px;font-weight:700}
  .m-score .num.ok{color:#07C160}
  .m-score .num.bad{color:#FA5151}
  .m-score .engine{font-size:12px;color:#BBB}
  .m-actions{display:flex;gap:10px;margin-top:16px}
  .m-actions .btn{flex:1;height:46px;font-size:15px;transition:transform .08s,filter .08s,background .15s}
  .m-actions .btn:active{transform:scale(.96);filter:brightness(.9)}
  .m-btn-solo{height:46px;font-size:15px;transition:transform .08s,filter .08s}
  .m-btn-solo:active{transform:scale(.96);filter:brightness(.9)}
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
  .m-filters{display:flex;gap:6px;padding:8px 12px;border-bottom:.5px solid #E5E5E5;flex-wrap:wrap;align-items:center}
  .m-filters select{flex:1 1 40%;min-width:0;padding:7px 6px;border:.5px solid #E5E5E5;border-radius:6px;font-size:13px;background:#fff}
  .m-orig{display:flex;align-items:center;gap:4px;font-size:13px;color:#666;white-space:nowrap}
  .m-vecbar{padding:8px 12px;border-bottom:.5px solid #E5E5E5;background:#FCFCFC}
  .m-vecline{display:flex;justify-content:space-between;font-size:11px;color:#999;margin-bottom:4px}
  .m-vectrack{height:4px;background:#EFEFEF;border-radius:2px;overflow:hidden}
  .m-vecfill{height:100%;background:#07C160;transition:width .3s}
  .m-search input{width:100%;padding:8px 12px;border-radius:6px;border:0;background:#fff;font-size:15px;
    box-shadow:0 0 0 0 transparent;transition:box-shadow .15s}
  .m-search input:focus{outline:none;box-shadow:0 0 0 1px #07C160 inset}
  .m-sec{padding:12px 16px;font-size:13px;color:#999;background:#F7F7F7}
  .m-textarea{width:100%;min-height:260px;padding:12px;border:.5px solid #E5E5E5;border-radius:6px;
    font-size:13px;line-height:1.7;font-family:inherit}
  .m-chips{display:flex;gap:8px;flex-wrap:wrap}
  .m-chip{padding:6px 14px;border-radius:6px;background:#F2F2F2;font-size:14px;color:#333;
    transition:background .15s,color .15s,transform .1s}
  .m-chip:active{transform:scale(.96)}
  .m-chip.on:active{background:#06AD56}
  .m-chip.on{background:#07C160;color:#fff}
  .m-range{width:100%;accent-color:#07C160}
  .m-sheet-mask{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:70}
  .m-sheet{position:fixed;left:0;right:0;bottom:0;background:#fff;border-radius:12px 12px 0 0;
    z-index:71;max-height:80vh;display:flex;flex-direction:column;padding-bottom:env(safe-area-inset-bottom)}
  .m-sheet-h{display:flex;align-items:center;padding:14px 16px;border-bottom:.5px solid #E5E5E5;font-weight:600}
  .m-sheet-h .x{margin-left:auto;color:#999;font-size:18px}
  .m-sheet-b{padding:16px;overflow-y:auto}
  .m-sec2{font-size:12px;color:#07C160;font-weight:600;margin:16px 0 10px;padding-bottom:6px;border-bottom:.5px solid #E5E5E5}
  .m-sec2:first-child{margin-top:0}
  .m-sysrow{display:flex;align-items:center;gap:8px;font-size:14px;color:#333}
  .m-dot{width:7px;height:7px;border-radius:50%;background:#D0D0D0;flex:0 0 auto}
  .m-hint2{font-size:12px;color:#999;margin-top:6px;line-height:1.6}
  `;

  const state = {
    tab: 'quiz', screen: 'list',
    quiz: [], idx: 0, results: [],
    recite: [], rIdx: 0, rShow: false,
    keyword: '', editing: null, busy: false, dataText: '', answers: {}, expanded: null, justOpened: null, resetScroll: false,
    startedAt: 0, elapsed: 0,
    filter: { subject: 'all', chapter: 'all', type: 'all', origOnly: false },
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

  /* ---------------- 弹层 ---------------- */
  function openSheet(title, build) {
    closeSheet();
    const mask = el('div', 'm-sheet-mask');
    mask.onclick = closeSheet;
    const sheet = el('div', 'm-sheet');
    const h = el('div', 'm-sheet-h');
    h.appendChild(document.createTextNode(title));
    const x = el('button', 'x', '✕');
    x.onclick = closeSheet;
    h.appendChild(x);
    const b = el('div', 'm-sheet-b');
    build(b, h);
    sheet.appendChild(h); sheet.appendChild(b);
    document.body.appendChild(mask);
    document.body.appendChild(sheet);
  }

  function closeSheet() {
    document.querySelectorAll('.m-sheet-mask,.m-sheet').forEach((n) => n.remove());
  }

  function openSettings() {
    const s = Settings.data;
    openSheet('设置', (body, head) => {
      body.appendChild(el('div', 'm-sec2', '答题设置'));
      const f1 = el('div', 'm-field');
      const label = el('label');
      label.appendChild(document.createTextNode('本轮题数 '));
      const val = el('b', '', String(s.count));
      label.appendChild(val);
      label.appendChild(document.createTextNode(' 题'));
      const range = document.createElement('input');
      range.type = 'range'; range.min = '1'; range.max = '20'; range.value = s.count; range.className = 'm-range';
      range.oninput = () => { s.count = Number(range.value); val.textContent = s.count; };
      f1.appendChild(label); f1.appendChild(range);
      body.appendChild(f1);

      const f2 = el('div', 'm-field');
      f2.appendChild(el('label', '', '题型'));
      const chips = el('div', 'm-chips');
      [['all', '全部'], ['名词解释', '名词解释'], ['简答题', '简答题'], ['论述题', '论述题']].forEach(([v, t]) => {
        const c = el('button', 'm-chip' + (s.type === v ? ' on' : ''), t);
        c.onclick = () => {
          s.type = v;
          chips.querySelectorAll('.m-chip').forEach((n) => n.classList.remove('on'));
          c.classList.add('on');
        };
        chips.appendChild(c);
      });
      f2.appendChild(chips);
      body.appendChild(f2);

      const f3 = el('div', 'm-field');
      const cbLabel = el('label', 'm-check');
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!s.origOnly;
      cb.onchange = () => { s.origOnly = cb.checked; };
      cbLabel.appendChild(cb);
      cbLabel.appendChild(document.createTextNode('只抽原题'));
      f3.appendChild(cbLabel);
      body.appendChild(f3);


      body.appendChild(el('div', 'm-sec2', '系统设置'));

      // 版本 + 更新
      const vRow = el('div', 'm-field');
      vRow.appendChild(el('label', '', '版本'));
      const vLine = el('div', 'm-sysrow');
      vLine.innerHTML = '<span style="flex:1">' + (App.VERSION || '') + '<br><span style="font-size:12px;color:#999">题库 ' +
        (App.getPackVersion() || '-') + ' · ' + Bank.questions().length + ' 题</span></span>';
      const updBtn = el('button', 'btn', '刷新到最新版');
      updBtn.style.padding = '4px 10px';
      updBtn.style.fontSize = '12px';
      updBtn.onclick = () => {
        updBtn.disabled = true;
        updBtn.textContent = '更新中…';
        setTimeout(() => App.forceUpdate(), 150);
      };
      vLine.appendChild(updBtn);
      vRow.appendChild(vLine);
      body.appendChild(vRow);

      // 判分模型
      const mRow = el('div', 'm-field');
      mRow.appendChild(el('label', '', '判分模型'));
      const mLine = el('div', 'm-sysrow');
      const mDot = el('span', 'm-dot');
      const mText = el('span', '', '');
      const paintM = () => {
        const st = App.Semantic.status;
        mText.textContent = st === 'ready' ? '语义判分已启用（23MB）'
          : st === 'loading' ? '加载中…'
          : st === 'failed' ? '加载失败，已回退字面判分' : '未启动';
        mDot.style.background = st === 'ready' ? '#07C160' : (st === 'failed' ? '#FA5151' : '#D0D0D0');
      };
      paintM();
      App.Semantic.onChange(paintM);
      mLine.appendChild(mDot); mLine.appendChild(mText);
      mRow.appendChild(mLine);
      body.appendChild(mRow);

      // 重排模型
      const rRow = el('div', 'm-field');
      rRow.appendChild(el('label', '', '增强判分（重排模型）'));
      const rLine = el('div', 'm-sysrow');
      const rLabel = el('label', 'm-check');
      const rCb = document.createElement('input');
      rCb.type = 'checkbox'; rCb.checked = s.reranker === true;
      const rDot = el('span', 'm-dot');
      const rState = el('span', '', '');
      const paintR = () => {
        const raw = App.Semantic.rerankStatus;
        const st = String(raw).split(':')[0];
        const pct = String(raw).includes(':') ? String(raw).split(':')[1] : '';
        rState.textContent = st === 'ready' ? '已启用（266MB）'
          : st === 'loading' ? '下载/加载 ' + pct + '%'
          : st === 'failed' ? '加载失败' : '未启用';
        rDot.style.background = st === 'ready' ? '#07C160' : (st === 'failed' ? '#FA5151' : '#D0D0D0');
      };
      if (s.reranker === true && App.Semantic.rerankStatus === 'idle') App.Semantic.initReranker();
      paintR();
      App.Semantic.onRerank(paintR);
      rCb.onchange = () => {
        s.reranker = rCb.checked;
        Settings.save();
        if (rCb.checked) App.Semantic.initReranker();
        paintR();
      };
      rLabel.appendChild(rCb);
      rLabel.appendChild(document.createTextNode('开启'));
      rLine.appendChild(rLabel);
      rLine.appendChild(rDot);
      rLine.appendChild(rState);
      rRow.appendChild(rLine);

      const rHint = el('div', 'm-hint2', '更准，首次需下 266MB；手机上明显变慢。');
      rRow.appendChild(rHint);
      body.appendChild(rRow);

      const ok = el('button', 'btn btn-primary', '完成');
      ok.style.width = '100%';
      ok.onclick = () => { Settings.save(); closeSheet(); render(); };
      body.appendChild(ok);
    });
  }

  /* ---------------- 渲染 ---------------- */

  /** 关掉浏览器的自动填充/密码建议/下一步键 */
  function hardenInputs(root) {
    if (!root) return;
    root.querySelectorAll('input,textarea').forEach(function (n) {
      n.setAttribute('autocomplete', 'off');
      n.setAttribute('autocorrect', 'off');
      n.setAttribute('autocapitalize', 'off');
      n.setAttribute('spellcheck', 'false');
      n.setAttribute('data-form-type', 'other');
      n.setAttribute('data-lpignore', 'true');
      n.setAttribute('data-1p-ignore', 'true');
      n.setAttribute('data-bwignore', 'true');
      if (n.tagName === 'TEXTAREA') {
        if (!n.getAttribute('enterkeyhint')) n.setAttribute('enterkeyhint', 'enter');
      } else if (n.type === 'text' || n.type === 'search') {
        n.setAttribute('inputmode', 'search');
        if (!n.getAttribute('enterkeyhint')) n.setAttribute('enterkeyhint', 'search');
      }
    });
  }

  function ensureSortedM() {
    const isQuiz = state.screen === 'quiz';
    const arr = isQuiz ? state.quiz : state.recite;
    if (!arr || !arr.length || typeof App.sortQuestions !== 'function') return;
    const sig = arr.map((q) => q.id).join(',');
    if (state.sortedSig === sig) return;
    const cur = arr[isQuiz ? state.idx : state.rIdx];
    const curId = cur ? cur.id : null;
    const sorted = App.sortQuestions(arr);
    if (isQuiz) state.quiz = sorted; else state.recite = sorted;
    const ni = curId ? sorted.findIndex((q) => q.id === curId) : -1;
    if (ni >= 0) { if (isQuiz) state.idx = ni; else state.rIdx = ni; }
    state.sortedSig = sig;
  }

  function render() {
    const app = el('div', 'm-app' + (state.screen === 'quiz' ? ' in-session' : ''));
    app.appendChild(renderHead());

    const body = el('div', 'm-body');
    body.appendChild(renderScreen());
    app.appendChild(body);

    if (state.screen === 'quiz' && !state.results[state.idx]) app.appendChild(renderComposer());
    app.appendChild(renderNav());

    const keepTop = state.resetScroll ? 0 : ((rootEl.querySelector('.m-body') || {}).scrollTop || 0);
    state.resetScroll = false;

    ensureSortedM();
    rootEl.innerHTML = '';
    rootEl.appendChild(app);
    if (keepTop) { const nb = app.querySelector('.m-body'); if (nb) nb.scrollTop = keepTop; }
    bindKeyboard(app);
    bindPressFx();
    startTickerM();
    hardenInputs(app);

    // 答题页：自动聚焦（点击进入本身是用户手势，允许弹键盘）
    if (state.screen === 'quiz' && !state.results[state.idx]) {
      const ta = document.getElementById('mInput');
      if (ta) { try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); } }
    }
  }

  function renderHead() {
    const h = el('div', 'm-head');
    const titles = { quiz: '答题', recite: '背题', bank: '题库', stats: '统计' };

    if (state.screen === 'quiz' || state.screen === 'recite') {
      const isQuiz = state.screen === 'quiz';
      const back = el('button', 'back', '‹');
      back.onclick = goBack;
      h.appendChild(back);
      h.appendChild(document.createTextNode(isQuiz ? '答题' : '背题'));
      const arr = isQuiz ? state.quiz : state.recite;
      const idx = isQuiz ? state.idx : state.rIdx;
      const timer = el('span', 'm-timer', '');
      timer.id = 'mTimer';
      if (state.startedAt) {
        const end0 = state.elapsed ? state.startedAt + state.elapsed * 1000 : Date.now();
        const s0 = Math.max(0, Math.floor((end0 - state.startedAt) / 1000));
        timer.textContent = '⏳ ' + String(Math.floor(s0 / 60)).padStart(2, '0') + ':' + String(s0 % 60).padStart(2, '0');
      }
      if (isQuiz) h.appendChild(timer);
      h.appendChild(el('span', 'meta', (idx + 1) + ' / ' + arr.length));
    } else if (state.screen === 'editor') {
      const back = el('button', 'back', '‹');
      back.onclick = goBack;
      h.appendChild(back);
      const isEdit = state.editing && Bank.questions().some((x) => x.id === state.editing.id);
      h.appendChild(document.createTextNode(isEdit ? '编辑题目' : '新增题目'));
    } else if (state.screen === 'data') {
      const back = el('button', 'back', '‹');
      back.onclick = goBack;
      h.appendChild(back);
      h.appendChild(document.createTextNode('导入 / 导出'));
    } else {
      h.appendChild(document.createTextNode(titles[state.tab] || '答题'));
      if (state.tab === 'quiz') {
        const b = el('button', 'act', '⚙ 设置');
        b.onclick = openSettings;
        h.appendChild(b);
      }
      if (state.tab === 'bank') {
        const d = el('button', 'act', '⇅');
        d.onclick = () => { state.screen = 'data'; state.dataText = ''; pushScreen('data'); render(); };
        h.appendChild(d);
        const rsv = el('button', 'act', '↺');
        rsv.title = '恢复默认题库';
        rsv.style.color = '#FA5151';
        rsv.onclick = async () => {
          if (!confirm('用内置题库覆盖当前题库？会清除你新增/修改的内容')) return;
          try {
            const n = await App.restoreDefaultBank();
            state.editing = null; state.keyword = '';
            state.screen = 'list'; state.tab = 'bank';
            render();
            alert('已恢复默认题库：' + n + ' 题');
          } catch (e) { alert('恢复失败：' + (e && e.message ? e.message : e)); }
        };
        h.appendChild(rsv);

        const add = el('button', 'act', '+ 新增');
        add.onclick = () => { state.editing = newQuestion(); state.screen = 'editor'; pushScreen('editor'); render(); };
        h.appendChild(add);
      }
    }
    return h;
  }

  const ICON_PATHS = {
    quiz: '<path d="M3.2 20.8l.9-3.8L16.5 4.6a2 2 0 012.8 0l.2.2a2 2 0 010 2.8L7 20 3.2 20.8z"/>',
    recite: '<path d="M12 5.2C6.6 5.2 2.7 10.4 1.7 11.6a1 1 0 000 1.3C2.7 14.1 6.6 19.3 12 19.3s9.3-5.2 10.3-6.4a1 1 0 000-1.3C21.3 10.4 17.4 5.2 12 5.2zm0 10.6a3.4 3.4 0 110-6.8 3.4 3.4 0 010 6.8z"/>',
    bank: '<path d="M6 3.4h8.2A3.4 3.4 0 0117.6 6.8v13.8H9.4a3.4 3.4 0 01-3.4-3.4V3.4z"/>',
    stats: '<path d="M4.6 10.6h3.1V20H4.6zM10.4 4.2h3.1V20h-3.1zM16.2 12.8h3.1V20h-3.1z"/>'
  };
  function icon(k, size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true" ' +
      'style="fill:currentColor;fill-opacity:var(--fo,0);stroke:currentColor;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round">' +
      ICON_PATHS[k] + '</svg>';
  }

  function renderNav() {
    const nav = el('div', 'm-nav');
    [['quiz', '答题'], ['recite', '背题'], ['bank', '题库'], ['stats', '统计']].forEach(([k, label]) => {
      const b = el('button', state.tab === k ? 'on' : '');
      b.innerHTML = '<span class="ico">' + icon(k, 24) + '</span><span class="lb">' + label + '</span>';
      b.onclick = () => {
        if (k !== state.tab) {
          state.quiz = []; state.results = []; state.idx = 0; state.answers = {};
          state.recite = []; state.rIdx = 0; state.rShow = false;
        }
        state.tab = k; state.screen = 'list'; state.expanded = null; state.resetScroll = true;
        state.keyword = '';        // 切走后搜索词清空
        state.editing = null;
        render();
      };
      nav.appendChild(b);
    });
    return nav;
  }

  function renderScreen() {
    if (state.screen === 'result') return renderResult();
    if (state.screen === 'quiz') return renderQuiz();
    if (state.screen === 'recite') return renderRecite();
    if (state.screen === 'editor') return renderEditor();
    if (state.screen === 'data') return renderData();
    if (state.tab === 'quiz') return renderQuizList();
    if (state.tab === 'recite') return renderReciteList();
    if (state.tab === 'bank') return renderBankList();
    return renderStats();
  }

  /* ---------- 答题 ---------- */
  function renderQuizList() {
    const wrap = el('div');
    renderGroupsInto(wrap, (ids) => startQuiz(ids));
    appendQuickActions(wrap, (list) => startWithList(list));

    if (!Bank.questions().length) wrap.appendChild(el('div', 'placeholder', '题库还是空的\n请等待题库包下载完成，或到「题库」里新增'));
    return wrap;
  }

  function startQuiz(ids) {
    state.expanded = null;
    state.startedAt = Date.now(); state.elapsed = 0;
    const pool = Bank.pool(ids, Settings.data);
    if (!pool.length) { alert('该条件下暂无题目'); return; }
    state.quiz = App.sortQuestions(App.pickFresh(pool, Math.min(Settings.data.count, pool.length)));
    state.idx = 0; state.results = [];
    state.screen = 'quiz';
    pushScreen('quiz');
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
      wrap.appendChild(detailLine(res));
      if (state.answers[state.idx]) {
        wrap.appendChild(el('div', 'qmeta', '你的答案'));
        wrap.appendChild(el('div', 'std-box own', state.answers[state.idx]));
      }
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

  function detailLine(res) {
    const d = el('div', 'grade-detail');
    const parts = [
      '命中要点 ' + Math.round(res.hitRate * 100) + '%',
      '字面覆盖 ' + Math.round(res.literal * 100) + '%'
    ];
    if (typeof res.semantic === 'number') {
      parts.push((res.engine === 'rerank' ? '重排置信 ' : '语义相似 ') + res.semantic.toFixed(2));
    }
    d.textContent = parts.join(' · ');
    d.style.fontSize = '12px';
    d.style.color = '#999';
    d.style.margin = '-6px 0 12px';
    return d;
  }

  function metaLine(q) {
    const m = el('div', 'qmeta');
    m.appendChild(el('span', 'badge green', q.type || ''));
    const ch = Bank.chapterName(q.chapterId);
    if (ch.name) m.appendChild(el('span', 'badge', ch.name));
    if (q.isOriginal) m.appendChild(el('span', 'badge orig', '原题'));
    return m;
  }

  function renderComposer() {
    const c = el('div', 'm-composer composer');
    const ta = document.createElement('textarea');
    ta.id = 'mInput'; ta.rows = 1;
    ta.placeholder = state.busy ? '判分中…' : '输入答案…';
    ta.disabled = state.busy;
    const btn = el('button', 'send-btn', state.busy ? '…' : '发送');
    btn.disabled = state.busy;
    btn.onclick = submitQuiz;
    c.appendChild(ta); c.appendChild(btn);
    return c;
  }

  function logAnswer(q, answer, res) {
    const ch = Bank.chapterName(q.chapterId);
    App.Log.add({
      time: new Date().toLocaleString(),
      question: q.question, type: q.type, chapter: ch.name || '',
      answer: answer, reference: q.answer || '',
      score: res.score, hitRate: res.hitRate, literal: res.literal,
      keyCov: res.keyCov, semantic: res.semantic, engine: res.engine,
      lenRatio: App.plainText(answer).length / Math.max(1, App.plainText(q.answer || '').length),
      ...App.analyzeFeatures(answer, q.question, q.answer, q.type)
    });
  }

  async function submitQuiz() {
    if (state.busy) return;
    const ta = document.getElementById('mInput');
    const val = ta ? ta.value.trim() : '';
    if (!val) { alert('先写点答案'); return; }
    const q = state.quiz[state.idx];
    state.busy = true; render();
    state.answers[state.idx] = val;
    const res = await App.grade(val, q.answer || '', q.type);
    state.results[state.idx] = res;
    Stats.record(q.id, res.score, res.pass);
    logAnswer(q, val, res);
    state.busy = false;
    render();
    const body = document.querySelector('.m-body');
    if (body) body.scrollTop = 0;
  }

  function nextQuestion() {
    if (state.idx < state.quiz.length - 1) { state.idx += 1; render(); }
    else {
      state.elapsed = state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : 0;
      state.screen = 'result';
      render();
    }
  }

  /* ---------- 结果页 ---------- */
  function renderResult() {
    const wrap = el('div', 'm-pad');
    const scores = state.results.map((r) => (r ? r.score : 0));
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const pass = state.results.filter((r) => r && r.pass).length;

    const head = el('div', 'm-result-head');
    head.innerHTML = '<span class="num ' + (avg >= 50 ? 'ok' : 'bad') + '">' + avg + '</span>' +
      '<span class="lbl">平均分</span>';
    wrap.appendChild(head);

    const stat = el('div', 'm-result-stat');
    const usedS = state.elapsed || 0;
    const usedText = String(Math.floor(usedS / 60)).padStart(2, '0') + ':' + String(usedS % 60).padStart(2, '0');
    stat.innerHTML = '<span>达标 <b>' + pass + '</b> / ' + state.quiz.length + '</span>' +
      '<span>最佳 <b>' + (scores.length ? Math.max.apply(null, scores) : 0) + '</b></span>' +
      '<span>最低 <b>' + (scores.length ? Math.min.apply(null, scores) : 0) + '</b></span>' +
      '<span>用时 <b>' + usedText + '</b></span>';
    wrap.appendChild(stat);

    const list = el('div', 'm-result-list');
    state.quiz.forEach((q, i) => {
      const res = state.results[i];
      const row = el('div', 'm-result-row');
      row.innerHTML = '<span class="t">' + (i + 1) + '. ' + escapeHtml(String(q.question || '').slice(0, 20)) +
        '</span><span class="s ' + (res && res.pass ? 'ok' : 'bad') + '">' + (res ? res.score : '-') + '</span>';
      row.onclick = () => { state.idx = i; state.screen = 'quiz'; render(); };
      list.appendChild(row);
    });
    wrap.appendChild(list);

    const actions = el('div', 'm-actions');
    const again = el('button', 'btn btn-primary', '再来一轮');
    again.onclick = () => { state.quiz = []; state.results = []; state.idx = 0; state.answers = {}; state.startedAt = 0; state.elapsed = 0; state.screen = 'list'; render(); };
    const back = el('button', 'btn', '返回科目');
    back.onclick = () => { state.quiz = []; state.results = []; state.idx = 0; state.answers = {}; state.startedAt = 0; state.elapsed = 0; state.screen = 'list'; render(); };
    actions.appendChild(again); actions.appendChild(back);
    wrap.appendChild(actions);
    return wrap;
  }

  /* ---------- 背题 ---------- */
  function renderReciteList() {
    const wrap = el('div');
    renderGroupsInto(wrap, (ids) => startReciteSession(ids), false);
    return wrap;
  }


  /* 轻量高度补间：只改 height，重绘被 contain 限制在列表内 */
  function tweenHeight(node, from, to, dur, done) {
    const start = performance.now();
    node.style.overflow = 'hidden';
    node.style.height = from + 'px';
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);          // ease-out cubic
      node.style.height = (from + (to - from) * e) + 'px';
      if (t < 1) requestAnimationFrame(step);
      else { node.style.height = ''; node.style.overflow = ''; done && done(); }
    }
    requestAnimationFrame(step);
  }

  const chapCountCache = new Map();

  function chapterCount(chapterId) {
    const sig = chapterId + '|' + Settings.data.type + '|' + (Settings.data.origOnly ? 1 : 0);
    if (chapCountCache.has(sig)) return chapCountCache.get(sig);
    const n = Bank.pool([chapterId], Settings.data).length;
    chapCountCache.set(sig, n);
    return n;
  }


  let expandLock = false;

  function buildChapterBoxM(g, onPick) {
    const box = el('div', 'm-chaps');
    let html = '';
    g.chapters.forEach((c) => {
      html += '<div class="m-chap" data-cid="' + escapeHtml(c.id) + '">' +
        '<span class="t">' + escapeHtml(c.name) + '</span>' +
        '<span class="n">' + chapterCount(c.id) + ' 题</span></div>';
    });
    box.innerHTML = html;
    box.onclick = (ev) => {
      const row = ev.target.closest('.m-chap');
      if (!row) return;
      onPick([row.getAttribute('data-cid')]);
    };
    return box;
  }

  function startWithList(list) {
    if (!list.length) { alert('该条件下暂无题目'); return; }
    state.expanded = null;
    state.startedAt = Date.now(); state.elapsed = 0;
    state.quiz = App.sortQuestions(list); state.idx = 0; state.results = []; state.answers = {};
    state.screen = 'quiz'; pushScreen('quiz'); render();
  }

  function appendQuickActions(wrap, onList) {
    if (!Bank.questions().length) return;

    const randRow = el('div', 'm-item');
    randRow.innerHTML = '<span class="m-chev" style="visibility:hidden"></span>' +
      '<div class="t">🎲 随机抽题<div class="s">按当前设置，不限科目</div></div><div class="arr">›</div>';
    randRow.onclick = () => onList(App.pickRandom(Settings.data, Settings.data.count));
    wrap.appendChild(randRow);

    const examRow = el('div', 'm-item');
    examRow.innerHTML = '<span class="m-chev" style="visibility:hidden"></span>' +
      '<div class="t">📝 组卷 10+10+2<div class="s">10 名词解释 + 10 简答 + 2 论述</div></div><div class="arr">›</div>';
    examRow.onclick = () => onList(App.buildExam());
    wrap.appendChild(examRow);
  }

  function startReciteSession(ids) {
    state.expanded = null;
    const pool = Bank.pool(ids, {});
    if (!pool.length) { alert('该科目下暂无题目'); return; }
    state.recite = App.sortQuestions(pool);
    state.rIdx = 0; state.rShow = false;
    state.screen = 'recite';
    pushScreen('recite');
    render();
  }


  function animateExpand(node) {
    if (!node) return;
    const h = node.scrollHeight;
    node.style.height = '0px';
    node.style.overflow = 'hidden';
    node.style.transition = 'none';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        node.style.transition = 'height .24s cubic-bezier(.25,.8,.3,1)';
        node.style.height = h + 'px';
      });
    });
    setTimeout(function () {
      node.style.height = '';
      node.style.overflow = '';
      node.style.transition = '';
    }, 300);
  }

  function renderGroupsInto(wrap, onPick, subjectStarts) {
    Bank.groups().forEach((g) => {
      const ids = g.chapters.map((c) => c.id);
      const total = Bank.pool(ids, Settings.data).length;
      const open = state.expanded === g.key;

      const row = el('div', 'm-item');
      row.innerHTML =
        '<span class="m-chev' + (open ? ' open' : '') + '">' +
        '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '</span>' +
        '<div class="t">' + escapeHtml(g.name) +
        '<div class="s">' + g.chapters.length + ' 章 · ' + total + ' 题</div></div><div class="arr">›</div>';

      row.onclick = (e) => {
        if (e.target.closest('.m-chev')) {
          e.stopPropagation();
          const chev = row.querySelector('.m-chev');
          const next = row.nextElementSibling;
          const wantOpen = !(next && next.classList.contains('m-chaps'));

          // 先清空所有面板，杜绝叠层
          wrap.querySelectorAll('.m-chaps').forEach(function (other) {
            const pcv = other.previousElementSibling && other.previousElementSibling.querySelector('.m-chev');
            if (pcv) pcv.classList.remove('open');
            other.remove();
          });

          if (wantOpen) {
            const nb = buildChapterBoxM(g, onPick);
            row.after(nb);
            chev.classList.add('open');
            state.expanded = g.key;
            const h = nb.scrollHeight || nb.offsetHeight || nb.getBoundingClientRect().height;
            if (h > 0) tweenHeight(nb, 0, h, 280);
          } else {
            state.expanded = null;
          }
          return;
        }
        if (subjectStarts === false) {
          // 背题：科目只展开
          const nxt = row.nextElementSibling;
          if (nxt && nxt.classList.contains('m-chaps')) {
            nxt.remove(); chev.classList.remove('open'); state.expanded = null;
          } else {
            state.expanded = g.key; render();
          }
          return;
        }
        onPick(ids);
      };
      wrap.appendChild(row);

      if (open) {
        const box = el('div', 'm-chaps');
        g.chapters.forEach((c, ci) => {
          const n = Bank.pool([c.id], Settings.data).length;
          const cr = el('div', 'm-chap');
          cr.style.animationDelay = (ci * 18) + 'ms';
          cr.innerHTML = '<span class="t">' + escapeHtml(c.name) + '</span><span class="n">' + n + ' 题</span>';
          cr.onclick = () => onPick([c.id]);
          box.appendChild(cr);
        });
        wrap.appendChild(box);

      }
    });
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
    prev.onclick = () => { if (state.rIdx > 0) { state.rIdx -= 1; state.rShow = false; render(); } };
    const next = el('button', 'btn btn-primary', '下一题');
    next.onclick = () => {
      if (state.rIdx < state.recite.length - 1) { state.rIdx += 1; state.rShow = false; render(); }
      else { state.recite = []; state.screen = 'list'; render(); }
    };
    actions.appendChild(prev); actions.appendChild(next);
    wrap.appendChild(actions);
    return wrap;
  }

  /* ---------- 题库 ---------- */
  function renderBankList() {
    const wrap = el('div');
    const search = el('div', 'm-search');
    const inp = document.createElement('input');
    inp.type = 'search'; inp.name = 'kq-search'; inp.placeholder = '搜索题目或答案…'; inp.value = state.keyword;
    let composingM = false;
    const refocusM = () => { const t = document.querySelector('.m-search input'); if (t) { t.focus(); try { t.setSelectionRange(t.value.length, t.value.length); } catch (e) {} } };
    inp.addEventListener('compositionstart', () => { composingM = true; });
    inp.addEventListener('compositionend', () => { composingM = false; state.keyword = inp.value; render(); refocusM(); });
    inp.oninput = () => {
      state.keyword = inp.value;
      if (composingM) return;
      render();
      refocusM();
    };
    search.appendChild(inp);
    wrap.appendChild(search);

    wrap.appendChild(buildFilterRow());
    wrap.appendChild(buildVecBar());

    const list = bankFiltered();

    wrap.appendChild(el('div', 'm-sec', '共 ' + list.length + ' 题'));
    list.slice(0, 200).forEach((q) => {
      const row = el('div', 'm-item');
      const ch = Bank.chapterName(q.chapterId);
      row.innerHTML = '<div class="t">' + escapeHtml(String(q.question || '').slice(0, 30)) +
        '<div class="s">' + escapeHtml(q.type || '') + (ch.name ? ' · ' + escapeHtml(ch.name) : '') + '</div></div><div class="arr">›</div>';
      row.onclick = () => { state.editing = JSON.parse(JSON.stringify(q)); state.screen = 'editor'; pushScreen('editor'); render(); };
      wrap.appendChild(row);
    });
    if (!list.length) wrap.appendChild(el('div', 'placeholder', '没有符合条件的题目'));
    return wrap;
  }

  function buildFilterRow() {
    const f = state.filter;
    const row = el('div', 'm-filters');
    const mk = (options, value, onChange) => {
      const s = document.createElement('select');
      options.forEach(([v, t]) => {
        const o = document.createElement('option');
        o.value = v; o.textContent = t; o.selected = value === v;
        s.appendChild(o);
      });
      s.onchange = () => onChange(s.value);
      return s;
    };
    const subs = [['all', '全部科目']].concat(Bank.subjects().map((s) => [s.id, s.name]));
    row.appendChild(mk(subs, f.subject, (v) => { f.subject = v; f.chapter = 'all'; render(); }));

    const subj = Bank.subjects().find((s) => s.id === f.subject);
    const chs = [['all', '全部章节']].concat((subj ? subj.chapters : Bank.subjects().flatMap((s) => s.chapters || [])).map((c) => [c.id, c.name]));
    row.appendChild(mk(chs, f.chapter, (v) => { f.chapter = v; render(); }));

    row.appendChild(mk([['all', '全部题型'], ['名词解释', '名词解释'], ['简答题', '简答题'], ['论述题', '论述题']], f.type, (v) => { f.type = v; render(); }));

    const lab = el('label', 'm-orig');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = f.origOnly;
    cb.onchange = () => { f.origOnly = cb.checked; render(); };
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode('只原题'));
    row.appendChild(lab);
    return row;
  }

  function buildVecBar() {
    const p = App.Semantic.progress();
    const wrap = el('div', 'm-vecbar');
    const line = el('div', 'm-vecline');
    const busy = App.Semantic.precomputing;
    line.innerHTML = '<span>要点向量 ' + p.cached + ' / ' + p.total + (busy ? ' · 补齐中…' : '') + '</span><span>' + p.pct + '%</span>';
    wrap.appendChild(line);
    const track = el('div', 'm-vectrack');
    const fill = el('div', 'm-vecfill');
    fill.style.width = p.pct + '%';
    track.appendChild(fill);
    wrap.appendChild(track);
    return wrap;
  }

  function bankFiltered() {
    const f = state.filter;
    const kw = state.keyword.trim().toLowerCase();
    return App.sortQuestions(Bank.questions().filter((q) => {
      if (f.origOnly && !q.isOriginal) return false;
      if (f.subject !== 'all' && q.subjectId !== f.subject) return false;
      if (f.chapter !== 'all' && q.chapterId !== f.chapter) return false;
      if (f.type !== 'all' && q.type !== f.type) return false;
      if (kw) {
        const hay = ((q.question || '') + ' ' + (q.answer || '')).toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    }));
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
    f1.appendChild(qIn); wrap.appendChild(f1);

    const f2 = el('div', 'm-field');
    f2.appendChild(el('label', '', '答案'));
    const aIn = document.createElement('textarea');
    aIn.value = q.answer || '';
    f2.appendChild(aIn); wrap.appendChild(f2);

    const f3 = el('div', 'm-field');
    f3.appendChild(el('label', '', '题型'));
    const tSel = document.createElement('select');
    ['名词解释', '简答题', '论述题'].forEach((v) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = v; o.selected = q.type === v;
      tSel.appendChild(o);
    });
    f3.appendChild(tSel); wrap.appendChild(f3);

    const f4 = el('div', 'm-field');
    f4.appendChild(el('label', '', '章节'));
    const cSel = document.createElement('select');
    Bank.subjects().forEach((s) => (s.chapters || []).forEach((c) => {
      const o = document.createElement('option');
      o.value = s.id + '|' + c.id;
      o.textContent = s.name + ' · ' + c.name;
      o.selected = q.subjectId === s.id && q.chapterId === c.id;
      cSel.appendChild(o);
    }));
    f4.appendChild(cSel); wrap.appendChild(f4);

    const f5 = el('div', 'm-field');
    const label = el('label', 'm-check');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = !!q.isOriginal;
    label.appendChild(cb);
    label.appendChild(document.createTextNode('标记为原题'));
    f5.appendChild(label); wrap.appendChild(f5);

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
      del.onclick = () => { if (confirm('确定删除这道题？')) { Bank.remove(q.id); state.screen = 'list'; state.editing = null; render(); } };
      actions.appendChild(del);
    }
    wrap.appendChild(actions);
    return wrap;
  }

  /* ---------- 导入导出 ---------- */
  function renderData() {
    const wrap = el('div', 'm-pad');
    const ta = document.createElement('textarea');
    ta.className = 'm-textarea';
    ta.placeholder = '粘贴题库文本，或点下面「导出当前题库」看看格式';
    ta.value = state.dataText;
    wrap.appendChild(ta);

    const hint = el('div', 'm-sec',
      '格式：章节：/ 题型：/ 题目：/ 答案：，答案可多行，原题加一行「原题：是」');
    hint.style.padding = '10px 0';
    hint.style.background = 'transparent';
    wrap.appendChild(hint);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.doc,.txt,.html,.htm,.md';
    fileInput.style.display = 'none';
    fileInput.onchange = () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        ta.value = String(reader.result || '');
        const n = App.parseDocText(ta.value).length;
        hint.textContent = '已读取「' + f.name + '」，解析到 ' + n + ' 题';
      };
      reader.readAsText(f, 'utf-8');
    };
    wrap.appendChild(fileInput);
    const pick = el('button', 'btn btn-primary m-btn-solo', '📂 选择文件导入');
    pick.onclick = () => fileInput.click();
    wrap.appendChild(pick);

    const row1 = el('div', 'm-actions');
    const exp = el('button', 'btn', '导出当前题库');
    exp.onclick = () => { ta.value = App.buildDocText(); };
    const dl = el('button', 'btn', '下载 .doc');
    dl.onclick = () => {
      const blob = new Blob([App.buildDocFile()], { type: 'application/msword' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '题库_' + Stats.todayKey() + '.doc';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    };
    row1.appendChild(exp); row1.appendChild(dl);
    wrap.appendChild(row1);

    const row2 = el('div', 'm-actions');
    const add = el('button', 'btn btn-primary', '导入（追加）');
    add.onclick = () => {
      const parsed = App.parseDocText(ta.value);
      if (!parsed.length) { alert('没有解析到题目'); return; }
      const r = App.importQuestions(parsed, 'append');
      alert('新增 ' + r.added + '，更新 ' + r.updated + '，跳过 ' + r.skipped);
      state.screen = 'list'; render();
    };
    const rep = el('button', 'btn', '导入（覆盖）');
    rep.style.color = '#FA5151';
    rep.onclick = () => {
      if (!confirm('覆盖会清空现有题库，确定？')) return;
      const parsed = App.parseDocText(ta.value);
      if (!parsed.length) { alert('没有解析到题目'); return; }
      const r = App.importQuestions(parsed, 'replace');
      alert('导入 ' + r.added + ' 题');
      state.screen = 'list'; render();
    };
    row2.appendChild(rep); row2.appendChild(add);
    wrap.appendChild(row2);
    return wrap;
  }

  /* ---------- 统计 ---------- */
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

    const expLog = el('button', 'btn btn-primary m-btn-solo', '⤓ 导出答题记录（' + App.Log.count() + ' 条）');
    expLog.onclick = () => downloadLog();
    wrap.appendChild(expLog);
    if (App.Log.count()) {
      const clr = el('button', 'btn m-btn-solo', '清空记录');
      clr.style.color = '#FA5151';
      clr.onclick = () => { if (confirm('清空全部答题记录？')) { App.Log.clear(); render(); } };
      wrap.appendChild(clr);
    }

    const reset = el('button', 'btn m-btn-solo', '重置统计');
    reset.style.color = '#FA5151';
    reset.onclick = () => { if (confirm('确定重置全部统计？')) { Stats.reset(); render(); } };
    wrap.appendChild(reset);


    return wrap;
  }

  function downloadLog() {
    const text = App.buildLogText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '答题记录_' + Stats.todayKey() + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
  }

  /* ---------- 键盘 ---------- */
  function startTickerM() {
    if (window.__mobTicker) return;
    window.__mobTicker = setInterval(function () {
      const el = document.getElementById('mTimer');
      if (!el) return;
      if (!state.startedAt) { el.textContent = ''; return; }
      const end = state.elapsed ? state.startedAt + state.elapsed * 1000 : Date.now();
      const s = Math.max(0, Math.floor((end - state.startedAt) / 1000));
      el.textContent = '⏳ ' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 1000);
  }

  function bindPressFx() {
    if (window.__pressFxBound) return;
    window.__pressFxBound = true;

    const SEL = '.btn,.send-btn,.m-item,.m-chap,.m-nav button,.m-head .act,.m-head .back,.m-chip';
    let cur = null;

    const on = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const el = t.closest(SEL);
      if (!el || el.disabled) return;
      if (cur && cur !== el) cur.classList.remove('pressed');
      cur = el;
      el.classList.add('pressed');
    };
    const off = () => {
      if (cur) { cur.classList.remove('pressed'); cur = null; }
    };

    document.addEventListener('touchstart', on, { passive: true });
    document.addEventListener('touchend', () => setTimeout(off, 60), { passive: true });
    document.addEventListener('touchcancel', off, { passive: true });
    document.addEventListener('touchmove', off, { passive: true });   // 滑动即取消 */

    document.addEventListener('mousedown', on);
    document.addEventListener('mouseup', off);
  }

  function bindKeyboard(app) {
    const vv = window.visualViewport;
    if (!vv) return;

    const apply = () => {
      const visible = vv.height || window.innerHeight;
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);

      // 1) 按可视高度重排整体
      app.style.height = visible + 'px';

      // 2) 输入条强制贴到键盘上沿（部分安卓不会自动收缩布局）
      const composer = app.querySelector('.m-composer');
      if (composer) {
        composer.style.transform = kb > 100 ? 'translateY(-' + kb + 'px)' : '';
        composer.style.position = kb > 100 ? 'fixed' : 'static';
        composer.style.left = kb > 100 ? '0' : 'auto';
        composer.style.right = kb > 100 ? '0' : 'auto';
        composer.style.bottom = kb > 100 ? '0' : 'auto';
        composer.style.zIndex = kb > 100 ? '30' : 'auto';
      }

      // 3) 键盘打开时把内容滚到顶部，保证题目可见
      if (kb > 100) {
        const body = app.querySelector('.m-body');
        if (body) setTimeout(() => { body.scrollTop = 0; }, 30);
      }
    };

    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
    document.addEventListener('focusin', (e) => {
      if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) {
        setTimeout(apply, 50); setTimeout(apply, 250); setTimeout(apply, 600);
      }
    });
    document.addEventListener('compositionend', () => setTimeout(apply, 30));
    apply();
  }

  function pushScreen(name) {
    try { history.pushState({ kq: name }, ''); } catch (e) {}
  }

  function backToList() {
    state.expanded = null;
    state.startedAt = 0; state.elapsed = 0;
    state.quiz = []; state.results = []; state.idx = 0; state.answers = {};
    state.recite = []; state.rIdx = 0; state.rShow = false;
    state.editing = null;
    state.screen = 'list';
    render();
  }

  function goBack() {
    // 有压栈记录就走 history.back()，否则直接回列表
    if (history.state && history.state.kq && history.state.kq !== 'list') history.back();
    else backToList();
  }

  window.MobileApp = {
    mount(root) {
      // iOS Safari：没有 touchstart 监听时 :active 不生效
      if (!window.__mobTouchHooked) {
        window.__mobTouchHooked = true;
        document.addEventListener('touchstart', function () {}, { passive: true });
      }
      ensureStyle();
      try { history.replaceState({ kq: 'list' }, ''); } catch (e) {}
      if (!window.__mobPopHooked) {
        window.__mobPopHooked = true;
        window.addEventListener('popstate', function () {
          if (state.screen !== 'list') backToList();
        });
      }
      if (!window.__mobVecPoll) {
        window.__mobVecPoll = setInterval(function () {
          if (!rootEl || state.tab !== 'bank' || state.screen !== 'list') return;
          const p = App.Semantic.progress();
          if (p.cached === window.__mobVecLast) return;
          window.__mobVecLast = p.cached;
          const line = rootEl.querySelector('.m-vecline');
          const fill = rootEl.querySelector('.m-vecfill');
          if (line && fill) {
            line.innerHTML = '<span>要点向量 ' + p.cached + ' / ' + p.total +
              (App.Semantic.precomputing ? ' · 补齐中…' : '') + '</span><span>' + p.pct + '%</span>';
            fill.style.width = p.pct + '%';
          } else {
            render();
          }
        }, 1000);
      }
      if (!window.__mobModelHooked) {
        window.__mobModelHooked = true;
        App.Semantic.onChange(function () { if (window.MobileApp && rootEl) render(); });
      }
      rootEl = root;
      state.tab = 'quiz'; state.screen = 'list';
      render();
    }
  };
})();
