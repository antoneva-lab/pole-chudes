{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ABC = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ';
const NET = { url: 'https://dlwhhsbfbqifargwbzvg.supabase.co', key: 'sb_publishable_afC5tCquzwCBMjBiD3Er3Q_1tP1W05E' };
const store = { get(k) { try { return localStorage.getItem('pole-' + k) } catch { return null } }, set(k, v) { try { localStorage.setItem('pole-' + k, v) } catch {} } };
const id = store.get('id') || Array.from(crypto.getRandomValues(new Uint8Array(9)), x => (x % 36).toString(36)).join(''); store.set('id', id);
let hash = location.hash.slice(1), host = /^h-[a-z0-9]{8,}$/.test(hash), code = /^\d{4}$/.test(hash) ? hash : '';
let me = JSON.parse(store.get('me') || 'null') || {}, st = null, at = 0, ch = null, cl = null, sel = '', wording = false, shownKey = '', wasMine = false, seen = '', stage = '', tsel = [], tkey = '', sentAt = 0, tries = 0;
if (me.code !== code) me = { name: me.name, code };                     // інша гра – обираємо команду знову

function send(m) { ch?.send({ type: 'broadcast', event: 'up', payload: { id, ...m } }) }
function connect() {
  cl ??= window.supabase.createClient(NET.url, NET.key, { auth: { persistSession: false } });
  if (ch) cl.removeChannel(ch);
  st = null; tries = 0; const my = ch = cl.channel(host ? 'pole-' + hash : 'pole-' + code, { config: { broadcast: { self: false } } });
  my.on('broadcast', { event: 'st' }, e => { if (my !== ch) return; st = e.payload; at = Date.now(); $('#net').hidden = true; draw() });
  my.subscribe(s => { if (s === 'SUBSCRIBED' && my === ch) hello() }); draw();
}
const hello = () => send(host ? { k: 'hi' } : { k: 'hi', team: me.team ?? null, name: me.name });
setInterval(() => { if (ch) hello() }, 30000);
setInterval(() => {
  if (!ch) return; const quiet = Date.now() - at;
  if (st) $('#net').hidden = quiet < 15000; else if (++tries === 9) draw(); if (quiet > 15000 && tries % 5 === 0) hello(); if (st && quiet > 15000) tries++;
  const tc = $('.tclock'), tx = st?.tk?.[me.team]; if (tc && tx) { const n = Math.max(0, Math.ceil(tx.left - quiet / 1000)); tc.textContent = n; tc.classList.toggle('low', n <= 10) }
  const c = $('.clock:not(.tclock)'); if (c && st?.left != null) { const n = Math.max(0, Math.ceil(st.left - quiet / 1000)); c.textContent = n; c.classList.toggle('low', n <= 5) }
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && ch) { hello(); wake() } });
async function wake() { try { await navigator.wakeLock?.request('screen') } catch {} }
const saveMe = () => store.set('me', JSON.stringify(me));

/* ---------- екрани ---------- */
function set(html, mid, key = html) { if (key === shownKey) return false; shownKey = key; const w = $('#word'), keepW = w && [w.value, document.activeElement === w]; app.className = mid ? 'mid' : ''; app.innerHTML = html; if (keepW && $('#word')) { $('#word').value = keepW[0]; if (keepW[1]) $('#word').focus() } const g = st ? [st.phase, st.turn, st.r, st.m?.k, st.busy, wording, st.tk?.[me.team]?.id, st.tk?.[me.team]?.st].join() : ''; if (g !== stage) { stage = g; $('.mine')?.classList.add('new') } if (st?.board) seen = st.r + ':' + st.board.flat().map(c => c ? 1 : 0).join(''); return true }
const boardHtml = s => { const was = seen.split(':'), old = was[0] === String(s.r) ? was[1] : ''; let j = -1; const n = Math.max(7, ...s.board.map(w => w.length)); let i = 0; return `<div class="board ${s.phase === 'pick' ? 'pick' : ''}" style="--n:${n}">${s.board.map(w => `<div class="w">${w.map(c => (j++, 0) || typeof c === 'string' && c[0] === '=' ? `<span class="t s">${esc(c.slice(1))}</span>` : `<${s.phase === 'pick' && !c ? `button data-a="pick" data-v="${i}" aria-label="Закрита клітинка ${i + 1}"` : 'span'} class="t ${c ? 'o' : ''} ${c && old && old[j] === '0' ? 'n' : ''}" data-i="${i++}">${c ? esc(c) : ''}</${s.phase === 'pick' && !c ? 'button' : 'span'}>`).join('')}</div>`).join('')}</div>` };
const listHtml = s => `<div class="list">${s.teams.map((t, i) => `<div class="${i === s.turn && s.phase !== 'final' ? 'a' : ''}"><span>${esc(t.n)}${t.cn ? `<small>Капітан: ${esc(t.cn)}</small>` : ''}</span><b class="d">${+t.s}</b></div>`).join('')}</div>`;
const keysHtml = (s, live) => `<div class="keys">${[...ABC].map(c => `<button data-l="${c}" class="${c === sel ? 'sel' : ''}" ${s.used.some(u => u[0] === c) || !live ? 'disabled' : ''}>${c}</button>`).join('')}</div>`;
const clockHtml = s => s.left != null ? `<div class="clock">${+s.left}</div>` : '';

function draw() {
  if (host) return drawHost();
  if (!code) return set(`<h1>Поле чудес</h1><p>Введіть код, який видно на великому екрані.</p><form id="f-code" style="display:grid;gap:14px"><input id="code" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Код гри" placeholder="0000"><button class="go big">Приєднатися</button></form>`, true);
  if (!st) return set(tries > 8 ? `<h1>Гру не знайдено</h1><p>Код ${code} зараз не активний. Перевірте його на великому екрані та підключення до інтернету.</p><button class="go big" data-a="again">Спробувати ще раз</button><button class="big" data-a="code">Ввести інший код</button>` : `<h1>Підключаємося…</h1>`, true);
  if (me.team == null || me.team >= st.teams.length) {
    const key = 'join' + JSON.stringify(st.teams.map(t => [t.n, t.c])); const nm = $('#name')?.value ?? me.name ?? '', foc = document.activeElement?.id === 'name';
    if (set(`<h1>Хто ви?</h1><input id="name" maxlength="14" autocomplete="given-name" placeholder="Ваше ім'я" aria-label="Ваше ім'я" value="${esc(nm)}"><p>Оберіть свою команду. Перший у команді стає капітаном і керує грою з телефону.</p><div class="teams">${st.teams.map((t, i) => `<button data-a="team" data-v="${i}">${esc(t.n)}<small>${t.c ? 'Гравців: ' + t.c : 'Поки нікого'}</small></button>`).join('')}</div>`, false, key) && foc) $('#name').focus();
    return;
  }
  const s = st, t = s.teams[me.team], cap = t.cap === id, turn = s.turn === me.team && !['lobby', 'intro', 'done', 'final', 'steal'].includes(s.phase), mine = cap && turn;
  if (mine && !wasMine && navigator.userActivation?.hasBeenActive !== false) { try { navigator.vibrate?.([80, 60, 80]) } catch {} } wasMine = mine;
  if (!mine || s.phase === 'pick' || s.phase === 'done' || s.busy || s.m) wording = false; if (s.phase !== 'letter' || !mine) sel = '';
  const x = !turn && s.tk?.[me.team], xk = x ? [s.r, x.id, x.bad, x.st].join() : ''; if (xk !== tkey) { if (x?.st === 'on' && !x.bad && cap && navigator.userActivation?.hasBeenActive) { try { navigator.vibrate?.(60) } catch {} } tkey = xk; tsel = [] }
  const head = `<header><b>${esc(t.n)}</b><b class="d">${+t.s}</b></header>`;
  const role = cap ? '' : `<div class="list"><div><span>${t.cn ? 'Капітан: ' + esc(t.cn) : 'Капітана ще немає'}</span></div></div><button class="big" data-a="cap">Взяти пульт собі</button>`;
  const key = JSON.stringify([s.phase, s.busy, s.teams, s.turn, s.r, s.used, s.board, s.val, s.m, s.win, wording, me.team, xk, tsel, s.phase === 'letter' || s.phase === 'pick' ? 0 : s.note]);
  let b;
  if (s.phase === 'lobby') b = `${head}<h1>${cap ? 'Ви капітан!' : 'Ви в грі!'}</h1><p>${cap ? 'Коли настане ваш хід, тут з\'являться кнопки. Радьтеся з командою й тисніть.' : 'Тут буде видно питання і слово. Пульт можна передавати одне одному.'}</p>${role}<button class="big" data-a="leave">Змінити команду</button>`;
  else if (s.phase === 'intro') b = `${head}<h1>${esc(s.cat)}</h1><p class="clue">${s.x2 ? 'Останній раунд, усі очки подвоюються' : `Раунд ${+s.r} з ${+s.of}`}. Починає команда ${esc(s.teams[s.turn].n)}.</p>${role}`;
  else if (s.phase === 'final') { const top = Math.max(...s.teams.map(x => x.s)); b = `${head}<h1>${t.s === top ? 'Ви на вершині!' : 'Гру завершено'}</h1>${listHtml({ ...s, teams: [...s.teams].sort((x, y) => y.s - x.s) })}` }
  else {
    b = `${head}${x ? taskHtml(x, cap, t) : ''}<p class="clue ${x ? 'low' : ''}">${esc(s.q)}</p>${boardHtml(s)}`;
    if (x) b += `<p class="say">Зараз грає команда ${esc(s.teams[s.turn].n)}</p>${x.st === 'on' ? '' : listHtml(s)}${role}`;
    else if (s.phase === 'done') b += `<div class="ans"><b class="d">${s.win == null ? 'Слово відкрито' : 'Відгадано: ' + esc(s.teams[s.win].n)}</b><p>${esc(s.f)}</p></div>${listHtml(s)}`;
    else if (s.busy) b += `<p class="say">${s.busy === 'word' ? 'Перевіряємо слово…' : 'Барабан крутиться, дивіться на екран…'}</p>`;
    else if (s.phase === 'steal') b += cap && s.can.includes(me.team) ? `<div class="mine"><div class="say">${clockHtml(s)}<span>Команда помилилася. Знаєте слово?</span></div><button class="go spin" data-a="buzz">Перехопити</button><p>Відповідає той, хто натисне першим. Спроба одна на раунд.</p></div>` : `<div class="say">${clockHtml(s)}<span>${s.can.includes(me.team) ? 'Перехоплення! Кнопка в капітана' : s.turn === me.team ? 'Інші команди можуть перехопити слово' : 'Ви вже використали перехоплення в цьому раунді'}</span></div>${listHtml(s)}${role}`;
    else if (mine) b += mineHtml(s);
    else b += `<p class="say">${turn ? `Ваш хід! ${t.cn ? 'Пульт тримає капітан: ' + esc(t.cn) : ''}` : (s.phase === 'stealing' ? 'Слово перехоплює команда ' : 'Зараз грає команда ') + esc(s.teams[s.turn].n)}</p>${!turn && s.phase !== 'stealing' && s.can?.includes(me.team) ? '<p>Обговорюйте слово: якщо команда помилиться, зможете його перехопити.</p>' : ''}${listHtml(s)}${role}`;
  }
  set(b, false, key + sel);
}
function taskHtml(x, cap, t) {
  if (x.st !== 'on') return `<div class="mine"><h2>${{ ok: 'Правильно! +' + +x.p, no: 'Цього разу ні', late: 'Час вийшов' }[x.st]}</h2><p>${esc(x.f)}</p></div>`;
  const off = cap ? '' : 'disabled', need = x.k === 'ana' ? x.o.length : x.k === 'order' ? 4 : 1, n = i => tsel.indexOf(i); let b;
  if (x.k === 'ana') b = `<div class="word">${tsel.map(i => esc(x.o[i])).join('') || '&nbsp;'}</div><div class="tl">${x.o.map((c, i) => `<button data-x="${i}" ${off || (n(i) >= 0 ? 'disabled' : '')}>${esc(c)}</button>`).join('')}</div>`;
  else b = `<div class="op">${(x.k === 'tf' ? ['Неправда', 'Правда'] : x.o).map((c, i) => `<button data-x="${i}" class="${n(i) >= 0 ? 'sel' : ''}" ${off}>${x.k === 'order' ? `<b>${n(i) >= 0 ? n(i) + 1 : ''}</b>` : ''}${esc(c)}</button>`).join('')}</div>`;
  const hint = x.bad ? 'Ще ні. Спробуйте інакше.' : { ana: 'Складіть слово з літер.', order: 'Натискайте по черзі, починаючи з першого.', tf: 'Правда чи ні?', q: '' }[x.k];
  return `<div class="mine"><div class="say"><div class="clock tclock">${+x.left}</div><span>Завдання вашій команді, +${+x.p}</span></div><p style="font-size:20px;font-weight:700">${esc(x.q)}</p>${hint ? `<p>${hint}</p>` : ''}${b}${cap ? `<div class="${need > 1 ? 'two' : 'op1'}">${need > 1 ? `<button data-a="tclear" ${tsel.length ? '' : 'disabled'}>Стерти</button>` : ''}<button class="go" data-a="tsend" ${tsel.length === need ? '' : 'disabled'}>Відповісти</button></div>` : `<p>Радьтеся пошепки. Відповідає капітан${t.cn ? ': ' + esc(t.cn) : ''}.</p>`}</div>`;
}
function mineHtml(s) {
  if (s.m?.k === 'info') return `<div class="mine"><h2>${esc(s.m.h)}</h2><p>${esc(s.m.p)}</p><button class="go big" data-a="ok">Далі</button></div>`;
  if (s.m?.k === 'chest') return s.m.mine == null ? `<div class="mine"><h2>Скринька</h2><p>Оберіть одну з трьох.</p><div class="three">${[1, 2, 3].map(n => `<button data-a="chest" data-v="${n - 1}">${n}</button>`).join('')}</div></div>` : `<div class="mine"><h2>${s.m.got ? '+' + +s.m.got : 'Відкрийте літеру!'}</h2><button class="go big" data-a="ok">Далі</button></div>`;
  if (wording || s.phase === 'stealing') return `<form class="mine" id="f-word"><div class="say">${s.phase === 'stealing' ? clockHtml(s) : ''}<h2>Яке слово?</h2></div><p>${s.phase === 'stealing' ? 'Ви перехопили! Є одна спроба.' : s.can?.length ? 'Якщо помилитеся, інші зможуть перехопити.' : 'Якщо помилитеся, хід перейде далі.'}</p><input id="word" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Слово"><button class="go big">Відповісти</button>${s.phase === 'stealing' ? '' : '<button type="button" class="big" data-a="back">Повернутися</button>'}</form>`;
  const w = `<button class="big" data-a="wording">Знаємо слово: +${500 * s.board.flat().filter(c => c === 0).length * (s.x2 ? 2 : 1)}</button>`;
  if (s.phase === 'spin') return `<div class="mine"><button class="go spin" data-a="spin">Крутити</button>${w}</div>`;
  if (s.phase === 'pick') return `<div class="mine"><p class="say">Натисніть на будь-яку червону клітинку у слові.</p></div>`;
  return `<div class="mine"><div class="say">${clockHtml(s)}<span>${s.val === '×2' ? 'Літера подвоїть очки раунду' : 'Літера за ' + s.val * (s.x2 ? 2 : 1)}</span></div>${keysHtml(s, true)}<button class="go big" data-a="letter" ${sel ? '' : 'disabled'}>${sel ? 'Відкрити літеру ' + sel : 'Оберіть літеру'}</button>${w}</div>`;
}
function drawHost() {
  if (!st) return set(`<h1>${tries > 8 ? 'Гру не знайдено' : 'Підключаємося…'}</h1><p>${tries > 8 ? 'Відкрийте гру на ноутбуці та знову скануйте код ведучого.' : ''}</p>`, true);
  const s = st, key = JSON.stringify([s.phase, s.busy, s.teams, s.turn, s.r, s.used, s.board, s.val, s.m, s.win, s.undo > 0]); let b = `<header><b>Пульт ведучого</b>${clockHtml(s)}</header>`;
  if (s.phase === 'lobby') b += `<h1>Усе готово</h1><p>Тут буде видно відповідь і кнопки для кожного кроку.</p>${listHtml(s)}<button class="go big" data-a="start">Почати гру</button>`;
  else if (s.phase === 'final') b += `<h1>Гру завершено</h1>${listHtml({ ...s, teams: [...s.teams].sort((x, y) => y.s - x.s) })}`;
  else {
    b += `<div class="ans"><p>Раунд ${+s.r} з ${+s.of}, картка ${+s.no}</p><b class="d">${esc(s.a)}</b><p>${esc(s.f)}</p></div>`;
    if (s.phase === 'intro') b += `<button class="go big" data-a="begin">Почати раунд</button>`;
    else {
      b += `<p class="clue">${esc(s.q)}</p>${boardHtml(s)}`;
      if (s.phase === 'done') b += `<button class="go big" data-a="next">${s.x2 ? 'Підсумки гри' : 'Наступний раунд'}</button>`;
      else if (s.busy) b += `<p class="say">Зачекайте кілька секунд…</p>`;
      else if (s.m) b += `<div class="mine"><h2>${esc(s.m.h || 'Скринька')}</h2>${s.m.k === 'chest' && s.m.mine == null ? `<div class="three">${[1, 2, 3].map(n => `<button data-a="chest" data-v="${n - 1}">${n}</button>`).join('')}</div>` : `<p>${esc(s.m.p || '')}</p><button class="go big" data-a="ok">Далі</button>`}</div>`;
      else if (s.phase === 'steal') b += `<div class="mine"><p class="say">Перехоплення! Хто перший підняв руку?</p>${s.can.map(i => `<button class="go big" data-a="buzz" data-v="${i}">${esc(s.teams[i].n)}</button>`).join('')}</div>`;
      else if (s.phase === 'stealing') b += `<div class="mine"><p class="say">Перехоплює: ${esc(s.teams[s.turn].n)}</p><button class="go big" data-a="award">Зарахувати слово</button></div>`;
      else b += `<div class="mine"><p class="say">Хід: ${esc(s.teams[s.turn].n)}</p>${s.phase === 'spin' ? '<button class="go big" data-a="spin">Крутити барабан</button>' : s.phase === 'letter' ? keysHtml(s, true) : '<p>Команда обирає клітинку. Її можна натиснути й тут, у слові вище.</p>'}${s.phase !== 'pick' ? '<button class="big" data-a="award">Зарахувати слово</button>' : ''}</div>`;
      b += `<div class="two">${s.phase !== 'done' ? `<button data-a="pass">${s.phase === 'steal' ? 'Без перехоплення' : s.phase === 'stealing' ? 'Неправильно' : 'Передати хід'}</button><button data-a="open">Відкрити слово</button>` : ''}<button data-a="undo" ${s.undo ? '' : 'disabled'}>Скасувати крок</button></div>`;
    }
    b += listHtml(s);
  }
  set(b, false, key);
}

/* ---------- натискання ---------- */
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const { a, v, l } = b.dataset;
  if (b.dataset.x !== undefined) { const i = +b.dataset.x, x = st.tk?.[me.team]; if (!x) return; const p = tsel.indexOf(i); tsel = x.k === 'tf' || x.k === 'q' ? [i] : p < 0 ? [...tsel, i] : tsel.slice(0, p); return draw() }
  if (a === 'tclear') { tsel = []; return draw() }
  if (a === 'tsend') { const x = st.tk?.[me.team]; if (!x) return; return go('task', { id: x.id, v: x.k === 'ana' ? tsel.map(i => x.o[i]).join('') : x.k === 'order' ? tsel : tsel[0] }) }
  if (l) { if (host) return go('letter', l); sel = sel === l ? '' : l; return draw() }
  if (!a) return;
  if (a === 'again') return connect(); if (a === 'code') { code = ''; ch && cl.removeChannel(ch); ch = null; history.replaceState(null, '', location.pathname); return draw() }
  if (a === 'team') { const n = $('#name').value.trim(); if (!n) { $('#name').focus(); $('#name').placeholder = 'Спершу ваше ім\'я'; return } me = { name: n, team: +v, code }; saveMe(); send({ k: 'join', team: me.team, name: n }); wake(); return draw() }
  if (a === 'leave') { me.team = null; saveMe(); return draw() }
  if (a === 'cap') return send({ k: 'cap' });
  if (a === 'wording') { wording = true; draw(); return $('#word')?.focus() } if (a === 'back') { wording = false; return draw() }
  if (a === 'letter' && !host) { const c = sel; sel = ''; return go('letter', c) }
  go(a, v === undefined ? undefined : +v);
});
let sentWhat = '';
function go(a, v) { const w = a + JSON.stringify(v); if (w === sentWhat && Date.now() - sentAt < 700) return; sentWhat = w; sentAt = Date.now(); send({ k: 'act', a, v }) }     // захист від подвійного натискання
app.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'f-code') { const c = $('#code').value.replace(/\D/g, ''); if (c.length !== 4) return $('#code').focus(); code = c; me = { name: me.name, code }; history.replaceState(null, '', '#' + c); connect() }
  if (e.target.id === 'f-word') { const w = $('#word').value.trim(); if (!w) return; wording = false; go('word', w) }
});
addEventListener('hashchange', () => location.reload());
if (host || code) connect(); else draw();
}
