/* ============================================================
   core.js —— 数据、存储、判分、题库、统计（PC / 手机共用）
   不包含任何布局与 DOM 结构
   ============================================================ */
(function () {
  'use strict';

  const VERSION = 'v1.0.0 · 2026-11-28';
  const LS_BANK = 'kaoyanQuizBank_v3';
  const LS_STATS = 'kaoyanQuizStats_v1';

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

  /* ---------- 题库 ---------- */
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

    async loadPack() {
      try {
        const res = await fetch('./bank-pack.json', { cache: 'force-cache' });
        if (!res.ok) return false;
        const pack = await res.json();
        if (!pack || !Array.isArray(pack.questions)) return false;
        if (!this.data.questions.length) {
          this.data = { subjects: pack.subjects || [], questions: pack.questions };
          this.save();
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
        if (c) return { subject: s.id, name: c.name };
      }
      return { subject: '', name: '' };
    },

    /* 三大科目分组：632-a* 加工学、632-b* 营养学、837 食品化学 */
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

    poolAll(opt) {
      const o = opt || {};
      return this.data.questions.filter((q) => {
        if (o.origOnly && !q.isOriginal) return false;
        if (o.type && o.type !== 'all' && q.type !== o.type) return false;
        return true;
      });
    },

    upsert(q) {
      const idx = this.data.questions.findIndex((x) => x.id === q.id);
      if (idx >= 0) this.data.questions[idx] = q; else this.data.questions.push(q);
      this.save();
    },

    remove(id) {
      this.data.questions = this.data.questions.filter((q) => q.id !== id);
      this.save();
    },

    countsByChapter() {
      const map = {};
      this.data.questions.forEach((q) => {
        map[q.chapterId] = (map[q.chapterId] || 0) + 1;
      });
      return map;
    }
  };

  /* ---------- 统计 ---------- */
  const Stats = {
    data: { days: {}, questions: {} },

    load() {
      try {
        const raw = localStorage.getItem(LS_STATS);
        if (raw) { this.data = Object.assign({ days: {}, questions: {} }, JSON.parse(raw)); }
      } catch (e) {}
    },

    save() {
      try { localStorage.setItem(LS_STATS, JSON.stringify(this.data)); } catch (e) {}
    },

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
        id, total: this.data.questions[id].total, right: this.data.questions[id].right, best: this.data.questions[id].best || 0
      })).sort((a, b) => b.total - a.total);
    },

    reset() {
      this.data = { days: {}, questions: {} };
      this.save();
    }
  };

  /* ---------- 判分（字面，模型就绪后可交给模型） ---------- */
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

  function grade(answer, reference) {
    const points = splitPoints(reference);
    const flat = plainText(answer);
    let hit = 0;
    points.forEach((p) => {
      const key = plainText(p).slice(0, 12);
      if (key && flat.includes(key)) hit += 1;
    });
    const hitRate = points.length ? hit / points.length : 0;
    const lit = literalCoverage(answer, reference);
    const score = Math.round(Math.max(0, Math.min(100, 100 * (0.55 * hitRate + 0.45 * lit))));
    return {
      score,
      pass: score >= 50,
      hitRate,
      literal: lit,
      points: points.map((p) => ({ text: p, hit: flat.includes(plainText(p).slice(0, 12)) }))
    };
  }

  /* ---------- 会话 ---------- */
  function buildQuiz(pool, n) {
    const num = Math.max(1, Math.min(Number(n) || 5, pool.length));
    return shuffle(pool).slice(0, num);
  }

  window.App = { VERSION, Bank, Stats, grade, splitPoints, plainText, escapeHtml, shuffle, buildQuiz, bigrams, literalCoverage };
})();
