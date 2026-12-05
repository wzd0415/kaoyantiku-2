/* ============================================================
   ui-pc.js —— 电脑端界面（≥ 768px）
   ============================================================ */
(function () {
  'use strict';
  const { Bank, Stats, Settings, escapeHtml } = App;

  const CSS = `
  .pressed{background:#EFEFEF !important}
  .pressed.p-submit{background:#059a4a !important}
  .pressed.btn,.pressed.send-btn{transform:scale(.96) !important;filter:brightness(.9) !important}

  .p-app{display:grid;grid-template-columns:64px 300px minmax(0,1fr);height:100dvh;overflow:hidden;background:#fff}
  .p-rail{background:#F7F7F7;border-right:.5px solid #E5E5E5;display:flex;flex-direction:column;
    align-items:center;padding:14px 0;gap:clamp(28px, 8.2vh, 92px);overflow-y:auto}
  .p-rail button{width:52px;padding:8px 0 6px;border-radius:8px;color:#7A7A7A;font-size:11px;line-height:1.3;
    display:flex;flex-direction:column;align-items:center;gap:3px}
  .p-rail button svg{display:block}
  .p-rail button{transition:background .15s,color .15s}
  .p-rail button:hover{background:#EFEFEF}
  .p-rail button.on{color:#07C160;background:transparent;font-weight:600}
  .p-rail .ico{display:flex;align-items:center;justify-content:center;color:#8A8A8A;
    transition:color .18s;--fo:0}
  .p-rail .ico svg{transition:fill-opacity .18s ease}
  .p-rail button.on .ico{color:#07C160;--fo:1}
  .p-rail .lb{font-size:11px}
  .p-rail .p-upd{width:52px;font-size:10px;color:#07C160;padding:6px 0;border-radius:6px;
    transition:background .15s,transform .1s,opacity .15s;user-select:none}
  .p-rail .p-upd:hover{background:#C4E9D4}
  .p-rail .p-upd:active{transform:scale(.94);background:#B4E2C9}
  .p-rail .p-upd.busy{color:#06AD56;opacity:.85;cursor:default}
  .p-rail .p-upd:disabled{cursor:default}
  .p-list{border-right:.5px solid #E5E5E5;display:flex;flex-direction:column;min-height:0;height:100%}
  .p-list-head{padding:10px 12px;border-bottom:.5px solid #E5E5E5;font-size:15px;font-weight:600;
    background:#F7F7F7;display:flex;align-items:center;gap:6px}
  .p-list-head .act{margin-left:auto;font-size:12px;font-weight:400;color:#07C160;padding:4px 6px}
  .p-list-head .act.gray{color:#666}
  .p-list-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scroll-behavior:auto}
  .p-statfoot{flex:0 0 auto;display:flex;gap:8px;padding:10px 12px;background:#F7F7F7;border-top:.5px solid #E5E5E5}
  .p-submit{flex:0 0 auto;display:flex;align-items:center;justify-content:center;height:46px;
    background:#07C160;color:#fff;font-size:15px;font-weight:600;cursor:pointer;
    border-bottom:1px solid #E5E5E5;transition:background .15s,transform .1s;user-select:none}
  .p-submit:hover{background:#06AD56}
  .p-submit:active{background:#059a4a;transform:scale(.995)}
  .p-submit.busy{background:#74C596;cursor:default}
  .p-submit.gray{background:#F2F2F2;color:#333;border-top:.5px solid #E5E5E5}
  .p-submit.gray:hover{background:#EAEAEA}
  .p-submit.gray:active{background:#E2E2E2;transform:scale(.995)}
  .pressed.p-submit.gray{background:#E2E2E2 !important;transform:none !important}

  .p-item{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #F2F2F2;cursor:pointer}
  .p-item:hover{background:#F5F5F5}
  .p-chapgroup{padding:6px 16px;font-size:11px;color:#999;background:#F7F7F7;border-bottom:.5px solid #EDEDED;
    position:sticky;top:0;z-index:1}
  .p-item.on{background:#07C160;color:#fff;border-radius:0}
  .p-item.on .s{color:rgba(255,255,255,.82)}
  .p-item.on:hover{background:#06AD56}
  .p-item.on .p-chev{color:#fff}
  .p-item .t{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .p-item .s{font-size:12px;color:#999}
  .p-chev{display:inline-flex;align-items:center;justify-content:center;
    width:34px;height:34px;margin:-8px 0 -8px -8px;border-radius:8px;color:#B2B2B2;transition:color .2s ease}
  .p-chev svg{transition:transform .28s cubic-bezier(.4,0,.2,1);will-change:transform;transform-origin:50% 50%;backface-visibility:hidden}
  .p-chev.open{color:#07C160}
  .p-chev.open svg{transform:rotate(180deg)}
  .p-chaps{}
  .p-chap{display:flex;align-items:center;gap:10px;padding:10px 16px 10px 42px;border-bottom:1px solid #F5F5F5;
    font-size:13px;color:#444;cursor:pointer}
  .p-chap:hover{background:#F5F5F5}
  .p-chap .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .p-chap .n{color:#B2B2B2;font-size:12px}
  .p-search{padding:8px 12px;border-bottom:.5px solid #E5E5E5}
  .p-filters{display:flex;gap:6px;padding:8px 10px;border-bottom:.5px solid #E5E5E5;flex-wrap:wrap;align-items:center;background:#FCFCFC}
  .p-filters select{flex:1 1 30%;min-width:0;padding:6px 6px;border:.5px solid #E5E5E5;border-radius:6px;font-size:12px;background:#fff}
  .p-orig{display:flex;align-items:center;gap:4px;font-size:12px;color:#666;white-space:nowrap}
  .p-vecbar{padding:8px 12px;border-bottom:.5px solid #E5E5E5;background:#FCFCFC}
  .p-vecline{display:flex;justify-content:space-between;font-size:11px;color:#999;margin-bottom:4px}
  .p-vectrack{height:4px;background:#EFEFEF;border-radius:2px;overflow:hidden}
  .p-vecfill{height:100%;background:#07C160;transition:width .3s}
  .p-search input{width:100%;padding:7px 10px;border:.5px solid #E5E5E5;border-radius:6px;font-size:13px}
  .p-detail{display:flex;flex-direction:column;min-height:0;min-width:0}
  .p-detail-head{padding:12px 20px;border-bottom:.5px solid #E5E5E5;font-size:15px;font-weight:600;
    background:#F7F7F7;display:flex;align-items:center;gap:10px}
  .p-detail-head .meta{margin-left:auto;font-size:13px;font-weight:400;color:#999}
  .p-detail-body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:18px 24px}

  .p-detail-foot{flex:0 0 auto;padding:10px 16px;background:#F7F7F7;border-top:.5px solid #E0E0E0;
    display:flex;gap:8px;align-items:flex-end}
  .p-detail-foot textarea{flex:1;min-height:114px;max-height:320px;line-height:1.7;padding:10px 12px;font-size:15px}
  .p-score{display:flex;align-items:center;gap:10px;margin:6px 0 16px}
  .p-score .num{font-size:32px;font-weight:700}
  .p-score .num.ok{color:#07C160}
  .p-score .num.bad{color:#FA5151}
  .p-score .engine{font-size:12px;color:#BBB}
  .p-empty{height:100%;display:flex;align-items:center;justify-content:center;color:#999;font-size:14px}
  .p-result-head{display:flex;align-items:baseline;gap:10px;margin:0 0 14px}
  .p-result-head .num{font-size:44px;font-weight:700}
  .p-result-head .num.ok{color:#07C160}
  .p-result-head .num.bad{color:#FA5151}
  .p-result-head .lbl{font-size:13px;color:#999}
  .p-result-stat{display:flex;gap:24px;font-size:14px;color:#666;padding-bottom:14px;border-bottom:.5px solid #F0F0F0}
  .p-result-stat b{color:#191919}
  .p-result-list{margin:8px 0 4px}
  .p-result-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:.5px solid #F5F5F5;cursor:pointer}
  .p-result-row:hover{background:#FAFAFA}
  .p-result-row .t{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .p-result-row .s{font-weight:600}
  .p-result-row .s.ok{color:#07C160}
  .p-result-row .s.bad{color:#FA5151}
  .p-quiz .qtext{margin:10px 0 16px}
  .p-field{margin-bottom:14px}
  .p-field label{display:block;font-size:13px;color:#999;margin-bottom:6px}
  .p-field input[type=text],.p-field textarea,.p-field select{
    width:100%;padding:9px 11px;border:.5px solid #E5E5E5;border-radius:6px;font-size:14px;line-height:1.6;background:#fff}
  .p-field textarea{min-height:110px;resize:vertical}
  .p-check{display:flex;align-items:center;gap:8px;font-size:14px;color:#333}
  .p-actions{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}
  .p-stat-row{display:flex;justify-content:space-between;padding:11px 20px;border-bottom:1px solid #F2F2F2}
  .p-stat-row .k{font-size:14px}
  .p-stat-row .v{font-size:13px;color:#999}
  /* 弹窗 */
  .p-mask{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:60}
  .p-modal{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(680px,92vw);
    max-height:86vh;background:#fff;border-radius:10px;z-index:61;display:flex;flex-direction:column;
    box-shadow:0 20px 60px rgba(0,0,0,.25)}
  .p-modal-h{display:flex;align-items:center;padding:14px 18px;border-bottom:.5px solid #E5E5E5;
    font-size:16px;font-weight:600}
  .p-modal-h .x{margin-left:auto;color:#999;font-size:18px;padding:0 4px}
  .p-modal-b{padding:16px 18px;overflow-y:auto}
  .p-modal-f{padding:12px 18px;border-top:.5px solid #E5E5E5;display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
  .p-chips{display:flex;gap:8px;flex-wrap:wrap}
  .p-chip{padding:6px 14px;border-radius:6px;background:#F2F2F2;font-size:14px;color:#333}
  .p-chip.on{background:#07C160;color:#fff}
  .p-range{width:100%;accent-color:#07C160}
  .p-textarea{width:100%;min-height:240px;padding:10px;border:.5px solid #E5E5E5;border-radius:6px;
    font-size:13px;line-height:1.7;resize:vertical;font-family:inherit}
  .p-hint{font-size:12px;color:#999;margin-top:8px;line-height:1.7}
  .p-sec{font-size:12px;color:#07C160;font-weight:600;margin:18px 0 10px;padding-bottom:6px;border-bottom:.5px solid #E5E5E5}
  .p-sec:first-child{margin-top:0}
  .p-sysrow{display:flex;align-items:center;gap:8px;font-size:13px;color:#333}
  .p-dot{width:7px;height:7px;border-radius:50%;background:#D0D0D0;flex:0 0 auto}
  `;

  const state = {
    tab: 'quiz', quiz: [], idx: 0, results: [],
    recite: [], rIdx: 0, rShow: false,
    keyword: '', editing: null, statsSel: null, finished: false, answers: {}, resetScroll: false, reviewIdx: null,
    startedAt: 0, elapsed: 0, expanded: null, justOpened: null,
    filter: { subject: 'all', chapter: 'all', type: 'all', origOnly: false },
    busy: false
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

  /* ---------------- 弹窗 ---------------- */
  function openModal(title, buildBody, footer) {
    closeModal();
    const mask = el('div', 'p-mask');
    mask.onclick = closeModal;
    const box = el('div', 'p-modal');
    const h = el('div', 'p-modal-h');
    h.appendChild(document.createTextNode(title));
    const x = el('button', 'x', '✕');
    x.onclick = closeModal;
    h.appendChild(x);
    const b = el('div', 'p-modal-b');
    buildBody(b);
    const f = el('div', 'p-modal-f');
    footer(f);
    box.appendChild(h); box.appendChild(b); box.appendChild(f);
    document.body.appendChild(mask);
    document.body.appendChild(box);
  }

  function closeModal() {
    document.querySelectorAll('.p-mask,.p-modal').forEach((n) => n.remove());
  }

  function openSettings() {
    const s = Settings.data;
    openModal('设置', (body) => {
      body.appendChild(el('div', 'p-sec', '答题设置'));
      const l1 = el('div', 'p-field');
      const label = el('label', '', '本轮题数');
      const val = el('b', '', String(s.count));
      label.appendChild(document.createTextNode(' '));
      label.appendChild(val);
      label.appendChild(document.createTextNode(' 题'));
      const range = document.createElement('input');
      range.type = 'range'; range.min = '1'; range.max = '20'; range.value = s.count;
      range.className = 'p-range';
      range.oninput = () => { s.count = Number(range.value); val.textContent = s.count; };
      l1.appendChild(label); l1.appendChild(range);
      body.appendChild(l1);

      const l2 = el('div', 'p-field');
      l2.appendChild(el('label', '', '题型'));
      const chips = el('div', 'p-chips');
      [['all', '全部'], ['名词解释', '名词解释'], ['简答题', '简答题'], ['论述题', '论述题']].forEach(([v, t]) => {
        const c = el('button', 'p-chip' + (s.type === v ? ' on' : ''), t);
        c.onclick = () => { s.type = v; chips.querySelectorAll('.p-chip').forEach((n) => n.classList.remove('on')); c.classList.add('on'); };
        chips.appendChild(c);
      });
      l2.appendChild(chips);
      body.appendChild(l2);

      const l3 = el('div', 'p-field');
      const cbLabel = el('label', 'p-check');
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!s.origOnly;
      cb.onchange = () => { s.origOnly = cb.checked; };
      cbLabel.appendChild(cb);
      cbLabel.appendChild(document.createTextNode('只抽原题'));
      l3.appendChild(cbLabel);
      body.appendChild(l3);

      body.appendChild(el('div', 'p-sec', '系统设置'));

      // 版本 + 更新
      const vRow = el('div', 'p-field');
      vRow.appendChild(el('label', '', '版本'));
      const vLine = el('div', 'p-sysrow');
      vLine.innerHTML = '<span>' + (App.VERSION || '') + '　题库 ' + (App.getPackVersion() || '-') + ' · ' + Bank.questions().length + ' 题</span>';
      const updBtn = el('button', 'btn', '↻ 刷新到最新版');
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

      // 判分模型状态
      const mRow = el('div', 'p-field');
      mRow.appendChild(el('label', '', '判分模型'));
      const mLine = el('div', 'p-sysrow');
      const mDot = el('span', 'p-dot');
      const mText = el('span', '', '');
      const paintM = () => {
        const st = App.Semantic.status;
        mText.textContent = st === 'ready' ? '语义判分已启用（23MB，已缓存）'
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
      const rRow = el('div', 'p-field');
      const rHead = el('label', '', '增强判分（重排模型）');
      const rLine = el('div', 'p-sysrow');
      const rLabel = el('label', 'p-check');
      const rCb = document.createElement('input');
      rCb.type = 'checkbox'; rCb.checked = s.reranker === true;
      const rDot = el('span', 'p-dot');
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
      rRow.appendChild(rHead);
      rRow.appendChild(rLine);

      const rHint = el('div', 'p-hint', '开启后判分更准，首次需下载 266MB；手机上会明显变慢。');
      rRow.appendChild(rHint);
      body.appendChild(rRow);

    }, (foot) => {
      const ok = el('button', 'btn btn-primary', '完成');
      ok.onclick = () => { Settings.save(); closeModal(); render(); };
      foot.appendChild(ok);
    });
  }

  function openData() {
    openModal('题库导入 / 导出', (body) => {
      const ta = document.createElement('textarea');
      ta.className = 'p-textarea';
      ta.placeholder = '粘贴题库文本（章节 / 题型 / 题目 / 答案 / 原题），或点下方「导出」先看看格式';
      body.appendChild(ta);
      const hint = el('div', 'p-hint',
        '格式与之前一致：每段以「章节：」「题型：」「题目：」「答案：」开头，答案可多行，原题额外一行「原题：是」；题目之间用空行分隔。');
      body.appendChild(hint);

      // 选择文件导入（.doc/.txt/.html）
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
          hint.textContent = '已读取「' + f.name + '」，解析到 ' + n + ' 题。确认后点下方「导入」。';
        };
        reader.readAsText(f, 'utf-8');
      };
      body.appendChild(fileInput);
      const pick = el('button', 'btn', '📂 选择文件');
      pick.onclick = () => fileInput.click();

      const exp = el('button', 'btn', '导出为 .doc');
      exp.onclick = () => {
        ta.value = App.buildDocText();
      };
      const dl = el('button', 'btn', '下载 .doc');
      dl.onclick = () => {
        const blob = new Blob([App.buildDocFile()], { type: 'application/msword' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = '题库_' + Stats.todayKey() + '.doc';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      };
      const copy = el('button', 'btn', '复制文本');
      copy.onclick = () => {
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
      };
      const row = el('div', 'p-actions');
      row.appendChild(pick); row.appendChild(exp); row.appendChild(dl); row.appendChild(copy);
      body.appendChild(row);

      const doImport = (mode) => {
        const parsed = App.parseDocText(ta.value);
        if (!parsed.length) { alert('没有解析到题目'); return; }
        const res = App.importQuestions(parsed, mode);
        alert('导入完成：新增 ' + res.added + ' 题，更新 ' + res.updated + ' 题，跳过 ' + res.skipped + ' 题');
        closeModal(); render();
      };

      window.__dataImport = doImport;
    }, (foot) => {
      const makeBtn = (label, mode, danger) => {
        const b = el('button', 'btn' + (danger ? '' : ' btn-primary'), label);
        if (danger) b.style.color = '#FA5151';
        b.onclick = () => {
          if (mode === 'replace' && !confirm('覆盖会先清空现有题库，确定？')) return;
          window.__dataImport && window.__dataImport(mode);
        };
        return b;
      };
      foot.appendChild(makeBtn('导入（覆盖）', 'replace', true));
      foot.appendChild(makeBtn('导入（追加）', 'append', false));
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

  function render() {
    const app = el('div', 'p-app');
    app.appendChild(renderRail());
    app.appendChild(renderList());

    const detail = el('div', 'p-detail');
    detail.appendChild(renderDetail());
    app.appendChild(detail);

    // 保留滚动位置，避免重绘后跳回顶部
    const keepScroll = [];
    const resetScroll = state.resetScroll === true;
    state.resetScroll = false;
    rootEl.querySelectorAll('.p-list-body,.p-detail-body').forEach(function (n, i) {
      keepScroll[i] = n.scrollTop;
    });

    rootEl.innerHTML = '';
    rootEl.appendChild(app);

    if (!resetScroll && keepScroll.length) {
      rootEl.querySelectorAll('.p-list-body,.p-detail-body').forEach(function (n, i) {
        if (keepScroll[i]) n.scrollTop = keepScroll[i];
      });
    }

    startTicker();
    bindPressFxPC();
    bindSpaceNext();
    bindReciteKeys();
    hardenInputs(app);

    const ta = document.getElementById('pInput');
    if (ta && state.tab === 'quiz' && state.quiz.length && !state.results[state.idx]) setTimeout(() => ta.focus(), 30);
  }

  // 判分后：连按两次空格 = 下一题
  function bindSpaceNext() {
    if (window.__pcSpaceBound) return;
    window.__pcSpaceBound = true;
    let last = 0;
    document.addEventListener('keydown', function (e) {
      if (e.key !== ' ' && e.code !== 'Space') return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'TEXTAREA' || tag === 'INPUT' || (e.target && e.target.isContentEditable)) return;
      if (e.isComposing || e.keyCode === 229) return;

      const onQuiz = state.tab === 'quiz' && state.quiz.length && !state.finished;
      const answered = onQuiz && state.results[state.idx];
      if (!answered) return;

      const now = Date.now();
      if (now - last < 450) {
        e.preventDefault();
        last = 0;
        if (state.idx < state.quiz.length - 1) { state.idx += 1; render(); }
        else { state.finished = true; state.expanded = null; render(); }
      } else {
        last = now;
      }
    });
  }

  // 背题模式键盘：空格 显示/收起答案；← → 上一题/下一题
  function bindReciteKeys() {
    if (window.__pcReciteKeys) return;
    window.__pcReciteKeys = true;
    document.addEventListener('keydown', function (e) {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      if (e.isComposing) return;
      if (state.tab !== 'recite' || !state.recite.length) return;

      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        state.rShow = !state.rShow;
        render();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (state.rIdx < state.recite.length - 1) { state.rIdx += 1; state.rShow = false; render(); }
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (state.rIdx > 0) { state.rIdx -= 1; state.rShow = false; render(); }
        return;
      }
    });
  }

  function bindPressFxPC() {
    if (window.__pressFxPCBound) return;
    window.__pressFxPCBound = true;
    const SEL = '.p-item,.p-chap,.btn,.send-btn,.p-submit,.p-rail button,.p-list-head .act,.p-chip';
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
    const off = () => { if (cur) { cur.classList.remove('pressed'); cur = null; } };
    document.addEventListener('mousedown', on);
    document.addEventListener('mouseup', off);
    document.addEventListener('touchstart', on, { passive: true });
    document.addEventListener('touchend', () => setTimeout(off, 60), { passive: true });
    document.addEventListener('touchmove', off, { passive: true });
  }

  function startTicker() {
    if (window.__pcTicker) return;
    window.__pcTicker = setInterval(function () {
      const el = document.getElementById('pTimer');
      if (!el) return;
      const end = state.finished && state.elapsed ? state.startedAt + state.elapsed * 1000 : Date.now();
      if (!state.startedAt) { el.textContent = '00:00'; return; }
      const s = Math.max(0, Math.floor((end - state.startedAt) / 1000));
      el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 1000);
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

  function renderRail() {
    const rail = el('nav', 'p-rail');
    [['quiz', '答题'], ['recite', '背题'], ['bank', '题库'], ['stats', '统计']].forEach(([k, label]) => {
      const b = el('button', state.tab === k ? 'on' : '');
      b.innerHTML = '<span class="ico">' + icon(k, 22) + '</span><span class="lb">' + label + '</span>';
      b.onclick = () => {
        if (k !== state.tab) {
          state.quiz = []; state.results = []; state.idx = 0; state.finished = false; state.answers = {};
          state.recite = []; state.rIdx = 0; state.rShow = false;
          state.expanded = null;
          state.editing = null;      // 切走后编辑表单清空
          state.keyword = '';        // 搜索词清空
          state.statsSel = null;
        }
        state.tab = k;
        state.resetScroll = true;
        render();
      };
      rail.appendChild(b);
    });
    const spacer = el('div', '');
    spacer.style.marginTop = 'auto';
    rail.appendChild(spacer);

    return rail;
  }

  // 渲染前兜底排序：不论会话怎么创建，列表都按章节/题型/字数
  function ensureSortedPC() {
    const isQuiz = state.tab === 'quiz';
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

  function renderList() {
    ensureSortedPC();
    const wrap = el('div', 'p-list');
    const head = el('div', 'p-list-head');
    const titles = { quiz: '答题', recite: '背题', bank: '题库', stats: '统计' };
    const inSession = (state.tab === 'quiz' && state.quiz.length) || (state.tab === 'recite' && state.recite.length);
    head.appendChild(document.createTextNode(inSession ? '习题列表' : titles[state.tab]));

    if (inSession) {
      const arr = state.tab === 'quiz' ? state.quiz : state.recite;
      const idx = state.tab === 'quiz' ? state.idx : state.rIdx;
      const num = el('span', '', (idx + 1) + ' / ' + arr.length);
      num.style.marginLeft = 'auto';
      num.style.fontSize = '13px';
      num.style.fontWeight = '400';
      num.style.color = '#999';
      num.style.fontVariantNumeric = 'tabular-nums';
      head.appendChild(num);
    }
    if (state.tab === 'quiz' && !inSession) {
      const setBtn = el('button', 'act', '⚙ 设置');
      setBtn.onclick = openSettings;
      head.appendChild(setBtn);
    }
    if (state.tab === 'stats') {
      const rs = el('button', 'act', '重置统计');
      rs.style.color = '#FA5151';
      rs.onclick = () => {
        if (confirm('确定重置全部统计？')) { Stats.reset(); state.statsSel = null; render(); }
      };
      head.appendChild(rs);
    }
    if (state.tab === 'bank') {
      const imp = el('button', 'act gray', '⇅ 导入/导出');
      imp.onclick = openData;
      head.appendChild(imp);
      const rsv = el('button', 'act', '↺ 恢复默认');
      rsv.style.color = '#FA5151';
      rsv.onclick = async () => {
        if (!confirm('用内置题库覆盖当前题库？你的新增/修改会被清除（建议先导出备份）')) return;
        rsv.textContent = '恢复中…';
        try {
          const n = await App.restoreDefaultBank();
          state.editing = null; state.keyword = ''; state.statsSel = null;
          render();
          alert('已恢复默认题库：' + n + ' 题');
        } catch (e) {
          rsv.textContent = '↺ 恢复默认';
          alert('恢复失败：' + (e && e.message ? e.message : e));
        }
      };
      head.appendChild(rsv);

      const add = el('button', 'act', '+ 新增');
      add.onclick = () => { state.editing = newQuestion(); render(); };
      head.appendChild(add);
    }
    wrap.appendChild(head);

    const body = el('div', 'p-list-body');
    const activeList = state.tab === 'quiz' ? state.quiz : (state.tab === 'recite' ? state.recite : []);

    if ((state.tab === 'quiz' || state.tab === 'recite') && activeList.length) {
      let lastChap = null;
      activeList.forEach((q, i) => {
        const chName = Bank.chapterName(q.chapterId).name || '未分类';
        if (chName !== lastChap) {
          lastChap = chName;
          const gh = el('div', 'p-chapgroup', chName);
          body.appendChild(gh);
        }
        const cur = state.tab === 'quiz' ? state.idx : state.rIdx;
        const row = el('div', 'p-item' + (i === cur ? ' on' : ''));
        row.innerHTML = '<div class="t">' + (i + 1) + '. ' + escapeHtml(String(q.question || '').slice(0, 18)) + '</div>';
        row.onclick = () => {
          if (state.tab === 'quiz') {
            state.idx = i;
            if (state.finished) state.reviewIdx = i;   // 本轮已结束 → 直接回顾这题
          } else {
            state.rIdx = i; state.rShow = false;
          }
          render();
        };
        body.appendChild(row);
      });

    } else if (state.tab === 'quiz' || state.tab === 'recite') {
      Bank.groups().forEach((g) => {
        const ids = g.chapters.map((c) => c.id);
        const total = Bank.pool(ids, Settings.data).length;
        const open = state.expanded === g.key;

        const row = el('div', 'p-item');
        row.innerHTML =
          '<span class="p-chev' + (open ? ' open' : '') + '">' +
          '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
          '</span>' +
          '<div class="t">' + escapeHtml(g.name) + '<div class="s">' + g.chapters.length +
          ' 章 · ' + total + ' 题</div></div>';

        row.onclick = (e) => {
          if (e.target.closest('.p-chev')) {
          e.stopPropagation();
          const chev = row.querySelector('.p-chev');
          const next = row.nextElementSibling;
          const wantOpen = !(next && next.classList.contains('p-chaps'));

          // 先清空所有面板，杜绝叠层
          wrap.querySelectorAll('.p-chaps').forEach(function (other) {
            const pcv = other.previousElementSibling && other.previousElementSibling.querySelector('.p-chev');
            if (pcv) pcv.classList.remove('open');
            other.remove();
          });

          if (wantOpen) {
            const nb = buildChapterBox(g);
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
          if (state.tab === 'recite') {
            const nxt = row.nextElementSibling;
            if (nxt && nxt.classList.contains('p-chaps')) {
              nxt.remove();
              const cv = row.querySelector('.p-chev');
              if (cv) cv.classList.remove('open');
              state.expanded = null;
            } else {
              state.expanded = g.key;
              render();
            }
            return;
          }
          startQuiz(ids);
        };
        body.appendChild(row);

        if (open) {
          const box = el('div', 'p-chaps');
          g.chapters.forEach((c, ci) => {
            const n = Bank.pool([c.id], Settings.data).length;
            const cr = el('div', 'p-chap');
            cr.style.animationDelay = (ci * 18) + 'ms';
            cr.innerHTML = '<span class="t">' + escapeHtml(c.name) + '</span><span class="n">' + n + ' 题</span>';
            cr.onclick = () => { state.tab === 'quiz' ? startQuiz([c.id]) : startRecite([c.id]); };
            box.appendChild(cr);
          });
          body.appendChild(box);

        }
      });

      // 科目层级：抽题 / 组卷（仅答题页）
      if (state.tab === 'quiz') {
        const randRow = el('div', 'p-item');
        randRow.innerHTML = '<span class="p-chev" style="visibility:hidden"></span>' +
          '<div class="t">🎲 随机抽题<div class="s">按当前设置，不限科目</div></div>';
        randRow.onclick = () => {
          const list = App.pickRandom(Settings.data, Settings.data.count);
          if (!list.length) { alert('该条件下暂无题目'); return; }
          state.quiz = list; state.idx = 0; state.results = []; state.answers = {};
          state.finished = false; state.startedAt = Date.now(); state.elapsed = 0;
          render();
        };
        body.appendChild(randRow);

        const examRow = el('div', 'p-item');
        examRow.innerHTML = '<span class="p-chev" style="visibility:hidden"></span>' +
          '<div class="t">📝 组卷 10+10+2<div class="s">10 名词解释 + 10 简答 + 2 论述</div></div>';
        examRow.onclick = () => {
          const list = App.buildExam();
          if (!list.length) { alert('题库里没有可组卷的题目'); return; }
          state.quiz = list; state.idx = 0; state.results = []; state.answers = {};
          state.finished = false; state.startedAt = Date.now(); state.elapsed = 0;
          render();
        };
        body.appendChild(examRow);
      }
    } else if (state.tab === 'bank') {
      const search = el('div', 'p-search');
      const inp = document.createElement('input');
      inp.type = 'search'; inp.name = 'kq-search'; inp.placeholder = '搜索题目 / 答案…'; inp.value = state.keyword;
      let composing = false;
      const refocus = () => {
        const ni = document.querySelector('.p-search input');
        if (ni) { ni.focus(); try { ni.setSelectionRange(ni.value.length, ni.value.length); } catch (e) {} }
      };
      inp.addEventListener('compositionstart', () => { composing = true; });
      inp.addEventListener('compositionend', () => {
        composing = false;
        state.keyword = inp.value;
        render();
        refocus();
      });
      inp.oninput = () => {
        state.keyword = inp.value;
        if (composing) return;          // 拼音输入中不重绘，避免打断候选
        render();
        refocus();
      };
      search.appendChild(inp);
      body.appendChild(search);
      body.appendChild(buildFilterRow('pc'));
      body.appendChild(buildVecBar());

      const list = bankFiltered();
      list.slice(0, 400).forEach((q) => {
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

    // 统计页：导出答题记录（固定在列底，同「提交本轮」位置）
    if (state.tab === 'stats') {
      const bar = el('div', 'p-statfoot');
      const exp = el('button', 'btn btn-primary', '⤓ 导出答题记录（' + App.Log.count() + ' 条）');
      exp.style.flex = '1';
      exp.onclick = () => downloadLog();
      bar.appendChild(exp);
      if (App.Log.count()) {
        const clr = el('button', 'btn', '清空');
        clr.style.color = '#FA5151';
        clr.onclick = () => { if (confirm('清空全部答题记录？')) { App.Log.clear(); render(); } };
        bar.appendChild(clr);
      }
      wrap.appendChild(bar);
    }

    // 底部按钮：本轮进行中=提交本轮；已结束=回到结果页
    if (state.tab === 'quiz' && activeList.length) {
      if (!state.finished) {
        const submitAll = el('div', 'p-submit', '提交本轮');
        submitAll.onclick = () => finishQuiz();
        wrap.appendChild(submitAll);
      } else {
        const toResult = el('div', 'p-submit gray', '结果页');
        toResult.onclick = () => { state.reviewIdx = null; render(); };
        wrap.appendChild(toResult);
      }
    }

    return wrap;
  }

  function renderDetail() {
    const head = el('div', 'p-detail-head');
    const body = el('div', 'p-detail-body');
    const wrap = document.createDocumentFragment();

    /* 答题 / 背题 */
    if (state.tab === 'quiz' || state.tab === 'recite') {
      const isQuiz = state.tab === 'quiz';
      const arr = isQuiz ? state.quiz : state.recite;
      const idx = isQuiz ? state.idx : state.rIdx;
      if (!arr.length) {
        head.textContent = isQuiz ? '答题' : '背题';
        body.appendChild(el('div', 'p-empty', '从左侧选择一个科目开始'));
        wrap.appendChild(head); wrap.appendChild(body);
        return wrap;
      }
      if (isQuiz && state.finished && state.reviewIdx != null) {
        const rq = arr[state.reviewIdx];
        const rr = state.results[state.reviewIdx] || { score: 0, pass: false };
        head.innerHTML = '回顾 · 第 ' + (state.reviewIdx + 1) + ' 题' +
          '<span class="meta">' + (state.reviewIdx + 1) + ' / ' + arr.length + '</span>';
        const box = el('div', 'p-quiz');
        box.appendChild(metaLine(rq));
        box.appendChild(el('div', 'qtext', rq.question || ''));
        const sc = el('div', 'p-score');
        sc.innerHTML = '<span class="num ' + (rr.pass ? 'ok' : 'bad') + '">' + rr.score + '</span>' +
          '<span class="badge ' + (rr.pass ? 'green' : '') + '">' + (rr.pass ? '达标' : '未达标') + '</span>';
        box.appendChild(sc);
        box.appendChild(detailLine(rr));
        if (state.answers[state.reviewIdx]) {
          box.appendChild(el('div', 'qmeta', '你的答案'));
          box.appendChild(el('div', 'std-box own', state.answers[state.reviewIdx]));
        }
        box.appendChild(el('div', 'qmeta', '标准答案'));
        box.appendChild(el('div', 'std-box', rq.answer || ''));
        // 改分（生成训练标签）
        const fixRow = el('div', 'p-fixrow');
        const fixLabel = el('span', '', '实际应为：');
        fixLabel.style.fontSize = '13px';
        fixLabel.style.color = '#999';
        const fixInput = document.createElement('input');
        fixInput.type = 'number'; fixInput.min = '0'; fixInput.max = '100';
        fixInput.value = String(rr.fix != null ? rr.fix : rr.score);
        fixInput.style.width = '72px';
        fixInput.style.padding = '5px 8px';
        fixInput.style.border = '.5px solid #E5E5E5';
        fixInput.style.borderRadius = '6px';
        fixInput.style.fontSize = '14px';
        const fixBtn = el('button', 'btn', '保存');
        fixBtn.style.padding = '5px 12px';
        fixBtn.style.fontSize = '13px';
        fixBtn.onclick = () => {
          const v = Math.max(0, Math.min(100, Number(fixInput.value) || 0));
          const idxInLog = App.Log.data.length - 1 - state.quiz.length + 1 + state.reviewIdx;
          App.Log.data.forEach((e, i) => {
            if (e.question === rq.question && Math.abs(e.score - rr.score) < 0.5) App.Log.setFix(i, v);
          });
          rr.fix = v;
          fixBtn.textContent = '已保存';
          setTimeout(() => { fixBtn.textContent = '保存'; }, 1200);
        };
        fixRow.appendChild(fixLabel); fixRow.appendChild(fixInput); fixRow.appendChild(fixBtn);
        fixRow.style.cssText = 'display:flex;align-items:center;gap:8px;margin:10px 0 4px';
        box.appendChild(fixRow);

        const acts = el('div', 'p-actions');
        const prev = el('button', 'btn', '上一题');
        prev.onclick = () => {
          if (state.reviewIdx > 0) { state.reviewIdx -= 1; state.idx = state.reviewIdx; render(); }
        };
        const next = el('button', 'btn', '下一题');
        next.onclick = () => {
          if (state.reviewIdx < arr.length - 1) { state.reviewIdx += 1; state.idx = state.reviewIdx; render(); }
        };
        const backR = el('button', 'btn btn-primary', '返回结果');
        backR.onclick = () => { state.reviewIdx = null; render(); };
        acts.appendChild(prev); acts.appendChild(next); acts.appendChild(backR);
        box.appendChild(acts);
        body.appendChild(box);
        wrap.appendChild(head); wrap.appendChild(body);
        return wrap;
      }

      if (isQuiz && state.finished) {
        head.innerHTML = '本轮结果<span class="meta">' + arr.length + ' 题</span>';
        const scores = Array.from({ length: arr.length }, (_, i) => {
          const r = state.results[i];
          return r && typeof r.score === 'number' ? r.score : 0;
        });
        const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
        const pass = state.results.filter((r) => r && r.pass).length;
        const box = el('div', 'p-quiz');
        const h = el('div', 'p-result-head');
        h.innerHTML = '<span class="num ' + (avg >= 50 ? 'ok' : 'bad') + '">' + avg + '</span><span class="lbl">平均分</span>';
        box.appendChild(h);
        const st = el('div', 'p-result-stat');
        const used = state.elapsed || 0;
        const usedText = String(Math.floor(used / 60)).padStart(2, '0') + ':' + String(used % 60).padStart(2, '0');
        st.innerHTML = '<span>达标 <b>' + pass + '</b> / ' + arr.length + '</span>' +
          '<span>最佳 <b>' + (scores.length ? Math.max.apply(null, scores) : 0) + '</b></span>' +
          '<span>最低 <b>' + (scores.length ? Math.min.apply(null, scores) : 0) + '</b></span>' +
          '<span>用时 <b>' + usedText + '</b></span>';
        box.appendChild(st);
        const list = el('div', 'p-result-list');
        arr.forEach((qq, i) => {
          const r = state.results[i];
          const row = el('div', 'p-result-row');
          const missed = !state.answers[i];
          row.innerHTML = '<span class="t">' + (i + 1) + '. ' + escapeHtml(String(qq.question || '').slice(0, 24)) +
            '</span>' +
            (missed
              ? '<span class="s" style="color:#BBB;font-weight:400">未作答</span>'
              : '<span class="s ' + (r && r.pass ? 'ok' : 'bad') + '">' + (r ? r.score : 0) + '</span>');
          list.appendChild(row);
        });
        box.appendChild(list);
        const acts = el('div', 'p-actions');
        const again = el('button', 'btn btn-primary', '再来一轮');
        again.onclick = () => { state.quiz = []; state.results = []; state.idx = 0; state.finished = false; state.answers = {}; state.startedAt = 0; state.expanded = null; state.reviewIdx = null; state.elapsed = 0; render(); };
        const back = el('button', 'btn', '返回科目');
        back.onclick = () => { state.quiz = []; state.results = []; state.idx = 0; state.finished = false; state.answers = {}; state.startedAt = 0; state.expanded = null; state.reviewIdx = null; state.elapsed = 0; render(); };
        acts.appendChild(again); acts.appendChild(back);
        box.appendChild(acts);
        body.appendChild(box);
        wrap.appendChild(head); wrap.appendChild(body);
        return wrap;
      }

      const q = arr[idx];
      head.innerHTML = (isQuiz ? '答题' : '背题') +
        '<span class="meta" style="margin-left:0;color:#07C160;font-variant-numeric:tabular-nums">' +
        (isQuiz ? '⏳ <span id="pTimer">00:00</span>' : '') + '</span>';
      const inner = el('div', 'p-quiz');
      inner.appendChild(metaLine(q));
      inner.appendChild(el('div', 'qtext', q.question || ''));

      if (isQuiz) {
        const res = state.results[idx];
        if (res) {
          const score = el('div', 'p-score');
          score.innerHTML = '<span class="num ' + (res.pass ? 'ok' : 'bad') + '">' + res.score + '</span>' +
            '<span class="badge ' + (res.pass ? 'green' : '') + '">' + (res.pass ? '达标' : '未达标') + '</span>';
          inner.appendChild(score);
          inner.appendChild(detailLine(res));
          if (state.answers[idx]) {
            inner.appendChild(el('div', 'qmeta', '你的答案'));
            inner.appendChild(el('div', 'std-box own', state.answers[idx]));
          }
          inner.appendChild(el('div', 'qmeta', '标准答案'));
          inner.appendChild(el('div', 'std-box', q.answer || ''));
          const actions = el('div', 'p-actions');
          const next = el('button', 'btn btn-primary', idx === arr.length - 1 ? '完成本轮' : '下一题');
          next.onclick = () => {
            if (idx < arr.length - 1) { state.idx += 1; render(); }
            else { state.finished = true; render(); }
          };
          actions.appendChild(next);
          inner.appendChild(actions);
        }
      } else {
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
          if (state.rIdx < arr.length - 1) { state.rIdx += 1; state.rShow = false; render(); }
          else { state.recite = []; render(); }
        };
        actions.appendChild(toggle); actions.appendChild(prev); actions.appendChild(next);
        inner.appendChild(actions);
      }
      body.appendChild(inner);
      wrap.appendChild(head); wrap.appendChild(body);

      if (isQuiz && !state.results[idx]) {
        const foot = el('div', 'p-detail-foot composer');
        const ta = document.createElement('textarea');
        ta.id = 'pInput'; ta.rows = 4;
        ta.placeholder = state.busy ? '判分中…' : '输入答案…（连按两次空格提交）';
        ta.disabled = state.busy;

        let composing = false;
        let lastSpace = 0;
        ta.addEventListener('compositionstart', () => { composing = true; });
        ta.addEventListener('compositionend', () => { composing = false; });
        ta.onkeydown = (e) => {
          if (e.isComposing || composing) return;          // 输入法选词不算
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { submitQuiz(); return; }
          if (e.key === ' ' || e.code === 'Space') {
            const now = Date.now();
            if (now - lastSpace < 450) { e.preventDefault(); lastSpace = 0; submitQuiz(); }
            else lastSpace = now;
          }
        };
        const btn = el('button', 'send-btn', state.busy ? '…' : '发送');
        btn.disabled = state.busy;
        btn.onclick = submitQuiz;
        foot.appendChild(ta); foot.appendChild(btn);
        wrap.appendChild(foot);
      }
      return wrap;
    }

    /* 题库编辑 */
    if (state.tab === 'bank') {
      const q = state.editing;
      if (!q) {
        head.textContent = '题库';
        body.appendChild(el('div', 'p-empty', '从左侧选择一道题，或点「+ 新增」'));
        wrap.appendChild(head); wrap.appendChild(body);
        return wrap;
      }
      head.textContent = (q && Bank.questions().some((x) => x.id === q.id)) ? '编辑题目' : '新增题目';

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

    /* 统计 */
    head.textContent = state.statsSel ? '明细 · ' + state.statsSel : '答题统计';
    if (!state.statsSel) {
      body.appendChild(el('div', 'p-empty', '从左侧选择日期查看明细'));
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
      const delPage = el('button', 'btn', '删除本页');
      delPage.style.color = '#FA5151';
      delPage.style.marginTop = '16px';
      delPage.onclick = () => {
        if (!confirm('删除 ' + state.statsSel + ' 这天的记录？')) return;
        Stats.removeDay(state.statsSel);
        state.statsSel = null;
        render();
      };
      body.appendChild(delPage);
    }

    wrap.appendChild(head); wrap.appendChild(body);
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


  let expandLock = false;   // 动画期间忽略连点，防止卡层

  function buildChapterBox(g) {
    const box = el('div', 'p-chaps');
    let html = '';
    g.chapters.forEach((c) => {
      html += '<div class="p-chap" data-cid="' + escapeHtml(c.id) + '">' +
        '<span class="t">' + escapeHtml(c.name) + '</span>' +
        '<span class="n">' + chapterCount(c.id) + ' 题</span></div>';
    });
    box.innerHTML = html;               // 一次性写入，避免逐节点插入
    box.onclick = (ev) => {
      const row = ev.target.closest('.p-chap');
      if (!row) return;
      const cid = row.getAttribute('data-cid');
      state.tab === 'quiz' ? startQuiz([cid]) : startRecite([cid]);
    };
    return box;
  }

  function startQuiz(ids) {
    const pool = Bank.pool(ids, Settings.data);
    if (!pool.length) { alert('该条件下暂无题目'); return; }
    state.quiz = App.sortQuestions(App.pickFresh(pool, Math.min(Settings.data.count, pool.length)));
    state.idx = 0; state.results = []; state.answers = {}; state.finished = false;
    state.startedAt = Date.now(); state.elapsed = 0;
    render();
  }

  function startRecite(ids) {
    const pool = Bank.pool(ids, {});            // 背题不看题型/原题设置
    if (!pool.length) { alert('该科目下暂无题目'); return; }
    state.recite = App.sortQuestions(pool);      // 全部题目，按章节/题型/字数排序
    state.rIdx = 0; state.rShow = false;
    render();
  }

  async function finishQuiz() {
    const btn = document.querySelector('.p-submit');
    if (btn) { btn.classList.add('busy'); btn.textContent = '提交中…'; }
    const ta = document.getElementById('pInput');
    const curVal = ta ? ta.value.trim() : '';
    if (curVal && !state.results[state.idx]) {
      const q = state.quiz[state.idx];
      state.answers[state.idx] = curVal;
      state.busy = true; render();
      const res = await App.grade(curVal, q.answer || '', q.type, q.keys);
      state.results[state.idx] = res;
      Stats.record(q.id, res.score, res.pass);
      logAnswer(q, curVal, res);
      state.busy = false;
    }
    // 未作答的记 0 分
    state.quiz.forEach((q, i) => {
      if (!state.results[i]) {
        state.results[i] = { score: 0, pass: false, hitRate: 0, literal: 0, engine: 'none' };
        Stats.record(q.id, 0, false);
      }
    });
    state.elapsed = state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : 0;
    state.finished = true;
    state.reviewIdx = null;
    state.expanded = null;      // 退出后收起科目
    render();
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
    const ta = document.getElementById('pInput');
    const val = ta ? ta.value.trim() : '';
    if (!val) { alert('先写点答案'); return; }
    const q = state.quiz[state.idx];
    state.busy = true; render();
    state.answers[state.idx] = val;
    const res = await App.grade(val, q.answer || '', q.type, q.keys);
    state.results[state.idx] = res;
    Stats.record(q.id, res.score, res.pass);
    logAnswer(q, val, res);
    state.busy = false;
    render();
  }

  function buildFilterRow(scope) {
    const f = state.filter;
    const row = el('div', 'p-filters');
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

    const lab = el('label', 'p-orig');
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
    const wrap = el('div', 'p-vecbar');
    const line = el('div', 'p-vecline');
    const busy = App.Semantic.precomputing;
    line.innerHTML = '<span>要点向量 ' + p.cached + ' / ' + p.total + (busy ? ' · 补齐中…' : '') + '</span><span>' + p.pct + '%</span>';
    wrap.appendChild(line);
    const track = el('div', 'p-vectrack');
    const fill = el('div', 'p-vecfill');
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
        const hay = (q.question || '') + ' ' + (q.answer || '');
        if (!hay.toLowerCase().includes(kw)) return false;
      }
      return true;
    }));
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
      if (!window.__pcVecPoll) {
        window.__pcVecPoll = setInterval(function () {
          if (!rootEl || state.tab !== 'bank') return;
          const p = App.Semantic.progress();
          if (p.cached === window.__pcVecLast) return;
          window.__pcVecLast = p.cached;
          const line = rootEl.querySelector('.p-vecline');
          const fill = rootEl.querySelector('.p-vecfill');
          if (line && fill) {
            line.innerHTML = '<span>要点向量 ' + p.cached + ' / ' + p.total +
              (App.Semantic.precomputing ? ' · 补齐中…' : '') + '</span><span>' + p.pct + '%</span>';
            fill.style.width = p.pct + '%';
          } else {
            render();
          }
        }, 1000);
      }
      if (!window.__pcModelHooked) {
        window.__pcModelHooked = true;
        App.Semantic.onChange(function () { if (window.PCApp && rootEl) render(); });
      }
      rootEl = root;
      state.tab = 'quiz';
      state.quiz = []; state.results = []; state.idx = 0;
      state.recite = []; state.rIdx = 0; state.rShow = false;
      state.editing = null; state.keyword = ''; state.statsSel = null;
      render();
    }
  };
})();
