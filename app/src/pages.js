/* 조합 · 카운터 · 챔피언 검색 칸 */
const LANE = { top: '탑', jungle: '정글', mid: '미드', adc: '원딜', support: '서폿' };
// 라인마다 같이 보는 짝 (앞, 뒤)
const PAIRS = { top: ['top', 'jungle'], jungle: ['jungle', 'mid'], mid: ['jungle', 'mid'], adc: ['adc', 'support'], support: ['adc', 'support'] };
let champs = [];
const st = { duo: { lane: 'support', foes: {}, allies: {} }, counter: { lane: 'support', key: null }, find: { key: null, lane: null, opp: null }, recent: [] };
const nameOf = (k) => (champs.find((c) => c.key === k) || { name: '' }).name;
const pct = (n) => (n * 100).toFixed(1) + '%';
const cIcon = (k, cls) => { const i = pic(`${view.img}/champion/${k}.png`, nameOf(k)); if (cls) i.className = 'ic ' + cls; return i; };
let seq = 0, autoSig = '';
// 픽창에서 읽은 챔피언을 조합·카운터 칸에도 넣어 준다 (직접 고친 값은 픽이 바뀌기 전까지 유지)
function autoFill(a) {
  const sig = JSON.stringify(a); if (sig === autoSig) return; autoSig = sig;
  st.duo = { lane: a.lane || st.duo.lane, foes: { ...a.foes }, allies: { ...a.allies } };
  if (a.lane) st.counter = { lane: a.lane, key: a.opp };
  if (tab === 'duo' || tab === 'counter') show(tab);
}

// 돋보기 입력칸
function picker(label, key, on, big, lane) {
  const box = el('div', 'pk' + (big ? ' big' : '') + (key ? ' has' : '')), inp = document.createElement('input'), list = el('div', 'sug');
  inp.type = 'text'; inp.placeholder = label; inp.setAttribute('aria-label', label); inp.spellcheck = false; inp.value = key ? nameOf(key) : '';
  const g = el('span', 'mag'); if (key) g.append(cIcon(key, 'tiny')); else g.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15"><circle cx="6.8" cy="6.8" r="4.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.3 10.3 14.4 14.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  let hits = [], at = 0;
  const draw = () => { hits = findChamps(champs, inp.value, lane); at = Math.min(at, Math.max(0, hits.length - 1)); list.replaceChildren(...(hits.length ? hits.map((c, i) => { const b = el('button', i === at ? 'at' : ''); b.append(cIcon(c.key, 'tiny'), el('span', '', c.name)); b.onmousedown = (e) => { e.preventDefault(); on(c.key); }; return b; }) : inp.value.trim() ? [el('p', '', '그런 이름의 챔피언이 없어요')] : [])); list.hidden = !list.children.length; };
  inp.onfocus = () => { inp.select(); if (!key) draw(); }; inp.oninput = () => { at = 0; draw(); }; inp.onblur = () => { list.hidden = true; if (key) inp.value = nameOf(key); };
  inp.onkeydown = (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % (hits.length || 1); draw(); } else if (e.key === 'Enter' && !e.isComposing && hits[at]) on(hits[at].key); else if (e.key === 'Escape') inp.blur(); };
  list.hidden = true; box.append(g, inp);
  if (key) { const x = el('button', 'x', '✕'); x.title = '지우기'; x.setAttribute('aria-label', label + ' 지우기'); x.onclick = () => on(null); box.append(x); }
  box.append(list); return box;
}
function pills(opts, cur, on) { const d = el('div', 'pills'); for (const [k, t] of opts) { const b = el('button', k === cur ? 'on' : '', t); b.setAttribute('aria-pressed', k === cur); b.onclick = () => on(k); d.append(b); } return d; }
const goChamp = (key, lane, opp) => { st.find = { key, lane: lane || null, opp: opp || null }; st.recent = [key, ...st.recent.filter((k) => k !== key)].slice(0, 6); show('find'); };
// 챔피언 한 줄: 얼굴, 이름, 승률 막대, 판수
function champRow(x, lane, opp) {
  const r = el('button', 'cr' + (x.fav ? ' fav' : '')); r.title = `${x.name} 빌드 보기 · ${x.play.toLocaleString()}판`;
  const w = el('span', 'wr ' + (x.wr >= 0.5 ? 'up' : 'dn'), pct(x.wr)); r.append(cIcon(x.key), el('span', 'nm', x.name + (x.fav ? ' ★' : '')), el('span', 'pl', x.play.toLocaleString() + '판'), w);
  r.onclick = () => goChamp(x.key, lane, opp); return r;
}
function champList(title, arr, lane, opp, note) { const d = el('section', 'cl'); d.append(el('h2', '', title)); if (note) d.append(el('p', 'note', note)); arr.forEach((x) => d.append(champRow(x, lane, opp))); return d; }
const wait = (t) => { const d = el('div', 'load', t || 'OP.GG에서 최신 통계를 받는 중이에요'); return d; };
const oops = (retry) => { const d = el('div', 'load', '통계를 받지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'); const b = el('button', '', '다시 받기'); b.onclick = retry; d.append(b); return d; };
// 받는 사이 다른 칸으로 옮기면 늦게 온 결과는 버린다
async function load(slot, name, args, draw) { const me = ++seq; const t = setTimeout(() => { if (me === seq) slot.replaceChildren(wait()); }, 120); const r = await mate.ask(name, args); clearTimeout(t); if (me !== seq) return; slot.replaceChildren(...(r.ok ? [].concat(draw(r.v)) : [oops(() => load(slot, name, args, draw))])); }
mate.onProgress((p) => { const l = document.querySelector('.load'); if (l && tab === 'duo' && PAIRS[st.duo.lane].join('') === p.k) l.textContent = `${PAIRS[st.duo.lane].map((x) => LANE[x]).join('·')} 조합 통계를 받는 중이에요 ${p.n}% (처음 한 번만 조금 걸려요)`; });

const pages = {
  duo(root) {
    const s = st.duo, pr = PAIRS[s.lane], pal = pr.find((l) => l !== s.lane), bottom = pr[0] === 'adc', order = bottom ? pr : [s.lane, pal], set = (side, l, k) => { s[side] = { ...s[side], [l]: k }; show('duo'); };
    const f = el('div', 'form'); f.append(pills(Object.entries(LANE), s.lane, (lane) => { s.lane = lane; show('duo'); }));
    const g = el('div', 'grid2'); g.append(...order.map((l) => picker('상대 ' + LANE[l], s.foes[l], (k) => set('foes', l, k), false, l)), picker('우리 ' + LANE[pal], s.allies[pal], (k) => set('allies', pal, k), false, pal)); f.append(g);
    const out = el('div', 'out'); root.append(f, out);
    const foe = order.some((l) => s.foes[l]), ally = s.allies[pal], enemy = s.foes[s.lane];
    load(out, 'duo', { lane: s.lane, foes: Object.fromEntries(pr.map((l) => [l, s.foes[l] || null])), mate: ally || null }, (v) => {
      const a = []; if (v.tips.length) { const t = el('div', 'tip'); v.tips.forEach((x) => t.append(el('p', '', x))); a.push(t); }
      const duo = (title, arr) => { const d = el('section', 'cl'); d.append(el('h2', '', title)); arr.forEach((x) => { const r = el('div', 'duo'), w = el('span', 'wr ' + (x.wr >= 0.5 ? 'up' : 'dn'), pct(x.wr)); const n = el('div', 'nm', `${x.a.name} + ${x.b.name}`), bits = [`${x.play.toLocaleString()}판`]; if (x.vsA) bits.push(`${nameOf(s.foes[v.la])} 상대 ${pct(x.vsA.wr)}`); if (x.vsB) bits.push(`${nameOf(s.foes[v.lb])} 상대 ${pct(x.vsB.wr)}`); n.append(el('div', 'w', bits.join(' · ')));
        const face = (c, l) => { const i = cIcon(c.key); i.title = `${c.name} 빌드`; i.onclick = () => goChamp(c.key, l, s.foes[l]); return i; }; r.append(face(x.a, v.la), face(x.b, v.lb), n, w); d.append(r); }); return d; };
      const cols = el('div', 'cols2'), L = el('div'), R = el('div'), both = pr.map((l) => LANE[l]).join(' + ');
      if (v.solo && !v.solo.length) L.append(el('p', 'note', `${nameOf(enemy)} ${LANE[s.lane]}은 기록이 적어서 카운터를 정하기 어려워요.`)); else if (v.solo) { L.append(champList(`${nameOf(enemy)} 상대로 좋은 ${LANE[s.lane]}`, v.solo, s.lane, enemy)); if (v.soloFav.length) L.append(champList('내 챔피언이라면', v.soloFav, s.lane, enemy)); }
      if (v.duos.length) R.append(duo(ally ? `우리 ${LANE[pal]} ${nameOf(ally)}, 잘 맞는 조합` : foe ? `이 상대에게 좋은 ${both} 조합` : `이번 패치 승률 좋은 ${both} 조합`, v.duos.slice(0, foe ? 8 : 12)), el('p', 'note', '판수가 적은 조합은 순위를 조금 낮춰 잡았어요.')); else R.append(el('p', 'note', ally ? `${nameOf(ally)} ${LANE[pal]}과 같이 한 기록이 적어서 조합을 정하기 어려워요.` : '기록이 많은 조합이 없어요.'));
      if (!foe && !ally && v.fav.length) L.append(duo('내 챔피언이 들어간 조합', v.fav));
      cols.append(...[L, R].filter((x) => x.children.length)); a.push(cols); return a;
    });
  },
  counter(root) {
    const s = st.counter, set = (o) => { Object.assign(s, o); show('counter'); };
    const f = el('div', 'form'); f.append(pills(Object.entries(LANE), s.lane, (lane) => set({ lane })), picker(`상대 ${LANE[s.lane]} 챔피언 이름`, s.key, (key) => set({ key }), true, s.lane));
    const out = el('div', 'out'); root.append(f, out);
    if (!s.key) return load(out, 'tier', { lane: s.lane }, (v) => [champList(`이번 패치 ${LANE[s.lane]}에서 좋은 챔피언`, v, s.lane, null, '상대 챔피언을 검색하면 누가 좋은지 알려드려요.')]);
    load(out, 'counter', s, (v) => {
      const a = []; if (v.tip) { const t = el('div', 'tip'); t.append(el('p', '', v.tip)); a.push(t); }
      if (v.few) { a.push(el('p', 'note', `${nameOf(s.key)} ${LANE[s.lane]}은 기록이 ${v.total.toLocaleString()}판뿐이라 카운터를 정하기 어려워요. 다른 라인을 골라 보세요.`)); return a; }
      const c = el('div', 'cols2'), L = el('div'), R = el('div'); L.append(champList('이 챔피언이 좋아요', v.good, s.lane, s.key)); if (v.fav.length) R.append(champList('내 챔피언이라면', v.fav, s.lane, s.key)); R.append(champList('이 챔피언은 피하세요', v.bad, s.lane, s.key)); c.append(L, R); a.push(c); return a;
    });
  },
  find(root) {
    const s = st.find, set = (o) => { Object.assign(s, o); show('find'); };
    const f = el('div', 'form'); f.append(picker('챔피언 이름 검색 (예: 세라핀, ㅅㄹㅍ)', s.key, (key) => (key ? goChamp(key) : set({ key: null, lane: null, opp: null })), true)); root.append(f);
    if (!s.key) {
      const ex = [['탑 세라핀', 'Seraphine', 'top'], ['미드 룰루', 'Lulu', 'mid'], ['원딜 세라핀', 'Seraphine', 'adc'], ['서폿 애쉬', 'Ashe', 'support'], ['탑 베인', 'Vayne', 'top'], ['정글 자이라', 'Zyra', 'jungle'], ['서폿 말파이트', 'Malphite', 'support'], ['미드 소라카', 'Soraka', 'mid']];
      const c = el('div', 'chips'); ex.forEach(([t, k, l]) => { const b = el('button'); b.append(cIcon(k, 'tiny'), el('span', '', t)); b.onclick = () => goChamp(k, l); c.append(b); }); root.append(el('h2', '', '이런 이색 픽도 볼 수 있어요'), c);
      if (st.recent.length) { const r = el('div', 'chips'); st.recent.forEach((k) => { const b = el('button'); b.append(cIcon(k, 'tiny'), el('span', '', nameOf(k))); b.onclick = () => goChamp(k); r.append(b); }); root.append(el('h2', '', '방금 본 챔피언'), r); }
      setTimeout(() => { const i = root.querySelector('.pk input'); if (i && document.hasFocus()) i.focus(); }); return;
    }
    const out = el('div', 'out'); root.append(out);
    load(out, 'champ', s, (v) => {
      s.lane = v.lane; const a = [], h = el('div', 'ch'), star = el('button', 'star' + (v.fav ? ' on' : ''), v.fav ? '★ 내 챔피언' : '☆ 내 챔피언에 추가'); star.onclick = async () => { await mate.ask('fav', { key: v.key }); show('find'); };
      h.append(cIcon(v.key), el('b', '', v.name), star); a.push(h, pills(Object.entries(LANE).map(([k, t]) => [k, t]), v.lane, (lane) => set({ lane })), picker(`상대 ${LANE[v.lane]} (정해졌으면)`, s.opp, (opp) => set({ opp }), false, v.lane));
      a.push(el('p', 'note' + (v.off ? ' off' : ''), v.err ? '통계를 받지 못해 챔피언 특성으로 만든 빌드예요.' : v.off ? `이색 픽이에요. ${LANE[v.lane]} 기록이 ${v.total.toLocaleString()}판뿐이라, 챔피언 특성에 맞춰 만든 빌드예요.` : `OP.GG 통계 · ${LANE[v.lane]} 승률 ${pct(v.wr)} · ${v.total.toLocaleString()}판`));
      const c = el('div', 'cols2'), L = el('div'), R = el('div'), items = (t, arr, arrow) => { const d = el('div', 'bl'), w = el('div', 'ics nmd'); d.append(el('h2', '', t)); arr.forEach((x, i) => { const b = el('div', 'it'); b.title = `${x.name} · ${x.gold}골드`; b.append(pic(`${view.img}/item/${x.id}.png`, x.name), el('span', '', x.name)); if (arrow && i) w.append(el('i', 'ar', '›')); w.append(b); }); d.append(w); return d; };
      if (v.vs) { const d = el('div', 'tip'); d.append(el('b', '', `${v.vs.name} 상대${v.vs.wr != null ? ` · 승률 ${pct(v.vs.wr)} (${v.vs.play.toLocaleString()}판)` : ' · 맞대결 기록이 적어요'}`)); if (v.vs.tip) d.append(el('p', '', v.vs.tip)); v.vs.items.forEach((x) => { const r = el('div', 'vi'); r.append(pic(`${view.img}/item/${x.id}.png`, x.name), el('span', '', `${x.name}: ${x.why}`)); d.append(r); }); L.append(d); }
      const first = [...v.start, ...(v.boots ? [v.boots] : [])]; if (first.length) L.append(items('시작 아이템과 신발', first)); L.append(items('핵심 아이템 (왼쪽부터)' + (v.coreWr ? ` · 완성한 판 승률 ${pct(v.coreWr)}` : ''), v.core, true)); if (v.later.length) L.append(items('그다음 후보', v.later));
      if (v.skills.length) { const d = el('div', 'bl'); d.append(el('h2', '', '스킬 먼저 올리는 순서'), el('div', 'sk', v.skills.join(' › '))); L.append(d); }
      if (v.runes) { const d = el('div', 'bl'); d.append(el('h2', '', '룬')); for (const x of [v.runes.main, v.runes.sub]) { const p = el('p', 'rn'); p.append(el('b', '', x[0]), document.createTextNode(' ' + x.slice(1).join(', '))); d.append(p); } L.append(d); }
      if (v.tips) { const d = el('div', 'tip'); d.append(el('b', '', '이렇게 해보세요')); v.tips.forEach((x) => d.append(el('p', '', x))); R.append(d); }
      if (v.mates && v.mates.length) R.append(champList(v.lane === 'adc' ? '잘 맞는 서폿' : '잘 맞는 원딜', v.mates, v.lane === 'adc' ? 'support' : 'adc'));
      if (v.hard && v.hard.length) R.append(champList('어려운 상대', v.hard, v.lane), champList('쉬운 상대', v.easy, v.lane));
      c.append(...[L, R].filter((x) => x.children.length)); a.push(c); return a;
    });
  },
};
function show(t) {
  const moved = t !== tab; tab = t; seq++;
  document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach((b) => { b.classList.toggle('on', b.dataset.t === t); b.setAttribute('aria-current', b.dataset.t === t ? 'page' : 'false'); });
  if (!view) return; if (t === 'game') return drawGame();
  const m = $('#main'), root = el('div', 'page'); m.replaceChildren(root); if (moved) m.scrollTop = 0; pages[t](root);
}
document.querySelectorAll('#tabs button').forEach((b) => { b.onclick = () => { if (b.dataset.t === 'find' && tab === 'find') st.find = { key: null, lane: null, opp: null }; show(b.dataset.t); }; });
addEventListener('keydown', (e) => { if (e.ctrlKey && e.key.toLowerCase() === 'f') { e.preventDefault(); st.find = { key: null, lane: null, opp: null }; show('find'); } });
const getChamps = () => mate.ask('champs').then((r) => { if (r.ok) champs = r.v; return r.ok && champs.some((c) => c.lanes); });
getChamps().then((ok) => { if (!ok) setTimeout(getChamps, 15000); });
document.body.dataset.tab = 'game'; document.querySelector('#tabs button').classList.add('on');
