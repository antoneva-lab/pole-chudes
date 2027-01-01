{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ABC = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('pole-' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('pole-' + k, JSON.stringify(v)) } catch {} }
};
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c };

/* ---------- звук ---------- */
let ac, sound = store.get('sound', true);
function tone(f, t = 0, d = .15, type = 'sine', v = .2, to) {
  if (!sound) return;
  try {
    ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d);
  } catch {}
}
const sfx = {
  tick: () => tone(1100, 0, .035, 'square', .06),
  open: n => { for (let i = 0; i < n; i++) { tone(660 + i * 90, .26 * i, .3, 'triangle', .28); tone(990 + i * 135, .26 * i + .06, .35, 'sine', .15) } },
  bad: () => { tone(200, 0, .45, 'sawtooth', .16, 90) },
  flood: () => { tone(500, 0, 1.1, 'sawtooth', .14, 50); tone(320, .1, 1.1, 'triangle', .2, 40) },
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * .09, .3, 'triangle', .25)),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, i * .13, .4, 'triangle', .26); tone(f / 2, i * .13, .4, 'sine', .18) }),
  roll: () => { for (let i = 0; i < 26; i++) tone(120 + i * 4, i * .065, .07, 'triangle', .1 + i * .006) },
  swoosh: () => tone(180, 0, .5, 'sine', .2, 900)
};

/* ---------- барабан ---------- */
const P = '#fff5e8', R = '#f3222f', W = '#7d0f36', K = '#a5cdff', I = '#0c1650';
const SECT = [['500', R, '#fff'], ['200', P, I], ['Манна', '#ffffff', R], ['400', W, '#fff'], ['100', K, I], ['Потоп', I, '#fff'], ['600', P, I], ['300', R, '#fff'],
  ['×2', '#ffffff', R], ['700', W, '#fff'], ['200', K, I], ['Кит', I, '#fff'], ['1000', R, '#fff'], ['300', P, I], ['Скринька', '#ffffff', R], ['400', W, '#fff']];
const N = SECT.length, SA = 360 / N;
function buildWheel(el, hub) {
  const pt = (r, a) => { a = (a - 90) * Math.PI / 180; return (300 + r * Math.cos(a)).toFixed(1) + ' ' + (300 + r * Math.sin(a)).toFixed(1) };
  const secs = SECT.map(([t, bg, fg], i) => {
    const a = i * SA, num = /\d/.test(t);
    return `<path class="sec" d="M300 300L${pt(262, a - SA / 2)}A262 262 0 0 1 ${pt(262, a + SA / 2)}Z" fill="${bg}" stroke="#0c1650" stroke-width="2"/>` +
      `<g transform="rotate(${a} 300 300)">` + `<text transform="translate(300 54) rotate(90)" dy=".36em" font-size="${num ? 40 : t.length > 6 ? 24 : 31}" fill="${fg}">${t}</text>` + '</g>'
  }).join('');
  const pegs = SECT.map((_, i) => { const [x, y] = pt(262, i * SA + SA / 2).split(' '); return `<circle cx="${x}" cy="${y}" r="6" fill="#fff"/><circle cx="${x}" cy="${+y + 1.5}" r="3.5" fill="#9fb2dd"/>` }).join('');
  const bulbs = Array.from({ length: 32 }, (_, i) => { const [x, y] = pt(281, i * 11.25 + 5.6).split(' '); return `<circle class="bulb" cx="${x}" cy="${y}" r="5" fill="#fff5e8"/>` }).join('');
  el.innerHTML = `<svg viewBox="0 0 600 600" aria-hidden="true"><ellipse cx="300" cy="318" rx="298" ry="296" fill="#0c165066"/><circle cx="300" cy="300" r="298" fill="#c4121f"/><circle cx="300" cy="300" r="298" fill="none" stroke="#ff7a80" stroke-width="3"/><circle cx="300" cy="300" r="266" fill="#7d0f36"/>${bulbs}</svg>
  <svg class="disc" viewBox="0 0 600 600" font-family="Unbounded,sans-serif" font-weight="800" aria-label="Барабан">${secs}${pegs}</svg>
  <svg viewBox="0 0 600 600" aria-hidden="true" style="pointer-events:none"><defs><radialGradient id="sh${hub ? 1 : 0}" cx=".35" cy=".25" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0c1650" stop-opacity=".3"/></radialGradient></defs><circle cx="300" cy="300" r="262" fill="url(#sh${hub ? 1 : 0})"/></svg>` +
    (hub ? `<svg class="flap" style="inset:auto;left:50%;top:-4.5%;width:9%;height:15%" viewBox="0 0 60 100"><path d="M30 98C22 70 4 52 4 30a26 26 0 0 1 52 0c0 22-18 40-26 68z" fill="#fff5e8" stroke="#0c1650" stroke-width="3"/><circle cx="30" cy="30" r="11" fill="#f3222f"/></svg><button class="hub" id="hub">Крутити</button>` : '');
}
buildWheel($('#start .big'), false); buildWheel($('#wheel'), true);
const disc = $('#wheel .disc'), flap = $('#wheel .flap');
let ang = 0, spinning = false;
{ const d = $('#start .big .disc'); if (!calm) d.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 70000, iterations: Infinity }) }
function spinTo(i) {
  const end = -i * SA + (Math.random() - .5) * SA * .74;
  const from = ang, to = from + 360 * 5 + (((end - from) % 360) + 360) % 360, dur = calm ? 600 : 5600, t0 = performance.now();
  let last = Math.floor((from + SA / 2) / SA), kick = 0;
  return new Promise(done => {
    const step = now => {
      const w = calm ? 0 : Math.min(1, (now - t0) / 420), t = Math.max(0, Math.min(1, (now - t0 - (calm ? 0 : 420)) / dur)), e = 1 - (1 - t) ** 3.4;
      const back = 16 * Math.sin(w * Math.PI / 2) * (1 - Math.min(1, t * 14));      // замах назад перед стартом
      ang = from - back + (to - from) * e; disc.style.transform = `rotate(${ang}deg)`;
      const c = Math.floor((ang + SA / 2) / SA); if (c !== last) { last = c; kick = 1; sfx.tick() }
      kick *= .86; flap.style.transform = `rotate(${-26 * kick}deg)`;
      if (t < 1) requestAnimationFrame(step); else { flap.style.transform = ''; ang %= 360; const p = disc.querySelectorAll('.sec')[i]; p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 1650); done() }
    }; requestAnimationFrame(step);
  });
}

/* ---------- конфеті ---------- */
const cv = $('#fx'), cx = cv.getContext('2d'); let bits = [], fxOn = false;
function confetti(n = 160) {
  if (calm) return;
  cv.width = innerWidth; cv.height = innerHeight; const u = innerHeight / 900;
  for (let i = 0; i < n; i++) { const l = i % 2; bits.push({ x: l ? -10 : cv.width + 10, y: cv.height * .75, vx: (l ? 1 : -1) * (4 + Math.random() * 17) * u * cv.width / cv.height / 1.5, vy: -(12 + Math.random() * 17) * u, r: Math.random() * 6, s: (9 + Math.random() * 13) * u, c: [P, R, K, '#ffffff', W][i % 5], u }) }
  if (!fxOn) { fxOn = true; requestAnimationFrame(fx) }
}
function fx() {
  cx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.y < cv.height + 40);
  for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vx *= .985; b.vy = Math.min(b.vy + .38 * b.u, 5 * b.u); b.r += .12; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(1, Math.cos(b.r * 1.7)); cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66); cx.restore() }
  if (bits.length) requestAnimationFrame(fx); else fxOn = false;
}
function pop(t, hold = 1300, sub = '') { $('#pop').className = sub ? 'veil' : ''; $('#pop').innerHTML = `<span style="font-size:min(15rem,${((sub ? 82 : 112) / Math.max(String(t).length, 3)).toFixed(1)}vw);animation-duration:${hold - 50}ms">${sub ? `<small>${esc(sub)}</small>` : ''}${esc(t)}</span>`; $('#pop span').style.textShadow = longShadow(26); clearTimeout(pop.t); pop.t = setTimeout(() => { $('#pop').textContent = ''; $('#pop').className = '' }, hold) }
function longShadow(n) { return Array.from({ length: n }, (_, i) => `${((i + 1) * .011).toFixed(3)}em ${((i + 1) * .011).toFixed(3)}em 0 #1229a6`).join(',') }
$$('.long').forEach(e => e.style.textShadow = longShadow(22));

/* ---------- питання ---------- */
let own = store.get('own', []), off = new Set(store.get('off', [])), shown = false;
const bank = () => [...QUESTIONS.map(q => ({ ...q, lv: q.lv || 1 })), ...own.map(q => ({ ...q, lv: 0 }))].map((q, i) => ({ ...q, no: i + 1 }));   // lv: 1 легке, 2 складне, 0 своє
function drawList() {
  $('#qs').innerHTML = bank().map(q => `<label><input type="checkbox" data-a="${esc(q.a)}" ${off.has(q.a) ? '' : 'checked'}><b>${q.no}</b><span>${esc(q.q)} <small>${['своє', 'легке', 'складне'][q.lv]}</small></span>${shown ? `<em>${esc(q.a)}</em>` : ''}</label>`).join('');
  $('#l-show').textContent = shown ? 'Сховати відповіді' : 'Показати відповіді';
}
$('#qs').onchange = e => { const a = e.target.dataset.a; e.target.checked ? off.delete(a) : off.add(a); store.set('off', [...off]) };
$('#l-show').onclick = () => { shown = !shown; drawList() };
$('#l-all').onclick = () => { off.clear(); store.set('off', []); drawList() };
$('#l-none').onclick = () => { off = new Set(bank().map(q => q.a)); store.set('off', [...off]); drawList() };
$('#l-form').onsubmit = e => {
  e.preventDefault(); const a = $('#n-a').value.trim().replace(/[’ʼ`]/g, "'"), q = $('#n-q').value.trim();
  const ok = /^[а-яґєії' -]+$/i.test(a) && !/[ыэъё]/i.test(a) && a.split(' ').every(w => w.length <= 16) && a.split(/\s+/).length <= 3;
  if (!ok || !q) { $('#n-msg').textContent = !q && ok ? 'Напишіть завдання' : 'Відповідь – до трьох слів українськими літерами'; return }
  if (bank().some(x => norm(x.a) === norm(a))) { $('#n-msg').textContent = 'Таке слово вже є'; return }
  own.push({ a: a.replace(/\s+/g, ' '), c: 'Своє питання', q, f: $('#n-f').value.trim() }); store.set('own', own); e.target.reset(); $('#n-msg').textContent = 'Додано'; drawList();
};

/* ---------- налаштування ---------- */
let cfg = { teams: 4, rounds: 5, time: 30, level: 2, turns: 0, steal: 0, tasks: 1, v: 4, names: ['Леви', 'Орли', 'Кедри', 'Полум\'я', 'Сіль', 'Маяк'], ...store.get('cfg', {}) };
if (![0, 30, 60].includes(cfg.time)) cfg.time = 30;
if (store.get('cfg', {}).v !== 4) Object.assign(cfg, { steal: 0, tasks: 1, v: 4 });      // старі налаштування: завдання замість перехоплення
function seg(id, key, opts) {
  if (!$(id)) return;
  $(id).innerHTML = opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${cfg[key] === v}">${t}</button>`).join('');
  $(id).onclick = e => { const v = e.target.dataset.v; if (v === undefined) return; cfg[key] = +v; store.set('cfg', cfg); drawSetup(); emit(); lobby() };
}
/* Раундів завжди кратно командам: кожна команда починає раунд однакову кількість разів. */
const roundOpts = () => [1, 2, 3, 4].map(k => k * cfg.teams).filter((n, i) => n <= 12 || i < 1);
function fixRounds() { const o = roundOpts(); if (!o.includes(cfg.rounds)) { cfg.rounds = o.reduce((a, b) => Math.abs(b - cfg.rounds) < Math.abs(a - cfg.rounds) ? b : a); store.set('cfg', cfg) } }
function drawSetup() {
  fixRounds(); seg('#o-level', 'level', [[2, 'Складні'], [1, 'Легкі'], [3, 'Усі']]);
  seg('#o-teams', 'teams', [2, 3, 4, 5, 6].map(n => [n, n])); seg('#o-rounds', 'rounds', roundOpts().map(n => [n, n])); seg('#o-time', 'time', [[0, 'Без таймера'], [30, '30 с'], [60, '60 с']]);
  seg('#o-turns', 'turns', [[0, 'Грає далі'], [1, 'Передає хід']]); seg('#o-tasks', 'tasks', [[1, 'Увімкнено'], [0, 'Вимкнено']]); seg('#o-steal', 'steal', [[1, 'Увімкнено'], [0, 'Вимкнено']]);
  $('#names').innerHTML = cfg.names.slice(0, cfg.teams).map((n, i) => `<input type="text" id="name${i}" maxlength="16" value="${esc(n)}" aria-label="Назва команди ${i + 1}">`).join('');
  const s = store.get('game'); $('#b-resume').hidden = !(s && s.phase !== 'final');
}
$('#names').oninput = e => { cfg.names[+e.target.id.slice(4)] = e.target.value; store.set('cfg', cfg); emit(); lobby() };

/* ---------- гра ---------- */
let S = null, hist = [], tm, builtFor = '', M = null, left = 0;   // M – відкрите вікно події, left – секунди на літеру
const norm = s => s.toUpperCase().replace(/[^А-ЯҐЄІЇ]/g, '');
const word = () => S.qs[S.r].a.toUpperCase(), T = () => S.teams[S.turn];
const mult = () => S.r === S.qs.length - 1 ? 2 : 1;
const closed = () => [...norm(word())].filter(c => !S.open.includes(c)).length;
const keep = () => { hist.push(JSON.stringify(S)); if (hist.length > 60) hist.shift() };
function save() { store.set('game', S); if (window.claude?.hot?.snapshot) window.claude.hot.snapshot(() => ({ game: S })) }
function view(id) { $$('.view').forEach(v => v.classList.toggle('on', v.id === id)) }

function newGame() {
  fixRounds(); const pool = bank().filter(q => !off.has(q.a) && (cfg.level === 3 || !q.lv || q.lv === cfg.level)), need = cfg.teams;
  if (pool.length < need) { info('Замало слів', `Потрібно щонайменше ${need}, по одному раунду на команду. Позначте більше питань у списку або змініть складність.`); return }
  let seen = store.get('seen', []); const n = Math.min(cfg.rounds, pool.length - pool.length % need);
  let fresh = pool.filter(q => !seen.includes(q.a)); if (fresh.length < n) { seen = []; fresh = pool }
  const picked = [], left = shuffle(fresh);           // чергуємо категорії
  while (picked.length < n) { let i = left.findIndex(q => q.c !== picked.at(-1)?.c); picked.push(...left.splice(Math.max(i, 0), 1)) }
  S = { teams: cfg.names.slice(0, cfg.teams).map((t, i) => ({ n: t.trim() || 'Команда ' + (i + 1), s: 0, b: 0 })), qs: picked, r: 0, turn: 0, open: [], used: [], phase: 'intro', val: null };
  hist = []; builtFor = ''; intro();
}
function intro() {
  S.phase = 'intro'; save(); render(); view('intro'); sfx.swoosh(); emit();
  $('.bars').innerHTML = [0, 1, 2, 3, 4].map(i => `<i style="--i:${i};--c:${mult() > 1 ? R : ['#1d3bdc', '#2342e6'][i % 2]}"></i>`).join('');
  $('#i-round').textContent = mult() > 1 ? 'Останній раунд, усі очки подвоюються' : `Раунд ${S.r + 1} з ${S.qs.length}`;
  $('#i-cat').textContent = S.qs[S.r].c; $('#i-team').textContent = `Починає команда ${T().n}`;
  $('#i-cat').style.textShadow = mult() > 1 ? longShadow(22).replaceAll('#1229a6', '#a80f1d') : longShadow(22); $('#b-intro').className = mult() > 1 ? 'light' : 'go';
}
function begin() { if (S?.phase !== 'intro') return; S.phase = 'spin'; freshTasks(); builtFor = ''; view('game'); render(); save() }
$('#b-intro').onclick = begin;

function buildBoard() {
  const key = S.r + word(); if (key === builtFor) return; builtFor = key;
  const ws = word().split(' '); let i = 0; const b = $('#board');
  b.style.setProperty('--n', Math.max(6, ...ws.map(w => w.length))); b.style.setProperty('--l', ws.length);
  b.innerHTML = ws.map(w => `<div class="word">${[...w].map(c => ABC.includes(c) ? `<div class="tile" style="--i:${i}" data-i="${i++}"><i class="bk"></i><i class="fr"></i></div>` : `<div class="tile sign"><i>${esc(c)}</i></div>`).join('')}</div>`).join('');
}
function prompt() {
  const t = `<b>${esc(T().n)}</b>`;
  return { steal: '<b>Перехоплення!</b> Хто перший знає слово?', stealing: `<b>${esc(S.teams[S.thief]?.n)}</b>, яке слово?`, spin: `${t}, крутіть барабан`, letter: S.val === '×2' ? `${t}, літера подвоїть очки раунду` : `${t}, назвіть літеру за ${S.val * mult()}`, pick: `${t}, оберіть закриту клітинку` }[S.phase] || '';
}
function say(h) { const m = $('#msg'); if (m.dataset.h === h) return; m.dataset.h = h; m.innerHTML = h; if (!calm) m.animate([{ transform: 'translateX(-1.5rem)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1)' }) }
function render(hot = '', note = '') {
  buildBoard(); const q = S.qs[S.r], L = [...norm(word())], done = S.phase === 'done'; let k = 0;
  $$('#board .tile:not(.sign)').forEach((t, i) => {
    const o = S.open.includes(L[i]), was = t.classList.contains('open');
    if (o && !was) { t.style.setProperty('--k', k++); t.lastChild.textContent = L[i]; t.classList.toggle('hot', !!hot) }
    if (!o) t.lastChild.textContent = '';
    t.classList.toggle('open', o);
  });
  $('#board').classList.toggle('picking', S.phase === 'pick');
  $('#t-round').textContent = `Раунд ${S.r + 1} з ${S.qs.length}`; $('#t-cat').textContent = `${q.c}, картка ${q.no}`;
  $('#clue').textContent = q.q;
  $('#keys').className = S.phase === 'letter' ? 'live' : ''; $('#keys').hidden = done; $('#fact').hidden = !done; $('#say').hidden = done;
  $('#keys').innerHTML = [...ABC].map(c => { const u = S.used.includes(c); return `<button data-c="${c}" class="${u ? (L.includes(c) ? 'yes' : 'no') : ''}" ${u || S.phase !== 'letter' ? 'disabled' : ''}>${c}</button>` }).join('');
  $('#wheel').classList.toggle('ready', S.phase === 'spin' && !spinning);
  $('#hub').disabled = S.phase !== 'spin' || spinning;
  $('#b-word').disabled = !['spin', 'letter', 'stealing'].includes(S.phase) || spinning; $('#b-word').textContent = $('#b-word').disabled ? 'Назвати слово' : `Назвати слово: +${bonus()}`; $('#b-pass').textContent = S.phase === 'steal' ? 'Без перехоплення' : 'Передати хід'; $('#b-pass').disabled = done || spinning;
  $('#b-undo').disabled = !hist.length || spinning; $('#b-open').disabled = done || spinning;
  say(spinning === 'word' ? 'Перевіряємо слово…' : spinning ? 'Барабан крутиться…' : note || prompt());
  if (done) { $('#fact h2').textContent = S.win == null ? 'Слово відкрито' : `${S.teams[S.win].n}: слово відгадано`; $('#fact p').textContent = q.f || ''; $('#b-next').textContent = mult() > 1 ? 'Підсумки гри' : 'Наступний раунд' }
  const box = $('#teams'); box.style.setProperty('--c', S.teams.length); box.classList.toggle('many', S.teams.length > 4);
  if (box.children.length !== S.teams.length) box.innerHTML = S.teams.map((_, i) => `<button class="team" data-t="${i}"><span><i></i><small></small></span><b>0</b></button>`).join('');
  S.teams.forEach((t, i) => { const e = box.children[i]; e.classList.toggle('act', done ? i === S.win : S.phase === 'steal' ? false : i === actor()); e.classList.toggle('can', canSteal(i)); const c = captain(i); e.querySelector('i').textContent = t.n; e.querySelector('small').textContent = c ? 'Капітан: ' + c.name : ''; count(e, t.s) });
  clock(); emit();
}
function count(e, to) {
  const b = e.querySelector('b'), from = +b.textContent; if (from === to || e.to === to) return; e.to = to;
  e.classList.remove('plus', 'minus'); void e.offsetWidth; e.classList.add(to > from ? 'plus' : 'minus');
  const d = document.createElement('em'); d.textContent = (to > from ? '+' : '−') + Math.abs(to - from); e.append(d); setTimeout(() => d.remove(), 1700);
  const t0 = performance.now(); const f = n => { if (e.to !== to) return; const t = Math.min(1, (n - t0) / 700); b.textContent = Math.round(from + (to - from) * t); t < 1 ? requestAnimationFrame(f) : e.to = undefined }; requestAnimationFrame(f);
}
let clockKey = '';
const limit = () => S.phase === 'letter' ? cfg.time : S.phase === 'steal' ? 10 : S.phase === 'stealing' ? 30 : 0;
function clock() {
  const dur = limit(), on = dur > 0, key = on ? [S.r, S.phase, S.turn, S.used.length, S.val].join() : ''; if (key === clockKey && on) return;
  clockKey = key; clearInterval(tm); const c = $('#clock'); c.hidden = !on; if (!on) return;
  left = dur; const d = () => { c.textContent = left; c.style.setProperty('--p', left / dur * 100); c.classList.toggle('low', left <= 5) }; d();
  tm = setInterval(() => {
    if ($('dialog[open]') || !$('#game').classList.contains('on')) return; left--; d(); if (left <= 5 && left > 0) tone(880, 0, .08, 'square', .1);
    if (left <= 0) { clearInterval(tm); keep(); if (S.phase === 'steal') return endSteal('Ніхто не перехопив.'); sfx.bad(); if (S.phase === 'stealing') return endSteal('Час вийшов.'); miss('Час вийшов.') }
  }, 1000);
}
function info(h, p) {
  return new Promise(r => { const d = $('#d-info'); d.querySelector('h2').textContent = h; d.querySelector('p').textContent = p; M = { k: 'info', h, p }; d.onclose = () => { M = null; emit(); r() }; d.showModal(); emit() })
}
/* Перехоплення: після помилки 10 секунд будь-яка інша команда може назвати слово. Одна спроба на раунд. */
const actor = () => S.phase === 'stealing' ? S.thief : S.turn;
const free = i => i !== S.turn && !(S.stole || []).includes(i);
const canSteal = i => S.phase === 'steal' && !spinning && free(i);
function miss(note, always) {
  if (cfg.steal && (always || S.open.length) && S.teams.some((_, i) => free(i))) { S.phase = 'steal'; S.val = null; clockKey = ''; pop('Перехоплення!'); sfx.swoosh(); render('', `${note} <b>Хто перехопить слово?</b>`) }
  else { nextTurn(); render('', `${note} <b>${esc(T().n)}</b>, крутіть барабан`) }
  save();
}
function buzz(i) {
  if (!S.teams[i] || !canSteal(i) || $('dialog[open]')) return false;
  keep(); (S.stole ||= []).push(i); S.thief = i; S.phase = 'stealing'; clockKey = ''; sfx.good(); render(); save(); return true;
}
function endSteal(note = '') { nextTurn(); clockKey = ''; render('', `${note} <b>${esc(T().n)}</b>, крутіть барабан`.trim()); save() }
function nextTurn() { credit(); if (S.due) S.due[S.turn] = 1; S.turn = (S.turn + 1) % S.teams.length; S.phase = 'spin'; S.val = null }

async function spin() {
  if (!S || S.phase !== 'spin' || spinning || $('dialog[open]')) return;
  keep(); spinning = true; render(); const i = Math.random() * N | 0; await spinTo(i); spinning = false;
  const v = SECT[i][0];
  if (+v) { S.val = +v; S.phase = 'letter'; pop(v * mult()); sfx.good() }
  else if (v === '×2') { S.val = v; S.phase = 'letter'; pop(v); sfx.good() }
  else if (v === 'Манна') { S.phase = 'pick'; sfx.good(); render(); save(); await info('Манна', 'Подарунок з неба: команда відкриває будь-яку клітинку.') ; return }
  else if (v === 'Скринька') { sfx.good(); render(); save(); chest(); return }
  else if (v === 'Кит') { const n = T().n; nextTurn(); sfx.bad(); render(); save(); await info('Кит', `${n}: ви у череві кита, як Йона, і пропускаєте хід. Далі грає команда ${T().n}.`); return }
  else { const t = T(), lost = t.s - t.b; t.s = t.b; nextTurn(); sfx.flood(); render(); save(); await info('Потоп', (lost > 0 ? `Вода змила ${lost} ${plural(lost, 'очко', 'очки', 'очок')} цього раунду.` : 'Цього разу змивати нічого.') + ` Далі грає команда ${T().n}.`); return }
  render(); save();
}
const closeEvent = () => { if (M?.k === 'info') $('#d-info').close(); else if (M?.mine != null && !$('#d-chest [data-close]').hidden) $('#d-chest').close() };
function chest() {
  const d = $('#d-chest'), box = $('#chests'), x = d.querySelector('[data-close]'), team = S.turn; x.hidden = true;
  M = { k: 'chest', pr: shuffle([700, 300, 0]), mine: null };
  d.oncancel = e => { if (M?.mine == null) e.preventDefault() }; d.onclose = () => { M = null; emit() };
  box.innerHTML = [1, 2, 3].map(n => `<button type="button">${n}</button>`).join('');
  M.pick = i => {
    if (M.mine != null || !(i in M.pr)) return; const pr = M.pr; M.mine = i; box.children[i].classList.add('mine');
    [...box.children].forEach((o, j) => setTimeout(() => { o.classList.add('flip'); setTimeout(() => o.textContent = pr[j] ? '+' + pr[j] * mult() : 'Відкрити літеру', 200) }, j === i ? 0 : 900));
    S.teams[team].s += pr[i] * mult(); if (!pr[i]) S.phase = 'pick'; sfx.win(); confetti(70); setTimeout(() => { x.hidden = false; x.focus() }, 1300); render(); save();
  };
  [...box.children].forEach((b, i) => b.onclick = () => M.pick(i));
  d.showModal(); emit();
}
function shake() { if (!calm) $('#board').animate([0, -14, 12, -8, 5, 0].map(x => ({ transform: `translateX(${x}px)` })), 450) }
function open(c) { S.used.push(c); S.open.push(c); const n = [...norm(word())].filter(x => x === c).length; sfx.open(n); return n }
function letter(c) {
  if (S.phase !== 'letter' || S.used.includes(c) || $('dialog[open]')) return; keep();
  if (norm(word()).includes(c)) {
    const n = open(c), t = T(); t.s += S.val === '×2' ? Math.max(300 * mult(), t.s - t.b) : S.val * n * mult();
    S.phase = 'spin'; S.val = null; if (!closed()) return finish(S.turn, c); if (cfg.turns) nextTurn();
    render(c, `${n > 1 ? `Є ${n} ${plural(n, 'літера', 'літери', 'літер')} ${c}` : `Літера ${c} є`}! <b>${esc(T().n)}</b>, крутіть ${cfg.turns ? 'барабан' : 'ще раз'}`);
  } else { S.used.push(c); sfx.bad(); shake(); return miss(`Літери ${c} немає.`) }
  save();
}
function pick(i) {
  const c = norm(word())[i]; if (S.phase !== 'pick' || !c || S.open.includes(c) || $('dialog[open]')) return;
  keep(); open(c); S.phase = 'spin'; if (!closed()) return finish(S.turn, c); render(c, `Літера ${c} відкрита. <b>${esc(T().n)}</b>, крутіть ще раз`); save();
}
$('#board').onclick = e => { const t = e.target.closest('.tile'); if (t?.dataset.i) pick(+t.dataset.i) };
function finish(win) {
  credit(); S.tk = null;
  S.win = win; const L = [...new Set(norm(word()))]; L.forEach(c => { if (!S.open.includes(c)) S.open.push(c) });
  S.phase = 'done'; clearInterval(tm); render('x'); if (!calm) $$('#board .tile:not(.sign)').forEach((t, i) => t.animate([{ translate: '0 0' }, { translate: '0 -1.2rem' }, { translate: '0 0' }], { duration: 520, delay: 1300 + i * 60, easing: 'ease-in-out' })); save(); const seen = store.get('seen', []); store.set('seen', [...new Set([...seen, S.qs[S.r].a])]); if (room) savePlayers();
  if (win != null) { sfx.win(); confetti(220) } else sfx.open(3);
}
async function guess(raw) {
  const v = norm(raw); if (!v || !['spin', 'letter', 'stealing'].includes(S.phase) || spinning || $('dialog[open]')) return;
  const thief = S.phase === 'stealing'; keep(); clearInterval(tm); spinning = 'word'; render(); sfx.roll(); pop(raw.trim().toUpperCase().slice(0, 34), calm ? 900 : 1900, S.teams[actor()].n);
  await new Promise(r => setTimeout(r, calm ? 900 : 1900)); spinning = false; clockKey = '';
  if (v === norm(word())) award(); else { sfx.bad(); shake(); thief ? endSteal('Ні, інше слово.') : miss('Ні, інше слово.', true) }
}
/* 500 за кожну закриту літеру: хто знає слово, тому вигідніше назвати його одразу, ніж відкривати по літері. */
const bonus = () => 500 * closed() * mult();
function award() { const w = actor(); S.teams[w].s += bonus(); finish(w) }
$('#d-word form').onsubmit = e => { e.preventDefault(); const v = $('#w-in').value; if (!norm(v)) return; $('#d-word').close(); guess(v) };
$('#b-word').onclick = () => { $('#w-in').value = ''; $('#w-team').textContent = `${S.teams[actor()].n}, яке слово?`; $('#d-word').showModal(); $('#w-in').focus() };
const live = () => S && !['done', 'intro', 'final'].includes(S.phase) && !spinning;
const pass = () => { if (!live()) return; keep(); if (S.phase === 'steal' || S.phase === 'stealing') return endSteal(); nextTurn(); render(); save() };
const reveal = () => { if (!live()) return; keep(); finish(null) };
function undo() { if (!hist.length || spinning) return; const { tk, tn, due, tu, tw } = S; S = JSON.parse(hist.pop()); if (tw) Object.assign(S, { tk: tk || fill(null), tn, due: tk ? due : fill(1), tu, tw }); clockKey = '';   // розв'язані завдання не скасовуються
  if (S.phase === 'intro') S.phase = 'spin'; render(); save() }
function next() {
  if (S.phase !== 'done') return; hist = []; if (S.r === S.qs.length - 1) return final();
  S.r++; S.turn = S.r % S.teams.length; S.open = []; S.used = []; S.stole = []; S.val = null; S.win = null; S.teams.forEach(t => t.b = t.s); intro();
}
$('#b-pass').onclick = pass; $('#b-open').onclick = reveal; $('#b-undo').onclick = undo; $('#b-next').onclick = next;
function final() {
  S.phase = 'final'; save(); clearInterval(tm); view('final'); emit();
  const o = S.teams.map(t => ({ ...t })).sort((a, b) => b.s - a.s); o.forEach(t => t.p = 1 + o.filter(x => x.s > t.s).length);
  const top = o.filter(t => t.p === 1); $('#f-title').textContent = top.length > 1 ? 'Нічия на вершині' : 'Перемога: ' + top[0].n;
  const left = [], right = []; o.slice(1).forEach((t, i) => i % 2 ? right.push(t) : left.unshift(t));
  $('#podium').style.setProperty('--f', o.length > 4 ? '2.1rem' : '3rem'); $('#podium').innerHTML = [...left, o[0], ...right].map(t => `<div class="step p${t.p}" style="--h:${[0, 100, 78, 62, 50, 42, 36][t.p]};--d:${o.length - o.indexOf(t)}"><b>${t.s}</b><span>${esc(t.n)}</span></div>`).join('');
  setTimeout(() => { sfx.win(); confetti(260) }, calm ? 0 : o.length * 450 + 300); setTimeout(() => confetti(200), 4500);
}

/* ---------- міні-завдання ---------- */
/* Команда, що чекає, отримує завдання на телефон: на початку раунду, після свого ходу
   і ще раз, якщо чужий хід триває довго. Під час власного ходу час завдання стоїть. */
const TMAX = 3, TSEC = 60, TREST = 40, TPTS = 100;
const waits = i => ['spin', 'letter', 'pick'].includes(S.phase) && i !== S.turn;
const fill = v => S.teams.map(() => typeof v === 'function' ? v() : v);
function freshTasks() { S.tk = fill(null); S.tn = fill(0); S.due = fill(1); S.tw ||= fill(0); S.tc ||= fill(0); S.tu ||= fill(() => []) }
function credit() { if (S.tw) S.teams.forEach((t, i) => { const d = S.tw[i] - S.tc[i]; t.s += d; t.b += d; S.tc[i] = S.tw[i] }) }   // очки за завдання Потоп не змиває
function deal(i) {
  const up = s => s.toUpperCase(), stems = word().split(' ').filter(w => w.length > 3).map(w => w.slice(0, 5));
  const busy = S.tk.filter(x => x?.st === 'on').map(x => x.k), last = TASKS[S.tu[i].at(-1)]?.k, uses = k => S.tu.filter(u => u.includes(k)).length;
  const pool = shuffle(TASKS.map((_, k) => k)).filter(k => !S.tu[i].includes(k) && !busy.includes(k) && !stems.some(s => up(JSON.stringify(TASKS[k])).includes(s)));
  if (!pool.length) return false;
  const k = pool.sort((a, b) => uses(a) - uses(b) || (TASKS[a].k === last) - (TASKS[b].k === last))[0], t = TASKS[k];
  let o = t.k === 'ana' ? [...up(t.a)] : t.o ? [...t.o] : null; if (o) { const was = o.join(); do o = shuffle(o); while (o.join() === was) }
  S.tk[i] = { k, id: S.tu[i].length + 1, left: TSEC, st: 'on', rest: 0, bad: 0, o }; S.tn[i]++; S.due[i] = 0; S.tu[i].push(k); return true;
}
setInterval(() => {
  if (!S || !cfg.tasks || !room || !$('#game').classList.contains('on')) return;
  if (!S.tk) freshTasks(); let ch = false;
  S.teams.forEach((_, i) => {
    if (!waits(i)) return; const x = S.tk[i];
    if (x?.st === 'on') { if (--x.left <= 0) { x.left = 0; x.st = 'late'; ch = true } return }
    if (x) x.rest++;
    if (captain(i) && S.tn[i] < TMAX && (!x || x.rest >= (S.due[i] ? 7 : TREST))) ch = deal(i) || ch;
  });
  if (ch) { save(); emit() }
}, 1000);
function answer(i, m) {
  const x = S.tk?.[i]; if (!cfg.tasks || !m || !waits(i) || x?.st !== 'on' || m.id !== x.id) return; const t = TASKS[x.k], v = m.v;
  if (t.k === 'ana') { if (norm(String(v)) === norm(t.a)) x.st = 'ok'; else x.bad++ }
  else if (t.k === 'order') x.st = Array.isArray(v) && v.map(n => x.o[n]).join('|') === t.o.join('|') ? 'ok' : 'no';
  else x.st = (t.k === 'tf' ? v === t.a : x.o[v] === t.o[0]) ? 'ok' : 'no';
  if (x.st === 'ok') S.tw[i] += TPTS * mult(); save();
}
const pubTask = (x, i) => { if (!x || !cfg.tasks || !waits(i)) return null; const t = TASKS[x.k], on = x.st === 'on';
  return { id: x.id, k: t.k, q: t.q, o: x.o, left: x.left, st: x.st, bad: x.bad, p: TPTS * mult(), f: on ? '' : t.k === 'ana' || t.k === 'q' ? `Правильна відповідь: ${t.a || t.o[0]}.` : t.k === 'order' ? 'Правильний порядок: ' + t.o.join(', ') + '.' : (t.a ? 'Це правда. ' : 'Це неправда. ') + t.f } };

/* ---------- телефони ---------- */
/* Екран на проєкторі веде гру сам: телефони лише надсилають дії й отримують стан без відповіді.
   Відповідь іде тільки в окремий канал ведучого, назва якого випадкова. */
const NET = { url: 'https://dlwhhsbfbqifargwbzvg.supabase.co', key: 'sb_publishable_afC5tCquzwCBMjBiD3Er3Q_1tP1W05E' };
const canNet = location.protocol.startsWith('http') && !window.claude && !/claude/.test(location.hostname);
const DAY = 6 * 36e5;                                   // кімната живе 6 годин, тож перезавантаження сторінки не скидає код
let room = null, players = {}, caps = [], hostSeen = 0, seq = 0, sendT = 0;
function captain(i) { const p = players[caps[i]]; return p && p.team === i ? { ...p, id: caps[i] } : null }
const teamNames = () => cfg.names.slice(0, cfg.teams).map((t, i) => t.trim() || 'Команда ' + (i + 1));
const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s) });
const token = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
function pub(host) {
  const names = S ? S.teams : teamNames().map(n => ({ n, s: 0 }));
  const o = { seq, phase: S ? S.phase : 'lobby', busy: spinning, teams: names.map((t, i) => ({ n: t.n, s: t.s, cap: captain(i)?.id || null, cn: captain(i)?.name || '', c: Object.values(players).filter(p => p.team === i).length })) };
  if (!S) return o;
  const q = S.qs[S.r], L = norm(word());
  Object.assign(o, { turn: actor(), r: S.r + 1, of: S.qs.length, x2: mult() > 1, cat: q.c, val: S.val, win: S.win ?? null, left: limit() ? left : null, can: S.teams.map((_, i) => i).filter(i => S.phase === 'steal' ? canSteal(i) : cfg.steal && free(i)), note: $('#msg').textContent,
    m: M && { k: M.k, h: M.h, p: M.p, mine: M.mine ?? null, got: M.mine == null ? null : M.pr[M.mine] * mult() } });
  if (S.phase !== 'intro') Object.assign(o, { q: q.q, used: S.used.map(c => [c, L.includes(c)]), board: word().split(' ').map(w => [...w].map(c => ABC.includes(c) ? (S.open.includes(c) ? c : 0) : '=' + c)) });
  if (S.tk) o.tk = S.tk.map(pubTask);
  if (S.phase === 'done') o.f = q.f || '';
  if (host) Object.assign(o, { a: q.a, f: q.f || '', no: q.no, undo: hist.length });
  return o;
}
function emit() { if (!room || sendT) return; sendT = setTimeout(() => { sendT = 0; seq++; for (const [c, h] of [[room.pub, false], [room.host, true]]) c.send({ type: 'broadcast', event: 'st', payload: pub(h) }) }, 90) }
const savePlayers = () => store.set('room', { code: room.code, tok: room.tok, players, caps, at: Date.now() });
const repaint = () => { lobby(); if (S && $('#game').classList.contains('on')) render('', $('#msg').dataset.h); emit() };
function onPlayer(m) {
  if (!m || typeof m.id !== 'string' || m.id.length > 24) return;
  if (m.k === 'join' || m.k === 'hi') {
    const team = m.team; if (!Number.isInteger(team) || team < 0 || team >= (S ? S.teams.length : cfg.teams)) return emit();
    const old = players[m.id]; if (!old && Object.keys(players).length > 80) return;
    players[m.id] = { name: String(m.name || '').trim().slice(0, 14) || 'Гравець', team, at: Date.now() };
    const c = captain(team); if (!c) caps[team] = m.id;
    if (!old || old.team !== team) { sfx.tick(); savePlayers(); return repaint() }
    return emit();
  }
  const p = players[m.id]; if (!p) return; p.at = Date.now();
  if (m.k === 'cap') { caps[p.team] = m.id; savePlayers(); return repaint() }
  if (m.k !== 'act' || !S || captain(p.team)?.id !== m.id) return;
  if (m.a === 'task') answer(p.team, m.v); else if (m.a === 'buzz') buzz(p.team); else if (S.phase !== 'steal' && p.team === actor()) act(m.a, m.v);
  emit();
}
function act(a, v) {
  if (a === 'spin') spin(); else if (a === 'letter' && typeof v === 'string' && v.length === 1 && ABC.includes(v)) letter(v);
  else if (a === 'word') guess(String(v).slice(0, 40)); else if (a === 'pick') pick(v | 0);
  else if (a === 'chest') M?.pick?.(v | 0); else if (a === 'ok') closeEvent();
}
function onHost(m) {
  if (!m) return; const first = Date.now() - hostSeen > 90000; hostSeen = Date.now(); if (first) lobby();
  if (m.k === 'act') {
    if (m.a === 'start') { if (!S) { $('#d-net').close(); newGame() } }
    else if (S) {
      const f = { begin, pass, open: reveal, undo, next, buzz: () => buzz(m.v | 0), award: () => { if (['spin', 'letter', 'stealing'].includes(S.phase) && !spinning) { keep(); award() } } }[m.a];
      if (!f) act(m.a, m.v); else if (!$('dialog[open]')) f();
    }
  }
  emit();
}
async function openRoom() {
  if (room) return room;
  await Promise.all([window.supabase || script('lib/supabase.js'), window.qrcode || script('lib/qrcode.js')]);
  const old = store.get('room'), fresh = old && Date.now() - old.at < DAY;
  const code = fresh ? old.code : String(1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000), tok = fresh ? old.tok : token(14);
  if (fresh) { players = old.players; caps = old.caps }
  const cl = window.supabase.createClient(NET.url, NET.key, { auth: { persistSession: false } });
  const ch = (name, fn) => cl.channel(name, { config: { broadcast: { self: false } } }).on('broadcast', { event: 'up' }, e => fn(e.payload));
  const r = { code, tok, pub: ch('pole-' + code, onPlayer), host: ch('pole-h-' + tok, onHost) };
  const up = c => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), 12000); c.subscribe(s => { const on = s === 'SUBSCRIBED'; $('#b-net').classList.toggle('off', !on); if (on) { clearTimeout(t); ok(); emit() } }) });
  try { await Promise.all([up(r.pub), up(r.host)]) } catch (e) { cl.removeAllChannels(); throw e }
  room = r; savePlayers(); setInterval(emit, 6000); emit(); return r;
}
function qr(el, text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; el.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR-код"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#0c1650"/></svg>` }
const page = h => new URL('go.html' + (h ? '#' + h : ''), location.href.split('#')[0]).href;
function lobby() {
  if (!room) return; const names = S ? S.teams.map(t => t.n) : teamNames();
  $('#n-code').textContent = room.code; $('#b-net').textContent = $('#b-phones').textContent = 'Телефони: ' + room.code;
  $('#n-teams').innerHTML = names.map((n, i) => { const c = captain(i), more = Object.entries(players).filter(([id, p]) => p.team === i && id !== c?.id).length; return `<li class="${c ? 'in' : ''}"><b>${esc(n)}</b><span>${c ? 'Капітан: ' + esc(c.name) + (more ? `, ще ${more}` : '') : 'Чекаємо капітана'}</span></li>` }).join('');
  $('#n-host').textContent = Date.now() - hostSeen < 90000 ? 'Пульт ведучого підключено' : 'Пульт ведучого';
}
async function phones() {
  $('#d-net').classList.remove('host'); $('#n-err').hidden = true; $('#n-body').hidden = !room; $('#n-wait').hidden = !!room; if (!$('#d-net').open) $('#d-net').showModal();
  try { await openRoom(); $('#n-body').hidden = false; $('#n-wait').hidden = true; qr($('#n-qr'), page(room.code)); $('#n-url').textContent = page('').replace(/^https?:\/\//, ''); lobby() }
  catch { $('#n-wait').hidden = true; $('#n-err').hidden = false }
}
$('#w-tasks').hidden = $('#m-tasks').hidden = $('#b-phones').hidden = $('#b-net').hidden = $('#b-join').hidden = !canNet;
$('#b-phones').onclick = $('#b-net').onclick = $('#n-retry').onclick = phones;
$('#n-host').onclick = () => { $('#d-net').classList.add('host'); qr($('#n-hqr'), page('h-' + room.tok)) };
$('#n-back').onclick = () => $('#d-net').classList.remove('host');
if (canNet && Date.now() - (store.get('room')?.at || 0) < DAY) openRoom().then(repaint).catch(() => {});

/* ---------- кнопки ---------- */
$('#b-play').onclick = newGame; $('#b-again').onclick = home;
function home() { view('start'); S = null; emit(); clearInterval(tm); clockKey = ''; drawSetup() }
function resume(s) { S = s; if (S.phase === 'final') return final(); builtFor = ''; hist = []; if (S.phase === 'intro') return intro(); view('game'); render() }
$('#b-resume').onclick = () => { const s = store.get('game') || S; if (s) resume(s) };
$('#b-rules').onclick = $('#m-rules').onclick = () => $('#d-rules').showModal();
$('#b-list').onclick = () => { shown = false; drawList(); $('#d-list').showModal() };
const mt = () => $('#m-tasks').textContent = 'Міні-завдання: ' + (cfg.tasks ? 'увімкнено' : 'вимкнено');
$('#m-tasks').onclick = () => { cfg.tasks = cfg.tasks ? 0 : 1; store.set('cfg', cfg); mt(); emit() };
$('#b-menu').onclick = () => { mt(); $('#d-menu').showModal() }; $('#m-exit').onclick = () => { if (spinning) return; $('#d-menu').close(); home() };
$$('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
['#d-list', '#d-rules', '#d-menu'].forEach(q => $(q).addEventListener('click', e => { const d = $(q), r = d.getBoundingClientRect(); if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close() }));   // натискання поза вікном закриває його
$('#hub').onclick = spin;
$('#keys').onclick = e => { const c = e.target.dataset.c; if (c) letter(c) };
const sl = () => $('#b-sound').textContent = sound ? 'Звук увімкнено' : 'Звук вимкнено'; sl();
$('#b-sound').onclick = () => { sound = !sound; store.set('sound', sound); sl() };
$('#b-full').hidden = !document.fullscreenEnabled;
$('#b-full').onclick = async () => { try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen() } catch {} };
document.addEventListener('fullscreenchange', () => $('#b-full').textContent = document.fullscreenElement ? 'Звичайний екран' : 'На весь екран');
let who = 0;
$('#teams').onclick = e => { const b = e.target.closest('.team'); if (!b || spinning) return; who = +b.dataset.t; if (canSteal(who)) { if (buzz(who)) $('#b-word').onclick(); return } $('#d-team h2').textContent = S.teams[who].n; $('#b-give').disabled = S.phase === 'done'; $('#d-team').showModal() };
$('#adj').innerHTML = [-500, -100, 100, 500].map(v => `<button data-v="${v}">${v > 0 ? '+' : '−'}${Math.abs(v)}</button>`).join('');
$('#adj').onclick = e => { const v = +e.target.dataset.v; if (!v) return; keep(); const t = S.teams[who]; t.s = Math.max(0, t.s + v); t.b = Math.min(t.b, t.s); render(); save() };
$('#b-give').onclick = () => { keep(); S.turn = who; S.phase = 'spin'; S.val = null; $('#d-team').close(); render(); save() };
addEventListener('keydown', e => {
  if (e.target.matches('input') || $('dialog[open]') || !$('#game').classList.contains('on')) return;
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) spin(); return }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const c = e.key.toUpperCase(); if (c.length === 1 && ABC.includes(c)) letter(c);
});
addEventListener('keyup', e => { if (e.code === 'Space' && $('#game').classList.contains('on') && e.target.matches('button') && !$('dialog[open]')) e.preventDefault() });
drawSetup();
const boot = d => { if (d?.game) resume(d.game) };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
