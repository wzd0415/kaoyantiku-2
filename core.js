/* ============================================================
   core.js —— 数据、存储、判分、题库、统计、导入导出（两端共用）
   ============================================================ */
(function () {
  'use strict';

  const VERSION = 'v1.41.2 · 2026-12-07';
  const LS_BANK = 'kaoyanQuizBank_v3';
  const LS_STATS = 'kaoyanQuizStats_v1';
  const LS_SET = 'kaoyanQuizSettings_v1';

  /* ---------- 工具 ---------- */
  const plainText = (s) =>
    String(s || '').replace(/[\s\u3000，。、；：？！,.;:?!"'“”‘’（）()《》【】\-]/g, '');

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------- 内容哈希（与旧版向量包一致） ---------- */
  function hash32(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36);
  }

  /* ---------- 向量本地缓存（IndexedDB，刷新不丢） ---------- */
  const VecDB = {
    db: null,
    keys: new Set(),
    async open() {
      if (this.db) return this.db;
      this.db = await new Promise((resolve) => {
        try {
          const req = indexedDB.open('kqvec2', 1);
          req.onupgradeneeded = () => { req.result.createObjectStore('v'); };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
      });
      if (this.db) {
        try {
          const keys = await this.allKeys();
          keys.forEach((k) => this.keys.add(k));
        } catch (e) {}
      }
      return this.db;
    },
    allKeys() {
      return new Promise((resolve) => {
        if (!this.db) return resolve([]);
        const tx = this.db.transaction('v', 'readonly');
        const req = tx.objectStore('v').getAllKeys();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    },
    get(key) {
      return new Promise((resolve) => {
        if (!this.db) return resolve(null);
        const tx = this.db.transaction('v', 'readonly');
        const req = tx.objectStore('v').get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    },
    put(key, vec) {
      return new Promise((resolve) => {
        if (!this.db) return resolve();
        const tx = this.db.transaction('v', 'readwrite');
        tx.objectStore('v').put(vec, key);
        tx.oncomplete = () => { this.keys.add(key); resolve(); };
        tx.onerror = () => resolve();
      });
    }
  };

  /* ---------- 设置 ---------- */
  const Settings = {
    data: { count: 5, type: 'all', origOnly: false, reranker: false },
    load() {
      try {
        const raw = localStorage.getItem(LS_SET);
        if (raw) this.data = Object.assign(this.data, JSON.parse(raw));
      } catch (e) {}
      return this.data;
    },
    save() {
      try { localStorage.setItem(LS_SET, JSON.stringify(this.data)); } catch (e) {}
    }
  };

  /* ---------- 题库 ---------- */
  function invalidateKeyPoints() { try { KeyPoints.idf = null; } catch (e) {} }

  const Bank = {
    data: { subjects: [], questions: [] },

    load() {
      try {
        const raw = localStorage.getItem(LS_BANK);
        if (raw) {
          const obj = JSON.parse(raw);
          if (obj && Array.isArray(obj.questions)) { this.data = obj; return true; }
        }
      } catch (e) {}
      return false;
    },

    save() {
      try { localStorage.setItem(LS_BANK, JSON.stringify(this.data)); } catch (e) {}
    },

    async loadPack(onProgress) {
      try {
        const res = await fetch('./bank-pack.json', { cache: 'force-cache' });
        if (!res.ok) return false;

        let pack;
        const total = Number(res.headers.get('content-length') || 0);
        if (res.body && res.body.getReader && total > 0) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let received = 0, text = '';
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            received += value.length;
            text += decoder.decode(value, { stream: true });
            if (onProgress) onProgress(Math.min(99, Math.round(received / total * 100)));
          }
          text += decoder.decode();
          if (onProgress) onProgress(100);
          pack = JSON.parse(text);
        } else {
          if (onProgress) onProgress(50);
          pack = await res.json();
          if (onProgress) onProgress(100);
        }
        if (!pack || !Array.isArray(pack.questions)) return false;
        Bank.defaultPackRaw = JSON.stringify({ subjects: pack.subjects || [], questions: pack.questions });
        // 存一份原始包快照，用于离线恢复
        try {
          if (localStorage.getItem('kq_packsnap_v1') !== String(pack.questions.length)) {
            const raw = JSON.stringify({ subjects: pack.subjects || [], questions: pack.questions, vec: pack.vec, sig: pack.sig });
            if (raw.length < 4000000) {
              VecDB.put('__pack__', raw).then(function () {
                try { localStorage.setItem('kq_packsnap_v1', String(pack.questions.length)); } catch (e) {}
              });
            }
          }
        } catch (e) {}

        Bank.packVersion = pack.version || '';
        if (pack.vec) Semantic.usePackVectors(pack.vec, pack.sig);

        // 只灌一次：灌过之后即使题库被删空，也不再回填
        const seeded = localStorage.getItem('kq_bank_seeded');
        if (!seeded && !this.data.questions.length) {
          this.data = { subjects: pack.subjects || [], questions: pack.questions };
          this.save();
          localStorage.setItem('kq_bank_seeded', '1');
          return true;
        }
        return false;
      } catch (e) { return false; }
    },

    questions: () => Bank.data.questions,
    subjects: () => Bank.data.subjects,

    chapterName(chapterId) {
      for (const s of this.data.subjects) {
        const c = (s.chapters || []).find((x) => x.id === chapterId);
        if (c) return { subject: s.id, subjectName: s.name, name: c.name };
      }
      return { subject: '', subjectName: '', name: '' };
    },

    groups() {
      const map = {};
      this.data.subjects.forEach((s) => { map[s.id] = s; });
      const out = [];
      const s632 = map['632'];
      if (s632) {
        const a = (s632.chapters || []).filter((c) => c.id.indexOf('632-a') === 0);
        const b = (s632.chapters || []).filter((c) => c.id.indexOf('632-b') === 0);
        if (a.length) out.push({ key: 'process', name: '食品加工学', chapters: a });
        if (b.length) out.push({ key: 'nutrition', name: '食品营养学', chapters: b });
      }
      const s837 = map['837'];
      if (s837) out.push({ key: 'chemistry', name: '食品化学', chapters: s837.chapters || [] });
      if (out.length) return out;
      return this.data.subjects.map((s) => ({ key: s.id, name: s.name, chapters: s.chapters || [] }));
    },

    pool(chapterIds, opt) {
      const o = opt || {};
      return this.data.questions.filter((q) => {
        if (o.origOnly && !q.isOriginal) return false;
        if (o.type && o.type !== 'all' && q.type !== o.type) return false;
        return chapterIds.indexOf(q.chapterId) >= 0;
      });
    },

    upsert(q) {
      invalidateKeyPoints();
      const idx = this.data.questions.findIndex((x) => x.id === q.id);
      if (idx >= 0) this.data.questions[idx] = q; else this.data.questions.push(q);
      this.save();
    },

    remove(id) {
      invalidateKeyPoints();
      this.data.questions = this.data.questions.filter((q) => q.id !== id);
      this.save();
    }
  };

  /** 恢复为内置默认题库（用 bank-pack.json 覆盖本地题库） */
  async function restoreDefaultBank() {
    // ① 内存里有原始包文本 → 直接解析重建（约 2ms，不联网）
    let pack = Bank.defaultPackRaw ? JSON.parse(Bank.defaultPackRaw) : null;

    // ② 内置题库（随应用打包，file:// 也能用）
    if (!pack && typeof window !== 'undefined' && window.__KQ_DEFAULT_BANK) {
      pack = JSON.parse(JSON.stringify(window.__KQ_DEFAULT_BANK));
    }
    if (!pack) {
      try {
        const res = await fetch('./bank-pack.json', { cache: 'no-cache' });
        if (res && res.ok) pack = await res.json();
      } catch (e) { pack = null; }
    }

    if (!pack) {
      // 离线 / file:// 打开时的兜底：读本地快照
      try {
        await VecDB.open();
        const raw = await VecDB.get('__pack__');
        if (raw) pack = typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch (e) { pack = null; }
    }
    if (!pack) throw new Error('读不到题库包（本地打开时请用线上地址）');
    if (!pack || !Array.isArray(pack.questions) || !pack.questions.length) throw new Error('题库包为空');
    Bank.data = {
      subjects: pack.subjects || [],
      questions: pack.questions.map((q, i) => ({
        id: q.id || ('q' + (i + 1)),
        subjectId: q.subjectId, chapterId: q.chapterId,
        type: q.type, question: q.question, answer: q.answer,
        isOriginal: !!q.isOriginal
      }))
    };
    Bank.save();
    if (pack.vec) Semantic.usePackVectors(pack.vec, pack.sig);
    invalidateKeyPoints();
    try { Recent.clear(); } catch (e) {}
    return Bank.data.questions.length;
  }

  /* ---------- 统计 ---------- */
  const Stats = {
    data: { days: {}, questions: {} },
    load() {
      try {
        const raw = localStorage.getItem(LS_STATS);
        if (raw) this.data = Object.assign({ days: {}, questions: {} }, JSON.parse(raw));
      } catch (e) {}
    },
    save() { try { localStorage.setItem(LS_STATS, JSON.stringify(this.data)); } catch (e) {} },
    todayKey() {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    record(questionId, score, pass) {
      const day = this.todayKey();
      const d = this.data.days[day] || (this.data.days[day] = { total: 0, right: 0 });
      d.total += 1;
      if (pass) d.right += 1;
      const q = this.data.questions[questionId] || (this.data.questions[questionId] = { total: 0, right: 0, best: 0 });
      q.total += 1;
      if (pass) q.right += 1;
      q.best = Math.max(q.best || 0, score);
      this.save();
    },
    dayList() {
      return Object.keys(this.data.days).sort().reverse().map((k) => ({
        day: k, total: this.data.days[k].total, right: this.data.days[k].right
      }));
    },
    questionList() {
      return Object.keys(this.data.questions).map((id) => ({
        id, total: this.data.questions[id].total, right: this.data.questions[id].right
      })).sort((a, b) => b.total - a.total);
    },
    removeDay(day) {
      if (this.data.days[day]) { delete this.data.days[day]; this.save(); }
    },
    reset() { this.data = { days: {}, questions: {} }; this.save(); }
  };

  /* ---------- 判分：字面 ---------- */
  function bigrams(s) {
    const t = plainText(s).toLowerCase();
    const set = new Set();
    for (let i = 0; i < t.length - 1; i++) set.add(t.slice(i, i + 2));
    return set;
  }

  function literalCoverage(answer, std) {
    const a = bigrams(answer);
    const s = bigrams(std);
    if (!s.size) return 0;
    let hit = 0;
    s.forEach((g) => { if (a.has(g)) hit += 1; });
    return hit / s.size;
  }

  const POINT_SPLIT = /(?:^|\n|[；;。])\s*(?:[（(]\s*\d{1,2}\s*[)）]|\d{1,2}\s*[.、)）]|[①②③④⑤⑥⑦⑧⑨⑩])/;

  function splitPoints(std) {
    const t = String(std || '').replace(/\*\*/g, '').trim();
    let parts;
    if (POINT_SPLIT.test(t)) parts = t.split(POINT_SPLIT);
    else if (t.includes('\n')) parts = t.split(/\n+/);
    else if (/[；;]/.test(t)) parts = t.split(/[；;]/);
    else {
      const sentences = t.split(/[。！？!?]+/).map((x) => x.trim()).filter((x) => plainText(x).length >= 6);
      parts = sentences.length >= 3 ? sentences : [t];
    }
    parts = parts.map((x) => x.trim()).filter((x) => plainText(x).length >= 4);
    return parts.length ? parts : [t];
  }

  /**
   * 解析人工关键词串
   * 格式：模块1→步骤→步骤 | 模块2→步骤 | 模块3
   * 约定：→ 表示先后顺序，| 分隔不同模块，数字/单位/术语原样保留
   */
  function parseKeys(str) {
    const s = String(str || '').trim();
    if (!s) return [];
    return s.split(/[|｜]|／/).map((mod) =>
      mod.split('→').map((x) => x.trim()).filter(Boolean)
    ).filter((m) => m.length);
  }

  /** 关键词覆盖：返回命中率、顺序是否符合、未命中词 */
  function keyCoverage(answer, keysStr) {
    const modules = parseKeys(keysStr);
    if (!modules.length) return null;
    const a = plainText(answer);
    let total = 0, hit = 0;
    const missed = [];
    let orderedOk = 0, orderedTotal = 0;

    modules.forEach((steps) => {
      const pos = [];
      steps.forEach((step) => {
        total += 1;
        const term = plainText(step);
        if (!term) { hit += 1; return; }
        const idx = a.indexOf(term);
        if (idx >= 0) { hit += 1; pos.push(idx); }
        else missed.push(step);
      });
      if (steps.length > 1) {
        orderedTotal += 1;
        let ok = true;
        for (let i = 1; i < pos.length; i++) if (pos[i] < pos[i - 1]) ok = false;
        if (pos.length === steps.length && ok) orderedOk += 1;
      }
    });

    return {
      ratio: total ? hit / total : 0,
      total, hit,
      orderedRatio: orderedTotal ? orderedOk / orderedTotal : 1,
      missed: missed.slice(0, 6),
      modules: modules.length
    };
  }

  /** 判分特征（只采集，不直接决定分数；用于后续拟合） */
  function analyzeFeatures(answer, question, reference, type) {
    const a = plainText(answer);
    const q = plainText(question || '');
    const r = plainText(reference || '');

    // ① 数字/单位命中：标准答案里的数字，你写了几个
    const nums = (String(reference).match(/\d+(?:\.\d+)?/g) || []);
    const numHit = nums.length ? nums.filter((n) => String(answer).includes(n)).length / nums.length : 0;

    // ② 题干关键词覆盖：题干里的实词是否出现在答案中
    const qWords = new Set();
    for (let i = 0; i + 2 <= q.length; i++) qWords.add(q.slice(i, i + 2));
    let qHit = 0;
    qWords.forEach((g) => { if (a.includes(g)) qHit += 1; });
    const qCover = qWords.size ? qHit / qWords.size : 0;

    // ③ 分点结构：是否用了 1/2/3、①②、- 等
    const structured = /(^|\n)\s*(\d+[、.）)]|[①②③④⑤⑥⑦⑧⑨⑩]|[-*·])/.test(String(answer)) ? 1 : 0;

    // ④ 未写完：结尾是标点缺失或只剩序号
    const tail = String(answer).trim().slice(-2);
    const unfinished = /(^|\n)\s*\d+[、.]?\s*$/.test(String(answer).trim()) || /[,，、:：]$/.test(String(answer).trim()) ? 1 : 0;

    // ⑤ 重复度：相邻 3 字重复比例（乱敲/凑字）
    let rep = 0, cnt = 0;
    for (let i = 0; i + 6 <= a.length; i += 1) {
      cnt += 1;
      if (a.slice(i, i + 3) === a.slice(i + 3, i + 6)) rep += 1;
    }
    const repeatRate = cnt ? rep / cnt : 0;

    // ⑥ 长度比 + 覆盖率
    const lenRatio = r.length ? a.length / r.length : 0;

    return {
      numHit: +numHit.toFixed(3),
      qCover: +qCover.toFixed(3),
      structured,
      unfinished,
      repeatRate: +repeatRate.toFixed(3),
      lenRatio: +lenRatio.toFixed(3)
    };
  }

  /** 乱敲/无内容判断：有效不同字符太少 */
  function isGibberish(answer) {
    const s = plainText(answer);
    if (s.length < 4) return true;
    return new Set(s).size < 6;
  }

  function gradeLiteral(answer, reference, type) {
    const points = splitPoints(reference);
    const flat = plainText(answer);
    let hit = 0;
    points.forEach((p) => { if (flat.includes(plainText(p).slice(0, 12))) hit += 1; });
    const hitRate = points.length ? hit / points.length : 0;
    const lit = literalCoverage(answer, reference);

    if (!KeyPoints.idf) KeyPoints.prepare();
    const keyCov = KeyPoints.coverageOf(points, answer);
    const isTerm = type === '名词解释';
    let score = 100 * (0.40 * hitRate + 0.30 * keyCov + 0.30 * lit);
    // 与语义判分保持同一套底线
    if (keyCov < 0.20) score = Math.min(score, 45);
    if (keyCov < 0.08) score = Math.min(score, 25);
    if (isGibberish(answer)) score = 0;
    else if (hit === 0 && lit < 0.05) score = Math.min(score, 15);
    score = Math.round(Math.max(0, Math.min(100, score)));
    return { score, pass: score > 0 && score >= 50, hitRate, literal: lit,iteral: lit, engine: 'literal' };
  }

  /* ---------- 判分：语义模型（可选，失败自动降级） ---------- */
  const Semantic = {
    status: 'idle',            // idle | loading | ready | failed
    listeners: [],
    progressListeners: [],
    onProgress(fn) { this.progressListeners.push(fn); },
    notifyProgress(p) { this.progressListeners.forEach((f) => { try { f(p); } catch (e) {} }); },
    onChange(fn) { this.listeners.push(fn); },
    setStatus(s) { this.status = s; this.listeners.forEach((f) => { try { f(s); } catch (e) {} }); },
    label() {
      return { idle: '模型未启动', loading: '模型加载中…', ready: '语义判分已启用', failed: '字面判分（模型未加载）' }[this.status] || '字面判分';
    },
    pipe: null,
    cache: new Map(),
    packVec: null,
    packSig: '',
    CDN: 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5/+esm',
    MIRROR: 'https://hf-mirror.com',
    MODEL: 'Xenova/bge-small-zh-v1.5',

    ensure() {
      if (this.status === 'idle') this.init();
    },

    mod: null,

    async init() {
      if (this.status === 'loading' || this.status === 'ready') return;
      await VecDB.open();
      this.setStatus('loading');
      try {
        const mod = await import(this.CDN);
        this.mod = mod;
        mod.env.allowLocalModels = false;
        mod.env.remoteHost = this.MIRROR;
        const files = new Map();
        this.pipe = await mod.pipeline('feature-extraction', this.MODEL, {
          dtype: 'q8',
          session_options: { graphOptimizationLevel: 'basic' },
          progress_callback: (data) => {
            try {
              if (data && data.status === 'progress' && data.file) {
                files.set(data.file, { loaded: data.loaded || 0, total: data.total || 0 });
                let loaded = 0, total = 0;
                files.forEach((v) => { loaded += v.loaded; total += v.total; });
                const pct = total ? Math.min(99, Math.round(loaded / total * 100)) : 0;
                this.notifyProgress(pct);
              } else if (data && data.status === 'done' && data.file) {
                files.set(data.file, { loaded: data.total || 1, total: data.total || 1 });
                let loaded = 0, total = 0;
                files.forEach((v) => { loaded += v.loaded; total += v.total; });
                this.notifyProgress(total ? Math.min(99, Math.round(loaded / total * 100)) : 99);
              }
            } catch (e) {}
          }
        });
        this.setStatus('ready');
        this.precomputeMissing();
      } catch (e) {
        this.setStatus('failed');
      }
    },

    /* 载入内置向量包（int8 + scale） */
    usePackVectors(vec, sig) {
      if (!vec) return;
      this.packVec = vec;
      this.packSig = sig || '';
    },

    packLookup(text) {
      if (!this.packVec) return null;
      const key = 'Xenova/bge-small-zh-v1.5|' + hash32(plainText(text));
      const item = this.packVec[key];
      if (!item) return null;
      if (this.cache.has('pack:' + key)) return this.cache.get('pack:' + key);
      const bin = atob(item.d);
      const out = new Float32Array(512);
      for (let i = 0; i < 512; i++) {
        let b = bin.charCodeAt(i);
        if (b > 127) b -= 256;
        out[i] = b * item.s / 127;
      }
      const arr = Array.from(out);
      this.cache.set('pack:' + key, arr);
      return arr;
    },

    keyOf(text) { return 'Xenova/bge-small-zh-v1.5|' + hash32(plainText(text)); },

    cachedKeyExists(text) {
      if (this.cache.has(text)) return true;
      const k = this.keyOf(text);
      if (this.cache.has('pack:' + k)) return true;
      if (this.packVec && this.packVec[k]) return true;
      return VecDB.keys.has(k);
    },

    progress() {
      const seen = new Set();
      let total = 0, cached = 0;
      Bank.questions().forEach((q) => {
        splitPoints(q.answer).forEach((p) => {
          if (seen.has(p)) return;
          seen.add(p);
          total += 1;
          if (this.cachedKeyExists(p)) cached += 1;
        });
      });
      let qTotal = 0, qCached = 0;
      Bank.questions().forEach((q) => {
        const pts = splitPoints(q.answer);
        qTotal += 1;
        if (pts.every((p) => this.cachedKeyExists(p))) qCached += 1;
      });
      return {
        total, cached, pct: total ? Math.round(cached / total * 100) : 0,
        qTotal, qCached
      };
    },

    precomputing: false,

    async precomputeMissing(onTick) {
      if (this.precomputing || this.status !== 'ready') return;
      this.precomputing = true;
      const seen = new Set();
      const todo = [];
      Bank.questions().forEach((q) => {
        splitPoints(q.answer).forEach((p) => {
          if (seen.has(p)) return;
          seen.add(p);
          if (!this.cachedKeyExists(p)) todo.push(p);
        });
      });
      for (let i = 0; i < todo.length; i++) {
        try { await this.embed(todo[i]); } catch (e) {}
        if (onTick) onTick();
        // 每条之间让出主线程，避免界面卡死、进度条一次性跳完
        await new Promise(function (r) {
          if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { r(); });
          else setTimeout(r, 0);
        });
      }
      this.precomputing = false;
      if (onTick) onTick();
    },

    async embed(text) {
      const key = String(text || '');
      if (this.cache.has(key)) return this.cache.get(key);
      const packed = this.packLookup(key);
      if (packed) { this.cache.set(key, packed); return packed; }

      const vk = this.keyOf(key);
      if (VecDB.keys.has(vk)) {
        const stored = await VecDB.get(vk);
        if (stored) { const arr = Array.from(stored); this.cache.set(key, arr); return arr; }
      }
      const out = await this.pipe(key, { pooling: 'mean', normalize: true });
      const vec = Array.from(out.data);
      this.cache.set(key, vec);
      VecDB.put(vk, new Float32Array(vec));
      return vec;
    },

    cosine(a, b) {
      let dot = 0;
      for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
      return dot;
    },

    /* ---------- 重排模型（交叉编码器，+266MB） ---------- */
    RERANK_MODEL: 'Xenova/bge-reranker-base',
    rerankTok: null,
    rerankModel: null,
    rerankStatus: 'idle',        // idle | loading | ready | failed
    rerankListeners: [],
    onRerank(fn) { this.rerankListeners.push(fn); },
    notifyRerank(s) { this.rerankStatus = s; this.rerankListeners.forEach((f) => { try { f(s); } catch (e) {} }); },

    async initReranker() {
      if (this.rerankStatus === 'loading' || this.rerankStatus === 'ready') return;
      this.notifyRerank('loading');
      try {
        if (!this.mod) {
          this.mod = await import(this.CDN);
        }
        const { AutoTokenizer, AutoModelForSequenceClassification } = this.mod;
        const files = new Map();
        const onProg = (d) => {
          try {
            if (d && d.status === 'progress' && d.file) {
              files.set(d.file, { loaded: d.loaded || 0, total: d.total || 0 });
              let l = 0, t = 0;
              files.forEach((v) => { l += v.loaded; t += v.total; });
              this.notifyRerank('loading:' + (t ? Math.min(99, Math.round(l / t * 100)) : 0));
            }
          } catch (e) {}
        };
        const gpuOk = (typeof navigator !== 'undefined' && navigator.gpu);
        const tryLoad = async (device) => AutoModelForSequenceClassification.from_pretrained(
          this.RERANK_MODEL, device ? { dtype: 'q8', device, progress_callback: onProg } : { dtype: 'q8', progress_callback: onProg });

        this.rerankTok = await AutoTokenizer.from_pretrained(this.RERANK_MODEL);
        if (gpuOk) {
          try { this.rerankModel = await tryLoad('webgpu'); } catch (e) { this.rerankModel = null; }
        }
        if (!this.rerankModel) this.rerankModel = await tryLoad(null);
        this.notifyRerank('ready');

        // ③ 预热：先跑一次，避免首次判分的额外开销
        try {
          const warm = this.rerankTok(['预热'], ['预热测试'], { padding: true, truncation: true, max_length: 32 });
          await this.rerankModel(warm);
        } catch (e) {}
      } catch (e) {
        this.notifyRerank('failed');
      }
    },

    rerankCache: new Map(),

    /** 批量打分：points 一次前向（比逐条快 2~4 倍） */
    async rerankBatch(answer, points) {
      if (this.rerankStatus !== 'ready' || !points.length) return null;
      const cacheKey = (pt) => answer.length + '|' + pt.length + '|' + plainText(answer).slice(0, 40) + '|' + plainText(pt).slice(0, 40);
      const cached = points.map((pt) => this.rerankCache.get(cacheKey(pt)));
      if (cached.every((v) => v != null)) return cached;

      try {
        const qs = points.map(() => answer);
        const inputs = this.rerankTok(qs, points, { padding: true, truncation: true, max_length: 256 });
        const out = await this.rerankModel(inputs);
        const data = out.logits.data;
        const res = points.map((pt, i) => {
          const logit = data[i];
          const s = 1 / (1 + Math.exp(-logit));
          if (this.rerankCache.size < 800) this.rerankCache.set(cacheKey(pt), s);
          return s;
        });
        return res;
      } catch (e) {
        // 批量失败 → 退回逐条
        const out = [];
        for (const pt of points) out.push(await this.rerankSingle(answer, pt));
        return out;
      }
    },

    async rerankSingle(answer, point) {
      try {
        const inputs = this.rerankTok([answer], [point], { padding: true, truncation: true, max_length: 256 });
        const out = await this.rerankModel(inputs);
        return 1 / (1 + Math.exp(-out.logits.data[0]));
      } catch (e) { return 0; }
    },

    // 余弦校准：0.45 以下视作无关，0.82 以上视作同义
    calib(cos) {
      const v = (cos - 0.50) / (0.86 - 0.50);   // 更严：0.50 以下记 0
      return Math.max(0, Math.min(1, v));
    },

    async grade(answer, reference, type, keys) {
      const points = splitPoints(reference);
      const flat = plainText(answer).toLowerCase();
      const isTerm = type === '名词解释';

      // 关键词关卡（IDF 加权要点覆盖）
      if (!KeyPoints.idf) KeyPoints.prepare();
      const keyCov = KeyPoints.coverageOf(points, answer);

      // ① 有重排模型：逐要点成对打分（最准）
      if (this.rerankStatus === 'ready') {
        // 先用向量粗判，只把「说不准」的要点送重排
        const ansVec0 = await this.embed(answer);
        const cosList = [];
        for (const pt of points) {
          let c = 0;
          try { c = this.cosine(ansVec0, await this.embed(pt)); } catch (e) { c = 0; }
          cosList.push(c);
        }
        const ambiguous = [];
        const scores = cosList.map((c, i) => {
          if (c >= 0.86) return 0.9;              // 明显对：不送重排
          if (c <= 0.42) return Math.max(0, c - 0.1); // 明显错：不送重排
          ambiguous.push(i);
          return null;
        });
        if (ambiguous.length) {
          const sub = ambiguous.map((i) => points[i]);
          const got = await this.rerankBatch(answer, sub);
          if (got) ambiguous.forEach((i, k) => { scores[i] = got[k]; });
          else ambiguous.forEach((i) => { scores[i] = this.calib(cosList[i]); });
        }
        scores.forEach((s, i) => { if (s == null) scores[i] = this.calib(cosList[i]); });
        const rMean = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        let literalHits = 0;
        points.forEach((pt) => { if (literalCoverage(answer, pt) >= 0.4) literalHits += 1; });
        const rHit = scores.length
          ? Math.max(scores.filter((s) => s >= 0.5).length, literalHits) / points.length
          : 0;

        const lenAns = plainText(answer).length || 1;
        const lenRef = plainText(reference).length || 1;
        const lenFactor = Math.min(1, 0.5 + 0.5 * Math.sqrt(lenAns / lenRef));

        const litR = literalCoverage(answer, reference);
        let score = 100 * (0.35 * rHit + 0.25 * rMean + 0.25 * keyCov + 0.15 * litR) * lenFactor;
        if (keyCov < 0.20) score = Math.min(score, 45);   // 要点没覆盖到 → 不及格
        if (keyCov < 0.08) score = Math.min(score, 25);
        if (rMean < 0.25 && litR < 0.45) score = Math.min(score, 30);
        if (litR >= 0.45 && keyCov >= 0.2) score = Math.max(score, 55);
        if (isGibberish(answer)) score = 0;                    // 乱敲 → 0
        else if (rHit === 0 && litR < 0.05) score = Math.min(score, 15);
        score = Math.round(Math.max(0, Math.min(100, score)));
        return { score, pass: score > 0 && score >= 50, hitRate: rHit, literal: litR, keyCov, semantic: rMean, engine: 'rerank' };
      }

      // ② 无重排：向量 + 关键词
      const ansVec = await this.embed(answer);
      let hit = 0;
      let calibSum = 0;
      const HIT_COS = 0.74;
      for (const pt of points) {
        const ptCov = literalCoverage(answer, pt);
        const litHit = flat.includes(plainText(pt).slice(0, 12).toLowerCase()) || ptCov >= 0.4;
        let cos = 0;
        try {
          const pv = await this.embed(pt);
          cos = this.cosine(ansVec, pv);
        } catch (e) { cos = 0; }
        calibSum += this.calib(cos);
        if (litHit || cos >= HIT_COS) hit += 1;
      }
      const hitRate = points.length ? hit / points.length : 0;
      const calibMean = points.length ? calibSum / points.length : 0;
      const lit = literalCoverage(answer, reference);

      const lenAns = plainText(answer).length || 1;
      const lenRef = plainText(reference).length || 1;
      const lenFactor = Math.min(1, 0.5 + 0.5 * Math.sqrt(lenAns / lenRef));

      const base = 0.35 * hitRate + 0.25 * calibMean + 0.25 * keyCov + 0.15 * lit;
      let score = 100 * base * lenFactor;

      if (keyCov < 0.20) score = Math.min(score, 45);
      if (keyCov < 0.08) score = Math.min(score, 25);
      if (isGibberish(answer)) score = 0;
      else if (hitRate === 0 && lit < 0.05) score = Math.min(score, 15);
      if (lit >= 0.45 && keyCov >= 0.2) score = Math.max(score, 55);
      score = Math.round(Math.max(0, Math.min(100, score)));
      return { score, pass: score > 0 && score >= 50, hitRate, literal: lit, keyCov, semantic: calibMean, engine: 'semantic' };
    }
  };

  /* ---------- 统一判分入口 ---------- */
  async function grade(answer, reference, type, keys) {
    const ref = reference || '';
    Semantic.ensure();
    if (Semantic.status === 'ready') {
      try { return await Semantic.grade(answer, ref, type, keys); } catch (e) { /* 降级 */ }
    }
    return gradeLiteral(answer, ref, type);
  }

  function gradeSync(answer, reference, type) {
    return gradeLiteral(answer, reference || '', type);
  }

  /* ---------- .doc 导入导出（沿用原格式） ---------- */
  const DOC_HEADER = '章节：';

  function buildDocText(bank) {
    const b = bank || Bank.data;
    const qmap = {};
    b.subjects.forEach((s) => (s.chapters || []).forEach((c) => { qmap[c.id] = { subject: s.name, chapter: c.name }; }));
    const lines = [];
    b.questions.forEach((q) => {
      const loc = qmap[q.chapterId] || { subject: '', chapter: '' };
      const chapterText = loc.chapter ? (loc.subject + ' · ' + loc.chapter) : '';
      if (chapterText) lines.push('章节：' + chapterText);
      lines.push('题型：' + (q.type || ''));
      lines.push('题目：' + (q.question || '').replace(/\n/g, ' '));
      const ans = (q.answer || '').replace(/\r/g, '');
      const ansLines = ans.split('\n');
      lines.push('答案：' + ansLines[0]);
      for (let i = 1; i < ansLines.length; i++) lines.push(ansLines[i]);
      if (q.isOriginal) lines.push('原题：是');
      lines.push('');
    });
    return lines.join('\n');
  }

  function buildDocFile(bank) {
    const body = escapeHtml(buildDocText(bank));
    return '<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>题库</title></head>' +
      '<body><pre style="white-space:pre-wrap;font-family:inherit">' + body + '</pre></body></html>';
  }

  function stripHtmlTags(text) {
    let body = String(text || '');
    const isHtml = /<(pre|p|br|div|html|body|span)[\s>]/i.test(body);
    if (!isHtml) return body.replace(/\r\n?/g, '\n');   // 纯文本原样返回
    const preStart = body.indexOf('<pre');
    const preEnd = body.lastIndexOf('</pre>');
    if (preStart >= 0 && preEnd > preStart) body = body.slice(preStart, preEnd);
    return body
      .replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
      .replace(/\r\n?/g, '\n');
  }

  function parseDocText(text) {
    const body = stripHtmlTags(text);
    // 以「章节：」为块边界切分；没有章节行时退回整篇
    let chunks = body.split(/\n(?=\s*章节\s*[:：])/);
    if (chunks.length === 1) chunks = [body];

    const out = [];
    let lastChapter = '';
    let lastType = '';

    chunks.forEach((chunk) => {
      const typeM = chunk.match(/题型\s*[:：]\s*([^\n]*)/);
      const qM = chunk.match(/题目\s*[:：]\s*([^\n]*)/);
      if (!qM) return;
      const chM = chunk.match(/章节\s*[:：]\s*([^\n]*)/);
      if (chM) lastChapter = chM[1].trim();
      if (typeM) lastType = typeM[1].trim();

      const afterQ = chunk.slice(chunk.indexOf(qM[0]) + qM[0].length);
      const beforeOrig = afterQ.split(/\n\s*原题\s*[:：]/)[0];
      const keyM = null;
      const ansM = beforeOrig.match(/答案\s*[:：]([\s\S]*)$/);
      const answer = ansM ? ansM[1].replace(/^\s*\n/, '').trim() : '';
      const orig = /原题\s*[:：]\s*(是|1|true|yes|y|✓|√)/i.test(chunk);

      out.push({
        chapter: lastChapter,
        type: lastType || '名词解释',
        question: qM[1].trim(),
        answer: answer,
        keys: keyM ? keyM[1].trim() : '',
        orig: orig
      });
    });
    return out;
  }

  function resolveChapter(text) {
    const s = String(text || '').replace(/\s/g, '');
    if (!s) return null;
    const list = [];
    Bank.subjects().forEach((subj) => {
      (subj.chapters || []).forEach((ch) => {
        list.push({
          subjectId: subj.id,
          chapterId: ch.id,
          full: (subj.name + '·' + ch.name).replace(/\s/g, ''),
          name: (ch.name || '').replace(/\s/g, ''),
          subjName: (subj.name || '').replace(/\s/g, '')
        });
      });
    });

    // ① 完整匹配（科目名·章节名）
    let hit = list.find((c) => c.full === s);
    if (hit) return { subjectId: hit.subjectId, chapterId: hit.chapterId };

    // ② 章节名完全相同
    hit = list.find((c) => c.name && c.name === s);
    if (hit) return { subjectId: hit.subjectId, chapterId: hit.chapterId };

    // ③ 先锁定科目（题干里提到科目名）
    let scope = list;
    const subjHit = list.filter((c) => c.subjName && s.includes(c.subjName));
    if (subjHit.length) {
      const longestSubj = subjHit.reduce((a, b) => (a.subjName.length >= b.subjName.length ? a : b));
      scope = list.filter((c) => c.subjName === longestSubj.subjName);
    }

    // ④ 章名被包含 → 取最长的（先在本科目内找）
    let best = null;
    scope.forEach((c) => {
      if (!c.name) return;
      if (s.includes(c.name) && (!best || c.name.length > best.name.length)) best = c;
    });
    if (best) return { subjectId: best.subjectId, chapterId: best.chapterId };

    // ⑤ 前缀匹配：文档写"工艺·绪论"，章节叫"绪论与原料"
    const residual = s.split('·').pop();
    if (residual && residual.length >= 2) {
      let pre = null;
      scope.forEach((c) => {
        if (!c.name) return;
        if (c.name.startsWith(residual) && (!pre || c.name.length < pre.name.length)) pre = c;
      });
      if (pre) return { subjectId: pre.subjectId, chapterId: pre.chapterId };
    }

    // ④ 只给了科目名 → 归到该科目第一章
    let bySubj = null;
    list.forEach((c) => {
      if (c.subjName && s.includes(c.subjName) && (!bySubj || c.subjName.length > bySubj.subjName.length)) bySubj = c;
    });
    if (bySubj) return { subjectId: bySubj.subjectId, chapterId: bySubj.chapterId };

    return null;
  }

  function importQuestions(parsed, mode) {
    invalidateKeyPoints();
    setTimeout(function () {
      try { if (Semantic.status === 'ready' && Semantic.precomputeMissing) Semantic.precomputeMissing(); } catch (e) {}
    }, 800);
    const target = mode === 'replace' ? [] : Bank.questions().slice();
    const seen = new Set(target.map((q) => plainText(q.question) + '|' + q.chapterId));
    let added = 0, updated = 0, skipped = 0;
    const first = Bank.subjects()[0] || { id: '', chapters: [] };
    const firstCh = (first.chapters || [])[0] || { id: '' };

    parsed.forEach((p) => {
      const loc = resolveChapter(p.chapter) || { subjectId: first.id, chapterId: firstCh.id };
      const key = plainText(p.question) + '|' + loc.chapterId;
      const exist = target.find((q) => plainText(q.question) === plainText(p.question) && q.chapterId === loc.chapterId);
      if (exist) {
        if (mode === 'replace') { skipped += 1; return; }
        if (p.answer) exist.answer = p.answer;
        if (p.keys) exist.keys = p.keys;
        exist.type = p.type || exist.type;
        exist.isOriginal = !!p.orig;
        updated += 1;
        return;
      }
      if (seen.has(key)) { skipped += 1; return; }
      target.push({
        id: 'q' + Date.now() + '_' + added,
        subjectId: loc.subjectId,
        chapterId: loc.chapterId,
        type: p.type || '名词解释',
        question: p.question,
        answer: p.answer,
        keys: p.keys || '',
        isOriginal: !!p.orig
      });
      seen.add(key);
      added += 1;
    });

    Bank.data.questions = target;
    Bank.save();
    return { added, updated, skipped };
  }

  /**
   * 刷新到最新版
   * @param {boolean} deep true 时才清页面缓存；默认只注销 SW 后刷新
   */
  async function forceUpdate(deep) {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    } catch (e) {}
    if (deep === true) {
      try {
        const keys = await caches.keys();
        // 只清页面缓存，保留 transformers-cache（模型 23MB 不重下）
        await Promise.all(keys.filter((k) => k.indexOf('kaoyan') === 0).map((k) => caches.delete(k)));
      } catch (e) {}
    }
    location.reload();
  }

  /** 导出向量包（用于生成新的 bank-pack.json） */
  async function exportVectors() {
    await VecDB.open();
    const vec = {};
    const seen = new Set();
    let total = 0, missing = 0;
    const qs = Bank.questions();

    for (const q of qs) {
      for (const pt of splitPoints(q.answer)) {
        if (seen.has(pt)) continue;
        seen.add(pt);
        total += 1;
        const key = Semantic.keyOf(pt);
        if (Semantic.packVec && Semantic.packVec[key]) { vec[key] = Semantic.packVec[key]; continue; }

        let v = Semantic.cache.get(pt);
        if (!v && VecDB.keys.has(key)) {
          const stored = await VecDB.get(key);
          if (stored) v = Array.from(stored);
        }
        if (!v) { missing += 1; continue; }

        let max = 0;
        for (let i = 0; i < v.length; i++) max = Math.max(max, Math.abs(v[i]));
        const s = max ? max / 127 : 1;
        const i8 = new Int8Array(v.length);
        for (let i = 0; i < v.length; i++) i8[i] = Math.max(-127, Math.min(127, Math.round(v[i] / s)));
        let bin = '';
        for (let i = 0; i < i8.length; i++) bin += String.fromCharCode(i8[i] & 0xff);
        vec[key] = { d: btoa(bin), s: s };
      }
    }
    return { sig: 'Xenova/bge-small-zh-v1.5|q8', total, missing, vec };
  }

  /* ---------- 关键词关卡：IDF 加权的要点覆盖 ---------- */
  const KeyPoints = {
    idf: null,
    df: null,
    N: 0,

    bg(text) {
      const s = plainText(text);
      const out = [];
      for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
      return out;
    },

    prepare() {
      const points = [];
      Bank.questions().forEach((q) => splitPoints(q.answer).forEach((x) => points.push(x)));
      const df = new Map();
      points.forEach((pt) => {
        const seen = new Set(this.bg(pt));
        seen.forEach((g) => df.set(g, (df.get(g) || 0) + 1));
      });
      this.df = df;
      this.N = Math.max(1, points.length);
      this.idf = new Map();
      df.forEach((v, k) => this.idf.set(k, Math.log(1 + this.N / (1 + v))));
    },

    weight(g) {
      if (!this.idf) return 1;
      return this.idf.get(g) || Math.log(1 + this.N);
    },

    /** 单要点：答案覆盖了该要点多少「信息量」，返回 0~1 */
    coverage(point, answerText) {
      const ref = this.bg(point);
      if (!ref.length) return 0;
      const ans = new Set(this.bg(answerText));
      let total = 0, hit = 0;
      ref.forEach((g) => {
        const w = this.weight(g);
        total += w;
        if (ans.has(g)) hit += w;
      });
      return total ? hit / total : 0;
    },

    /** 整题：按要点求平均覆盖 */
    coverageOf(points, answerText) {
      if (!points.length) return 0;
      let sum = 0;
      points.forEach((p) => { sum += this.coverage(p, answerText); });
      return sum / points.length;
    }
  };

  /* ---------- 答题记录（纯记录，不参与判分/抽取） ---------- */
  const LS_LOG = 'kaoyanQuizLog_v1';

  const Log = {
    data: [],
    load() {
      try {
        const raw = localStorage.getItem(LS_LOG);
        this.data = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(this.data)) this.data = [];
      } catch (e) { this.data = []; }
      return this.data;
    },
    save() {
      try { localStorage.setItem(LS_LOG, JSON.stringify(this.data)); } catch (e) {}
    },
    add(entry) {
      this.data.push(entry);
      if (this.data.length > 1500) this.data = this.data.slice(-1500);
      this.save();
    },
    setFix(logIndex, fixScore) {
      const e = this.data[logIndex];
      if (e) { e.fix = fixScore; this.save(); }
    },
    clear() { this.data = []; this.save(); },
    count() { return this.data.length; }
  };

  /** 导出训练用 JSONL：特征 + 标签 */
  function buildTrainJsonl() {
    return Log.data.filter((e) => typeof e.fix === 'number' || e.score >= 0).map((e) => JSON.stringify({
      hit: e.hitRate || 0,
      lit: e.literal || 0,
      keyCov: e.keyCov || 0,
      sem: e.semantic || 0,
      engine: e.engine || '',
      type: e.type || '',
      lenRatio: e.lenRatio || 0,
      numHit: e.numHit || 0,
      qCover: e.qCover || 0,
      structured: e.structured || 0,
      unfinished: e.unfinished || 0,
      repeatRate: e.repeatRate || 0,
      auto: e.score,
      label: typeof e.fix === 'number' ? e.fix : e.score
    })).join('\n');
  }

  function buildLogText() {
    if (!Log.data.length) return '（还没有答题记录）';
    const lines = ['答题记录 · 共 ' + Log.data.length + ' 条', '导出时间：' + new Date().toLocaleString(), ''];
    Log.data.forEach((e, i) => {
      lines.push('【' + (i + 1) + '】' + (e.time || ''));
      lines.push('题目：' + (e.question || ''));
      lines.push('题型：' + (e.type || '') + '　章节：' + (e.chapter || ''));
      lines.push('我的答案：' + (e.answer || '（空）'));
      lines.push('标准答案：' + (e.reference || ''));
      const eng = e.engine === 'rerank' ? '重排+向量' : (e.engine === 'semantic' ? '向量' : '字面');
      lines.push('得分：' + e.score + (typeof e.fix === 'number' ? '　修正分：' + e.fix : '') +
        '　命中率：' + Math.round((e.hitRate || 0) * 100) + '%' +
        '　字面覆盖：' + Math.round((e.literal || 0) * 100) + '%' +
        (typeof e.keyCov === 'number' ? '　关键词覆盖：' + Math.round(e.keyCov * 100) + '%' : '') +
        (typeof e.semantic === 'number'
          ? (e.engine === 'rerank' ? '　重排置信：' + e.semantic.toFixed(3) : '　语义相似：' + e.semantic.toFixed(3))
          : '') +
        '　引擎：' + eng);
      lines.push('');
    });
    return lines.join('\n');
  }

  /** 一次性修复：早期导入把"碳水"题归到了"水"章节 */
  function fixChaptersOnce() {
    try {
      if (localStorage.getItem('kq_chapfix_v1')) return;
      const carby = /糖|淀粉|糊精|焦糖|褐变|多糖|低聚|糖苷|果胶|纤维素|蜜饯/;
      let moved = 0;
      Bank.data.questions.forEach((q) => {
        if (q.chapterId === '837-2' && carby.test(q.question || '')) { q.chapterId = '837-4'; moved += 1; }
      });
      if (moved) Bank.save();
      localStorage.setItem('kq_chapfix_v1', '1');
      if (moved) console.log('[fix] 已把 ' + moved + ' 道碳水题移回「碳水化合物」');
    } catch (e) {}
  }

  /** 统一排序：章节 → 题型（名词解释<简答<论述） → 题目字数 → 首尾相同者相邻 */
  function sortQuestions(list) {
    const chapOrder = {};
    let ci = 0;
    Bank.subjects().forEach((s) => (s.chapters || []).forEach((c) => { chapOrder[c.id] = ci++; }));
    const typeOrder = { '名词解释': 0, '简答题': 1, '论述题': 2 };
    const co = (q) => (chapOrder[q.chapterId] == null ? 999 : chapOrder[q.chapterId]);
    const to = (q) => (typeOrder[q.type] == null ? 9 : typeOrder[q.type]);
    const len = (q) => plainText(q.question || '').length;
    const head = (q) => (q.question || '').slice(0, 3);
    const tail = (q) => (q.question || '').slice(-3);

    const base = list.slice().sort((a, b) =>
      co(a) - co(b) || to(a) - to(b) || len(a) - len(b) ||
      head(a).localeCompare(head(b), 'zh') || tail(a).localeCompare(tail(b), 'zh'));

    // 二次聚拢：同一「章节+题型+字数」里，开头或结尾相同的排在一起
    const used = new Set();
    const out = [];
    const sameBand = (a, b) => co(a) === co(b) && to(a) === to(b) && len(a) === len(b);

    for (let i = 0; i < base.length; i++) {
      const q = base[i];
      if (used.has(q.id)) continue;
      used.add(q.id);
      out.push(q);
      const h = head(q), t3 = tail(q);
      for (let j = i + 1; j < base.length; j++) {
        const o = base[j];
        if (used.has(o.id) || !sameBand(q, o)) continue;
        if (head(o) === h || tail(o) === t3) { used.add(o.id); out.push(o); }
      }
    }
    return out;
  }

  /* ---------- 抽题记忆：避免连续抽到同一批 ---------- */
  const LS_RECENT = 'kaoyanRecent_v1';
  const Recent = {
    ids: [],
    load() {
      try {
        const raw = localStorage.getItem(LS_RECENT);
        this.ids = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(this.ids)) this.ids = [];
      } catch (e) { this.ids = []; }
      return this.ids;
    },
    save() { try { localStorage.setItem(LS_RECENT, JSON.stringify(this.ids.slice(-300))); } catch (e) {} },
    add(list) {
      list.forEach((q) => {
        this.ids = this.ids.filter((id) => id !== q.id);
        this.ids.push(q.id);
      });
      this.save();
    },
    clear() { this.ids = []; this.save(); }
  };

  /** 优先抽「最近没做过」的题，做过的排后面 */
  function pickFresh(pool, count) {
    const n = Math.min(count || 5, pool.length);
    const recent = new Set(Recent.ids);
    const fresh = [], used = [];
    shuffle(pool).forEach((q) => { (recent.has(q.id) ? used : fresh).push(q); });
    const out = fresh.slice(0, n);
    if (out.length < n) out.push.apply(out, used.slice(0, n - out.length));
    Recent.add(out);
    return out;
  }

  /* ---------- 抽题 / 组卷 ---------- */
  function pickRandom(opt, count) {
    const o = opt || {};
    const pool = Bank.questions().filter((q) => {
      if (o.origOnly && !q.isOriginal) return false;
      if (o.type && o.type !== 'all' && q.type !== o.type) return false;
      return true;
    });
    return sortQuestions(pickFresh(pool, count || 5));
  }

  function buildExam() {
    const spec = { '名词解释': 10, '简答题': 10, '论述题': 2 };
    const out = [];
    Object.keys(spec).forEach((type) => {
      const pool = Bank.questions().filter((q) => q.type === type);
      out.push.apply(out, pickFresh(pool, spec[type]));
    });
    return out;
  }

  window.App = {
    VERSION, forceUpdate, Bank, Stats, Settings, Semantic,
    grade, gradeSync, splitPoints, plainText, escapeHtml, shuffle,
    pickRandom, buildExam, pickFresh, sortQuestions, getPackVersion() { return (Bank.packVersion || '') + ''; }, Recent, Log, buildLogText, buildTrainJsonl, KeyPoints, analyzeFeatures, fixChaptersOnce, exportVectors, parseKeys, keyCoverage, restoreDefaultBank,
    buildDocText, buildDocFile, parseDocText, importQuestions,
    bigrams, literalCoverage
  };
})();
