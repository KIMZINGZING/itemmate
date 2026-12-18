const $ = (s) => document.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
let checking = false, prev = '', view = null, tab = 'game';
function pic(url, name) {
  const i = el('img', 'ic'); i.src = url; i.alt = ''; i.draggable = false;
  i.onerror = () => { const p = el('div', 'ic ph', (name || '?').slice(0, 1)); i.replaceWith(p); };
  return i;
}
function row(v, x) {
  const r = el('div', 'row' + (x.next ? ' next' : '') + (x.owned ? ' own' : '') + (x.situational ? ' sit' : ''));
  r.title = `${x.name} · ${x.gold}골드\n${x.why}${x.effect && x.effect !== x.why ? '\n' + x.effect : ''}`;
  const t = el('div', 't'); t.append(el('div', 'n', x.name), el('div', 'w', x.owned ? x.effect : x.why));
  if (x.situational && !x.owned && x.effect !== x.why) t.append(el('div', 'eff', x.effect));
  r.append(pic(`${v.img}/item/${x.id}.png`, x.name), t, el('div', 'g', x.gold.toLocaleString())); return r;
}
function empty(title, text, btn) {
  const d = el('div', 'empty'); d.append(el('b', '', title), el('p', '', text));
  if (btn) { const b = el('button', '', btn); b.onclick = () => mate.act('demo'); d.append(b); } return d;
}
function game(v) {
  const f = document.createDocumentFragment(), h = el('header');
  const me = pic(`${v.img}/champion/${v.me.key}.png`, v.me.name); h.append(me, el('span', 'who', v.me.name), el('span', 'mode', v.mode));
  if (v.styles.length) { const s = el('div', 'styles'); for (const x of v.styles) { const b = el('button', x.on ? 'on' : '', x.label); b.onclick = () => mate.act('style', x.id); s.append(b); } h.append(s); }
  const cols = el('div', 'cols'), a = el('div'), b = el('div', 'side'), items = el('div', 'items');
  v.items.forEach((x) => items.append(row(v, x))); a.append(items);
  if (v.alts.length) { const al = el('div', 'alts'); al.append(el('h2', '', '이것도 좋아요')); v.alts.forEach((x) => al.append(row(v, { ...x, situational: true }))); a.append(al); }
  if (v.og) { const o = el('div', 'og'); o.append(el('h2', '', `OP.GG에서 많이 가는 빌드 · 완성한 판 승률 ${Math.round(v.og.wr * 100)}%`)); const w = el('div', 'ics'); v.og.items.forEach((x) => { const i = pic(`${v.img}/item/${x.id}.png`, x.name); i.title = x.name; w.append(i); }); o.append(w); a.append(o); }
  const s = v.summary, d = el('div', 'dmg'), bar = el('div', 'bar'), m = el('i', 'm'), p = el('i', 'p'), lb = el('div', 'lb');
  m.style.flex = s.ap; p.style.flex = 100 - s.ap; bar.append(m, p); lb.append(el('b', '', `상대 마법 피해 ${s.ap}%`), el('b', '', `물리 피해 ${100 - s.ap}%`)); d.append(bar, lb);
  const fo = el('div', 'foes'); fo.append(el('h2', '', '상대할 때 조심할 것'));
  for (const e of v.enemies) { const r = el('div', 'row foe'), t = el('div', 't'), n = el('div', 'n', e.name); if (e.fed) n.append(el('span', 'fed', '가장 잘 컸어요')); t.append(n); if (e.tip) t.append(el('div', 'w', e.tip)); r.append(pic(`${v.img}/champion/${e.key}.png`, e.name), t); fo.append(r); }
  b.append(d, fo); cols.append(a, b); f.append(h, cols); return f;
}
const LK = { top: '탑', jungle: '정글', mid: '미드', adc: '원딜', support: '서폿' };
function pickPage(v) {
  const f = document.createDocumentFragment(), tm = el('div', 'teams');
  // 상대도 탑→서폿 순서로 세우고, 안 나온 자리는 ?로
  const foes = Object.keys(LK).map((l) => v.foes.find((x) => x.key && x.lane === l) || { key: '', lane: v.aram ? '' : l, sure: false }); v.foes.forEach((x) => { if (x.key && !foes.includes(x)) { const i = foes.findIndex((q) => !q.key); if (i >= 0) foes[i] = x; } });
  const side = (t, arr, foe) => { const d = el('div', 'side1' + (foe ? ' foe1' : '')); d.append(el('span', 'tl', t)); const w = el('div', 'faces'); arr.forEach((x) => { const b = el('div', 'fc' + (x.me ? ' me' : '') + (x.sure ? '' : ' soft')); const i = x.key ? pic(`${v.img}/champion/${x.key}.png`, x.name) : el('div', 'ic ph', '?'); b.title = x.name || '아직 안 골랐어요'; b.append(i, el('span', '', x.lane ? LK[x.lane] : ' ')); w.append(b); }); d.append(w); return d; };
  if (!v.aram || v.foes.some((x) => x.key)) tm.append(side('우리', v.team), side('상대', foes, true)); else tm.append(side('우리', v.team));
  f.append(tm);
  const tip = el('div', 'tip ptip'); v.tips.forEach((x) => tip.append(el('p', '', x))); if (v.tips.length && !v.rec) f.append(tip);
  const cols = el('div', v.rec && v.mine ? 'cols2' : ''), a = el('div'), b = el('div', 'mine' + (v.rec ? ' second' : ''));
  if (v.rec) {
    const line = (x) => { const r = el('div', 'row foe sit' + (x.fav ? ' favr' : '')), t = el('div', 't'); t.append(el('div', 'n', x.name + (x.fav ? ' ★' : '')), el('div', 'w', x.why)); r.append(pic(`${v.img}/champion/${x.key}.png`, x.name), t); r.title = x.name + ' 빌드 보기'; r.onclick = () => goChamp(x.key, v.lane, v.auto.opp); return r; };
    a.append(el('h2', '', `지금 고르기 좋은 ${LK[v.lane]}`), el('p', 'note', v.basis ? `${v.basis} 기준이에요.` : '아직 맞상대가 안 나와서 이번 패치 기준이에요.'));
    const w = el('div', 'items'); v.rec.forEach((x) => w.append(line(x))); a.append(w);
    if (v.tips.length) a.append(tip);
    if (v.recFav.length) { const o = el('div', 'alts'); o.append(el('h2', '', '내 챔피언이라면')); v.recFav.forEach((x) => o.append(line(x))); a.append(o); }
  }
  if (v.mine) {
    const m = v.mine, h = el('header'); h.append(pic(`${v.img}/champion/${v.me.key}.png`, v.me.name), el('span', 'who', v.me.name), el('span', 'mode', m.sure ? v.mode : '올려둔 챔피언'));
    if (m.styles.length) { const s = el('div', 'styles'); for (const x of m.styles) { const q = el('button', x.on ? 'on' : '', x.label); q.onclick = () => mate.act('style', x.id); s.append(q); } h.append(s); }
    b.append(h); const rn = el('div', 'bl'); rn.append(el('h2', '', m.real ? '룬 (OP.GG에서 많이 가는 것)' : '룬')); for (const x of [m.runes.main, m.runes.sub]) { const p = el('p', 'rn'); p.append(el('b', '', x[0]), document.createTextNode(' ' + x.slice(1).join(', '))); rn.append(p); }
    if (m.skills.length) rn.append(el('p', 'rn', '스킬: ' + m.skills.join(' › '))); b.append(rn);
    const w = el('div', 'items'); if (m.start.length) w.append(...[]); b.append(el('h2', '', '아이템' + (m.start.length ? ` (시작: ${m.start.map((x) => x.name).join(', ')})` : ''))); m.items.forEach((x) => w.append(row(v, { ...x, next: false }))); b.append(w);
  } else if (!v.rec) b.append(el('p', 'note', '챔피언을 고르면 룬과 아이템을 보여드려요.'));
  cols.append(...[a, b].filter((x) => x.children.length)); f.append(cols); return f;
}
function drawGame() {
  const v = view, top = $('#main').scrollTop;
  $('#tabs button').textContent = v.state === 'pick' || v.state === 'picking' ? '픽창' : '아이템';
  $('#main').replaceChildren(
    v.state === 'pick' ? pickPage(v) : v.state === 'picking' ? empty('픽창을 읽는 중', '나온 챔피언에 맞춰 바로 보여드릴게요.') : v.state === 'game' ? game(v) : v.state === 'loading' ? empty('게임을 불러오는 중', '상대 챔피언이 확인되면 바로 보여드릴게요.')
      : v.state === 'unsupported' ? empty('지원하지 않는 모드예요', '소환사의 협곡과 칼바람 나락(아수라장 포함)에서만 추천해요.')
      : v.state === 'noenemy' ? empty('상대 팀이 없어요', '상대 챔피언이 들어오면 추천을 보여드려요.')
      : empty('게임을 기다리는 중', '픽창이 열리면 챔피언 추천이, 게임이 시작되면 아이템 추천이 저절로 떠요.', '예시 화면 보기'));
  $('#main').scrollTop = top;
}
mate.onView((v) => {
  const kind = (x) => (x ? (x.state === 'pick' || x.state === 'picking' ? 'pick' : x.state) : ''), k = kind(v), old = kind(view);
  const started = (k === 'game' || k === 'pick') && !v.demo && (k !== old || view.demo), demoOn = v.demo && (!(view && view.demo) || k !== old);
  view = v; if (k === 'pick' && v.auto && !v.demo) autoFill(v.auto);
  $('#pin').classList.toggle('on', v.ui.pin); $('#auto').classList.toggle('on', v.ui.auto); $('#demo').classList.toggle('on', !!v.demo);
  $('#pin').setAttribute('aria-pressed', v.ui.pin); $('#auto').setAttribute('aria-pressed', v.ui.auto); if (!checking) $('#ver').textContent = v.version;
  drawUpdate(v.upd);
  if (started || demoOn) { prev = ''; show('game'); return; } // 게임이 시작되면 아이템 칸으로
  const { ui, upd, ...rest } = v, key = JSON.stringify(rest); if (key === prev) return;
  prev = key; if (tab === 'game') drawGame();
});
function drawUpdate(u) {
  const b = $('#upd'); b.hidden = !u || (u.state === 'ready' && u.later); if (b.hidden) return;
  const note = u.notes && u.notes.length ? ': ' + u.notes[0] : '', btn = (t, a) => { const x = el('button', '', t); x.onclick = () => mate.act(a); if (a === 'later') x.className = 'sub'; return x; };
  if (u.state === 'done') b.replaceChildren(el('span', '', `${u.version}으로 업데이트했어요${note}`), btn('확인', 'later'));
  else if (u.state === 'ready') b.replaceChildren(el('span', '', u.left != null ? `새 버전 ${u.version}, ${u.left}초 뒤 저절로 바뀌어요` : `새 버전 ${u.version}은 게임이 끝나면 저절로 바뀌어요`), btn('지금', 'update'), btn('나중에', 'later'));
  else b.replaceChildren(el('span', '', `새 버전 ${u.version}은 설치 파일을 새로 받아야 해요`));
}
// 버전 숫자를 누르면 바로 확인하고 결과를 잠깐 보여준다
$('#ver').onclick = async () => {
  if (checking) return; checking = true; $('#ver').textContent = '확인 중'; const r = await mate.ask('update');
  $('#ver').textContent = !r.ok ? '확인 실패' : r.v === 'latest' ? '최신이에요' : '새 버전!'; setTimeout(() => { checking = false; if (view) $('#ver').textContent = view.version; }, 2500);
};
$('#pin').onclick = () => mate.act('pin'); $('#auto').onclick = () => mate.act('auto'); $('#demo').onclick = () => mate.act('demo');
$('#zi').onclick = () => mate.act('zoom', 0.1); $('#zo').onclick = () => mate.act('zoom', -0.1);
addEventListener('keydown', (e) => { if (!e.ctrlKey) return; const z = { '=': 0.1, '+': 0.1, '-': -0.1, '0': 0 }[e.key]; if (z !== undefined) { e.preventDefault(); mate.act('zoom', z); } });
addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); mate.act('zoom', e.deltaY < 0 ? 0.1 : -0.1); } }, { passive: false });
