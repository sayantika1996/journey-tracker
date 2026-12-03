'use strict';

(function () {
  const KEY = 'tirzTracker.v1';
  const SITES = ['Abdomen – left', 'Abdomen – right', 'Thigh – left', 'Thigh – right', 'Upper arm – left', 'Upper arm – right'];
  const SEV = ['None', 'Mild', 'Moderate', 'Severe'];
  const SYMPTOMS = [
    ['nausea', 'Nausea'], ['constipation', 'Constipation'], ['diarrhea', 'Diarrhea'],
    ['reflux', 'Reflux'], ['fatigue', 'Fatigue'], ['headache', 'Headache']
  ];
  const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Shake / drink'];
  const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

  const FOODS = [
    { g: 'Protein: meat, fish & eggs', name: 'Chicken breast, cooked', serving: '4 oz (113 g)', protein: 35, calories: 185, fiber: 0 },
    { g: 'Protein: meat, fish & eggs', name: 'Salmon, cooked', serving: '4 oz (113 g)', protein: 25, calories: 230, fiber: 0 },
    { g: 'Protein: meat, fish & eggs', name: 'Shrimp, cooked', serving: '4 oz (113 g)', protein: 27, calories: 115, fiber: 0 },
    { g: 'Protein: meat, fish & eggs', name: 'Tuna, canned in water, drained', serving: '1 can (~4 oz)', protein: 26, calories: 110, fiber: 0 },
    { g: 'Protein: meat, fish & eggs', name: 'Eggs, large', serving: '2 eggs', protein: 12, calories: 145, fiber: 0 },
    { g: 'Protein: meat, fish & eggs', name: 'Liquid egg whites', serving: '1 cup', protein: 26, calories: 125, fiber: 0 },
    { g: 'Protein: vegetarian', name: 'Paneer', serving: '100 g', protein: 18, calories: 290, fiber: 0 },
    { g: 'Protein: vegetarian', name: 'Tofu, firm', serving: '100 g', protein: 17, calories: 145, fiber: 2 },
    { g: 'Protein: vegetarian', name: 'Edamame, shelled', serving: '1 cup', protein: 18, calories: 190, fiber: 8 },
    { g: 'Protein: vegetarian', name: 'Lentils / dal, cooked', serving: '1 cup', protein: 18, calories: 230, fiber: 16 },
    { g: 'Protein: vegetarian', name: 'Chickpeas / chana, cooked', serving: '1 cup', protein: 15, calories: 270, fiber: 12 },
    { g: 'Protein: vegetarian', name: 'Kidney beans / rajma, cooked', serving: '1 cup', protein: 15, calories: 225, fiber: 11 },
    { g: 'Protein: vegetarian', name: 'Soya chunks, dry', serving: '30 g (~½ cup)', protein: 16, calories: 105, fiber: 4 },
    { g: 'Protein: vegetarian', name: 'Besan chilla (little oil)', serving: '1 (30 g besan)', protein: 7, calories: 150, fiber: 3 },
    { g: 'Dairy & shakes', name: 'Greek yogurt, nonfat plain', serving: '¾ cup (170 g)', protein: 17, calories: 100, fiber: 0 },
    { g: 'Dairy & shakes', name: 'Cottage cheese, 1%', serving: '1 cup', protein: 28, calories: 165, fiber: 0 },
    { g: 'Dairy & shakes', name: 'String cheese', serving: '1 stick', protein: 7, calories: 80, fiber: 0 },
    { g: 'Dairy & shakes', name: 'Milk, 2%', serving: '1 cup', protein: 8, calories: 120, fiber: 0 },
    { g: 'Dairy & shakes', name: 'Soy milk, unsweetened', serving: '1 cup', protein: 7, calories: 80, fiber: 1 },
    { g: 'Dairy & shakes', name: 'Whey protein powder', serving: '1 scoop (check label)', protein: 24, calories: 120, fiber: 0 },
    { g: 'Dairy & shakes', name: 'Protein shake, ready-to-drink', serving: '1 bottle (check label)', protein: 30, calories: 160, fiber: 0 },
    { g: 'Dairy & shakes', name: 'Bone broth', serving: '1 cup (check label)', protein: 9, calories: 45, fiber: 0 },
    { g: 'Fiber, carbs & snacks', name: 'Rolled oats, dry', serving: '½ cup (40 g)', protein: 5, calories: 150, fiber: 4 },
    { g: 'Fiber, carbs & snacks', name: 'Quinoa, cooked', serving: '1 cup', protein: 8, calories: 220, fiber: 5 },
    { g: 'Fiber, carbs & snacks', name: 'Chia seeds', serving: '1 tbsp', protein: 2, calories: 60, fiber: 4 },
    { g: 'Fiber, carbs & snacks', name: 'Raspberries', serving: '1 cup', protein: 1.5, calories: 65, fiber: 8 },
    { g: 'Fiber, carbs & snacks', name: 'Apple, medium', serving: '1 apple', protein: 0.5, calories: 95, fiber: 4 },
    { g: 'Fiber, carbs & snacks', name: 'Broccoli, cooked', serving: '1 cup', protein: 4, calories: 55, fiber: 5 },
    { g: 'Fiber, carbs & snacks', name: 'Almonds', serving: '1 oz (~23)', protein: 6, calories: 165, fiber: 3.5 },
    { g: 'Fiber, carbs & snacks', name: 'Peanut butter', serving: '2 tbsp', protein: 7, calories: 190, fiber: 2 }
  ];

  const TEMPLATES = {
    A: { type: 'Strength', duration: 35, details: 'Workout A: Goblet squat 3×10 · Incline push-up 3×8–12 · One-arm DB row 3×10/side · Glute bridge 3×12 · Plank 3×20–30 s · Farmer carry 3×30–40 m' },
    B: { type: 'Strength', duration: 35, details: 'Workout B: DB Romanian deadlift 3×10 · DB shoulder press 3×10 · Reverse lunge 3×8/side · Lat pulldown 3×12 · Dead bug 3×8/side · Step-ups 3×10/side' },
    walk: { type: 'Walk', duration: 30, details: 'Brisk walk' }
  };

  // ---------- helpers ----------
  const pad = (n) => String(n).padStart(2, '0');
  const toStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayStr = () => toStr(new Date());
  const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return toStr(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const fmtDate = (s) => isDate(s) ? parse(s).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : '—';
  const fmtShort = (s) => parse(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  function num(v, min = -Infinity, max = Infinity) {
    if (v == null) return null;
    const s = String(v).trim();
    if (s === '') return null;
    const n = Number(s);
    return Number.isFinite(n) && n >= min && n <= max ? n : null;
  }
  function fmt(n, d = 1) {
    if (n == null || !Number.isFinite(n)) return '—';
    return n.toLocaleString(undefined, { maximumFractionDigits: d });
  }
  const sum = (arr, k) => arr.reduce((t, x) => t + (num(x[k]) ?? 0), 0);
  const avg = (vals) => vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
  const str = (v, max = 1000) => (v == null ? '' : String(v)).trim().slice(0, max);

  const $ = (s) => document.querySelector(s);
  const clear = (n) => { n.replaceChildren(); return n; };
  const fill = (n, ...kids) => { n.replaceChildren(...kids.flat().filter((k) => k != null && k !== false)); return n; };

  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      n.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return n;
  }
  const SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, text) {
    const n = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
    if (text != null) n.textContent = text;
    return n;
  }

  let toastTimer;
  function toast(msg) {
    let t = $('#toast');
    if (!t) { t = el('div', { id: 'toast', class: 'toast', role: 'status' }); document.body.append(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  // ---------- state ----------
  function defaults() {
    return {
      version: 1,
      profile: {
        name: '', units: 'lb', startDate: todayStr(), startWeight: '', goalWeight: '', height: '',
        injectionDay: '', proteinTarget: 100, fiberTarget: 25, waterTarget: 8, stepGoal: 7000, calorieTarget: ''
      },
      meta: { lastBackup: '' },
      injections: [], weights: [], foods: [], workouts: [], checkins: [],
      water: {},
      fridays: {
        rx: { medication: 'Compounded tirzepatide', concentration: '', pharmacy: '', instructions: '', careTeam: '', storage: '', nextRefill: '', renewalDate: '' },
        events: [], questions: []
      }
    };
  }

  function pick(src, keys) {
    const o = {};
    for (const k of keys) if (src[k] != null && typeof src[k] !== 'object') o[k] = src[k];
    return o;
  }
  function cleanList(arr) {
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && typeof x === 'object' && isDate(x.date))
      .map((x) => {
        const o = {};
        for (const [k, v] of Object.entries(x)) if (v == null || ['string', 'number', 'boolean'].includes(typeof v)) o[k] = v;
        o.id = typeof x.id === 'string' ? x.id : uid();
        return o;
      });
  }
  function normalize(obj) {
    const d = defaults();
    if (!obj || typeof obj !== 'object') return d;
    if (obj.profile && typeof obj.profile === 'object') Object.assign(d.profile, pick(obj.profile, Object.keys(d.profile)));
    if (d.profile.units !== 'kg') d.profile.units = 'lb';
    if (obj.meta && typeof obj.meta === 'object') Object.assign(d.meta, pick(obj.meta, Object.keys(d.meta)));
    for (const k of ['injections', 'weights', 'foods', 'workouts', 'checkins']) d[k] = cleanList(obj[k]);
    if (obj.water && typeof obj.water === 'object') {
      for (const [k, v] of Object.entries(obj.water)) if (isDate(k) && Number.isFinite(v) && v >= 0) d.water[k] = v;
    }
    const f = obj.fridays;
    if (f && typeof f === 'object') {
      if (f.rx && typeof f.rx === 'object') Object.assign(d.fridays.rx, pick(f.rx, Object.keys(d.fridays.rx)));
      d.fridays.events = cleanList(f.events);
      if (Array.isArray(f.questions)) {
        d.fridays.questions = f.questions
          .filter((q) => q && typeof q.text === 'string')
          .map((q) => ({ id: typeof q.id === 'string' ? q.id : uid(), text: str(q.text, 300), done: !!q.done }));
      }
    }
    return d;
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? normalize(JSON.parse(raw)) : defaults();
    } catch (e) {
      console.error('Could not load saved data', e);
      return defaults();
    }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {
      alert('Could not save. Browser storage may be full or blocked. Export a backup from Settings.');
    }
  }

  let S = load();
  let foodDay = todayStr();

  // ---------- derived ----------
  const wu = () => (S.profile.units === 'kg' ? 'kg' : 'lb');
  const lu = () => (S.profile.units === 'kg' ? 'cm' : 'in');
  const byDate = (arr) => [...arr].sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const weightsSorted = () => byDate(S.weights).filter((w) => num(w.weight) != null);
  function startWeight() {
    const p = num(S.profile.startWeight);
    if (p != null) return p;
    const w = weightsSorted();
    return w.length ? num(w[0].weight) : null;
  }
  function currentWeight() {
    const w = weightsSorted();
    return w.length ? num(w[w.length - 1].weight) : num(S.profile.startWeight);
  }
  function bmi(w) {
    const h = num(S.profile.height, 1);
    if (w == null || h == null) return null;
    return S.profile.units === 'kg' ? w / ((h / 100) ** 2) : (w * 703) / (h * h);
  }
  const injSorted = () => byDate(S.injections);
  const lastInjection = () => { const a = injSorted(); return a[a.length - 1] || null; };
  function nextSite() {
    const li = lastInjection();
    const i = li ? SITES.indexOf(li.site) : -1;
    return SITES[(i + 1) % SITES.length];
  }
  function dayFood(date) {
    const f = S.foods.filter((x) => x.date === date);
    return { list: f, protein: sum(f, 'protein'), calories: sum(f, 'calories'), fiber: sum(f, 'fiber') };
  }
  const daySteps = (date) => {
    const vals = S.workouts.filter((w) => w.date === date).map((w) => num(w.steps)).filter((v) => v != null);
    return vals.length ? Math.max(...vals) : null;
  };
  const journeyStart = () => {
    const first = injSorted()[0];
    if (first) return first.date;
    return isDate(S.profile.startDate) ? S.profile.startDate : null;
  };
  function doseLevels() {
    const levels = [];
    for (const inj of injSorted()) {
      const d = num(inj.dose);
      const last = levels[levels.length - 1];
      if (last && last.dose === d) { last.end = inj.date; last.count++; }
      else levels.push({ dose: d, start: inj.date, end: inj.date, count: 1 });
    }
    return levels;
  }

  // ---------- UI pieces ----------
  function stat(label, value, sub, cls) {
    return el('div', { class: 'stat' + (cls ? ' ' + cls : '') },
      el('div', { class: 'label', text: label }),
      el('div', { class: 'value', text: value }),
      sub ? el('div', { class: 'sub', text: sub }) : null);
  }
  function progressRow(label, val, target, unit, accent) {
    const t = num(target, 0.0001);
    const pct = t ? Math.min(100, (val / t) * 100) : 0;
    const fill = el('span');
    fill.style.width = pct + '%';
    return el('div', { class: 'prow' },
      el('div', { class: 'top' }, el('span', { text: label }),
        el('b', { text: t ? `${fmt(val, 0)} / ${fmt(t, 0)} ${unit}` : `${fmt(val, 0)} ${unit}` })),
      el('div', { class: 'bar' + (accent ? ' accent' : '') + (t && val >= t ? ' done' : '') }, fill));
  }
  function waterControl(date) {
    const cups = S.water[date] || 0;
    const target = num(S.profile.waterTarget, 0) || 8;
    const icons = el('div', { class: 'cups', 'aria-hidden': 'true' });
    for (let i = 0; i < Math.max(target, cups); i++) icons.append(el('span', { class: 'cup' + (i < cups ? ' full' : '') }));
    const set = (n) => { S.water[date] = Math.max(0, Math.min(40, n)); if (!S.water[date]) delete S.water[date]; save(); renderAll(); };
    return el('div', { class: 'water' },
      el('b', { text: `Water: ${cups} / ${target} cups` }),
      el('button', { type: 'button', class: 'btn ghost small', 'aria-label': 'Remove a cup', onclick: () => set(cups - 1) }, '−'),
      el('button', { type: 'button', class: 'btn small', 'aria-label': 'Add a cup', onclick: () => set(cups + 1) }, '+ cup'),
      icons);
  }
  function delBtn(onDelete) {
    return el('button', { type: 'button', class: 'btn icon', title: 'Delete', 'aria-label': 'Delete', onclick: onDelete }, '✕');
  }
  function removeFrom(listName, id, what) {
    if (!confirm(`Delete this ${what}?`)) return;
    S[listName] = S[listName].filter((x) => x.id !== id);
    save(); renderAll();
  }
  function table(headers, rows) {
    if (!rows.length) return el('p', { class: 'empty', text: 'Nothing logged yet.' });
    return el('table', null,
      el('thead', null, el('tr', null, headers.map((h) => el('th', { class: h.num ? 'num' : null, text: h.label || h })))),
      el('tbody', null, rows.map((cells) => el('tr', null, cells.map((c) => {
        if (c instanceof Node && c.tagName === 'TD') return c;
        return el('td', null, c);
      })))));
  }
  const td = (v, cls) => el('td', { class: cls || null }, v);

  // ---------- charts ----------
  function lineChart(host, pts, opt = {}) {
    clear(host);
    if (!pts.length) { host.append(el('p', { class: 'empty', text: opt.empty || 'No data yet.' })); return; }
    const W = 640, H = 240, L = 44, R = 16, T = 18, B = 28;
    const xs = pts.map((p) => parse(p.x).getTime());
    let x0 = Math.min(...xs), x1 = Math.max(...xs);
    if (x0 === x1) { x0 -= 3 * 86400000; x1 += 3 * 86400000; }
    const ys = pts.map((p) => p.y);
    if (opt.goal != null) ys.push(opt.goal);
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    const padY = (y1 - y0) * 0.12 || 2;
    y0 -= padY; y1 += padY;
    const sx = (t) => L + ((t - x0) / (x1 - x0)) * (W - L - R);
    const sy = (v) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
    const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'svg-chart', role: 'img', 'aria-label': opt.label || 'Chart' });

    for (let i = 0; i <= 4; i++) {
      const v = y0 + ((y1 - y0) * i) / 4, y = sy(v);
      s.append(sv('line', { x1: L, x2: W - R, y1: y, y2: y, class: 'grid' }));
      s.append(sv('text', { x: L - 6, y: y + 4, class: 'axis', 'text-anchor': 'end' }, fmt(v, 0)));
    }
    const idx = [...new Set([0, Math.floor((pts.length - 1) / 2), pts.length - 1])];
    idx.forEach((i) => {
      const anchor = pts.length === 1 ? 'middle' : i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle';
      s.append(sv('text', { x: sx(xs[i]), y: H - 8, class: 'axis', 'text-anchor': anchor }, fmtShort(pts[i].x)));
    });
    (opt.markers || []).forEach((m) => {
      const t = parse(m.x).getTime();
      if (t < x0 || t > x1) return;
      const x = sx(t);
      s.append(sv('line', { x1: x, x2: x, y1: T, y2: H - B, class: 'marker' }));
      s.append(sv('text', { x: x + 3, y: T + 8, class: 'marker-label' }, m.label));
    });
    if (opt.goal != null) {
      const y = sy(opt.goal);
      s.append(sv('line', { x1: L, x2: W - R, y1: y, y2: y, class: 'goal' }));
      s.append(sv('text', { x: W - R, y: y - 5, class: 'goal-label', 'text-anchor': 'end' }, `Goal ${fmt(opt.goal)}`));
    }
    const coords = pts.map((p, i) => [sx(xs[i]), sy(p.y)]);
    if (coords.length > 1) {
      const line = coords.map((c) => c.join(',')).join(' ');
      s.append(sv('polygon', { points: `${coords[0][0]},${H - B} ${line} ${coords[coords.length - 1][0]},${H - B}`, class: 'area' }));
      s.append(sv('polyline', { points: line, class: 'line' }));
    }
    coords.forEach((c, i) => {
      const dot = sv('circle', { cx: c[0], cy: c[1], r: pts.length > 60 ? 2 : 3.5, class: 'dot' });
      dot.append(sv('title', {}, `${fmtShort(pts[i].x)}: ${fmt(pts[i].y)} ${opt.unit || ''}`));
      s.append(dot);
    });
    host.append(s);
  }

  function barChart(host, items, opt = {}) {
    clear(host);
    const W = 640, H = 210, L = 10, R = 10, T = 22, B = 26;
    const target = opt.target != null ? opt.target : null;
    const max = Math.max(1, ...items.map((i) => i.value), target || 0) * 1.1;
    const bw = (W - L - R) / items.length;
    const sy = (v) => T + (1 - v / max) * (H - T - B);
    const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'svg-chart', role: 'img', 'aria-label': opt.label || 'Bar chart' });
    s.append(sv('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'grid' }));
    items.forEach((it, i) => {
      const x = L + i * bw + bw * 0.18, w = bw * 0.64, y = sy(it.value);
      const met = target && it.value >= target;
      const r = sv('rect', { x, y, width: w, height: Math.max(0, H - B - y), rx: 5, class: 'barr' + (met ? ' met' : '') });
      r.append(sv('title', {}, `${it.label}: ${fmt(it.value, 0)} ${opt.unit || ''}`));
      s.append(r);
      if (it.value > 0) s.append(sv('text', { x: x + w / 2, y: y - 5, class: 'val', 'text-anchor': 'middle' }, fmt(it.value, 0)));
      s.append(sv('text', { x: x + w / 2, y: H - 8, class: 'axis', 'text-anchor': 'middle' }, it.label));
    });
    if (target) {
      const y = sy(target);
      s.append(sv('line', { x1: L, x2: W - R, y1: y, y2: y, class: 'goal' }));
      s.append(sv('text', { x: W - R, y: y - 5, class: 'goal-label', 'text-anchor': 'end' }, `Target ${fmt(target, 0)} ${opt.unit || ''}`));
    }
    host.append(s);
  }

  function weightChart(host) {
    const pts = weightsSorted().map((w) => ({ x: w.date, y: num(w.weight) }));
    const markers = doseLevels().map((l) => ({ x: l.start, label: `${fmt(l.dose, 2)} mg` }));
    lineChart(host, pts, { goal: num(S.profile.goalWeight), unit: wu(), markers, label: 'Weight over time', empty: 'Log your weight to see your trend.' });
  }

  // ---------- render: dashboard ----------
  function renderDashboard() {
    const p = S.profile, today = todayStr();
    $('#setup-banner').hidden = num(p.startWeight) != null && num(p.goalWeight) != null;
    const hasData = S.injections.length + S.weights.length + S.foods.length > 0;
    const lb = S.meta.lastBackup;
    $('#backup-banner').hidden = !hasData || (isDate(lb) && diffDays(lb, today) < 14) || (!isDate(lb) && S.injections.length < 2);

    const js = journeyStart();
    const d = js ? diffDays(js, today) : null;
    const hi = p.name ? `Hi ${p.name}! ` : '';
    $('#dash-week').textContent = d != null && d >= 0
      ? `${hi}Week ${Math.floor(d / 7) + 1}, day ${(d % 7) + 1} of your journey`
      : `${hi}Your journey starts ${js ? fmtDate(js) : 'soon'}`;

    const start = startWeight(), cur = currentWeight(), goal = num(p.goalWeight);
    const lost = start != null && cur != null ? start - cur : null;
    const pct = lost != null && start ? (lost / start) * 100 : null;
    const toGoal = cur != null && goal != null ? Math.max(0, cur - goal) : null;
    const journeyPct = lost != null && start != null && goal != null && start > goal ? Math.min(100, Math.max(0, (lost / (start - goal)) * 100)) : null;
    const ws = weightsSorted();
    const li = lastInjection();
    const levels = doseLevels();
    const lvl = levels[levels.length - 1];
    const b = bmi(cur);

    clear($('#dash-stats')).append(
      stat('Current weight', cur != null ? `${fmt(cur)} ${wu()}` : '—', ws.length ? `as of ${fmtShort(ws[ws.length - 1].date)}` : 'start weight'),
      stat('Total lost', lost != null ? `${fmt(lost)} ${wu()}` : '—', pct != null ? `${fmt(pct)}% of start weight` : '', lost > 0 ? 'good' : ''),
      stat('To goal', toGoal != null ? `${fmt(toGoal)} ${wu()}` : '—', journeyPct != null ? `${fmt(journeyPct, 0)}% of the way` : 'set a goal in Settings'),
      stat('BMI', b != null ? fmt(b) : '—', b != null && start != null && bmi(start) != null ? `started at ${fmt(bmi(start))}` : 'add height in Settings'),
      stat('Current dose', lvl ? `${fmt(lvl.dose, 2)} mg` : '—', lvl ? `${plural(lvl.count, 'dose')} at this level` : 'no doses yet'),
      stat('Doses taken', String(S.injections.length), li ? `last on ${fmtShort(li.date)}` : '')
    );

    // today
    const f = dayFood(today);
    const steps = daySteps(today);
    const checked = S.checkins.some((c) => c.date === today);
    fill($('#dash-today'),
      progressRow('Protein', f.protein, p.proteinTarget, 'g'),
      progressRow('Fiber', f.fiber, p.fiberTarget, 'g', true),
      num(p.calorieTarget, 1) ? progressRow('Calories', f.calories, p.calorieTarget, 'kcal', true) : null,
      progressRow('Steps', steps || 0, p.stepGoal, '', true),
      waterControl(today),
      el('div', { class: 'actions' },
        el('button', { type: 'button', class: 'btn ghost small', 'data-goto': 'food' }, 'Log food'),
        el('button', { type: 'button', class: 'btn ghost small', 'data-goto': 'weight' }, 'Log weight'),
        el('button', { type: 'button', class: 'btn ghost small', 'data-goto': 'workouts' }, 'Log workout'),
        el('button', { type: 'button', class: checked ? 'btn ghost small' : 'btn small', 'data-goto': 'checkin' }, checked ? 'Check-in done ✓' : 'Daily check-in'))
    );

    // next dose
    const nx = clear($('#dash-next'));
    if (!li) {
      nx.append(el('p', { class: 'big-due today', text: 'Ready for your first dose' }),
        el('p', { class: 'note', text: 'Log each injection to get reminders, site rotation and dose history.' }),
        el('button', { type: 'button', class: 'btn', 'data-goto': 'doses' }, 'Log first dose'));
    } else {
      const due = addDays(li.date, 7);
      const n = diffDays(today, due);
      let label, cls, advice = null;
      if (n > 0) { label = `In ${plural(n, 'day')}`; cls = 'ok'; }
      else if (n === 0) { label = 'Due today'; cls = 'today'; }
      else {
        label = `${plural(-n, 'day')} overdue`; cls = 'late';
        advice = -n <= 4
          ? 'Label guidance: you can still take it within 4 days of the missed dose.'
          : 'Label guidance: more than 4 days late, so skip it and take your next dose on your regular day. Check with Fridays if unsure.';
      }
      const kv = el('dl', { class: 'kv' },
        el('dt', { text: 'Due' }), el('dd', { text: fmtDate(due) + (p.injectionDay ? ` (your day: ${p.injectionDay})` : '') }),
        el('dt', { text: 'Last dose' }), el('dd', { text: `${fmtDate(li.date)} · ${fmt(num(li.dose), 2)} mg${li.site ? ' · ' + li.site : ''}` }),
        el('dt', { text: 'Next site' }), el('dd', { text: nextSite() }));
      const rx = S.fridays.rx;
      if (isDate(rx.nextRefill)) {
        const r = diffDays(today, rx.nextRefill);
        kv.append(el('dt', { text: 'Refill / order' }), el('dd', { text: `${fmtDate(rx.nextRefill)} (${r > 0 ? 'in ' + plural(r, 'day') : r === 0 ? 'today' : plural(-r, 'day') + ' ago'})` }));
      }
      if (isDate(rx.renewalDate)) kv.append(el('dt', { text: 'Membership renews' }), el('dd', { text: fmtDate(rx.renewalDate) }));
      fill(nx, el('p', { class: 'big-due ' + cls, text: label }), advice ? el('p', { class: 'note', text: advice }) : null, kv,
        el('div', { class: 'actions' }, el('button', { type: 'button', class: 'btn small', 'data-goto': 'doses' }, 'Log dose')));
    }

    weightChart($('#dash-weight-chart'));

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const ds = addDays(today, -i);
      days.push({ label: parse(ds).toLocaleDateString(undefined, { weekday: 'short' }), value: dayFood(ds).protein });
    }
    barChart($('#dash-protein-chart'), days, { target: num(p.proteinTarget, 1), unit: 'g', label: 'Protein last 7 days' });

    // last 7 days summary
    const from = addDays(today, -6);
    const inRange = (x) => x.date >= from && x.date <= today;
    const wk = S.workouts.filter(inRange);
    const foodDays = [...new Set(S.foods.filter(inRange).map((x) => x.date))];
    const stepVals = [...new Set(wk.map((w) => w.date))].map(daySteps).filter((v) => v != null);
    const ck = S.checkins.filter(inRange);
    const wkPts = weightsSorted().filter(inRange);
    const wChange = wkPts.length > 1 ? num(wkPts[wkPts.length - 1].weight) - num(wkPts[0].weight) : null;
    const worst = ck.length ? SYMPTOMS.map(([k, l]) => [l, avg(ck.map((c) => num(c[k]) || 0))]).sort((a, b) => b[1] - a[1])[0] : null;
    clear($('#dash-week-summary')).append(el('dl', { class: 'kv' },
      el('dt', { text: 'Workouts' }), el('dd', { text: `${wk.length} (${wk.filter((w) => w.type === 'Strength').length} strength) · ${fmt(sum(wk, 'duration'), 0)} min` }),
      el('dt', { text: 'Avg steps' }), el('dd', { text: stepVals.length ? fmt(avg(stepVals), 0) : '—' }),
      el('dt', { text: 'Avg protein' }), el('dd', { text: foodDays.length ? `${fmt(avg(foodDays.map((x) => dayFood(x).protein)), 0)} g (${plural(foodDays.length, 'day')} logged)` : '—' }),
      el('dt', { text: 'Avg water' }), el('dd', { text: (() => { const v = Object.entries(S.water).filter(([k]) => k >= from && k <= today).map(([, v]) => v); return v.length ? `${fmt(avg(v))} cups` : '—'; })() }),
      el('dt', { text: 'Weight change' }), el('dd', { text: wChange != null ? `${wChange > 0 ? '+' : ''}${fmt(wChange)} ${wu()}` : '—' }),
      el('dt', { text: 'Top symptom' }), el('dd', { text: worst && worst[1] > 0 ? `${worst[0]} (avg ${fmt(worst[1])} / 3)` : ck.length ? 'None reported 🎉' : '—' })
    ));

    renderMilestones(start, cur, lost, pct, goal);
  }

  function renderMilestones(start, cur, lost, pct, goal) {
    const m = [];
    const u = wu();
    const strength = S.workouts.filter((w) => w.type === 'Strength').length;
    m.push(['First dose', S.injections.length >= 1]);
    m.push(['4 weekly doses', S.injections.length >= 4]);
    m.push(['12 weekly doses', S.injections.length >= 12]);
    const lbSteps = u === 'kg' ? [2.5, 5, 10, 20, 30] : [5, 10, 25, 50, 75];
    lbSteps.forEach((v) => m.push([`${v} ${u} down`, lost != null && lost >= v]));
    [5, 10, 15, 20].forEach((v) => m.push([`${v}% lost`, pct != null && pct >= v]));
    if (goal != null) m.push(['Goal weight!', cur != null && cur <= goal]);
    m.push(['10 strength sessions', strength >= 10]);
    m.push(['25 strength sessions', strength >= 25]);
    const host = clear($('#dash-milestones'));
    let nextShown = 0;
    m.forEach(([label, done]) => {
      if (done) host.append(el('span', { class: 'chip done', text: '✓ ' + label }));
      else if (nextShown < 3) { host.append(el('span', { class: 'chip next', text: 'Next: ' + label })); nextShown++; }
    });
  }

  // ---------- render: doses ----------
  function resetInjectionForm() {
    const f = $('#form-injection');
    f.reset();
    f.date.value = todayStr();
    const li = lastInjection();
    if (li) { f.dose.value = li.dose; if (li.amount) f.amount.value = li.amount; }
    f.site.value = nextSite();
  }
  function renderDoses() {
    $('#inj-site-hint').textContent = `Suggested next site: ${nextSite()}`;
    const levels = doseLevels();
    const lh = clear($('#dose-levels'));
    if (!levels.length) lh.append(el('p', { class: 'empty', text: 'Nothing logged yet.' }));
    else {
      lh.append(table(['Dose', 'From', 'To', { label: 'Doses', num: true }, { label: 'Weeks', num: true }],
        levels.map((l) => [`${fmt(l.dose, 2)} mg`, fmtDate(l.start), fmtDate(l.end), td(String(l.count), 'num'), td(fmt(diffDays(l.start, l.end) / 7 + 1, 0), 'num')])));
      const cur = levels[levels.length - 1];
      if (cur.count >= 4) lh.append(el('p', { class: 'note', text: `You've had ${cur.count} doses at ${fmt(cur.dose, 2)} mg. If you're thinking about the next step, it's a good thing to raise with your Fridays provider.` }));
    }
    const asc = injSorted();
    const rows = asc.map((x, i) => {
      const gap = i > 0 ? diffDays(asc[i - 1].date, x.date) : null;
      return [td(fmtDate(x.date) + (x.time ? ' ' + x.time : ''), 'nowrap'), td(`${fmt(num(x.dose), 2)} mg`, 'num'), x.amount || '',
        x.site || '', td(gap != null ? `${gap} d` : '—', 'num'), x.notes || '', td(delBtn(() => removeFrom('injections', x.id, 'injection')))];
    }).reverse();
    clear($('#inj-list')).append(table(['Date', { label: 'Dose', num: true }, 'Amount', 'Site', { label: 'Gap', num: true }, 'Notes', ''], rows));
  }

  // ---------- render: weight ----------
  const MEAS = [['waist', 'Waist'], ['hips', 'Hips'], ['chest', 'Chest'], ['arm', 'Upper arm'], ['thigh', 'Thigh'], ['bodyFat', 'Body fat %']];
  function renderWeight() {
    weightChart($('#weight-chart'));
    const asc = byDate(S.weights);
    const ms = clear($('#measure-summary'));
    const rows = [];
    MEAS.forEach(([k, label]) => {
      const vals = asc.filter((w) => num(w[k]) != null);
      if (!vals.length) return;
      const first = num(vals[0][k]), last = num(vals[vals.length - 1][k]);
      const unit = k === 'bodyFat' ? '%' : ` ${lu()}`;
      const ch = last - first;
      rows.push([label, td(`${fmt(first)}${unit}`, 'num'), td(`${fmt(last)}${unit}`, 'num'),
        td(vals.length > 1 ? `${ch > 0 ? '+' : ''}${fmt(ch)}${unit}` : '—', 'num ' + (ch < 0 ? 'delta-down' : ch > 0 ? 'delta-up' : ''))]);
    });
    if (rows.length) ms.append(el('div', { class: 'table-wrap' }, table(['Measure', { label: 'First', num: true }, { label: 'Latest', num: true }, { label: 'Change', num: true }], rows)));
    else ms.append(el('p', { class: 'empty', text: 'Add measurements with a weigh-in to track inches lost. Often they move even when the scale doesn\'t.' }));

    const ws = weightsSorted();
    const list = ws.map((w, i) => {
      const prev = i > 0 ? num(ws[i - 1].weight) : null;
      const ch = prev != null ? num(w.weight) - prev : null;
      const m = MEAS.filter(([k]) => num(w[k]) != null).map(([k, l]) => `${l} ${fmt(num(w[k]))}`).join(' · ');
      return [td(fmtDate(w.date), 'nowrap'), td(`${fmt(num(w.weight))} ${wu()}`, 'num'),
        td(ch != null ? `${ch > 0 ? '+' : ''}${fmt(ch)}` : '—', 'num ' + (ch < 0 ? 'delta-down' : ch > 0 ? 'delta-up' : '')),
        m, w.notes || '', td(delBtn(() => removeFrom('weights', w.id, 'entry')))];
    }).reverse();
    clear($('#weight-list')).append(table(['Date', { label: 'Weight', num: true }, { label: 'Change', num: true }, 'Measurements', 'Notes', ''], list));
  }

  // ---------- render: food ----------
  function renderFood() {
    $('#food-day').value = foodDay;
    const p = S.profile;
    const f = dayFood(foodDay);
    clear($('#food-totals')).append(
      el('h2', { text: foodDay === todayStr() ? 'Today' : fmtDate(foodDay) }),
      el('div', { class: 'grid-2' },
        el('div', null, progressRow('Protein', f.protein, p.proteinTarget, 'g'), progressRow('Fiber', f.fiber, p.fiberTarget, 'g', true)),
        el('div', null, progressRow('Calories', f.calories, num(p.calorieTarget, 1), 'kcal', true), waterControl(foodDay))));

    const host = clear($('#food-list'));
    if (!f.list.length) host.append(el('p', { class: 'empty', text: 'Nothing logged for this day.' }));
    MEALS.forEach((meal) => {
      const items = f.list.filter((x) => x.meal === meal);
      if (!items.length) return;
      host.append(el('div', { class: 'meal-group' }, el('h3', { text: `${meal} · ${fmt(sum(items, 'protein'), 0)} g protein` }),
        items.map((x) => el('div', { class: 'food-row' },
          el('span', null, x.item, x.notes ? el('span', { class: 'hint', text: ` (${x.notes})` }) : null),
          el('span', { class: 'meta' },
            [num(x.protein) != null ? `${fmt(num(x.protein))} g P` : null, num(x.fiber) ? `${fmt(num(x.fiber))} g fiber` : null, num(x.calories) != null ? `${fmt(num(x.calories), 0)} kcal` : null].filter(Boolean).join(' · '),
            delBtn(() => removeFrom('foods', x.id, 'food')))))));
    });
  }
  function buildLibrary() {
    const host = clear($('#food-library'));
    const groups = [...new Set(FOODS.map((x) => x.g))];
    groups.forEach((g) => {
      host.append(el('div', { class: 'lib-group' }, el('h3', { text: g }),
        el('div', { class: 'lib-grid' }, FOODS.filter((x) => x.g === g).map((food) =>
          el('div', { class: 'lib-item' },
            el('div', null, el('div', { class: 'name', text: food.name }),
              el('div', { class: 'meta', text: `${food.serving} · ${fmt(food.protein)} g P · ${food.fiber ? fmt(food.fiber) + ' g fiber · ' : ''}${food.calories} kcal` })),
            el('button', { type: 'button', class: 'btn small', 'aria-label': `Add ${food.name}`, onclick: () => quickAddFood(food) }, '+'))))));
    });
  }
  function guessMeal() {
    const h = new Date().getHours();
    return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 17 ? 'Snack' : 'Dinner';
  }
  function quickAddFood(food) {
    S.foods.push({ id: uid(), date: foodDay, meal: $('#form-food').meal.value || guessMeal(), item: `${food.name} (${food.serving})`, protein: food.protein, calories: food.calories, fiber: food.fiber, notes: '' });
    save(); renderAll();
    toast(`Added ${food.name}`);
  }

  // ---------- render: workouts ----------
  function renderWorkouts() {
    const today = todayStr();
    const from = addDays(today, -6);
    const wk = S.workouts.filter((w) => w.date >= from && w.date <= today);
    const strength = wk.filter((w) => w.type === 'Strength').length;
    const mins = sum(wk, 'duration');
    const cardioMins = sum(wk.filter((w) => w.type !== 'Strength'), 'duration');
    clear($('#workout-week')).append(
      progressRow('Strength sessions (target 2–3)', strength, 3, '', false),
      progressRow('Cardio / walking minutes (target 150)', cardioMins, 150, 'min', true),
      el('p', { class: 'hint', text: `${plural(wk.length, 'session')} · ${fmt(mins, 0)} total minutes in the last 7 days` }));

    const rows = byDate(S.workouts).reverse().map((w) => [td(fmtDate(w.date), 'nowrap'), w.type || '', td(num(w.duration) != null ? `${fmt(num(w.duration), 0)} min` : '—', 'num'),
      td(num(w.steps) != null ? fmt(num(w.steps), 0) : '—', 'num'), td(w.rpe ? `${w.rpe}/10` : '—', 'num'), w.energy || '', w.details || '',
      td(delBtn(() => removeFrom('workouts', w.id, 'workout')))]);
    clear($('#workout-list')).append(table(['Date', 'Type', { label: 'Time', num: true }, { label: 'Steps', num: true }, { label: 'Effort', num: true }, 'Energy', 'Details', ''], rows));
  }

  // ---------- render: check-in ----------
  function sevCell(v) {
    const n = num(v, 0, 3);
    return td(n == null ? '—' : SEV[n], n ? 'sev' + n : '');
  }
  function renderCheckins() {
    const today = todayStr();
    const days = [];
    for (let i = 13; i >= 0; i--) days.push(addDays(today, -i));
    const map = Object.fromEntries(S.checkins.map((c) => [c.date, c]));
    const dosed = new Set(S.injections.map((x) => x.date));
    const trendRows = [['Appetite', 'appetite', 'scale'], ...SYMPTOMS.map(([k, l]) => [l, k, 'sev']), ['Mood', 'mood', 'scale']].map(([label, k, kind]) =>
      [el('td', { class: 'nowrap', text: label }), ...days.map((d) => {
        const c = map[d];
        if (!c) return td('·', 'num');
        const v = num(c[k]);
        if (kind === 'sev') return td(v ? String(v) : '0', 'num' + (v ? ' sev' + v : ''));
        return td(v != null ? String(v) : '·', 'num');
      })]);
    const header = ['', ...days.map((d) => ({ label: (dosed.has(d) ? '💉' : '') + parse(d).getDate(), num: true }))];
    const host = clear($('#checkin-trend'));
    if (!S.checkins.length) host.append(el('p', { class: 'empty', text: 'Nothing logged yet.' }));
    else host.append(table(header, trendRows), el('p', { class: 'hint', text: '💉 = dose day. Symptoms are 0 none – 3 severe. Appetite and mood are 1–5.' }));

    const rows = byDate(S.checkins).reverse().map((c) => [td(fmtDate(c.date), 'nowrap'), td(c.appetite || '—', 'num'),
      ...SYMPTOMS.map(([k]) => sevCell(c[k])), td(c.mood || '—', 'num'), td(num(c.sleep) != null ? `${fmt(num(c.sleep))} h` : '—', 'num'), c.bm || '', c.notes || '',
      td(delBtn(() => removeFrom('checkins', c.id, 'check-in')))]);
    clear($('#checkin-list')).append(table(['Date', { label: 'Appetite', num: true }, ...SYMPTOMS.map(([, l]) => l), { label: 'Mood', num: true }, { label: 'Sleep', num: true }, 'BM', 'Notes', ''], rows));
  }

  // ---------- render: fridays ----------
  function fillRxForm() {
    const f = $('#form-rx');
    for (const [k, v] of Object.entries(S.fridays.rx)) if (f.elements[k]) f.elements[k].value = v || '';
  }
  function renderFridays() {
    const rows = byDate(S.fridays.events).reverse().map((e) => [td(fmtDate(e.date), 'nowrap'), e.type || '', e.notes || '',
      td(delBtn(() => {
        if (!confirm('Delete this event?')) return;
        S.fridays.events = S.fridays.events.filter((x) => x.id !== e.id); save(); renderAll();
      }))]);
    clear($('#event-list')).append(table(['Date', 'Event', 'Notes', ''], rows));

    const ql = clear($('#question-list'));
    if (!S.fridays.questions.length) ql.append(el('li', { class: 'empty', text: 'Jot down questions here as they come up.' }));
    S.fridays.questions.forEach((q) => {
      const cb = el('input', { type: 'checkbox', 'aria-label': 'Answered' });
      cb.checked = !!q.done;
      cb.addEventListener('change', () => { q.done = cb.checked; save(); renderFridays(); });
      ql.append(el('li', { class: q.done ? 'done' : '' }, cb, el('span', { text: q.text }),
        delBtn(() => { S.fridays.questions = S.fridays.questions.filter((x) => x.id !== q.id); save(); renderFridays(); })));
    });
  }
  function buildSummary() {
    const today = todayStr(), from = addDays(today, -27);
    const inR = (x) => x.date >= from && x.date <= today;
    const u = wu(), L = [];
    L.push(`Tirzepatide check-in summary: ${fmtDate(from)} to ${fmtDate(today)}`);
    const js = journeyStart();
    if (js) L.push(`Started: ${fmtDate(js)} (week ${Math.floor(Math.max(0, diffDays(js, today)) / 7) + 1})`);
    const start = startWeight(), cur = currentWeight();
    if (start != null && cur != null) L.push(`Weight: start ${fmt(start)} ${u}, now ${fmt(cur)} ${u} (${fmt(start - cur)} ${u} lost, ${fmt(((start - cur) / start) * 100)}%)`);
    const w = weightsSorted().filter(inR);
    if (w.length > 1) { const ch = num(w[w.length - 1].weight) - num(w[0].weight); L.push(`Last 4 weeks: ${ch > 0 ? '+' : ''}${fmt(ch)} ${u}`); }
    const inj = injSorted().filter(inR);
    L.push('', 'Doses:');
    if (inj.length) inj.forEach((x) => L.push(`- ${fmtDate(x.date)}: ${fmt(num(x.dose), 2)} mg${x.amount ? ' (' + x.amount + ')' : ''}${x.site ? ', ' + x.site : ''}${x.notes ? ', ' + x.notes : ''}`));
    else L.push('- none logged');
    const ck = S.checkins.filter(inR);
    L.push('', `Side effects (${plural(ck.length, 'check-in')}, 0 = none, 3 = severe):`);
    if (ck.length) {
      SYMPTOMS.forEach(([k, l]) => {
        const vals = ck.map((c) => num(c[k]) || 0);
        const days = vals.filter((v) => v > 0).length;
        if (days) L.push(`- ${l}: ${days} day(s), average ${fmt(avg(vals))}, worst ${SEV[Math.max(...vals)]}`);
      });
      if (!SYMPTOMS.some(([k]) => ck.some((c) => num(c[k]) > 0))) L.push('- none reported');
      const ap = ck.map((c) => num(c.appetite)).filter((v) => v != null);
      if (ap.length) L.push(`- Average appetite: ${fmt(avg(ap))} / 5`);
      const sev = ck.filter((c) => SYMPTOMS.some(([k]) => num(c[k]) === 3));
      sev.forEach((c) => L.push(`- Severe on ${fmtDate(c.date)}: ${SYMPTOMS.filter(([k]) => num(c[k]) === 3).map(([, l]) => l).join(', ')}${c.notes ? ' (' + c.notes + ')' : ''}`));
    } else L.push('- no check-ins logged');
    const foodDays = [...new Set(S.foods.filter(inR).map((x) => x.date))];
    L.push('', 'Nutrition:');
    L.push(foodDays.length ? `- Average protein ${fmt(avg(foodDays.map((d) => dayFood(d).protein)), 0)} g/day (target ${S.profile.proteinTarget || '—'} g), over ${plural(foodDays.length, 'logged day')}` : '- no food logged');
    if (foodDays.length) L.push(`- Average calories ${fmt(avg(foodDays.map((d) => dayFood(d).calories)), 0)} kcal/day`);
    const wv = Object.entries(S.water).filter(([k]) => k >= from && k <= today).map(([, v]) => v);
    if (wv.length) L.push(`- Average water ${fmt(avg(wv))} cups/day`);
    const wk = S.workouts.filter(inR);
    L.push('', `Activity: ${plural(wk.length, 'workout')} (${wk.filter((x) => x.type === 'Strength').length} strength), ${fmt(sum(wk, 'duration'), 0)} minutes total`);
    const open = S.fridays.questions.filter((q) => !q.done);
    if (open.length) { L.push('', 'My questions:'); open.forEach((q) => L.push(`- ${q.text}`)); }
    return L.join('\n');
  }

  // ---------- render: settings ----------
  function fillProfileForm() {
    const f = $('#form-profile');
    for (const [k, v] of Object.entries(S.profile)) if (f.elements[k]) f.elements[k].value = v ?? '';
  }
  function renderSettings() {
    const lb = S.meta.lastBackup;
    $('#backup-status').textContent = isDate(lb) ? `Last backup: ${fmtDate(lb)}` : 'No backup exported yet.';
  }
  function renderUnits() {
    document.querySelectorAll('.u-w').forEach((n) => { n.textContent = wu(); });
    document.querySelectorAll('.u-l').forEach((n) => { n.textContent = lu(); });
  }

  function renderAll() {
    renderUnits();
    renderDashboard();
    renderDoses();
    renderWeight();
    renderFood();
    renderWorkouts();
    renderCheckins();
    renderFridays();
    renderSettings();
  }

  // ---------- tabs ----------
  const TABS = ['dashboard', 'doses', 'weight', 'food', 'workouts', 'checkin', 'fridays', 'guide', 'settings'];
  function showTab(name, scroll = true) {
    if (!TABS.includes(name)) name = 'dashboard';
    document.querySelectorAll('.tab').forEach((s) => { s.hidden = s.id !== 'tab-' + name; });
    document.querySelectorAll('nav.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === name ? 'page' : 'false'));
    try { history.replaceState(null, '', '#' + name); } catch (e) { /* file:// may block */ }
    if (scroll) window.scrollTo(0, 0);
  }

  // ---------- forms ----------
  function formObj(form) { return Object.fromEntries(new FormData(form).entries()); }
  function bad(msg) { alert(msg); return true; }

  function bindForms() {
    $('#form-injection').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      const dose = num(v.dose, 0, 30);
      if (!isDate(v.date)) return bad('Please pick a date.');
      if (dose == null) return bad('Please enter a valid dose in mg.');
      const prev = injSorted().filter((x) => x.date <= v.date).pop();
      if (prev && prev.date !== v.date && diffDays(prev.date, v.date) < 3 &&
        !confirm('This is less than 3 days after your previous logged dose. Label guidance says doses should be at least 3 days apart. Save anyway?')) return;
      S.injections.push({ id: uid(), date: v.date, time: str(v.time, 5), dose, amount: str(v.amount, 40), site: SITES.includes(v.site) ? v.site : '', notes: str(v.notes, 300) });
      save(); renderAll(); resetInjectionForm(); toast('Dose logged 💉');
    });

    $('#form-weight').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      const weight = num(v.weight, 20, 1000);
      if (!isDate(v.date)) return bad('Please pick a date.');
      if (weight == null) return bad('Please enter a valid weight.');
      const entry = { id: uid(), date: v.date, weight, notes: str(v.notes, 300) };
      MEAS.forEach(([k]) => { const n = num(v[k], 0, 1000); if (n != null) entry[k] = n; });
      const existing = S.weights.find((w) => w.date === v.date);
      if (existing && !confirm('You already have a weigh-in on this date. Replace it?')) return;
      S.weights = S.weights.filter((w) => w.date !== v.date);
      S.weights.push(entry);
      if (num(S.profile.startWeight) == null) S.profile.startWeight = weight;
      save(); renderAll(); e.target.reset(); e.target.date.value = todayStr(); toast('Weight saved');
    });

    $('#form-food').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      const item = str(v.item, 120);
      if (!item) return bad('Please describe the food.');
      S.foods.push({ id: uid(), date: foodDay, meal: MEALS.includes(v.meal) ? v.meal : 'Snack', item,
        protein: num(v.protein, 0, 300), calories: num(v.calories, 0, 5000), fiber: num(v.fiber, 0, 100), notes: str(v.notes, 200) });
      const meal = e.target.meal.value;
      save(); renderAll(); e.target.reset(); e.target.meal.value = meal; e.target.item.focus(); toast('Food added');
    });
    $('#food-day').addEventListener('change', (e) => { if (isDate(e.target.value)) { foodDay = e.target.value; renderFood(); } });
    $('#food-prev').addEventListener('click', () => { foodDay = addDays(foodDay, -1); renderFood(); });
    $('#food-next').addEventListener('click', () => { foodDay = addDays(foodDay, 1); renderFood(); });
    $('#food-today').addEventListener('click', () => { foodDay = todayStr(); renderFood(); });

    $('#form-workout').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      if (!isDate(v.date)) return bad('Please pick a date.');
      S.workouts.push({ id: uid(), date: v.date, type: str(v.type, 40) || 'Other', duration: num(v.duration, 0, 600), steps: num(v.steps, 0, 100000),
        rpe: num(v.rpe, 1, 10), energy: str(v.energy, 10), details: str(v.details, 1000) });
      save(); renderAll(); e.target.reset(); e.target.date.value = todayStr(); toast('Workout saved 💪');
    });
    document.querySelectorAll('[data-template]').forEach((b) => b.addEventListener('click', () => {
      const t = TEMPLATES[b.dataset.template];
      const f = $('#form-workout');
      f.type.value = t.type; f.duration.value = t.duration; f.details.value = t.details; f.date.value = todayStr();
      f.scrollIntoView({ behavior: 'smooth', block: 'center' });
      f.duration.focus();
    }));

    $('#form-checkin').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      if (!isDate(v.date)) return bad('Please pick a date.');
      const c = { id: uid(), date: v.date, appetite: num(v.appetite, 1, 5), cravings: num(v.cravings, 0, 3), mood: num(v.mood, 1, 5),
        sleep: num(v.sleep, 0, 24), bm: str(v.bm, 3), notes: str(v.notes, 1000) };
      SYMPTOMS.forEach(([k]) => { c[k] = num(v[k], 0, 3) ?? 0; });
      S.checkins = S.checkins.filter((x) => x.date !== v.date);
      S.checkins.push(c);
      save(); renderAll();
      const severe = SYMPTOMS.filter(([k]) => c[k] === 3).map(([, l]) => l);
      if (severe.length) alert(`You marked ${severe.join(', ')} as severe. If it continues, or you have severe stomach pain, can't keep fluids down, or notice any warning signs in the Guide tab, contact your Fridays care team or get medical help.`);
      else toast('Check-in saved');
    });

    $('#form-rx').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      for (const k of Object.keys(S.fridays.rx)) {
        if (k === 'nextRefill' || k === 'renewalDate') S.fridays.rx[k] = isDate(v[k]) ? v[k] : '';
        else S.fridays.rx[k] = str(v[k], k === 'instructions' ? 1000 : 200);
      }
      save(); renderAll(); toast('Saved');
    });
    $('#form-event').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      if (!isDate(v.date)) return bad('Please pick a date.');
      S.fridays.events.push({ id: uid(), date: v.date, type: str(v.type, 40), notes: str(v.notes, 300) });
      save(); renderAll(); e.target.reset(); e.target.date.value = todayStr();
    });
    $('#form-question').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = str(e.target.text.value, 300);
      if (!text) return;
      S.fridays.questions.push({ id: uid(), text, done: false });
      save(); renderFridays(); e.target.reset();
    });
    $('#btn-summary').addEventListener('click', () => { $('#summary-out').value = buildSummary(); $('#copy-status').textContent = ''; });
    $('#btn-copy').addEventListener('click', async () => {
      const out = $('#summary-out');
      if (!out.value) out.value = buildSummary();
      try { await navigator.clipboard.writeText(out.value); }
      catch (err) { out.select(); document.execCommand('copy'); }
      $('#copy-status').textContent = 'Copied. Paste it into your Fridays message.';
    });

    $('#form-profile').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      const p = S.profile;
      const oldUnits = p.units;
      p.name = str(v.name, 60);
      p.units = v.units === 'kg' ? 'kg' : 'lb';
      p.startDate = isDate(v.startDate) ? v.startDate : p.startDate;
      p.startWeight = num(v.startWeight, 20, 1000) ?? '';
      p.goalWeight = num(v.goalWeight, 20, 1000) ?? '';
      p.height = num(v.height, 20, 300) ?? '';
      p.injectionDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].includes(v.injectionDay) ? v.injectionDay : '';
      p.proteinTarget = num(v.proteinTarget, 0, 400) ?? '';
      p.fiberTarget = num(v.fiberTarget, 0, 100) ?? '';
      p.waterTarget = num(v.waterTarget, 0, 30) ?? '';
      p.stepGoal = num(v.stepGoal, 0, 50000) ?? '';
      p.calorieTarget = num(v.calorieTarget, 0, 6000) ?? '';
      if (oldUnits !== p.units && (S.weights.length) && !confirm('Changing units won\'t convert weights you already logged. Continue?')) { p.units = oldUnits; fillProfileForm(); return; }
      save(); renderAll(); fillProfileForm(); toast('Profile saved');
    });
    $('#btn-suggest-protein').addEventListener('click', () => {
      const f = $('#form-profile');
      const goal = num(f.goalWeight.value, 20, 1000);
      if (goal == null) return bad('Enter a goal weight first.');
      const kg = f.units.value === 'kg' ? goal : goal / 2.2046;
      f.proteinTarget.value = Math.round((kg * 1.2) / 5) * 5;
      toast('Suggested 1.2 g/kg of goal weight. Confirm with your provider.');
    });

    $('#btn-export').addEventListener('click', () => {
      S.meta.lastBackup = todayStr();
      save();
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = el('a', { href: url, download: `tirzepatide-tracker-backup-${todayStr()}.json` });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      renderAll();
    });
    $('#file-import').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > MAX_IMPORT_BYTES) return bad('That file is too large to be a tracker backup.');
      const reader = new FileReader();
      reader.onload = () => {
        let data;
        try { data = JSON.parse(String(reader.result)); } catch (err) { return bad('That file isn\'t a valid backup (JSON).'); }
        if (!data || typeof data !== 'object' || !data.profile) return bad('That file doesn\'t look like a tracker backup.');
        if (!confirm('Replace ALL current data with this backup?')) return;
        S = normalize(data);
        save(); fillProfileForm(); fillRxForm(); resetInjectionForm(); renderAll(); toast('Backup restored');
      };
      reader.readAsText(file);
    });
    $('#btn-reset').addEventListener('click', () => {
      if (!confirm('Erase ALL tracker data in this browser? Export a backup first if you might want it.')) return;
      if (!confirm('Are you sure? This cannot be undone.')) return;
      S = defaults();
      save(); fillProfileForm(); fillRxForm(); resetInjectionForm(); renderAll(); toast('All data erased');
    });
  }

  // ---------- init ----------
  function init() {
    const siteSel = $('#inj-site');
    SITES.forEach((s) => siteSel.append(el('option', { value: s, text: s })));
    document.querySelectorAll('select.sev').forEach((sel) => SEV.forEach((l, i) => sel.append(el('option', { value: String(i), text: `${i} · ${l}` }))));
    ['#form-weight', '#form-workout', '#form-checkin', '#form-event'].forEach((id) => { $(id).date.value = todayStr(); });

    document.querySelectorAll('nav.tabs button').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-goto]');
      if (t) showTab(t.dataset.goto);
    });

    bindForms();
    buildLibrary();
    fillProfileForm();
    fillRxForm();
    resetInjectionForm();
    $('#form-food').meal.value = guessMeal();
    renderAll();
    showTab((location.hash || '').slice(1), false);

    window.addEventListener('storage', (e) => { if (e.key === KEY) { S = load(); renderAll(); } });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
