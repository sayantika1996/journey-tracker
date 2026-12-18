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
  const MAX_IMPORT_BYTES = 150 * 1024 * 1024;

  // p = protein g, k = kcal, c = carbs g, f = fat g, fb = fiber g; null = unknown (check label)
  const FOODS = [
    ['Meat & eggs', 'Chicken breast, skinless', '3 oz cooked', 26, 130, 0, 3, 0],
    ['Meat & eggs', 'Ground turkey', '3 oz cooked', 22, 165, 0, 9, 0],
    ['Meat & eggs', 'Lean ground beef (95%)', '3 oz cooked', 22, 140, 0, 6, 0],
    ['Meat & eggs', 'Pork tenderloin', '3 oz cooked', 22, 120, 0, 3, 0],
    ['Meat & eggs', 'Deli turkey', '3 oz', 12, 90, 3, 2, 0],
    ['Meat & eggs', 'Egg, large', '1 egg', 6, 90, 0, 5, 0],
    ['Meat & eggs', 'Liquid egg whites', '1 cup', 26, 125, 2, 0, 0],
    ['Meat & eggs', 'Beef jerky', '1 oz (check label)', 15, 115, 3, 2, 0],
    ['Fish & seafood', 'Canned tuna', '3 oz', 20, 110, 0, 3, 0],
    ['Fish & seafood', 'Salmon', '3 oz cooked', 19, 155, 0, 9, 0],
    ['Fish & seafood', 'Shrimp', '3 oz cooked', 19, 100, 1, 1, 0],
    ['Fish & seafood', 'Tilapia', '3 oz cooked', 22, 110, 0, 2, 0],
    ['Dairy', 'Greek yogurt, nonfat', '6 oz', 17, 100, 6, 0, 0],
    ['Dairy', 'Cottage cheese, low-fat', '8 oz (1 cup)', 27, 195, 8, 5, 0],
    ['Dairy', 'String cheese', '1 stick', 7, 85, 1, 6, 0],
    ['Dairy', 'Cheddar cheese', '1 oz', 7, 115, 0, 9, 0],
    ['Dairy', 'Skim milk', '8 oz', 8, 85, 12, 0, 0],
    ['Dairy', 'Paneer', '100 g', 18, 290, 3, 22, 0],
    ['Beans & plant protein', 'Tofu', '½ cup', 10, 95, 2, 6, 1],
    ['Beans & plant protein', 'Edamame, shelled', '½ cup', 8, 95, 7, 4, 4],
    ['Beans & plant protein', 'Lentils / dal, cooked', '½ cup', 9, 115, 20, 0, 7.5],
    ['Beans & plant protein', 'Black beans, cooked', '½ cup', 8, 115, 20, 0, 7.5],
    ['Beans & plant protein', 'Pinto beans, cooked', '½ cup', 8, 120, 22, 0, 7],
    ['Beans & plant protein', 'Kidney beans / rajma, cooked', '½ cup', 7, 105, 19, 0, 6],
    ['Beans & plant protein', 'Chickpeas / chana, cooked', '½ cup', 7, 135, 22, 2, 6.5],
    ['Beans & plant protein', 'Soya chunks, dry', '30 g', 16, 105, 10, 0, 4],
    ['Beans & plant protein', 'Besan chilla (little oil)', '1 (30 g besan)', 7, 160, 17, 7, 3],
    ['Nuts & seeds', 'Peanut butter', '2 tbsp', 8, 190, 7, 16, 2],
    ['Nuts & seeds', 'Almonds', '1 oz (~23)', 6, 165, 6, 14, 3.5],
    ['Nuts & seeds', 'Walnuts', '1 oz', 4, 185, 4, 18, 2],
    ['Nuts & seeds', 'Chia seeds', '2 tbsp', 5, 140, 12, 9, 10],
    ['Nuts & seeds', 'Ground flaxseed', '2 tbsp', 3, 75, 4, 6, 4],
    ['High-fiber carbs & produce', 'Raspberries', '1 cup', 1.5, 65, 15, 1, 8],
    ['High-fiber carbs & produce', 'Pear, with skin', '1 medium', 0.5, 100, 27, 0, 5.5],
    ['High-fiber carbs & produce', 'Avocado', '½ medium', 2, 120, 6, 11, 5],
    ['High-fiber carbs & produce', 'Apple', '1 medium', 0.5, 95, 25, 0, 4],
    ['High-fiber carbs & produce', 'Orange', '1 medium', 1, 62, 15, 0, 3],
    ['High-fiber carbs & produce', 'Broccoli, cooked', '1 cup', 4, 55, 11, 0.5, 5],
    ['High-fiber carbs & produce', 'Brussels sprouts, cooked', '1 cup', 4, 56, 11, 1, 6],
    ['High-fiber carbs & produce', 'Carrots', '1 cup', 1, 50, 12, 0, 3.5],
    ['High-fiber carbs & produce', 'Sweet potato, with skin', '1 medium', 2, 105, 24, 0, 4],
    ['High-fiber carbs & produce', 'Oats, dry', '½ cup', 5, 150, 27, 3, 4],
    ['High-fiber carbs & produce', 'Quinoa, cooked', '½ cup', 4, 111, 20, 2, 2.5],
    ['High-fiber carbs & produce', 'Brown rice, cooked', '½ cup', 2.5, 110, 23, 1, 2],
    ['High-fiber carbs & produce', 'Whole-grain toast', '1 slice', 4, 80, 14, 1, 3],
    ['High-fiber carbs & produce', 'Whole-wheat roti', '1 (40 g)', 3, 120, 18, 3.5, 2],
    ['Grab & go (check label)', 'Premier Protein shake', '1 carton', 30, 160, null, null, null],
    ['Grab & go (check label)', 'Fairlife Core Power', '1 bottle', 26, null, null, null, null],
    ['Grab & go (check label)', 'Orgain protein shake', '1 bottle', 21, null, null, null, null],
    ['Grab & go (check label)', 'OWYN protein shake', '1 bottle', 20, null, null, null, null],
    ['Grab & go (check label)', 'Koia protein shake', '1 bottle', 18, null, null, null, null],
    ['Grab & go (check label)', 'Whey protein powder', '1 scoop', 24, 120, 3, 1.5, 0],
    ['Grab & go (check label)', 'Oikos Triple Zero yogurt', '1 cup', 15, null, null, null, null],
    ['Grab & go (check label)', 'Quest bar', '1 bar', 21, null, null, null, null],
    ['Grab & go (check label)', 'Perfect Bar', '1 bar', 15, null, null, null, null],
    ['Grab & go (check label)', 'RXBAR', '1 bar', 12, null, null, null, null],
    ['Grab & go (check label)', 'Chomps meat stick', '1 stick', 9, null, null, null, null],
    ['Grab & go (check label)', 'Bone broth', '1 cup', 9, 45, 0, 0, 0]
  ].map(([g, name, serving, protein, calories, carbs, fat, fiber]) => ({ g, name, serving, protein, calories, carbs, fat, fiber }));

  // Fridays dietitian sample menus; protein/fiber are the sheet's midpoint estimates
  const MENUS = [
    ['Day 1', [
      ['Breakfast', 'Oatmeal + chia seeds + strawberries + protein powder', 25, 8],
      ['Snack', 'Greek yogurt + almonds', 22, 3.5],
      ['Lunch', 'Grilled chicken salad (greens, cucumber, tomato, quinoa)', 30, 6],
      ['Snack', 'Protein shake + apple', 22, 4.5],
      ['Dinner', 'Salmon, broccoli, brown rice', 30, 6.5]]],
    ['Day 2', [
      ['Breakfast', 'Eggs + egg whites, whole-grain toast, avocado', 27, 7],
      ['Snack', 'Cottage cheese + pear', 20, 5.5],
      ['Lunch', 'Turkey wrap (whole-wheat tortilla, hummus, veggies)', 30, 6.5],
      ['Snack', 'Protein shake + carrots', 22, 3.5],
      ['Dinner', 'Tofu stir-fry with vegetables', 27, 5.5]]],
    ['Day 3', [
      ['Breakfast', 'Smoothie (protein powder, spinach, berries, flaxseed)', 25, 7],
      ['Snack', 'Greek yogurt + walnuts', 20, 3.5],
      ['Lunch', 'Chickpea salad + grilled shrimp', 30, 8.5],
      ['Snack', 'Protein shake + orange', 22, 3.5],
      ['Dinner', 'Lean beef or chicken, asparagus, brown rice', 30, 4.5]]]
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
  const ICONS = {
    dashboard: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    doses: 'M18 2l4 4M17 7l3-3M19 9 8.7 19.3a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 0 1 0-1.4L15 5m-6 6 4 4M5 19l-3 3M14 4l6 6',
    progress: 'M3 17l6-6 4 4 8-8M15 7h6v6',
    weight: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 10a4 4 0 0 1 8 0m-4 0 1.6-2.2',
    food: 'M3 11h18a9 9 0 0 1-18 0zM8 7c0-1.5 1.5-1.5 1.5-3M12.5 7c0-1.5 1.5-1.5 1.5-3',
    workouts: 'M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11',
    checkin: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    fridays: 'M9 3h6a1 1 0 0 1 1 1v1H8V4a1 1 0 0 1 1-1zM8 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2M9 12h6M9 16h4',
    guide: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
    settings: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
    sync: 'M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5',
    leaf: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10zM2 21c0-3 1.9-5.4 5.1-6'
  };
  function icon(name, size = 20) {
    const s = sv('svg', { class: 'icon', viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
      'stroke-width': name === 'more' ? 3 : 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    s.append(sv('path', { d: ICONS[name] || ICONS.more }));
    return s;
  }
  function ring(label, val, target, unit, color, sub) {
    const R = 34, C = 2 * Math.PI * R;
    const t = num(target, 0.0001);
    const v = num(val) ?? 0;
    const pct = t ? Math.max(0, Math.min(1, v / t)) : 0;
    const s = sv('svg', { viewBox: '0 0 86 86', role: 'img', 'aria-label': `${label}: ${fmt(v, 0)}${t ? ' of ' + fmt(t, 0) : ''} ${unit}` });
    s.append(sv('circle', { cx: 43, cy: 43, r: R, fill: 'none', class: 'r-track', 'stroke-width': 8 }));
    if (pct > 0) {
      const arc = sv('circle', { cx: 43, cy: 43, r: R, fill: 'none', 'stroke-width': 8, 'stroke-linecap': 'round',
        'stroke-dasharray': C.toFixed(2), 'stroke-dashoffset': (C * (1 - pct)).toFixed(2), transform: 'rotate(-90 43 43)' });
      arc.style.stroke = color;
      s.append(arc);
    }
    s.append(sv('text', { x: 43, y: 46, 'text-anchor': 'middle', class: 'r-val', 'font-size': v >= 1000 ? 14 : 18 }, fmt(v, 0)));
    s.append(sv('text', { x: 43, y: 60, 'text-anchor': 'middle', class: 'r-unit', 'font-size': 9 }, unit));
    return el('div', { class: 'ring' }, s, label ? el('div', { class: 'r-label', text: label }) : null,
      el('div', { class: 'r-sub', text: sub != null ? sub : (t ? `of ${fmt(t, 0)}` : 'no target') }));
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
        injectionDay: '', proteinTarget: 100, fiberTarget: 30, waterTarget: 8, stepGoal: 7000, calorieTarget: '', carbTarget: '', fatTarget: '', theme: 'light', sex: 'female', layout: 'full'
      },
      meta: { lastBackup: '', su: 0, deleted: {} },
      plan: { vialMl: 1, levels: [] },
      vials: [],
      dishes: [],
      stepAnswers: {},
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
    if (!['light', 'dark', 'auto'].includes(d.profile.theme)) d.profile.theme = 'light';
    if (d.profile.sex !== 'male') d.profile.sex = 'female';
    if (d.profile.layout !== 'simple') d.profile.layout = 'full';
    if (obj.meta && typeof obj.meta === 'object') {
      Object.assign(d.meta, pick(obj.meta, ['lastBackup', 'su']));
      d.meta.su = num(d.meta.su, 0) || 0;
      if (obj.meta.deleted && typeof obj.meta.deleted === 'object') {
        for (const [k, v] of Object.entries(obj.meta.deleted).slice(0, 20000)) if (typeof k === 'string' && k.length <= 80 && Number.isFinite(v)) d.meta.deleted[k] = v;
      }
    }
    for (const k of ['injections', 'weights', 'foods', 'workouts', 'checkins', 'vials']) d[k] = cleanList(obj[k]);
    if (obj.plan && typeof obj.plan === 'object') {
      d.plan.vialMl = num(obj.plan.vialMl, 0.1, 10) ?? 1;
      if (Array.isArray(obj.plan.levels)) {
        d.plan.levels = obj.plan.levels
          .filter((l) => l && typeof l === 'object')
          .map((l) => ({ name: str(l.name, 40), mg: num(l.mg, 0, 50), units: num(l.units, 0, 100), weeks: num(l.weeks, 1, 52) ?? 4 }))
          .slice(0, 12);
      }
    }
    if (obj.water && typeof obj.water === 'object') {
      for (const [k, v] of Object.entries(obj.water)) if (isDate(k) && Number.isFinite(v) && v >= 0) d.water[k] = v;
    }
    if (obj.stepAnswers && typeof obj.stepAnswers === 'object') {
      for (const [k, v] of Object.entries(obj.stepAnswers).slice(0, 200)) {
        if (!isDate(k) || !v || typeof v !== 'object') continue;
        const yn = (x) => (x === 'yes' || x === 'no' ? x : '');
        d.stepAnswers[k] = { se: yn(v.se), hist: yn(v.hist), u: num(v.u, 0) || 0 };
      }
    }
    if (Array.isArray(obj.dishes)) {
      d.dishes = obj.dishes.filter((x) => x && typeof x === 'object' && typeof x.name === 'string').slice(0, 300).map((x) => ({
        id: typeof x.id === 'string' ? x.id : uid(), u: num(x.u, 0) || 0, name: str(x.name, 80), text: str(x.text, 3000), servings: num(x.servings, 0.5, 50) || 1,
        rows: Array.isArray(x.rows) ? x.rows.filter((r) => r && typeof r === 'object').slice(0, 60).map((r) => ({ line: str(r.line, 200), ing: str(r.ing, 80), grams: num(r.grams, 0, 5000) })) : [],
        per: Object.fromEntries(['calories', 'protein', 'carbs', 'fat', 'fiber'].map((k) => [k, num(x.per && x.per[k], 0, 10000) ?? 0]))
      }));
    }
    const f = obj.fridays;
    if (f && typeof f === 'object') {
      if (f.rx && typeof f.rx === 'object') Object.assign(d.fridays.rx, pick(f.rx, Object.keys(d.fridays.rx)));
      d.fridays.events = cleanList(f.events);
      if (Array.isArray(f.questions)) {
        d.fridays.questions = f.questions
          .filter((q) => q && typeof q.text === 'string')
          .map((q) => ({ id: typeof q.id === 'string' ? q.id : uid(), text: str(q.text, 300), done: !!q.done, u: num(q.u, 0) || 0 }));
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
    return { list: f, protein: sum(f, 'protein'), calories: sum(f, 'calories'), fiber: sum(f, 'fiber'), carbs: sum(f, 'carbs'), fat: sum(f, 'fat') };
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
  function levelFor(mg) {
    const m = num(mg);
    if (m == null) return null;
    const i = S.plan.levels.findIndex((l) => l.mg != null && Math.abs(l.mg - m) < 0.0005);
    return i < 0 ? null : Object.assign({ i }, S.plan.levels[i]);
  }
  const levelName = (l, i) => (l && l.name) || `Level ${i + 1}`;
  function doseLabel(mg) {
    const l = levelFor(mg);
    return `${fmt(num(mg), 3)} mg` + (l ? ` (${levelName(l, l.i)})` : '');
  }
  function injUnits(x) {
    const u = num(x.units);
    if (u != null) return u;
    const m = String(x.amount || '').match(/(\d+(?:\.\d+)?)\s*u/i);
    return m ? Number(m[1]) : null;
  }
  const unitsText = (u) => (u == null ? '' : `${fmt(u, 1)} units (${fmt(u / 100, 2)} mL)`);

  function vialStatus() {
    const v = byDate(S.vials).pop();
    if (!v) return null;
    const discard = addDays(v.date, 28);
    const used = S.injections.filter((x) => x.date >= v.date).reduce((t, x) => t + (injUnits(x) ?? 0) / 100, 0);
    const size = num(S.plan.vialMl, 0.1) || 1;
    return { opened: v.date, discard, used, size, left: Math.max(0, size - used), daysLeft: diffDays(todayStr(), discard) };
  }

  function stepUpCheck() {
    const levels = doseLevels();
    if (!levels.length) return null;
    const cur = levels[levels.length - 1];
    const lv = levelFor(cur.dose);
    const need = lv ? (num(lv.weeks, 1) || 4) : 4;
    const next = lv ? S.plan.levels[lv.i + 1] || null : null;
    const ck = byDate(S.checkins.filter((c) => c.date >= cur.start));
    const se = ck.filter((c) => SYMPTOMS.some(([k]) => num(c[k]) > 0));
    const ws = weightsSorted();
    const base = ws.filter((w) => w.date <= cur.start).pop() || ws.find((w) => w.date > cur.start && diffDays(cur.start, w.date) <= 7);
    const end = ws[ws.length - 1];
    let rate = null, weeks = null;
    if (base && end && end.date > base.date) {
      weeks = Math.max(1, diffDays(base.date, end.date) / 7);
      rate = ((num(base.weight) - num(end.weight)) / num(base.weight) * 100) / weeks;
    }
    const ans = S.stepAnswers[cur.start] || {};
    const seAuto = ck.length ? se.length === 0 : null;
    return {
      cur, lv, next, need, ck, se, rate, weeks, base, end, ans,
      timeOk: cur.count >= need,
      seOk: ans.se === 'no' ? true : ans.se === 'yes' ? false : seAuto,
      rateOk: rate == null ? null : rate < 1.5,
      histOk: ans.hist === 'no' ? true : ans.hist === 'yes' ? false : null
    };
  }
  function stepUpShort() {
    const c = stepUpCheck();
    if (!c) return null;
    if (!c.next) return c.lv ? 'Last level in your plan' : null;
    if (c.timeOk && c.seOk && c.rateOk && c.histOk) return 'All 4 criteria met. See the Doses tab.';
    if (c.seOk === false || c.rateOk === false || c.histOk === false) return `Stay on this level (${Math.min(c.cur.count, c.need)} of ${c.need} weeks)`;
    return `${Math.min(c.cur.count, c.need)} of ${c.need} weeks at this level`;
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
  function tomb(id) { if (id) S.meta.deleted[id] = Date.now(); }
  function touchSettings() { S.meta.su = Date.now(); }
  function removeFrom(listName, id, what) {
    if (!confirm(`Delete this ${what}?`)) return;
    S[listName] = S[listName].filter((x) => x.id !== id);
    tomb(id);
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
    const markers = doseLevels().map((l) => { const lv = levelFor(l.dose); return { x: l.start, label: lv ? levelName(lv, lv.i) : `${fmt(l.dose, 3)} mg` }; });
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
    const hr = new Date().getHours();
    $('#dash-hello').textContent = `Good ${hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening'}${p.name ? ', ' + p.name : ''}`;
    $('#dash-week').textContent = d != null && d >= 0 ? `Week ${Math.floor(d / 7) + 1} · Day ${(d % 7) + 1}` : 'Getting ready';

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
    $('#dash-sub').textContent = start != null && goal != null
      ? `${fmt(cur)} ${wu()} now · ${toGoal > 0 ? `${fmt(toGoal)} ${wu()} to your ${fmt(goal)} ${wu()} goal` : 'goal reached!'}`
      : (d != null && d >= 0 ? 'Keep going, one week at a time.' : `Your first dose ${js ? 'is on ' + fmtDate(js) : 'is coming up'}.`);
    fill($('#hero-ring'), journeyPct != null ? ring('', journeyPct, 100, '%', 'var(--terra)', 'to goal') : null);

    clear($('#dash-stats')).append(
      stat('Current weight', cur != null ? `${fmt(cur)} ${wu()}` : '—', ws.length ? `as of ${fmtShort(ws[ws.length - 1].date)}` : 'start weight'),
      stat('Total lost', lost != null ? `${fmt(lost)} ${wu()}` : '—', pct != null ? `${fmt(pct)}% of start weight` : '', lost > 0 ? 'good' : ''),
      stat('To goal', toGoal != null ? `${fmt(toGoal)} ${wu()}` : '—', journeyPct != null ? `${fmt(journeyPct, 0)}% of the way` : 'set a goal in Settings'),
      stat('BMI', b != null ? fmt(b) : '—', b != null && start != null && bmi(start) != null ? `started at ${fmt(bmi(start))}` : 'add height in Settings'),
      stat('Current dose', lvl ? (levelFor(lvl.dose) ? levelName(levelFor(lvl.dose), levelFor(lvl.dose).i) : `${fmt(lvl.dose, 3)} mg`) : '—',
        lvl ? `${fmt(lvl.dose, 3)} mg${injUnits(li) != null ? ' · ' + fmt(injUnits(li), 1) + ' units' : ''} · ${plural(lvl.count, 'dose')}` : 'no doses yet'),
      stat('Doses taken', String(S.injections.length), li ? `last on ${fmtShort(li.date)}` : '')
    );

    // today
    const f = dayFood(today);
    const steps = daySteps(today);
    const checked = S.checkins.some((c) => c.date === today);
    fill($('#dash-today'),
      el('div', { class: 'rings' },
        ring('Protein', f.protein, p.proteinTarget, 'g', 'var(--sage)'),
        ring('Fiber', f.fiber, p.fiberTarget, 'g', 'var(--terra)'),
        ring('Water', S.water[today] || 0, p.waterTarget, 'cups', 'var(--sky)'),
        ring('Steps', steps || 0, p.stepGoal, 'steps', 'var(--gold)')),
      num(p.calorieTarget, 1) ? progressRow('Calories', f.calories, p.calorieTarget, 'kcal', true) : null,
      num(p.carbTarget, 1) ? progressRow('Carbs', f.carbs, p.carbTarget, 'g', true) : null,
      num(p.fatTarget, 1) ? progressRow('Fat', f.fat, p.fatTarget, 'g', true) : null,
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
      const first = S.plan.levels[0];
      nx.append(el('p', { class: 'big-due today', text: 'Ready for your first dose' }),
        el('p', { class: 'note', text: first && first.mg != null
          ? `${levelName(first, 0)}: ${fmt(first.mg, 3)} mg = ${unitsText(first.units)} once weekly. Check it against your vial label.`
          : 'Log each injection to get reminders, site rotation and dose history.' }),
        el('button', { type: 'button', class: 'btn', 'data-goto': 'doses' }, 'Log first dose'));
    } else {
      const due = addDays(li.date, 7);
      const n = diffDays(today, due);
      let label, cls, advice = null;
      if (n > 0) { label = `In ${plural(n, 'day')}`; cls = 'ok'; if (n <= 2) advice = 'Hunger or food noise often comes back 1–2 days before your next shot. That\'s normal, so keep to your routine with protein first.'; }
      else if (n === 0) { label = 'Due today'; cls = 'today'; }
      else {
        label = `${plural(-n, 'day')} overdue`; cls = 'late';
        advice = -n >= 14
          ? 'More than 2 weeks since a dose. Contact Fridays before restarting, because your dose may need to change.'
          : 'Missed a dose? Brand-label guidance allows taking it within 4 days, or skipping it after that. For your compounded medicine, check with the pharmacist or Fridays.';
      }
      const kv = el('dl', { class: 'kv' },
        el('dt', { text: 'Due' }), el('dd', { text: fmtDate(due) + (p.injectionDay ? ` (your day: ${p.injectionDay})` : '') }),
        el('dt', { text: 'Last dose' }), el('dd', { text: `${fmtDate(li.date)} · ${doseLabel(li.dose)}${injUnits(li) != null ? ' · ' + fmt(injUnits(li), 1) + ' units' : ''}` }),
        el('dt', { text: 'Next site' }), el('dd', { text: nextSite() }));
      const su = stepUpShort();
      if (su) kv.append(el('dt', { text: 'Step-up check' }), el('dd', { text: su }));
      const v = vialStatus();
      if (v) {
        kv.append(el('dt', { text: 'Vial' }), el('dd', { text: `≈${fmt(v.left, 2)} mL left · discard ${v.daysLeft >= 0 ? 'by ' + fmtShort(v.discard) : 'date passed'}` }));
        if (due > v.discard || v.daysLeft < 0) advice = (advice ? advice + ' ' : '') + 'Your next dose falls after the vial\'s 28-day discard date, so open a new vial.';
      }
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
    if (bmi(start) != null && bmi(start) > 25) m.push(['BMI 25 (talk about maintenance)', bmi(cur) != null && bmi(cur) <= 25]);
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
  function populateLevelSelect() {
    const sel = $('#inj-level');
    const prev = sel.value;
    fill(sel, S.plan.levels.map((l, i) => el('option', { value: String(i), text: `${levelName(l, i)} · ${fmt(l.mg, 3)} mg · ${fmt(l.units, 1)} units` })),
      el('option', { value: '', text: 'Custom / other' }));
    if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;
    fill($('#dose-list'), S.plan.levels.filter((l) => l.mg != null).map((l) => el('option', { value: String(l.mg) })));
  }
  function applyLevel(i) {
    const l = S.plan.levels[i];
    if (!l) return;
    const f = $('#form-injection');
    if (l.mg != null) f.dose.value = l.mg;
    f.units.value = l.units != null ? l.units : '';
    updateMl();
  }
  function updateMl() {
    const u = num($('#inj-units').value, 0, 100);
    $('#inj-ml').textContent = u != null ? `= ${fmt(u / 100, 2)} mL` : '(U-100 syringe)';
  }
  function resetInjectionForm() {
    const f = $('#form-injection');
    f.reset();
    populateLevelSelect();
    f.date.value = todayStr();
    const li = lastInjection();
    const lv = li ? levelFor(li.dose) : null;
    if (lv) { f.level.value = String(lv.i); applyLevel(lv.i); }
    else if (!li && S.plan.levels.length) { f.level.value = '0'; applyLevel(0); }
    else {
      f.level.value = '';
      if (li) { f.dose.value = li.dose; const u = injUnits(li); f.units.value = u != null ? u : ''; }
    }
    f.site.value = nextSite();
    const v = vialStatus();
    const need = num(f.units.value, 0, 100);
    f.newVial.checked = !v || v.daysLeft < 0 || (need != null && v.left * 100 + 0.01 < need);
    updateMl();
  }
  function renderStepUp() {
    const host = clear($('#uptitrate'));
    const c = stepUpCheck();
    if (!c) { host.append(el('p', { class: 'empty', text: 'Log your doses and weigh-ins, and this checks your plan\'s step-up rules for you.' })); return; }
    const mark = (ok) => (ok === true ? '✓' : ok === false ? '✗' : '?');
    const cls = (ok) => 'crit ' + (ok === true ? 'ok' : ok === false ? 'no' : 'unk');
    const lbWeek = c.end ? (num(c.end.weight) * 0.015) : null;
    const ask = (key, q, yesLabel, noLabel) => {
      const sel = el('select', { 'aria-label': q }, el('option', { value: '', text: 'Not answered yet' }), el('option', { value: 'no', text: noLabel }), el('option', { value: 'yes', text: yesLabel }));
      sel.value = c.ans[key] || '';
      sel.addEventListener('change', () => {
        const cur = Object.assign({ se: '', hist: '' }, S.stepAnswers[c.cur.start]);
        cur[key] = sel.value; cur.u = Date.now();
        S.stepAnswers[c.cur.start] = cur;
        save(); renderAll();
      });
      return el('label', { class: 'crit-ask' }, q, sel);
    };
    const seDetail = c.ans.se === 'no' ? 'You answered: none since this level started'
      : c.ans.se === 'yes' ? 'You answered: yes, I\'ve had side effects'
      : c.ck.length ? (c.se.length ? `${plural(c.se.length, 'check-in day')} with symptoms` : `${plural(c.ck.length, 'check-in')}, all symptom-free`) : 'Answer below';
    const items = [
      [c.timeOk || null, `${c.need} doses at this level`, `${c.cur.count} of ${c.need} doses at ${doseLabel(c.cur.dose)} since ${fmtShort(c.cur.start)}`],
      [c.seOk, 'No side effects', seDetail],
      [c.rateOk, 'Losing under 1.5% of body weight a week', c.rate == null ? 'Needs a weigh-in near the start of this level and a recent one'
        : `${fmt(c.rate, 1)}% a week ≈ ${fmt((num(c.base.weight) - num(c.end.weight)) / c.weeks, 1)} ${wu()}/week (${fmt(num(c.base.weight))} → ${fmt(num(c.end.weight))} over ${fmt(c.weeks, 1)} wk)${lbWeek ? ` · limit ≈ ${fmt(lbWeek, 1)} ${wu()}/week` : ''}`],
      [c.histOk, 'No changes to medical, social or surgical history', c.ans.hist === 'no' ? 'You answered: nothing has changed' : c.ans.hist === 'yes' ? 'You answered: something has changed. Check with Fridays first' : 'Answer below']
    ];
    host.append(el('ul', { class: 'crit-list' }, items.map(([ok, t, d], idx) =>
      el('li', { class: cls(ok) }, el('span', { class: 'mark', text: idx === 0 && !c.timeOk ? `${c.cur.count}/${c.need}` : mark(ok) }), el('div', null, el('b', { text: t }), el('div', { class: 'hint', text: d }))))),
      el('div', { class: 'form-grid' },
        ask('se', 'Side effects since this level started?', 'Yes, some', 'None'),
        ask('hist', 'Any changes to medical, social or surgical history?', 'Yes', 'No changes')));
    let verdict;
    const all = [c.timeOk, c.seOk, c.rateOk, c.histOk];
    if (!c.next) verdict = c.lv ? 'You\'re on the last level in your plan. Talk to your Fridays provider about next steps.' : 'Add your titration plan in Settings to see your next level.';
    else if (all.every((x) => x === true)) verdict = `All 4 criteria met. Your plan allows moving to ${levelName(c.next, c.lv.i + 1)}: ${fmt(c.next.mg, 3)} mg = ${unitsText(c.next.units)} on your next dose. Remember the 4-week birth control precaution after a step up.`;
    else if (all.some((x) => x === false)) verdict = `Not yet. Stay on ${doseLabel(c.cur.dose)} and check again next week. Message Fridays if you're unsure.`;
    else verdict = c.timeOk ? 'Answer the questions above to finish the check.' : `Keep going: ${c.need - c.cur.count} more ${c.need - c.cur.count === 1 ? 'dose' : 'doses'} at this level before you can step up.`;
    host.append(el('p', { class: 'verdict', text: verdict }),
      el('p', { class: 'note', text: 'Based on the self-step-up rule in your Fridays/OpenLoop instructions. Your provider has the final say.' }));
  }

  function renderVial() {
    const host = clear($('#vial-info'));
    const v = vialStatus();
    if (!v) host.append(el('p', { class: 'empty', text: 'No vial logged yet. Tick "I opened a new vial" when you log a dose, or log one below.' }));
    else {
      const li = lastInjection();
      const nextU = li ? injUnits(li) : null;
      const dosesLeft = nextU ? Math.floor((v.left * 100 + 0.001) / nextU) : null;
      host.append(el('dl', { class: 'kv' },
        el('dt', { text: 'Opened' }), el('dd', { text: fmtDate(v.opened) }),
        el('dt', { text: 'Discard by' }), el('dd', { text: `${fmtDate(v.discard)} (${v.daysLeft >= 0 ? plural(v.daysLeft, 'day') + ' left' : 'passed'})` }),
        el('dt', { text: 'Used' }), el('dd', { text: `≈${fmt(v.used, 2)} of ${fmt(v.size, 2)} mL` }),
        el('dt', { text: 'Left' }), el('dd', { text: `≈${fmt(v.left, 2)} mL` + (dosesLeft != null ? ` (enough for ${plural(dosesLeft, 'dose')} at ${fmt(nextU, 1)} units)` : '') })));
      if (v.daysLeft < 0) host.append(el('p', { class: 'warn-text', text: 'This vial is past its 28-day discard date. Use a new one.' }));
      else if (li && addDays(li.date, 7) > v.discard) host.append(el('p', { class: 'warn-text', text: 'Your next dose falls after the discard date, so you\'ll need a new vial.' }));
      else if (dosesLeft === 0) host.append(el('p', { class: 'warn-text', text: 'There isn\'t enough left for another full dose.' }));
    }
    const d = el('input', { type: 'date', 'aria-label': 'Vial opened date' });
    d.value = todayStr();
    host.append(el('div', { class: 'actions' }, d,
      el('button', { type: 'button', class: 'btn ghost small', onclick: () => {
        if (!isDate(d.value)) return;
        S.vials.push({ id: uid(), date: d.value }); save(); renderAll(); toast('New vial logged');
      } }, 'Log new vial opened')),
      el('p', { class: 'note', text: 'Amounts are estimated from the units you log. The vial size is set in Settings → My titration plan.' }));
  }
  function renderDoses() {
    populateLevelSelect();
    if (!$('#form-injection').dose.value && S.plan.levels.length) resetInjectionForm();
    $('#inj-site-hint').textContent = `Suggested next site: ${nextSite()}`;
    renderStepUp();
    renderVial();
    const levels = doseLevels();
    const lh = clear($('#dose-levels'));
    if (!levels.length) lh.append(el('p', { class: 'empty', text: 'Nothing logged yet.' }));
    else {
      lh.append(table(['Dose', 'From', 'To', { label: 'Doses', num: true }, { label: 'Weeks', num: true }],
        levels.map((l) => [doseLabel(l.dose), fmtDate(l.start), fmtDate(l.end), td(String(l.count), 'num'), td(fmt(diffDays(l.start, l.end) / 7 + 1, 0), 'num')])));
    }
    const asc = injSorted();
    const rows = asc.map((x, i) => {
      const gap = i > 0 ? diffDays(asc[i - 1].date, x.date) : null;
      const vialOpened = S.vials.some((v) => v.date === x.date);
      return [td(fmtDate(x.date) + (x.time ? ' ' + x.time : ''), 'nowrap'), td(doseLabel(x.dose), 'nowrap'), td(unitsText(injUnits(x)) || x.amount || '', 'nowrap'),
        x.site || '', td(gap != null ? `${gap} d` : '—', 'num'), (vialOpened ? '🆕 vial · ' : '') + (x.notes || ''), td(delBtn(() => removeFrom('injections', x.id, 'injection')))];
    }).reverse();
    clear($('#inj-list')).append(table(['Date', 'Dose', 'Drawn', 'Site', { label: 'Gap', num: true }, 'Notes', ''], rows));
  }

  // ---------- render: plan editor ----------
  function renderPlanEditor() {
    const host = clear($('#plan-editor'));
    const mlCells = [];
    const onChange = (i, k) => (e) => {
      const l = S.plan.levels[i];
      if (!l) return;
      if (k === 'name') l.name = str(e.target.value, 40);
      else if (k === 'weeks') l.weeks = num(e.target.value, 1, 52) ?? 4;
      else l[k] = num(e.target.value, 0, k === 'units' ? 100 : 50);
      if (k === 'units' && mlCells[i]) mlCells[i].textContent = l.units != null ? `${fmt(l.units / 100, 2)} mL` : '—';
      touchSettings(); save(); renderAll();
    };
    const inp = (i, k, val, attrs) => {
      const n = el('input', Object.assign({ 'aria-label': k }, attrs));
      n.value = val == null ? '' : String(val);
      n.addEventListener('change', onChange(i, k));
      if (k === 'units') n.addEventListener('input', () => { const u = num(n.value, 0, 100); if (mlCells[i]) mlCells[i].textContent = u != null ? `${fmt(u / 100, 2)} mL` : '—'; });
      return n;
    };
    const rows = S.plan.levels.map((l, i) => [
      td(inp(i, 'name', l.name || `Level ${i + 1}`, { type: 'text', maxlength: 40 })),
      td(inp(i, 'mg', l.mg, { type: 'number', step: '0.001', min: 0, max: 50 })),
      td(inp(i, 'units', l.units, { type: 'number', step: '1', min: 0, max: 100 })),
      (mlCells[i] = td(l.units != null ? `${fmt(l.units / 100, 2)} mL` : '—', 'num')),
      td(inp(i, 'weeks', l.weeks, { type: 'number', step: '1', min: 1, max: 52 })),
      td(delBtn(() => { if (!confirm('Remove this level?')) return; S.plan.levels.splice(i, 1); touchSettings(); save(); renderPlanEditor(); renderAll(); }))
    ]);
    if (rows.length) {
      const t = table(['Level', 'Tirzepatide mg', 'Units', { label: 'mL', num: true }, 'Weeks', ''], rows);
      t.classList.add('plan-table');
      host.append(el('div', { class: 'table-wrap' }, t));
    } else host.append(el('p', { class: 'empty', text: 'No plan yet. Add a level for each step on your prescription.' }));
    const vial = el('input', { type: 'number', step: '0.1', min: '0.1', max: '10', 'aria-label': 'Vial size in mL' });
    vial.value = S.plan.vialMl;
    vial.addEventListener('change', () => { S.plan.vialMl = num(vial.value, 0.1, 10) ?? 1; touchSettings(); save(); renderAll(); });
    host.append(el('div', { class: 'actions' },
      el('button', { type: 'button', class: 'btn ghost small', onclick: () => {
        S.plan.levels.push({ name: `Level ${S.plan.levels.length + 1}`, mg: null, units: null, weeks: 4 });
        touchSettings();
        save(); renderPlanEditor(); renderAll();
      } }, '+ Add level'),
      el('label', { class: 'check' }, 'Vial size (mL)', vial)));
  }

  // ---------- render: weight ----------
  const MEAS = [['neck', 'Neck'], ['underarm', 'Underarm chest'], ['chest', 'Chest'], ['underbust', 'Underbust'], ['waist', 'Waist'], ['hips', 'Hips'], ['arm', 'Left arm'], ['armR', 'Right arm'],
    ['thigh', 'Left thigh'], ['thighR', 'Right thigh'], ['wrist', 'Left wrist'], ['wristR', 'Right wrist'], ['bodyFat', 'Body fat %']];
  function renderWeight() {
    renderPhotos();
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
    if (rows.length) {
      ms.append(el('div', { class: 'table-wrap' }, table(['Measure', { label: 'First', num: true }, { label: 'Latest', num: true }, { label: 'Change', num: true }], rows)));
      const latest = (k) => { const v = asc.filter((w) => num(w[k]) != null); return v.length ? num(v[v.length - 1][k]) : null; };
      const wa = latest('waist'), hp = latest('hips'), ht = num(S.profile.height, 1);
      const kv = [];
      if (wa && hp) { const r = wa / hp; kv.push(el('dt', { text: 'Waist ÷ hips' }), el('dd', { text: `${fmt(r, 2)} (${r <= 0.8 ? 'healthy range for women, ≤ 0.80' : r <= 0.85 ? 'slightly above 0.80' : 'above 0.85, higher risk'})` })); }
      if (wa && ht) { const r = wa / ht; kv.push(el('dt', { text: 'Waist ÷ height' }), el('dd', { text: `${fmt(r, 2)} (${r < 0.5 ? 'healthy, under 0.5' : 'aim for under 0.5'})` })); }
      if (kv.length) ms.append(el('dl', { class: 'kv' }, kv));
    } else ms.append(el('p', { class: 'empty', text: 'Add measurements with a weigh-in to track inches lost. Often they move even when the scale doesn\'t.' }));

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
    renderDishes();
    $('#food-day').value = foodDay;
    const p = S.profile;
    const f = dayFood(foodDay);
    clear($('#food-totals')).append(
      el('h2', { text: foodDay === todayStr() ? 'Today' : fmtDate(foodDay) }),
      el('div', { class: 'rings' },
        ring('Protein', f.protein, p.proteinTarget, 'g', 'var(--sage)'),
        ring('Fiber', f.fiber, p.fiberTarget, 'g', 'var(--terra)'),
        ring('Calories', f.calories, num(p.calorieTarget, 1), 'kcal', 'var(--gold)'),
        ring('Water', S.water[foodDay] || 0, p.waterTarget, 'cups', 'var(--sky)')),
      progressRow('Carbs', f.carbs, num(p.carbTarget, 1), 'g', true), progressRow('Fat', f.fat, num(p.fatTarget, 1), 'g', true),
      waterControl(foodDay));

    const host = clear($('#food-list'));
    if (!f.list.length) host.append(el('p', { class: 'empty', text: 'Nothing logged for this day.' }));
    MEALS.forEach((meal) => {
      const items = f.list.filter((x) => x.meal === meal);
      if (!items.length) return;
      const mp = sum(items, 'protein');
      const low = ['Breakfast', 'Lunch', 'Dinner'].includes(meal) && mp < 20;
      host.append(el('div', { class: 'meal-group' }, el('h3', { text: `${meal} · ${fmt(mp, 0)} g protein${low ? ' (aim for 20–30 g)' : ''}` }),
        items.map((x) => el('div', { class: 'food-row' },
          el('span', null, x.item, x.notes ? el('span', { class: 'hint', text: ` (${x.notes})` }) : null),
          el('span', { class: 'meta' },
            [num(x.protein) != null ? `${fmt(num(x.protein))} g P` : null, num(x.fiber) ? `${fmt(num(x.fiber))} g fiber` : null,
              num(x.carbs) != null ? `${fmt(num(x.carbs))} g C` : null, num(x.fat) != null ? `${fmt(num(x.fat))} g F` : null,
              num(x.calories) != null ? `${fmt(num(x.calories), 0)} kcal` : null].filter(Boolean).join(' · '),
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
              el('div', { class: 'meta', text: [food.serving, `${fmt(food.protein)} g P`, food.fiber ? `${fmt(food.fiber)} g fiber` : null,
                food.carbs != null ? `${fmt(food.carbs)} C / ${fmt(food.fat)} F` : null, food.calories != null ? `${food.calories} kcal` : null].filter(Boolean).join(' · ') })),
            el('button', { type: 'button', class: 'btn small', 'aria-label': `Add ${food.name}`, onclick: () => quickAddFood(food) }, '+'))))));
    });
  }
  function guessMeal() {
    const h = new Date().getHours();
    return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 17 ? 'Snack' : 'Dinner';
  }
  function quickAddFood(food) {
    S.foods.push({ id: uid(), date: foodDay, meal: $('#form-food').meal.value || guessMeal(), item: `${food.name} (${food.serving})`,
      protein: food.protein, calories: food.calories, fiber: food.fiber, carbs: food.carbs, fat: food.fat, notes: '' });
    save(); renderAll();
    toast(`Added ${food.name}`);
  }
  function buildMenus() {
    fill($('#sample-menus'), MENUS.map(([day, meals]) => el('div', { class: 'plan' },
      el('h3', { text: `${day} · ~${fmt(meals.reduce((t, m) => t + m[2], 0), 0)} g protein · ~${fmt(meals.reduce((t, m) => t + m[3], 0), 0)} g fiber` }),
      meals.map(([meal, item, protein, fiber]) => el('div', { class: 'lib-item' },
        el('div', null, el('div', { class: 'name', text: item }), el('div', { class: 'meta', text: `${meal} · ~${fmt(protein)} g P · ~${fmt(fiber)} g fiber` })),
        el('button', { type: 'button', class: 'btn small', 'aria-label': `Log ${item}`, onclick: () => {
          S.foods.push({ id: uid(), date: foodDay, meal, item, protein, fiber, calories: null, carbs: null, fat: null, notes: 'Fridays sample menu' });
          save(); renderAll(); toast(`Logged ${meal.toLowerCase()}`);
        } }, '+'))))));
  }


  // ---------- recipe calculator ----------
  const ING = (window.TT_INGREDIENTS || []).map(([name, aliases, kcal, p, c, f, fb, units, def, flags]) => ({
    name, kcal, p, c, f, fb,
    aliases: String(aliases).split('|').map((a) => a.trim().toLowerCase()).filter(Boolean),
    units: Object.fromEntries(String(units || '').split(',').filter(Boolean).map((u) => { const [k, v] = u.split(':'); return [k, Number(v)]; })),
    def: def || '100g', generic: String(flags || '').includes('g'), zero: String(flags || '').includes('z')
  }));
  const ING_BY_NAME = new Map(ING.map((i) => [i.name.toLowerCase(), i]));
  const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const ALIASES = ING.flatMap((i) => i.aliases.map((a) => ({ i, score: a.length - (i.generic ? 100 : 0), re: new RegExp(`(^|[^a-z0-9])${escRe(a)}(?=$|[^a-z0-9])`) })));

  function matchIngredient(text) {
    const t = ` ${String(text).toLowerCase().replace(/[^a-z0-9% ]+/g, ' ').replace(/\s+/g, ' ').trim()} `;
    let best = null;
    const tryText = (x) => { for (const a of ALIASES) if (a.re.test(x) && (!best || a.score > best.score)) best = a; };
    tryText(t);
    if (!best) tryText(t.replace(/(\w{3,})(es|s)\b/g, '$1'));
    return best ? best.i : null;
  }

  const FRAC = { '½': ' 1/2', '¼': ' 1/4', '¾': ' 3/4', '⅓': ' 1/3', '⅔': ' 2/3', '⅛': ' 1/8' };
  const UNITS = [
    ['kg', /^(?:kgs?|kilos?|kilograms?)\b/], ['mg', /^mg\b/], ['g', /^(?:g|gm|gms|gr|grams?|grammes?)\b/],
    ['ml', /^(?:ml|mls|millilit(?:er|re)s?)\b/], ['l', /^(?:l|ltr|lit(?:er|re)s?)\b/],
    ['oz', /^(?:oz|ounces?)\b/], ['lb', /^(?:lbs?|pounds?)\b/],
    ['cup', /^(?:cups?|c)\b/], ['katori', /^(?:katoris?|bowls?|bati)\b/],
    ['tbsp', /^(?:tbsps?|tbs|tbl|tablespoons?|tablespoonfuls?|table spoons?)\b/],
    ['tsp', /^(?:tsps?|teaspoons?|teaspoonfuls?|tea spoons?)\b/],
    ['pinch', /^(?:pinch(?:es)?)\b/], ['handful', /^(?:handfuls?|mutho|muthi)\b/],
    ['piece', /^(?:pieces?|pcs?|nos?|whole|cloves?|slices?|scoops?|sticks?|fillets?|stalks?|bunch(?:es)?|leaves|leaf|pods?|cans?)\b/]
  ];
  const SIZE = { small: 0.7, medium: 1, med: 1, large: 1.3, big: 1.3 };

  function readQty(s) {
    const m = s.match(/(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)|(\d+)\s+(\d+)\/(\d+)|(\d+)\/(\d+)|(\d+(?:\.\d+)?)/);
    if (!m) return null;
    let q;
    if (m[1]) q = (Number(m[1]) + Number(m[2])) / 2;
    else if (m[3]) q = Number(m[3]) + Number(m[4]) / Number(m[5]);
    else if (m[6]) q = Number(m[6]) / Number(m[7]);
    else q = Number(m[8]);
    return Number.isFinite(q) ? { q, start: m.index, end: m.index + m[0].length } : null;
  }
  function readUnit(s) {
    const t = s.replace(/^\s+/, '').replace(/^x\b\s*/, '');
    let size = 1, rest = t;
    const sz = rest.match(/^(small|medium|med|large|big)\b\s*/);
    if (sz) { size = SIZE[sz[1]]; rest = rest.slice(sz[0].length); }
    for (const [u, re] of UNITS) {
      const um = rest.match(re);
      if (um) return { unit: u, size, rest: rest.slice(um[0].length) };
    }
    return { unit: null, size, rest };
  }
  function unitGrams(ing, unit) {
    const u = ing.units;
    const cup = u.cup || (u.tbsp ? u.tbsp * 16 : u.tsp ? u.tsp * 48 : 150);
    switch (unit) {
      case 'kg': return 1000;
      case 'g': return 1;
      case 'mg': return 0.001;
      case 'oz': return 28.35;
      case 'lb': return 453.6;
      case 'ml': return cup / 240;
      case 'l': return (cup / 240) * 1000;
      case 'cup': return cup;
      case 'katori': return cup * 0.625;
      case 'tbsp': return u.tbsp || (u.tsp ? u.tsp * 3 : cup / 16);
      case 'tsp': return u.tsp || (u.tbsp ? u.tbsp / 3 : cup / 48);
      case 'pinch': return 0.3;
      case 'handful': return u.cup ? u.cup * 0.3 : 30;
      case 'piece': return u.piece || 100;
      default: return null;
    }
  }
  function defaultGrams(ing) {
    const m = String(ing.def).match(/^([\d./]+)\s*([a-z]+)$/);
    if (!m) return 100;
    const q = m[1].includes('/') ? Number(m[1].split('/')[0]) / Number(m[1].split('/')[1]) : Number(m[1]);
    return q * (unitGrams(ing, m[2]) ?? 100);
  }

  function parseRecipeLine(raw) {
    let s = String(raw).toLowerCase();
    for (const [k, v] of Object.entries(FRAC)) s = s.split(k).join(v);
    s = s.replace(/\b[12]\s*%\s*(?=milk)/, 'lowfat ').replace(/\d+(?:\.\d+)?\s*%/g, ' ').replace(/^\s*[-*•·]\s*/, '').trim();
    if (!s) return null;
    const qm = readQty(s);
    let qty = null, unit = null, size = 1, nameText = s;
    if (qm) {
      qty = qm.q;
      const u = readUnit(s.slice(qm.end));
      unit = u.unit; size = u.size;
      nameText = `${s.slice(0, qm.start)} ${u.rest}`;
    } else {
      const u = readUnit(s);
      if (u.unit) { qty = 1; unit = u.unit; size = u.size; nameText = u.rest; }
      else { const sz = s.match(/\b(small|medium|large|big)\b/); if (sz) size = SIZE[sz[1]]; }
    }
    const ing = matchIngredient(nameText) || matchIngredient(s);
    let grams = null, assumed = false;
    if (ing) {
      if (qty != null && unit) grams = qty * unitGrams(ing, unit) * (unit === 'piece' ? size : 1);
      else if (qty != null) {
        if (ing.units.piece) grams = qty * ing.units.piece * size;
        else if (qty >= 15) grams = qty;
        else { grams = qty * defaultGrams(ing); assumed = true; }
      } else { grams = defaultGrams(ing) * size; assumed = !ing.zero; }
    } else if (qty != null && ['g', 'kg', 'mg', 'oz', 'lb'].includes(unit)) {
      grams = qty * ({ g: 1, kg: 1000, mg: 0.001, oz: 28.35, lb: 453.6 })[unit];
    }
    return { line: String(raw).trim(), ing, grams: grams != null ? Math.round(grams * 10) / 10 : null, assumed };
  }

  function nutrientsOf(rows) {
    const t = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
    for (const r of rows) {
      if (!r.ing || !r.grams) continue;
      const k = r.grams / 100;
      t.calories += r.ing.kcal * k; t.protein += r.ing.p * k; t.carbs += r.ing.c * k; t.fat += r.ing.f * k; t.fiber += r.ing.fb * k;
    }
    return t;
  }
  const scale = (t, m) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Math.round(v * m * 10) / 10]));
  const macroLine = (t) => `${fmt(t.fiber)} g fiber · ${fmt(t.protein)} g protein · ${fmt(t.carbs)} g carbs · ${fmt(t.fat)} g fat · ${fmt(t.calories, 0)} kcal`;

  let recipeRows = [];
  let editingDishId = null;

  function recipeServings() {
    const f = $('#form-recipe');
    return { servings: num(f.servings.value, 0.5, 50) || 1, eaten: num(f.eaten.value, 0.1, 20) || 1 };
  }
  function renderRecipe() {
    const host = clear($('#recipe-result'));
    if (!recipeRows.length) return;
    const { servings, eaten } = recipeServings();
    const rows = recipeRows.map((r) => {
      const pick = el('input', { type: 'text', list: 'ing-list', 'aria-label': 'Ingredient', placeholder: 'Not recognized: pick one' });
      pick.value = r.ing ? r.ing.name : '';
      pick.addEventListener('change', () => {
        const v = pick.value.trim();
        r.ing = ING_BY_NAME.get(v.toLowerCase()) || (v ? matchIngredient(v) : null);
        if (r.ing && !r.grams) { r.grams = Math.round(defaultGrams(r.ing)); r.assumed = true; }
        renderRecipe();
      });
      const g = el('input', { type: 'number', min: '0', max: '5000', step: '1', 'aria-label': 'Grams' });
      g.value = r.grams != null ? String(Math.round(r.grams)) : '';
      g.addEventListener('change', () => { r.grams = num(g.value, 0, 5000) ?? 0; r.assumed = false; renderRecipe(); });
      const n = nutrientsOf([r]);
      return [
        el('td', { class: !r.ing ? 'sev2' : '' }, r.line),
        td(pick),
        el('td', null, g, r.assumed ? el('div', { class: 'hint', text: 'assumed amount' }) : null),
        td(r.ing ? fmt(n.fiber) : '—', 'num'), td(r.ing ? fmt(n.protein) : '—', 'num'), td(r.ing ? fmt(n.calories, 0) : '—', 'num')
      ];
    });
    const t = table(['Your line', 'Detected as', 'Grams', { label: 'Fiber', num: true }, { label: 'Protein', num: true }, { label: 'kcal', num: true }], rows);
    t.classList.add('plan-table');
    const total = nutrientsOf(recipeRows);
    const per = scale(total, 1 / servings);
    const mine = scale(per, eaten);
    const unknown = recipeRows.filter((r) => !r.ing).length;
    const assumed = recipeRows.filter((r) => r.ing && r.assumed).length;
    host.append(el('div', { class: 'table-wrap' }, t));
    if (unknown) host.append(el('p', { class: 'warn-text', text: `${plural(unknown, 'line')} not recognized. Pick the closest ingredient, or it counts as 0.` }));
    if (assumed) host.append(el('p', { class: 'hint', text: `${plural(assumed, 'amount')} had no quantity, so a typical amount was assumed. Edit the grams if you know them.` }));
    host.append(
      el('dl', { class: 'kv' },
        el('dt', { text: 'Whole recipe' }), el('dd', { text: macroLine(scale(total, 1)) }),
        el('dt', { text: 'Per serving' }), el('dd', { text: macroLine(per) })),
      el('p', { class: 'verdict', text: `Your portion (${fmt(eaten, 2)} of ${fmt(servings, 1)} servings): ${macroLine(mine)}` }),
      el('div', { class: 'actions' },
        el('button', { type: 'button', class: 'btn', onclick: () => logRecipe(mine, eaten, servings) }, 'Add my portion to the food log'),
        el('button', { type: 'button', class: 'btn ghost', onclick: () => saveDish(per, servings) }, editingDishId ? 'Update saved dish' : 'Save to my dishes')),
      el('p', { class: 'note', text: 'Estimates from USDA and Indian food-composition data, typically within about 15–20%. Oil and portion size make the biggest difference.' }));
  }
  function logRecipe(mine, eaten, servings) {
    const name = str($('#form-recipe').name.value, 80) || 'Home-cooked dish';
    S.foods.push({ id: uid(), date: foodDay, meal: $('#form-food').meal.value || guessMeal(), item: `${name} (${fmt(eaten, 2)} of ${fmt(servings, 1)} servings)`,
      protein: mine.protein, fiber: mine.fiber, carbs: mine.carbs, fat: mine.fat, calories: Math.round(mine.calories), notes: 'Recipe calculator' });
    save(); renderAll(); toast(`Logged ${name}`);
  }
  function saveDish(per, servings) {
    const f = $('#form-recipe');
    const name = str(f.name.value, 80);
    if (!name) return bad('Give the dish a name first.');
    const dish = {
      id: editingDishId || uid(), u: Date.now(), name, text: str(f.text.value, 3000), servings,
      rows: recipeRows.map((r) => ({ line: str(r.line, 200), ing: r.ing ? r.ing.name : '', grams: r.grams ?? null })),
      per
    };
    const existing = S.dishes.findIndex((d) => d.id === dish.id || d.name.toLowerCase() === name.toLowerCase());
    if (existing >= 0) {
      if (S.dishes[existing].id !== editingDishId && !confirm(`Replace your saved "${S.dishes[existing].name}"?`)) return;
      dish.id = S.dishes[existing].id;
      S.dishes[existing] = dish;
    } else S.dishes.push(dish);
    editingDishId = dish.id;
    save(); renderAll(); renderRecipe(); toast(`Saved "${name}" to My dishes`);
  }
  function loadDish(d) {
    const f = $('#form-recipe');
    f.name.value = d.name; f.text.value = d.text; f.servings.value = d.servings; f.eaten.value = 1;
    recipeRows = (d.rows && d.rows.length ? d.rows : []).map((r) => ({ line: r.line, ing: ING_BY_NAME.get(String(r.ing).toLowerCase()) || null, grams: r.grams, assumed: false }));
    if (!recipeRows.length) recipeRows = d.text.split('\n').map(parseRecipeLine).filter(Boolean);
    editingDishId = d.id;
    renderRecipe();
    $('#recipe-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function renderDishes() {
    const host = clear($('#my-dishes'));
    if (!S.dishes.length) return;
    host.append(el('div', { class: 'lib-group' }, el('h3', { text: 'My dishes (per serving)' }),
      el('div', { class: 'lib-grid' }, S.dishes.map((d) => el('div', { class: 'lib-item' },
        el('div', null, el('div', { class: 'name', text: d.name }),
          el('div', { class: 'meta', text: `${fmt(num(d.per.fiber))} g fiber · ${fmt(num(d.per.protein))} g P · ${fmt(num(d.per.calories), 0)} kcal` })),
        el('div', { class: 'actions' },
          el('button', { type: 'button', class: 'btn small', 'aria-label': `Log 1 serving of ${d.name}`, onclick: () => {
            S.foods.push({ id: uid(), date: foodDay, meal: $('#form-food').meal.value || guessMeal(), item: `${d.name} (1 serving)`,
              protein: num(d.per.protein), fiber: num(d.per.fiber), carbs: num(d.per.carbs), fat: num(d.per.fat), calories: Math.round(num(d.per.calories) || 0), notes: '' });
            save(); renderAll(); toast(`Logged ${d.name}`);
          } }, '+'),
          el('button', { type: 'button', class: 'btn icon', title: 'Edit', 'aria-label': `Edit ${d.name}`, onclick: () => loadDish(d) }, '✎'),
          delBtn(() => { if (!confirm(`Delete "${d.name}"?`)) return; S.dishes = S.dishes.filter((x) => x.id !== d.id); tomb(d.id); if (editingDishId === d.id) editingDishId = null; save(); renderAll(); })))))));
  }
  function bindRecipe() {
    fill($('#ing-list'), ING.map((i) => el('option', { value: i.name })));
    $('#form-recipe').addEventListener('submit', (e) => {
      e.preventDefault();
      const lines = String(e.target.text.value).split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 60);
      if (!lines.length) return bad('Add at least one ingredient line.');
      const nm = str(e.target.name.value, 80).toLowerCase();
      const ed = S.dishes.find((d) => d.id === editingDishId);
      if (ed && ed.name.toLowerCase() !== nm) editingDishId = null;
      recipeRows = lines.map(parseRecipeLine).filter(Boolean);
      renderRecipe();
    });
    ['servings', 'eaten'].forEach((k) => $('#form-recipe')[k].addEventListener('change', renderRecipe));
    $('#btn-recipe-clear').addEventListener('click', () => { $('#form-recipe').reset(); recipeRows = []; editingDishId = null; renderRecipe(); });
  }

  // ---------- food scanning (Gemini photo + Open Food Facts barcode) ----------
  const GEMINI_KEY = 'tirzTracker.geminiKey';
  const GEMINI_MODEL = 'tirzTracker.geminiModel';
  const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const lsSet = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* ignore */ } };
  const NUTRS = ['calories', 'protein', 'carbs', 'fat', 'fiber'];
  let scan = null;

  function parseJsonLoose(text) {
    const t = String(text || '').replace(/```(?:json)?/gi, '').trim();
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b <= a) throw new Error('Gemini returned an unexpected answer. Try again.');
    return JSON.parse(t.slice(a, b + 1));
  }

  async function gemini(parts) {
    const key = lsGet(GEMINI_KEY);
    if (!key) throw new Error('Add your free Gemini API key in Settings → Food photo scanning first.');
    const models = [...new Set([lsGet(GEMINI_MODEL).trim(), 'gemini-flash-latest', 'gemini-4-hydrogen', 'gemini-3.6-flash'].filter((m) => /^[a-z0-9.-]{3,60}$/i.test(m)))];
    let lastErr = null;
    for (const m of models) {
      let res;
      try {
        res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }),
          credentials: 'omit',
          referrerPolicy: 'strict-origin'
        });
      } catch (e) {
        throw new Error('Couldn\'t reach Gemini. Check your internet connection.');
      }
      if (res.ok) {
        const j = await res.json();
        const cand = j && j.candidates && j.candidates[0];
        const text = cand && cand.content && Array.isArray(cand.content.parts) ? cand.content.parts.map((x) => x.text || '').join('') : '';
        if (!text) throw new Error('Gemini didn\'t return a result (it may have declined the image). Try another photo.');
        return parseJsonLoose(text);
      }
      const body = await res.text().catch(() => '');
      if (res.status === 400 && /API_KEY_INVALID|API key not valid/i.test(body)) throw new Error('Gemini says the API key isn\'t valid. Check it in Settings.');
      if (res.status === 429) throw new Error('You\'ve hit Gemini\'s free-tier limit. Wait a minute and try again.');
      if (res.status === 403) throw new Error('Gemini refused the request (403). Make sure the key is for the Gemini API, and if you restricted it, that this site is allowed.');
      lastErr = new Error(`Gemini error ${res.status} with model ${m}.`);
      if (res.status !== 404 && res.status !== 400) throw lastErr;
    }
    throw lastErr || new Error('Gemini request failed.');
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type || 'image/')) return reject(new Error('Please choose a photo.'));
      if (file.size > 25 * 1024 * 1024) return reject(new Error('That photo is too large.'));
      const r = new FileReader();
      r.onerror = () => reject(new Error('Couldn\'t read that photo.'));
      r.onload = () => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('This photo format isn\'t supported here. Try a JPEG or a screenshot.'));
        img.src = String(r.result);
      };
      r.readAsDataURL(file);
    });
  }
  function downscale(img, max = 1280) {
    const k = Math.min(1, max / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round((img.naturalWidth || img.width) * k));
    c.height = Math.max(1, Math.round((img.naturalHeight || img.height) * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  }
  const b64 = (dataUrl) => String(dataUrl).split(',')[1] || '';

  const clean = (o) => Object.fromEntries(NUTRS.map((k) => [k, num(o && o[k], 0, 10000) ?? 0]));

  async function scanPhoto(file) {
    const hint = str($('#scan-hint').value, 200);
    scan = { loading: 'Reading your photo…' };
    renderScan();
    try {
      const img = await loadImage(file);
      const dataUrl = downscale(img);
      scan = { loading: 'Asking Gemini to identify the food… (a few seconds)', image: dataUrl };
      renderScan();
      const prompt = [
        'You are a careful nutrition assistant. Analyze this food photo. The user mostly eats Bengali / Indian home cooking and some US packaged foods.',
        hint ? `User's description: "${hint.replace(/"/g, '\'')}"` : 'No description was given.',
        'If the photo shows a Nutrition Facts or Supplement Facts label, set "kind" to "label" and copy the values for ONE serving exactly as printed.',
        'If it shows a meal or food, set "kind" to "meal". Identify the dish, then estimate each visible component\'s weight in grams AS SERVED (cooked weight).',
        'List cooking oil / ghee / mustard oil as its own item with your best estimate. Give nutrition for each item\'s weight using standard references (USDA, Indian Food Composition Tables).',
        'If there is no food, set "kind" to "other".',
        'Return ONLY JSON in this shape:',
        '{"kind":"meal|label|other","dish":"short name","confidence":"high|medium|low","items":[{"name":"...","grams":0,"calories":0,"protein":0,"carbs":0,"fat":0,"fiber":0}],"label":{"product":"","serving":"","calories":0,"protein":0,"carbs":0,"fat":0,"fiber":0},"notes":"one short sentence about what is uncertain"}'
      ].join('\n');
      const j = await gemini([{ inline_data: { mime_type: 'image/jpeg', data: b64(dataUrl) } }, { text: prompt }]);
      const kind = ['meal', 'label', 'other'].includes(j.kind) ? j.kind : 'meal';
      const items = Array.isArray(j.items) ? j.items.slice(0, 25).filter((x) => x && typeof x === 'object').map((x) => {
        const base = clean(x);
        const g0 = num(x.grams, 0, 5000) || 0;
        return { name: str(x.name, 80) || 'Item', g0, grams: g0, base };
      }) : [];
      scan = {
        kind, image: dataUrl, dish: str(j.dish, 80) || (kind === 'label' ? 'Packaged food' : 'Meal'),
        confidence: ['high', 'medium', 'low'].includes(j.confidence) ? j.confidence : 'medium',
        notes: str(j.notes, 240), items, portion: 1, servings: 1,
        label: j.label && typeof j.label === 'object' ? Object.assign({ product: str(j.label.product, 80), serving: str(j.label.serving, 60) }, clean(j.label)) : null
      };
      if (kind === 'label' && !scan.label) scan.kind = 'other';
      if (kind === 'meal' && !items.length) scan.kind = 'other';
    } catch (e) {
      scan = { error: e.message || 'Something went wrong.', image: scan && scan.image };
    }
    renderScan();
  }

  async function detectBarcode(img) {
    if ('BarcodeDetector' in window) {
      try {
        const d = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
        const r = await d.detect(img);
        if (r && r[0] && /^\d{8,14}$/.test(r[0].rawValue)) return r[0].rawValue;
      } catch (e) { /* fall through */ }
    }
    if (lsGet(GEMINI_KEY)) {
      const j = await gemini([{ inline_data: { mime_type: 'image/jpeg', data: b64(downscale(img, 1600)) } },
        { text: 'Read the barcode number (the EAN/UPC digits printed under the barcode) in this image. Return ONLY JSON: {"barcode":"digits, or empty string if unreadable"}' }]);
      const code = String(j.barcode || '').replace(/\D/g, '');
      if (code.length >= 8 && code.length <= 14) return code;
    }
    return null;
  }

  async function lookupBarcode(code, image) {
    scan = { loading: `Looking up ${code} in Open Food Facts…`, image };
    renderScan();
    const tries = [code];
    if (code.length === 12) tries.push('0' + code);
    try {
      for (const c of tries) {
        const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=product_name,brands,serving_size,serving_quantity,nutriments`, { credentials: 'omit', referrerPolicy: 'no-referrer' });
        if (!res.ok) continue;
        const j = await res.json();
        if (j && j.status === 1 && j.product) {
          const n = j.product.nutriments || {};
          const kcal = num(n['energy-kcal_100g'], 0, 1000) ?? (num(n.energy_100g, 0, 5000) != null ? num(n.energy_100g, 0, 5000) / 4.184 : 0);
          const per100 = { calories: kcal, protein: num(n.proteins_100g, 0, 100) ?? 0, carbs: num(n.carbohydrates_100g, 0, 100) ?? 0, fat: num(n.fat_100g, 0, 100) ?? 0, fiber: num(n.fiber_100g, 0, 100) ?? 0 };
          const sq = num(j.product.serving_quantity, 1, 2000);
          scan = { kind: 'barcode', image, code: c, dish: str(j.product.product_name, 80) || `Product ${c}`, brand: str(j.product.brands, 80),
            serving: str(j.product.serving_size, 60), per100, grams: sq || 100, hasServing: !!sq };
          renderScan();
          return;
        }
      }
      scan = { error: `Barcode ${code} isn't in Open Food Facts yet. Take a photo of the Nutrition Facts label with "Photo" instead, and Gemini will read it.`, image };
    } catch (e) {
      scan = { error: 'Couldn\'t reach Open Food Facts. Check your connection.', image };
    }
    renderScan();
  }

  async function scanBarcodePhoto(file) {
    scan = { loading: 'Reading the barcode…' };
    renderScan();
    try {
      const img = await loadImage(file);
      const preview = downscale(img, 480);
      const code = await detectBarcode(img);
      if (!code) {
        scan = { error: lsGet(GEMINI_KEY) ? 'Couldn\'t read that barcode. Try a closer, sharper photo, or type the number below.' : 'This browser can\'t read barcodes from photos by itself. Type the number below, or add a Gemini key in Settings so it can read them.', image: preview };
        renderScan();
        return;
      }
      await lookupBarcode(code, preview);
    } catch (e) {
      scan = { error: e.message || 'Something went wrong.' };
      renderScan();
    }
  }

  function scanTotals() {
    if (!scan) return null;
    if (scan.kind === 'meal') {
      const t = Object.fromEntries(NUTRS.map((k) => [k, 0]));
      for (const it of scan.items) {
        const f = it.g0 > 0 ? (it.grams || 0) / it.g0 : 1;
        for (const k of NUTRS) t[k] += it.base[k] * f;
      }
      return scale(t, scan.portion || 1);
    }
    if (scan.kind === 'label' && scan.label) return scale(clean(scan.label), scan.servings || 1);
    if (scan.kind === 'barcode') return scale(scan.per100, (scan.grams || 0) / 100);
    return null;
  }

  function renderScan() {
    const host = clear($('#scan-result'));
    if (!scan) return;
    const thumb = scan.image ? el('img', { src: scan.image, alt: 'Your photo', class: 'scan-thumb' }) : null;
    if (scan.loading) { host.append(el('div', { class: 'scan-head' }, thumb, el('p', { class: 'scan-loading', text: scan.loading }))); return; }
    if (scan.error) { host.append(el('div', { class: 'scan-head' }, thumb, el('p', { class: 'warn-text', text: scan.error }))); return; }
    if (scan.kind === 'other') { host.append(el('div', { class: 'scan-head' }, thumb, el('p', { class: 'warn-text', text: 'Gemini didn\'t find food or a nutrition label in that photo. Try another angle, or add a description.' }))); return; }

    const sub = scan.kind === 'meal' ? `Photo estimate · ${scan.confidence} confidence` : scan.kind === 'label' ? 'Read from the label' : [scan.brand, `barcode ${scan.code}`].filter(Boolean).join(' · ');
    host.append(el('div', { class: 'scan-head' }, thumb,
      el('div', null, el('div', { class: 'scan-title', text: scan.kind === 'label' && scan.label.product ? scan.label.product : scan.dish }),
        el('div', { class: 'hint', text: sub }), scan.notes ? el('div', { class: 'hint', text: scan.notes }) : null)));

    const numInput = (value, min, max, step, onChange, label) => {
      const n = el('input', { type: 'number', min: String(min), max: String(max), step: String(step), 'aria-label': label });
      n.value = String(value);
      n.addEventListener('change', () => { onChange(num(n.value, min, max)); renderScan(); });
      return n;
    };

    if (scan.kind === 'meal') {
      const rows = scan.items.map((it) => {
        const f = it.g0 > 0 ? (it.grams || 0) / it.g0 : 1;
        return [it.name, td(numInput(Math.round(it.grams), 0, 5000, 1, (v) => { it.grams = v ?? 0; }, `Grams of ${it.name}`)),
          td(fmt(it.base.fiber * f), 'num'), td(fmt(it.base.protein * f), 'num'), td(fmt(it.base.calories * f, 0), 'num')];
      });
      const t = table(['Item', 'Grams', { label: 'Fiber', num: true }, { label: 'Protein', num: true }, { label: 'kcal', num: true }], rows);
      t.classList.add('plan-table');
      host.append(el('div', { class: 'table-wrap' }, t),
        el('div', { class: 'actions' }, el('label', { class: 'check' }, 'Portion I ate (× the plate)', numInput(scan.portion, 0.1, 5, 0.25, (v) => { scan.portion = v || 1; }, 'Portion multiplier'))));
    } else if (scan.kind === 'label') {
      host.append(el('p', { class: 'hint', text: `Per serving${scan.label.serving ? ' (' + scan.label.serving + ')' : ''}: ${macroLine(clean(scan.label))}` }),
        el('div', { class: 'actions' }, el('label', { class: 'check' }, 'Servings I had', numInput(scan.servings, 0.25, 10, 0.25, (v) => { scan.servings = v || 1; }, 'Servings'))));
    } else if (scan.kind === 'barcode') {
      host.append(el('p', { class: 'hint', text: `Per 100 g: ${macroLine(scale(scan.per100, 1))}${scan.serving ? ' · label serving: ' + scan.serving : ''}` }),
        el('div', { class: 'actions' }, el('label', { class: 'check' }, 'Amount I had (g or mL)', numInput(Math.round(scan.grams), 1, 3000, 1, (v) => { scan.grams = v || 100; }, 'Grams eaten'))));
    }

    const tot = scanTotals();
    fill(host, ...host.childNodes, el('p', { class: 'verdict', text: `You ate about: ${macroLine(tot)}` }),
      el('div', { class: 'actions' },
        el('button', { type: 'button', class: 'btn', onclick: () => {
          const name = scan.kind === 'label' && scan.label.product ? scan.label.product : scan.dish;
          S.foods.push({ id: uid(), date: foodDay, meal: $('#form-food').meal.value || guessMeal(), item: name + (scan.kind === 'meal' ? ' (photo estimate)' : ''),
            protein: tot.protein, fiber: tot.fiber, carbs: tot.carbs, fat: tot.fat, calories: Math.round(tot.calories),
            notes: scan.kind === 'meal' ? 'Gemini photo scan' : scan.kind === 'label' ? 'Label scan' : 'Barcode · Open Food Facts' });
          save(); renderAll(); toast(`Logged ${name}`);
          scan = null; renderScan();
        } }, 'Add to food log'),
        el('button', { type: 'button', class: 'btn ghost', onclick: () => { scan = null; renderScan(); } }, 'Discard')),
      scan.kind === 'meal' ? el('p', { class: 'note', text: 'Photo estimates can be off by 20–40%, especially for oil and hidden ingredients. Adjust the grams if you know them.' }) : null);
  }

  function renderGeminiSettings() {
    const has = !!lsGet(GEMINI_KEY);
    $('#gemini-status').textContent = has ? 'Key saved in this browser ✓' : 'No key yet';
    $('#form-gemini').model.value = lsGet(GEMINI_MODEL);
    $('#form-gemini').key.placeholder = has ? '•••••••• (saved, paste a new one to replace)' : 'Paste your key (starts with AIza…)';
    $('#scan-key-hint').hidden = has;
  }

  function bindScan() {
    $('#scan-photo').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) scanPhoto(f); });
    $('#scan-barcode').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) scanBarcodePhoto(f); });
    $('#form-barcode').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = String(e.target.code.value).replace(/\D/g, '');
      if (code.length < 8 || code.length > 14) return bad('Enter the 8–14 digit number under the barcode.');
      lookupBarcode(code, null);
    });
    $('#form-gemini').addEventListener('submit', (e) => {
      e.preventDefault();
      const k = String(e.target.key.value).trim();
      const m = String(e.target.model.value).trim();
      if (k && !/^[A-Za-z0-9_-]{20,120}$/.test(k)) return bad('That doesn\'t look like a Gemini API key.');
      if (m && !/^[a-z0-9.-]{3,60}$/i.test(m)) return bad('That model name doesn\'t look right. Leave it empty to use the default.');
      if (k) lsSet(GEMINI_KEY, k);
      lsSet(GEMINI_MODEL, m);
      e.target.key.value = '';
      renderGeminiSettings();
      toast('Saved');
    });
    $('#btn-gemini-test').addEventListener('click', async () => {
      $('#gemini-status').textContent = 'Testing…';
      try {
        const j = await gemini([{ text: 'Reply with ONLY this JSON: {"ok":true}' }]);
        $('#gemini-status').textContent = j && j.ok ? 'Works! Gemini is connected ✓' : 'Connected, but got an odd reply.';
      } catch (err) { $('#gemini-status').textContent = err.message; }
    });
    $('#btn-gemini-forget').addEventListener('click', () => {
      if (!confirm('Remove your Gemini key from this browser?')) return;
      lsSet(GEMINI_KEY, ''); renderGeminiSettings(); toast('Key removed');
    });
    renderGeminiSettings();
  }

  // ---------- progress photos (IndexedDB on this device only; never uploaded) ----------
  const PHOTO_DB = 'tirzTrackerPhotos';
  const PHOTO_STORE = 'photos';
  const POSES = ['Front', 'Side', 'Back', 'Other'];
  let photos = [];
  let photosShown = false;
  let lightboxId = null;

  const isImgData = (x) => typeof x === 'string' && x.length < 8e6 && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x);
  const validPhoto = (p) => p && typeof p.id === 'string' && isDate(p.date) && isImgData(p.full) && isImgData(p.thumb);
  const cleanPhoto = (p) => ({ id: p.id, date: p.date, pose: POSES.includes(p.pose) ? p.pose : 'Other', notes: str(p.notes, 200), added: str(p.added, 30), full: p.full, thumb: p.thumb });

  function idb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('This browser can\'t store photos.'));
      const r = indexedDB.open(PHOTO_DB, 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(PHOTO_STORE)) r.result.createObjectStore(PHOTO_STORE, { keyPath: 'id' }); };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error || new Error('Couldn\'t open photo storage.'));
    });
  }
  async function idbTx(mode, fn) {
    const db = await idb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, mode);
      const store = tx.objectStore(PHOTO_STORE);
      let out;
      const req = fn(store);
      if (req) req.onsuccess = () => { out = req.result; };
      tx.oncomplete = () => { db.close(); resolve(out); };
      tx.onerror = () => { db.close(); reject(tx.error || new Error('Photo storage error.')); };
      tx.onabort = () => { db.close(); reject(tx.error || new Error('Photo storage is full or blocked.')); };
    });
  }
  const idbAll = () => idbTx('readonly', (s) => s.getAll()).then((r) => r || []);
  const idbPut = (p) => idbTx('readwrite', (s) => { s.put(p); });
  const idbDel = (id) => idbTx('readwrite', (s) => { s.delete(id); });
  const idbClear = () => idbTx('readwrite', (s) => { s.clear(); });

  async function loadPhotos() {
    try { photos = (await idbAll()).filter(validPhoto).map(cleanPhoto); } catch (e) { photos = []; }
    photos.sort((a, b) => (b.date + b.added).localeCompare(a.date + a.added));
    renderPhotos();
  }

  function weightNear(date) {
    let best = null;
    for (const w of weightsSorted()) {
      const dd = Math.abs(diffDays(w.date, date));
      if (dd <= 3 && (!best || dd < best.dd)) best = { dd, w: num(w.weight) };
    }
    return best ? best.w : null;
  }
  const photoLabel = (p) => { const w = weightNear(p.date); return `${fmtDate(p.date)} · ${p.pose}${w != null ? ` · ${fmt(w)} ${wu()}` : ''}`; };

  async function addPhoto(file) {
    const f = $('#form-photo');
    const date = isDate(f.date.value) ? f.date.value : todayStr();
    const status = $('#photo-status');
    status.textContent = 'Saving…';
    try {
      const img = await loadImage(file);
      const p = { id: uid(), date, pose: POSES.includes(f.pose.value) ? f.pose.value : 'Other', notes: str(f.notes.value, 200),
        added: new Date().toISOString(), full: downscale(img, 1400), thumb: downscale(img, 360) };
      await idbPut(p);
      f.notes.value = '';
      status.textContent = '';
      await loadPhotos();
      toast('Photo saved on this device 🔒');
    } catch (e) {
      status.textContent = e.message || 'Couldn\'t save that photo.';
    }
  }

  function renderPhotos() {
    const tgl = $('#btn-photos-toggle');
    tgl.textContent = photosShown ? 'Hide photos' : 'Show photos';
    tgl.hidden = !photos.length;
    const last = photos[0];
    $('#photo-last').textContent = last
      ? `${plural(photos.length, 'photo')} · last on ${fmtDate(last.date)}${diffDays(last.date, todayStr()) >= 21 ? ', time for a new one!' : ''}`
      : '';

    // compare
    const cmp = clear($('#photo-compare'));
    if (photos.length >= 2) {
      const asc = [...photos].reverse();
      const pick = (pose) => asc.filter((p) => p.pose === pose);
      const front = pick('Front');
      const defA = (front.length >= 2 ? front : asc)[0];
      const pool = front.length >= 2 ? front : asc;
      const defB = pool[pool.length - 1];
      const mkSel = (val) => {
        const s = el('select', { 'aria-label': 'Photo to compare' }, photos.map((p) => el('option', { value: p.id, text: photoLabel(p) })));
        s.value = val;
        s.addEventListener('change', drawCompare);
        return s;
      };
      const selA = mkSel(cmp.dataset.a && photos.some((p) => p.id === cmp.dataset.a) ? cmp.dataset.a : defA.id);
      const selB = mkSel(cmp.dataset.b && photos.some((p) => p.id === cmp.dataset.b) ? cmp.dataset.b : defB.id);
      const view = el('div', { class: 'compare' });
      const diff = el('p', { class: 'verdict' });
      function drawCompare() {
        cmp.dataset.a = selA.value; cmp.dataset.b = selB.value;
        const a = photos.find((p) => p.id === selA.value), b = photos.find((p) => p.id === selB.value);
        const [x, y] = a.date <= b.date ? [a, b] : [b, a];
        const fig = (p, tag) => el('figure', { class: photosShown ? '' : 'blurred' },
          el('img', { src: photosShown ? p.full : p.thumb, alt: `${tag} photo, ${fmtDate(p.date)}` }),
          el('figcaption', null, el('b', { text: tag }), ` ${fmtShort(p.date)}`, weightNear(p.date) != null ? ` · ${fmt(weightNear(p.date))} ${wu()}` : ''));
        fill(view, fig(x, 'Before'), fig(y, 'After'));
        const wx = weightNear(x.date), wy = weightNear(y.date);
        const days = diffDays(x.date, y.date);
        const dw = wx != null && wy != null ? Math.round((wy - wx) * 10) / 10 : null;
        diff.textContent = (dw == null ? '' : dw === 0 ? 'No weight change · ' : `${dw < 0 ? '−' : '+'}${fmt(Math.abs(dw))} ${wu()} · `) +
          (days >= 7 ? `${fmt(days / 7, 1)} weeks apart` : plural(days, 'day') + ' apart') + (photosShown ? '' : ' · tap Show photos to see them clearly');
      }
      drawCompare();
      cmp.append(el('h3', { text: 'Compare' }), el('div', { class: 'form-grid' }, el('label', null, 'Before', selA), el('label', null, 'After', selB)), view, diff);
    }

    // gallery
    const gal = clear($('#photo-gallery'));
    if (!photos.length) { gal.append(el('p', { class: 'empty', text: 'No photos yet. Your first one is your "before". Future you will be glad you took it.' })); return; }
    const byDate = new Map();
    for (const p of photos) { if (!byDate.has(p.date)) byDate.set(p.date, []); byDate.get(p.date).push(p); }
    for (const [date, list] of byDate) {
      const w = weightNear(date);
      gal.append(el('div', { class: 'photo-day' },
        el('h3', { text: `${fmtDate(date)}${w != null ? ' · ' + fmt(w) + ' ' + wu() : ''}` }),
        el('div', { class: 'photo-grid' }, list.map((p) => el('button', { type: 'button', class: 'photo-thumb' + (photosShown ? '' : ' blurred'), 'aria-label': `Open ${p.pose} photo from ${fmtDate(p.date)}`, onclick: () => openLightbox(p.id) },
          el('img', { src: p.thumb, alt: '' }), el('span', { class: 'photo-pose', text: p.pose }))))));
    }
  }

  function openLightbox(id) {
    const i = photos.findIndex((p) => p.id === id);
    if (i < 0) return;
    lightboxId = id;
    const p = photos[i];
    const lb = $('#lightbox');
    const go = (d) => { const n = photos[i + d]; if (n) openLightbox(n.id); };
    fill(lb, el('div', { class: 'lb-inner', role: 'dialog', 'aria-label': 'Progress photo' },
      el('img', { src: p.full, alt: `${p.pose} photo from ${fmtDate(p.date)}` }),
      el('div', { class: 'lb-cap' }, el('b', { text: photoLabel(p) }), p.notes ? el('div', { class: 'hint', text: p.notes }) : null),
      el('div', { class: 'actions lb-actions' },
        el('button', { type: 'button', class: 'btn ghost small', disabled: i >= photos.length - 1, onclick: () => go(1) }, '‹ Older'),
        el('button', { type: 'button', class: 'btn ghost small', disabled: i <= 0, onclick: () => go(-1) }, 'Newer ›'),
        el('button', { type: 'button', class: 'btn danger small', onclick: async () => {
          if (!confirm('Delete this photo from this device?')) return;
          await idbDel(p.id); closeLightbox(); await loadPhotos();
        } }, 'Delete'),
        el('button', { type: 'button', class: 'btn small', onclick: closeLightbox }, 'Close'))));
    lb.hidden = false;
  }
  function closeLightbox() { $('#lightbox').hidden = true; clear($('#lightbox')); lightboxId = null; }

  function bindPhotos() {
    $('#form-photo').date.value = todayStr();
    $('#form-photo').addEventListener('submit', (e) => e.preventDefault());
    $('#photo-file').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) addPhoto(f); });
    $('#btn-photos-toggle').addEventListener('click', () => { photosShown = !photosShown; renderPhotos(); });
    $('#lightbox').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lightboxId) closeLightbox(); });
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    loadPhotos();
  }

  // ---------- encrypted sync via a secret GitHub Gist ----------
  const SYNC_KEY = 'tirzTracker.sync';
  const SYNC_DESC = 'journey-tracker-sync (encrypted)';
  const SYNC_FILE = 'journey.enc.json';
  const GH_API = 'https://api.github.com';
  const PBKDF2_ITER = 600000;
  const syncCfg = () => { try { const c = JSON.parse(lsGet(SYNC_KEY) || '{}'); return c && typeof c === 'object' ? c : {}; } catch (e) { return {}; } };
  const setSyncCfg = (c) => lsSet(SYNC_KEY, c ? JSON.stringify(c) : '');
  const te = new TextEncoder(), tdc = new TextDecoder();
  function toB64(buf) {
    const b = new Uint8Array(buf);
    let out = '';
    for (let i = 0; i < b.length; i += 0x8000) out += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(out);
  }
  const fromB64 = (x) => Uint8Array.from(atob(String(x)), (ch) => ch.charCodeAt(0));

  async function deriveKey(pass, salt, iter) {
    const base = await crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function encryptState(obj, pass) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pass, salt, PBKDF2_ITER);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj)));
    return JSON.stringify({ v: 1, app: 'journey-tracker', kdf: 'PBKDF2-SHA256', iter: PBKDF2_ITER, cipher: 'AES-256-GCM', salt: toB64(salt), iv: toB64(iv), ct: toB64(ct), updated: new Date().toISOString() });
  }
  async function decryptState(text, pass) {
    let f;
    try { f = JSON.parse(text); } catch (e) { throw new Error('The synced file is damaged.'); }
    if (!f || f.v !== 1 || !f.salt || !f.iv || !f.ct) throw new Error('The synced file isn\'t in a format this app understands.');
    const iter = Math.min(Math.max(Number(f.iter) | 0, 100000), 5000000);
    const key = await deriveKey(pass, fromB64(f.salt), iter);
    let pt;
    try { pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(f.iv) }, key, fromB64(f.ct)); } catch (e) {
      throw new Error('Wrong sync passphrase: it must be exactly the same on every device.');
    }
    return JSON.parse(tdc.decode(pt));
  }

  async function gh(path, token, opts = {}) {
    let res;
    try {
      res = await fetch(GH_API + path, {
        method: opts.method || 'GET',
        body: opts.body,
        headers: Object.assign({ Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' },
          opts.body ? { 'Content-Type': 'application/json' } : {}),
        credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'
      });
    } catch (e) { throw new Error('Couldn\'t reach GitHub. Check your internet connection.'); }
    if (res.status === 401) throw new Error('GitHub rejected the token (expired or mistyped). Update it in Settings → Sync.');
    if (res.status === 403) throw new Error('GitHub refused (403). Make sure the token has the "gist" permission, or wait a bit if you synced many times quickly.');
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GitHub error ${res.status}.`);
    return res.json();
  }
  async function findGist(token) {
    for (let page = 1; page <= 5; page++) {
      const list = await gh(`/gists?per_page=100&page=${page}`, token);
      if (!Array.isArray(list) || !list.length) return null;
      const g = list.find((x) => x && x.description === SYNC_DESC && x.files && x.files[SYNC_FILE]);
      if (g) return g.id;
      if (list.length < 100) return null;
    }
    return null;
  }
  async function readGistFile(token, id) {
    const g = await gh(`/gists/${encodeURIComponent(id)}`, token);
    if (!g || !g.files || !g.files[SYNC_FILE]) return null;
    const f = g.files[SYNC_FILE];
    if (!f.truncated && typeof f.content === 'string') return f.content;
    if (!/^https:\/\/gist\.githubusercontent\.com\//.test(String(f.raw_url))) throw new Error('Unexpected file location from GitHub.');
    const r = await fetch(f.raw_url, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
    if (!r.ok) throw new Error(`Couldn't download the synced file (${r.status}).`);
    return r.text();
  }

  function mergeStates(localState, remoteState) {
    const a = normalize(JSON.parse(JSON.stringify(localState)));
    const b = normalize(remoteState);
    const del = Object.assign({}, b.meta.deleted);
    for (const [k, v] of Object.entries(a.meta.deleted)) del[k] = Math.max(v, del[k] || 0);
    const mergeList = (x, y) => {
      const m = new Map();
      for (const it of [...y, ...x]) {
        const prev = m.get(it.id);
        if (!prev || (num(it.u) || 0) >= (num(prev.u) || 0)) m.set(it.id, it);
      }
      return [...m.values()].filter((it) => !del[it.id]);
    };
    const out = a;
    for (const k of ['injections', 'weights', 'foods', 'workouts', 'checkins', 'vials', 'dishes']) out[k] = mergeList(a[k], b[k]);
    out.fridays.events = mergeList(a.fridays.events, b.fridays.events);
    out.fridays.questions = mergeList(a.fridays.questions, b.fridays.questions);
    // one weigh-in / one check-in per date: keep the newest, tombstone the rest
    for (const k of ['weights', 'checkins']) {
      const best = new Map();
      for (const it of out[k]) { const p = best.get(it.date); if (!p || (num(it.u) || 0) > (num(p.u) || 0)) best.set(it.date, it); }
      for (const it of out[k]) if (best.get(it.date) !== it) del[it.id] = Date.now();
      out[k] = out[k].filter((it) => best.get(it.date) === it);
    }
    for (const [d, v] of Object.entries(b.water)) out.water[d] = Math.max(out.water[d] || 0, v);
    if ((b.meta.su || 0) > (a.meta.su || 0)) { out.profile = b.profile; out.plan = b.plan; out.fridays.rx = b.fridays.rx; }
    out.stepAnswers = Object.assign({}, b.stepAnswers);
    for (const [k, v] of Object.entries(a.stepAnswers)) if (!out.stepAnswers[k] || (v.u || 0) >= (out.stepAnswers[k].u || 0)) out.stepAnswers[k] = v;
    out.meta.su = Math.max(a.meta.su || 0, b.meta.su || 0);
    out.meta.lastBackup = [a.meta.lastBackup, b.meta.lastBackup].filter(isDate).sort().pop() || '';
    out.meta.deleted = del;
    return out;
  }

  let syncing = false;
  async function syncNow() {
    if (syncing) return;
    const cfg = syncCfg();
    if (!cfg.token || !cfg.pass) { showTab('settings'); $('#sync-card').scrollIntoView({ behavior: 'smooth', block: 'start' }); toast('Set up sync first'); return; }
    syncing = true;
    document.querySelectorAll('.sync-btn').forEach((b) => b.classList.add('spinning'));
    $('#sync-status').textContent = 'Syncing…';
    try {
      let id = cfg.gistId || await findGist(cfg.token);
      let remote = null;
      if (id) {
        const text = await readGistFile(cfg.token, id);
        if (text == null) id = null;
        else remote = await decryptState(text, cfg.pass);
      }
      const merged = remote ? mergeStates(S, remote) : normalize(JSON.parse(JSON.stringify(S)));
      const payload = await encryptState(merged, cfg.pass);
      const body = JSON.stringify({ description: SYNC_DESC, files: { [SYNC_FILE]: { content: payload } } });
      if (id) await gh(`/gists/${encodeURIComponent(id)}`, cfg.token, { method: 'PATCH', body });
      else {
        const g = await gh('/gists', cfg.token, { method: 'POST', body: JSON.stringify({ description: SYNC_DESC, public: false, files: { [SYNC_FILE]: { content: payload } } }) });
        if (!g || !g.id) throw new Error('GitHub didn\'t create the sync file.');
        id = g.id;
      }
      S = merged;
      save();
      setSyncCfg(Object.assign(syncCfg(), { gistId: id, last: new Date().toISOString() }));
      fillProfileForm(); fillRxForm(); renderPlanEditor(); resetInjectionForm(); renderAll();
      toast('Synced ✓');
    } catch (e) {
      $('#sync-status').textContent = e.message || 'Sync failed.';
      toast('Sync failed');
      syncing = false;
      document.querySelectorAll('.sync-btn').forEach((b) => b.classList.remove('spinning'));
      return;
    }
    syncing = false;
    document.querySelectorAll('.sync-btn').forEach((b) => b.classList.remove('spinning'));
    renderSyncSettings();
  }

  function renderSyncSettings() {
    const c = syncCfg();
    const st = $('#sync-status');
    if (!syncing) {
      st.textContent = c.token && c.pass
        ? (c.last ? `Set up ✓ · last synced ${new Date(c.last).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : 'Set up ✓ · not synced yet')
        : 'Not set up on this device';
    }
    const f = $('#form-sync');
    f.token.placeholder = c.token ? '•••••••• (saved; paste a new one to replace)' : 'ghp_… or github_pat_…';
    f.pass.placeholder = c.pass ? '•••••••• (saved)' : 'At least 10 characters';
    document.querySelectorAll('.sync-btn').forEach((b) => { b.title = c.last ? `Last synced ${new Date(c.last).toLocaleString()}` : 'Sync between devices'; });
  }

  function bindSync() {
    document.querySelectorAll('.sync-btn').forEach((b) => { b.prepend(icon('sync', 18)); b.addEventListener('click', syncNow); });
    $('#form-sync').addEventListener('submit', (e) => {
      e.preventDefault();
      const t = String(e.target.token.value).trim();
      const pw = String(e.target.pass.value);
      const c = syncCfg();
      if (t && !/^(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})$/.test(t)) return bad('That doesn\'t look like a GitHub token. It should start with ghp_ or github_pat_.');
      if (pw && pw.length < 10) return bad('Use a passphrase of at least 10 characters.');
      if (!(t || c.token) || !(pw || c.pass)) return bad('Enter both the GitHub token and a sync passphrase.');
      const next = Object.assign({}, c);
      if (t) { next.token = t; delete next.gistId; }
      if (pw) { next.pass = pw; }
      setSyncCfg(next);
      e.target.token.value = ''; e.target.pass.value = '';
      renderSyncSettings();
      syncNow();
    });
    $('#btn-sync-forget').addEventListener('click', () => {
      if (!confirm('Turn off sync on this device? Your data here stays; the synced copy on GitHub isn\'t deleted.')) return;
      setSyncCfg(null); renderSyncSettings(); toast('Sync turned off on this device');
    });
    renderSyncSettings();
  }

  // Non-destructive update file: adds/updates entries and settings without wiping existing data.
  function applyUpdate(pt) {
    const done = [];
    const PKEYS = ['name', 'startDate', 'startWeight', 'goalWeight', 'height', 'injectionDay', 'sex'];
    if (pt.profile && typeof pt.profile === 'object') {
      const merged = normalize({ profile: Object.assign({}, S.profile, Object.fromEntries(PKEYS.filter((k) => k in pt.profile).map((k) => [k, pt.profile[k]]))) }).profile;
      PKEYS.forEach((k) => { S.profile[k] = merged[k]; });
      touchSettings();
      done.push('settings');
    }
    if (Array.isArray(pt.remove)) {
      for (const id of pt.remove.slice(0, 100)) {
        if (typeof id !== 'string') continue;
        for (const k of ['weights', 'injections', 'vials']) if (S[k].some((x) => x.id === id)) { S[k] = S[k].filter((x) => x.id !== id); tomb(id); done.push('removed old entry'); }
      }
    }
    let wN = 0, iN = 0;
    for (const w of Array.isArray(pt.weights) ? pt.weights.slice(0, 500) : []) {
      const weight = num(w && w.weight, 20, 1000);
      if (!w || !isDate(w.date) || weight == null) continue;
      const e = { id: uid(), u: Date.now(), date: w.date, weight, notes: str(w.notes, 300) };
      MEAS.forEach(([k]) => { const n = num(w[k], 0, 1000); if (n != null) e[k] = n; });
      S.weights.filter((x) => x.date === w.date).forEach((x) => tomb(x.id));
      S.weights = S.weights.filter((x) => x.date !== w.date);
      S.weights.push(e); wN++;
    }
    for (const i of Array.isArray(pt.injections) ? pt.injections.slice(0, 200) : []) {
      const dose = num(i && i.dose, 0, 30);
      if (!i || !isDate(i.date) || dose == null || S.injections.some((x) => x.date === i.date)) continue;
      S.injections.push({ id: uid(), u: Date.now(), date: i.date, dose, units: num(i.units, 0, 100), site: SITES.includes(i.site) ? i.site : '', notes: str(i.notes, 300) }); iN++;
    }
    for (const v of Array.isArray(pt.vials) ? pt.vials.slice(0, 50) : []) {
      if (v && isDate(v.date) && !S.vials.some((x) => x.date === v.date)) S.vials.push({ id: uid(), u: Date.now(), date: v.date });
    }
    if (wN) done.push(plural(wN, 'weigh-in'));
    if (iN) done.push(plural(iN, 'dose'));
    save(); fillProfileForm(); resetInjectionForm(); renderAll();
    alert(`Update added: ${done.length ? [...new Set(done)].join(', ') : 'nothing new'}. Everything else you logged is unchanged.`);
  }

  // ---------- progress page ----------
  function navyBodyFat(e) {
    const metric = S.profile.units === 'kg';
    const toIn = (v) => (v == null ? null : metric ? v / 2.54 : v);
    const n = toIn(num(e.neck, 1)), w = toIn(num(e.waist, 1)), h = toIn(num(e.hips, 1)), H = toIn(num(S.profile.height, 1));
    if (!n || !w || !H) return null;
    let bf;
    if (S.profile.sex === 'male') { if (w - n <= 0) return null; bf = 86.010 * Math.log10(w - n) - 70.041 * Math.log10(H) + 36.76; }
    else { if (!h || w + h - n <= 0) return null; bf = 163.205 * Math.log10(w + h - n) - 97.684 * Math.log10(H) - 78.387; }
    return bf >= 3 && bf <= 65 ? Math.round(bf * 10) / 10 : null;
  }
  function bodyFatOf(e) {
    if (!e) return null;
    const m = num(e.bodyFat, 1, 80);
    if (m != null) return { v: m, est: false };
    const x = navyBodyFat(e);
    return x != null ? { v: x, est: true } : null;
  }
  function trendRate() {
    const ws = weightsSorted();
    if (ws.length < 2) return null;
    const last = ws[ws.length - 1].date;
    let pts = ws.filter((w) => diffDays(w.date, last) <= 28);
    if (pts.length < 2 || diffDays(pts[0].date, last) < 7) pts = ws;
    const span = diffDays(pts[0].date, last);
    if (span < 4) return null;
    const xs = pts.map((w) => diffDays(pts[0].date, w.date)), ys = pts.map((w) => num(w.weight));
    const mx = avg(xs), my = avg(ys);
    let sxy = 0, sxx = 0;
    xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
    if (!sxx) return null;
    return { perWeek: -(sxy / sxx) * 7, from: pts[0].date, to: last, days: span };
  }
  const monthYear = (s) => parse(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  function renderProgress() {
    const host = $('#progress-root');
    if (!host) return;
    const p = S.profile, u = wu(), today = todayStr();
    const ws = weightsSorted();
    const start = startWeight(), cur = currentWeight(), goal = num(p.goalWeight);
    const js = journeyStart();
    const lastW = ws[ws.length - 1];
    if (start == null || cur == null) {
      fill(host, el('div', { class: 'card' }, el('p', { class: 'empty', text: 'Add your start weight, goal and height in Settings, and log a weigh-in, to see your progress here.' })));
      return;
    }
    const lost = start - cur, pct = (lost / start) * 100;
    const toGoal = goal != null ? Math.max(0, cur - goal) : null;
    const journeyPct = goal != null && start > goal ? Math.min(100, Math.max(0, (lost / (start - goal)) * 100)) : null;
    const weeks = js ? Math.max(0, diffDays(js, lastW ? lastW.date : today)) / 7 : null;

    // summary stats
    const stats = el('div', { class: 'stats' },
      stat('Start', `${fmt(start)} ${u}`, js ? monthYear(js) : ''),
      stat('Now', `${fmt(cur)} ${u}`, lastW ? monthYear(lastW.date) : ''),
      stat('Lost', `${fmt(lost)} ${u}`, `${fmt(pct)}%${weeks ? ` in ${fmt(weeks, 1)} wk` : ''}`, lost > 0 ? 'good' : ''),
      stat('To goal', toGoal != null ? `${fmt(toGoal)} ${u}` : '—', goal != null ? `goal ${fmt(goal)} ${u}` : 'set a goal in Settings'));

    // goal timeline
    const tl = el('div', { class: 'card' }, el('h2', { text: 'Goal timeline' }));
    if (goal != null && journeyPct != null) {
      const fillBar = el('span'); fillBar.style.width = journeyPct + '%';
      tl.append(el('div', { class: 'prow' }, el('div', { class: 'top' }, el('span', { text: `${fmt(start)} → ${fmt(goal)} ${u}` }), el('b', { text: `${fmt(journeyPct, 0)}% of the way` })),
        el('div', { class: 'bar' }, fillBar)));
      if (toGoal <= 0) tl.append(el('p', { class: 'verdict', text: '🎉 Goal reached! Talk to your provider about a maintenance plan.' }));
      else {
        const tr = trendRate();
        const kv = el('dl', { class: 'kv' });
        const base = lastW ? lastW.date : today;
        if (tr && tr.perWeek > 0.05) {
          const eta = addDays(base, Math.ceil(toGoal / (tr.perWeek / 7)));
          const pw = (tr.perWeek / cur) * 100;
          kv.append(el('dt', { text: 'Your current pace' }), el('dd', { text: `${fmt(tr.perWeek, 1)} ${u}/week (${fmt(pw, 1)}% of body weight)` }),
            el('dt', { text: 'At this pace' }), el('dd', { text: `goal around ${monthYear(eta)}` }));
          if (pw > 1.5) kv.append(el('dt', { text: 'Note' }), el('dd', { class: 'warn-text', text: 'Faster than 1.5%/week. Early weeks include water weight; expect it to slow. Your plan says not to step up while above 1.5%/week.' }));
        } else kv.append(el('dt', { text: 'Your current pace' }), el('dd', { text: 'Not enough downward trend yet. Keep logging weigh-ins.' }));
        const [lo, hi] = u === 'kg' ? [0.25, 0.5] : [0.5, 1];
        kv.append(el('dt', { text: 'At a healthy pace' }), el('dd', { text: `${monthYear(addDays(base, Math.ceil(toGoal / (hi / 7))))} – ${monthYear(addDays(base, Math.ceil(toGoal / (lo / 7))))} (${lo}–${hi} ${u}/week)` }));
        tl.append(kv, el('p', { class: 'note', text: 'Pace uses the trend of your last 4 weeks of weigh-ins, so one high or low day doesn\'t throw it off.' }));
      }
    } else tl.append(el('p', { class: 'empty', text: 'Set a goal weight in Settings to see your timeline.' }));

    // body composition: first vs latest entry with measurements
    const comp = el('div', { class: 'card' }, el('h2', { text: 'BMI & body fat' }));
    const withBf = ws.filter((w) => bodyFatOf(w));
    const firstBf = withBf[0], lastBf = withBf[withBf.length - 1];
    const row = (label, a, b, unit, d = 1, lowerIsGood = true) => {
      const ch = a != null && b != null ? b - a : null;
      return [label, td(a != null ? `${fmt(a, d)}${unit}` : '—', 'num'), td(b != null ? `${fmt(b, d)}${unit}` : '—', 'num'),
        td(ch != null && Math.abs(ch) > 0.0001 ? `${ch > 0 ? '+' : ''}${fmt(ch, d)}${unit}` : '—', 'num ' + (ch == null || !ch ? '' : (ch < 0) === lowerIsGood ? 'delta-down' : 'delta-up'))];
    };
    const rows = [row('Weight', start, cur, ` ${u}`), row('BMI', bmi(start), bmi(cur), '')];
    if (firstBf) {
      const a = bodyFatOf(firstBf), b = bodyFatOf(lastBf);
      const wa = num(firstBf.weight), wb = num(lastBf.weight);
      rows.push(row(`Body fat${a.est || b.est ? ' (est.)' : ''}`, a.v, b.v, '%'),
        row('Fat mass', wa * a.v / 100, wb * b.v / 100, ` ${u}`),
        row('Lean mass', wa * (1 - a.v / 100), wb * (1 - b.v / 100), ` ${u}`, 1, false));
    }
    comp.append(el('div', { class: 'table-wrap' }, table(['', { label: 'Start', num: true }, { label: 'Latest', num: true }, { label: 'Change', num: true }], rows)));
    if (firstBf) comp.append(el('p', { class: 'note', text: `Body fat from ${monthYear(firstBf.date)}${lastBf !== firstBf ? ' to ' + monthYear(lastBf.date) : ''}. "est." = US Navy tape-measure formula (neck, waist${p.sex === 'male' ? '' : ', hips'} and height), accurate to about ±3–4 points. A DEXA scan is more precise. Lean mass should stay roughly steady; if it drops a lot, add protein and strength training.` }));
    else comp.append(el('p', { class: 'note', text: 'Log neck, waist and hips with a weigh-in (Weight tab) and body fat is estimated automatically.' }));

    // measurements
    const meas = el('div', { class: 'card' }, el('h2', { text: 'Measurements' }));
    const mrows = [];
    MEAS.filter(([k]) => k !== 'bodyFat').forEach(([k, label]) => {
      const vals = ws.filter((w) => num(w[k]) != null);
      if (!vals.length) return;
      const a = num(vals[0][k]), b = num(vals[vals.length - 1][k]), ch = b - a;
      mrows.push([label, td(`${fmt(a)}`, 'num'), td(`${fmt(b)}`, 'num'),
        td(vals.length > 1 && ch ? `${ch > 0 ? '+' : ''}${fmt(ch)}` : '—', 'num ' + (ch < 0 ? 'delta-down' : ch > 0 ? 'delta-up' : ''))]);
    });
    if (mrows.length) {
      const all = ws.filter((w) => MEAS.some(([k]) => k !== 'bodyFat' && num(w[k]) != null));
      const lostIn = ['neck', 'underarm', 'chest', 'underbust', 'waist', 'hips', 'arm', 'armR', 'thigh', 'thighR'].reduce((t, k) => {
        const v = ws.filter((w) => num(w[k]) != null);
        return v.length > 1 ? t + (num(v[0][k]) - num(v[v.length - 1][k])) : t;
      }, 0);
      meas.append(el('div', { class: 'table-wrap' }, table(['', { label: `First (${lu()})`, num: true }, { label: 'Latest', num: true }, { label: 'Change', num: true }], mrows)),
        el('p', { class: 'hint', text: `${plural(all.length, 'measurement day')}${all.length ? ` · ${monthYear(all[0].date)} → ${monthYear(all[all.length - 1].date)}` : ''}${lostIn > 0 ? ` · ${fmt(lostIn)} ${lu()} lost in total` : ''}` }));
      const latest = (k) => { const v = ws.filter((w) => num(w[k]) != null); return v.length ? num(v[v.length - 1][k]) : null; };
      const wa = latest('waist'), hp = latest('hips'), ht = num(p.height, 1);
      const kv = [];
      if (wa && hp) kv.push(el('dt', { text: 'Waist ÷ hips' }), el('dd', { text: `${fmt(wa / hp, 2)} ${wa / hp <= (p.sex === 'male' ? 0.9 : 0.8) ? '✓ healthy' : ''}` }));
      if (wa && ht) kv.push(el('dt', { text: 'Waist ÷ height' }), el('dd', { text: `${fmt(wa / ht, 2)} ${wa / ht < 0.5 ? '✓ healthy (under 0.5)' : '(aim for under 0.5)'}` }));
      if (kv.length) meas.append(el('dl', { class: 'kv' }, kv));
    } else meas.append(el('p', { class: 'empty', text: 'No measurements yet. Add them with a weigh-in on the Weight tab.' }));

    // chart
    const chartCard = el('div', { class: 'card' }, el('h2', { text: 'Weight trend' }));
    const chartHost = el('div', { class: 'chart' });
    chartCard.append(chartHost);

    // log
    const logCard = el('div', { class: 'card' }, el('h2', { text: 'Progress log' }));
    const lrows = [...ws].reverse().map((w) => {
      const bf = bodyFatOf(w), wt = num(w.weight), d = wt - start;
      return [td(fmtDate(w.date), 'nowrap'), td(`${fmt(wt)}`, 'num'),
        td(d ? `${d > 0 ? '+' : ''}${fmt(d)}` : '—', 'num ' + (d < 0 ? 'delta-down' : d > 0 ? 'delta-up' : '')),
        td(bmi(wt) != null ? fmt(bmi(wt)) : '—', 'num'), td(bf ? `${fmt(bf.v)}%${bf.est ? '*' : ''}` : '—', 'num'),
        td(num(w.waist) != null ? fmt(num(w.waist)) : '—', 'num'), td(num(w.hips) != null ? fmt(num(w.hips)) : '—', 'num'), w.notes || ''];
    });
    logCard.append(el('div', { class: 'table-wrap' }, table(['Date', { label: `Weight (${u})`, num: true }, { label: 'vs start', num: true }, { label: 'BMI', num: true },
      { label: 'Body fat', num: true }, { label: 'Waist', num: true }, { label: 'Hips', num: true }, 'Notes'], lrows)),
      el('p', { class: 'hint', text: '* estimated from tape measurements.' }),
      el('div', { class: 'actions' }, el('button', { type: 'button', class: 'btn ghost small', 'data-goto': 'weight' }, 'Add a weigh-in or measurements')));

    const doseCard = el('div', { class: 'card' }, el('h2', { text: 'Next dose & step-up' }));
    const li = lastInjection();
    if (li) {
      const due = addDays(li.date, 7), n = diffDays(today, due);
      const lvl = levelFor(li.dose);
      const v = vialStatus();
      const kv = el('dl', { class: 'kv' },
        el('dt', { text: 'Next dose' }), el('dd', { text: `${fmtDate(due)} · ${n > 0 ? 'in ' + plural(n, 'day') : n === 0 ? 'today' : plural(-n, 'day') + ' overdue'}` }),
        el('dt', { text: 'Current level' }), el('dd', { text: `${lvl ? levelName(lvl, lvl.i) + ' · ' : ''}${fmt(num(li.dose), 3)} mg${injUnits(li) != null ? ' · ' + fmt(injUnits(li), 1) + ' units' : ''}` }));
      const su = stepUpShort();
      if (su) kv.append(el('dt', { text: 'Step-up check' }), el('dd', { text: su }));
      if (v) kv.append(el('dt', { text: 'Vial' }), el('dd', { text: `≈${fmt(v.left, 2)} mL left · discard by ${fmtShort(v.discard)}` }));
      doseCard.append(kv, el('div', { class: 'actions' },
        el('button', { type: 'button', class: 'btn small', 'data-goto': 'doses' }, 'Log a dose'),
        el('button', { type: 'button', class: 'btn ghost small', 'data-goto': 'doses' }, 'See step-up check')));
    } else doseCard.append(el('p', { class: 'empty', text: 'No doses logged yet.' }), el('button', { type: 'button', class: 'btn small', 'data-goto': 'doses' }, 'Log a dose'));
    fill(host, stats, doseCard, el('div', { class: 'grid-2' }, tl, comp), meas, chartCard, logCard);
    weightChart(chartHost);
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
        S.fridays.events = S.fridays.events.filter((x) => x.id !== e.id); tomb(e.id); save(); renderAll();
      }))]);
    clear($('#event-list')).append(table(['Date', 'Event', 'Notes', ''], rows));

    const ql = clear($('#question-list'));
    if (!S.fridays.questions.length) ql.append(el('li', { class: 'empty', text: 'Jot down questions here as they come up.' }));
    S.fridays.questions.forEach((q) => {
      const cb = el('input', { type: 'checkbox', 'aria-label': 'Answered' });
      cb.checked = !!q.done;
      cb.addEventListener('change', () => { q.done = cb.checked; q.u = Date.now(); save(); renderFridays(); });
      ql.append(el('li', { class: q.done ? 'done' : '' }, cb, el('span', { text: q.text }),
        delBtn(() => { S.fridays.questions = S.fridays.questions.filter((x) => x.id !== q.id); tomb(q.id); save(); renderFridays(); })));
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
    if (inj.length) inj.forEach((x) => L.push(`- ${fmtDate(x.date)}: ${doseLabel(x.dose)}${injUnits(x) != null ? ', ' + unitsText(injUnits(x)) : ''}${x.site ? ', ' + x.site : ''}${x.notes ? ', ' + x.notes : ''}`));
    else L.push('- none logged');
    const c = stepUpCheck();
    if (c) {
      const yn = (ok) => (ok === true ? 'yes' : ok === false ? 'no' : 'not enough data');
      L.push('', `Step-up check (current ${doseLabel(c.cur.dose)}, ${c.cur.count} of ${c.need} weeks):`);
      L.push(`- No side effects since this dose started: ${yn(c.seOk)}`);
      L.push(`- Weight loss under 1.5%/week: ${yn(c.rateOk)}${c.rate != null ? ' (' + fmt(c.rate, 2) + '%/week)' : ''}`);
    }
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
    if (foodDays.length) {
      const a = (k) => fmt(avg(foodDays.map((d) => dayFood(d)[k])), 0);
      L.push(`- Average calories ${a('calories')} kcal, fiber ${a('fiber')} g, carbs ${a('carbs')} g, fat ${a('fat')} g per day`);
    }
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

  function applyLayout(l) { document.documentElement.dataset.layout = l === 'simple' ? 'simple' : 'full'; }
  const isSimple = () => S.profile.layout === 'simple';
  const SIMPLE_TABS = ['progress', 'doses', 'weight', 'workouts', 'settings'];
  function applyTheme(t) {
    document.documentElement.dataset.theme = ['light', 'dark', 'auto'].includes(t) ? t : 'light';
  }
  function renderAll() {
    applyTheme(S.profile.theme);
    applyLayout(S.profile.layout);
    renderUnits();
    renderDashboard();
    renderDoses();
    renderWeight();
    renderProgress();
    renderFood();
    renderWorkouts();
    renderCheckins();
    renderFridays();
    renderSettings();
  }

  // ---------- tabs ----------
  const TABS = ['dashboard', 'progress', 'doses', 'weight', 'food', 'workouts', 'checkin', 'fridays', 'guide', 'settings'];
  function showTab(name, scroll = true) {
    if (!TABS.includes(name)) name = isSimple() ? 'progress' : 'dashboard';
    if (isSimple() && !SIMPLE_TABS.includes(name)) name = 'progress';
    document.querySelectorAll('.tab').forEach((s) => { s.hidden = s.id !== 'tab-' + name; });
    document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === name ? 'page' : 'false'));
    const more = document.querySelector('.bottom-nav [data-more]');
    if (more) more.setAttribute('aria-current', ['progress', 'weight', 'workouts', 'fridays', 'guide', 'settings'].includes(name) ? 'page' : 'false');
    $('#more-sheet').hidden = true;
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
      if (prev && diffDays(prev.date, v.date) < 3 &&
        !confirm(prev.date === v.date ? 'You already logged a dose on this date. Save another one?' : 'This is less than 3 days after your previous logged dose. Save anyway?')) return;
      const units = num(v.units, 0, 100);
      const lv = levelFor(dose);
      if (lv && lv.units != null && units != null && Math.abs(lv.units - units) > 0.5 &&
        !confirm(`Your plan says ${fmt(lv.units, 1)} units for ${doseLabel(dose)}, but you entered ${fmt(units, 1)}. Save anyway?`)) return;
      S.injections.push({ id: uid(), date: v.date, time: str(v.time, 5), dose, units, site: SITES.includes(v.site) ? v.site : '', notes: str(v.notes, 300) });
      if (v.newVial === 'on') S.vials.push({ id: uid(), date: v.date });
      save(); renderAll(); resetInjectionForm(); toast('Dose logged 💉');
    });
    $('#inj-level').addEventListener('change', (e) => { if (e.target.value !== '') applyLevel(Number(e.target.value)); });
    $('#inj-units').addEventListener('input', updateMl);

    $('#form-weight').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = formObj(e.target);
      const weight = num(v.weight, 20, 1000);
      if (!isDate(v.date)) return bad('Please pick a date.');
      if (weight == null) return bad('Please enter a valid weight.');
      const entry = { id: uid(), u: Date.now(), date: v.date, weight, notes: str(v.notes, 300) };
      MEAS.forEach(([k]) => { const n = num(v[k], 0, 1000); if (n != null) entry[k] = n; });
      const existing = S.weights.find((w) => w.date === v.date);
      if (existing && !confirm('You already have a weigh-in on this date. Replace it?')) return;
      S.weights.filter((w) => w.date === v.date).forEach((w) => tomb(w.id));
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
        protein: num(v.protein, 0, 300), calories: num(v.calories, 0, 5000), fiber: num(v.fiber, 0, 100),
        carbs: num(v.carbs, 0, 600), fat: num(v.fat, 0, 300), notes: str(v.notes, 200) });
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
      const c = { id: uid(), u: Date.now(), date: v.date, appetite: num(v.appetite, 1, 5), cravings: num(v.cravings, 0, 3), mood: num(v.mood, 1, 5),
        sleep: num(v.sleep, 0, 24), bm: str(v.bm, 3), notes: str(v.notes, 1000) };
      SYMPTOMS.forEach(([k]) => { c[k] = num(v[k], 0, 3) ?? 0; });
      S.checkins.filter((x) => x.date === v.date).forEach((x) => tomb(x.id));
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
      touchSettings(); save(); renderAll(); toast('Saved');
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
      p.carbTarget = num(v.carbTarget, 0, 600) ?? '';
      p.fatTarget = num(v.fatTarget, 0, 300) ?? '';
      p.theme = ['light', 'dark', 'auto'].includes(v.theme) ? v.theme : 'light';
      p.sex = v.sex === 'male' ? 'male' : 'female';
      p.layout = v.layout === 'simple' ? 'simple' : 'full';
      if (oldUnits !== p.units && (S.weights.length) && !confirm('Changing units won\'t convert weights you already logged. Continue?')) { p.units = oldUnits; fillProfileForm(); return; }
      touchSettings(); save(); renderAll(); fillProfileForm(); toast('Profile saved');
    });
    $('#form-profile').layout.addEventListener('change', (e) => { S.profile.layout = e.target.value === 'simple' ? 'simple' : 'full'; applyLayout(S.profile.layout); touchSettings(); save(); renderAll(); });
    $('#form-profile').theme.addEventListener('change', (e) => { applyTheme(e.target.value); S.profile.theme = e.target.value; touchSettings(); save(); });
    $('#btn-suggest-water').addEventListener('click', () => {
      const f = $('#form-profile');
      const w = currentWeight() ?? num(f.startWeight.value, 20, 1000);
      if (w == null) return bad('Log a weight or enter a start weight first.');
      const oz = (f.units.value === 'kg' ? w * 2.2046 : w) / 2;
      f.waterTarget.value = Math.ceil(oz / 8);
      toast(`Half your body weight ≈ ${Math.round(oz)} oz ≈ ${fmt(oz / 8, 1)} cups`);
    });
    $('#btn-suggest-protein').addEventListener('click', () => {
      const f = $('#form-profile');
      const goal = num(f.goalWeight.value, 20, 1000);
      if (goal == null) return bad('Enter a goal weight first.');
      const kg = f.units.value === 'kg' ? goal : goal / 2.2046;
      f.proteinTarget.value = Math.round((kg * 1.2) / 5) * 5;
      toast('Suggested 1.2 g/kg of goal weight. Confirm with your provider.');
    });

    $('#btn-export').addEventListener('click', async () => {
      S.meta.lastBackup = todayStr();
      save();
      const out = Object.assign({}, S);
      if ($('#export-photos').checked) {
        try { out.photos = (await idbAll()).filter(validPhoto).map(cleanPhoto); } catch (err) { out.photos = []; }
      }
      const blob = new Blob([JSON.stringify(out)], { type: 'application/json' });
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
      reader.onload = async () => {
        let data;
        try { data = JSON.parse(String(reader.result)); } catch (err) { return bad('That file isn\'t a valid backup (JSON).'); }
        if (data && data.kind === 'journey-update') { applyUpdate(data); return; }
        if (!data || typeof data !== 'object' || !data.profile) return bad('That file doesn\'t look like a tracker backup.');
        if (!confirm('Replace ALL current data with this backup?')) return;
        S = normalize(data);
        save(); fillProfileForm(); fillRxForm(); renderPlanEditor(); resetInjectionForm(); renderAll();
        if (Array.isArray(data.photos) && data.photos.length) {
          try {
            await idbClear();
            for (const ph of data.photos.slice(0, 1000)) if (validPhoto(ph)) await idbPut(cleanPhoto(ph));
          } catch (err) { alert('Your data was restored, but the photos couldn\'t be saved (storage may be full).'); }
          await loadPhotos();
        }
        toast('Backup restored');
      };
      reader.readAsText(file);
    });
    $('#btn-reset').addEventListener('click', () => {
      if (!confirm('Erase ALL tracker data in this browser, including progress photos? Export a backup first if you might want it.')) return;
      if (!confirm('Are you sure? This cannot be undone.')) return;
      S = defaults();
      idbClear().catch(() => {}).then(loadPhotos);
      save(); fillProfileForm(); fillRxForm(); renderPlanEditor(); resetInjectionForm(); renderAll(); toast('All data erased');
    });
  }

  // ---------- init ----------
  function init() {
    const siteSel = $('#inj-site');
    SITES.forEach((s) => siteSel.append(el('option', { value: s, text: s })));
    document.querySelectorAll('select.sev').forEach((sel) => SEV.forEach((l, i) => sel.append(el('option', { value: String(i), text: `${i} · ${l}` }))));
    ['#form-weight', '#form-workout', '#form-checkin', '#form-event'].forEach((id) => { $(id).date.value = todayStr(); });

    document.querySelectorAll('button[data-tab]').forEach((b) => {
      b.prepend(icon(b.dataset.tab, b.closest('.tabs') ? 17 : 22));
      b.addEventListener('click', () => showTab(b.dataset.tab));
    });
    const moreBtn = document.querySelector('.bottom-nav [data-more]');
    moreBtn.prepend(icon('more', 22));
    moreBtn.addEventListener('click', () => { $('#more-sheet').hidden = !$('#more-sheet').hidden; });
    $('#more-sheet').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.hidden = true; });
    $('#logo').append(icon('leaf', 22));
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-goto]');
      if (t) showTab(t.dataset.goto);
    });

    bindForms();
    buildLibrary();
    buildMenus();
    bindRecipe();
    bindScan();
    bindPhotos();
    bindSync();
    fillProfileForm();
    fillRxForm();
    renderPlanEditor();
    resetInjectionForm();
    $('#form-food').meal.value = guessMeal();
    renderAll();
    showTab((location.hash || '').slice(1), false);

    window.addEventListener('storage', (e) => { if (e.key === KEY) { S = load(); renderAll(); } });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
