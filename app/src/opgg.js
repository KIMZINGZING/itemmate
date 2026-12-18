// OP.GG 공식 데이터 창구(MCP)에서 통계를 받아 계산하는 부분
const LANES = ['top', 'jungle', 'mid', 'adc', 'support'];
// OP.GG에서만 이름 표기가 다른 챔피언
const ODD = { KogMaw: 'KOGMAW', Renata: 'RENATA_GLASC', Nunu: 'NUNU_WILLUMP', MonkeyKing: 'WUKONG', RekSai: 'REKSAI' };
const upper = (key) => ODD[key] || String(key).replace(/([a-z])([A-Z])/g, '$1_$2').toUpperCase();

// 응답이 'class 이름: 칸들 / 이름(값, 값)' 꼴의 압축 글이라 다시 객체로 풀어준다
function parseCompact(text) {
  const t = String(text).trim();
  if (t[0] === '{' || t[0] === '[') return JSON.parse(t);
  const cls = {}; let body = '';
  for (const line of t.split('\n')) { const m = line.match(/^class (\w+): ?(.*)$/); if (m) cls[m[1]] = m[2].split(',').map((s) => s.trim()); else body += line; }
  let i = 0;
  const ws = () => { while (/\s/.test(body[i] || '')) i++; };
  const list = (end) => { const a = []; ws(); while (body[i] !== end) { if (i >= body.length) throw new Error('parse'); a.push(val()); ws(); if (body[i] === ',') { i++; ws(); } } i++; return a; };
  function val() {
    ws(); const c = body[i];
    if (c === '[') { i++; return list(']'); }
    if (c === '"') { let j = i + 1; while (body[j] !== '"') { if (j >= body.length) throw new Error('parse'); j += body[j] === '\\' ? 2 : 1; } const s = JSON.parse(body.slice(i, j + 1)); i = j + 1; return s; }
    const m = body.slice(i).match(/^-?[\w.]+(?:e-?\d+)?/i); if (!m) throw new Error('parse'); i += m[0].length;
    if (body[i] === '(') { i++; const a = list(')'), f = cls[m[0]] || [], o = {}; a.forEach((v, k) => { o[f[k] || k] = v; }); return o; }
    if (/^(none|null|nan)$/i.test(m[0])) return null; if (/^true$/i.test(m[0])) return true; if (/^false$/i.test(m[0])) return false;
    return Number(m[0]);
  }
  return val();
}

const TIER_FIELDS = 'champion,tier,rank,win_rate,pick_rate,role_rate,play';
const req = {
  meta: () => ['lol_list_lane_meta_champions', { position: 'all', desired_output_fields: LANES.map((l) => `data.positions.${l}[].{${TIER_FIELDS}}`) }],
  syn: (key, my, other) => ['lol_get_champion_synergies', { champion: upper(key), my_position: my, synergy_position: other, desired_output_fields: ['data.synergies[].{synergy_champion_id,synergy_champion_name,play,win}'] }],
  guide: (key, lane, opp) => ['lol_get_lane_matchup_guide', { position: lane, my_champion: upper(key), opponent_champion: upper(opp) }],
  build: (key, lane, mode) => ['lol_get_champion_analysis', { game_mode: mode || 'ranked', champion: upper(key), position: lane, desired_output_fields: ['data.core_items.{ids[],play,win}', 'data.boots.{ids[],play,win}', 'data.starter_items.{ids[]}', 'data.fourth_items[].{ids[],play,win}', 'data.fifth_items[].{ids[],play,win}', 'data.last_items[].{ids[],play,win}', 'data.skill_masteries.{ids[]}', 'data.runes.{primary_page_name,primary_rune_names[],secondary_page_name,secondary_rune_names[]}', 'data.summary.positions[].name', 'data.summary.positions[].stats.{play,role_rate,win_rate}'] }],
};

function readMeta(j) { const p = j.data.positions, o = {}; for (const l of LANES) o[l] = (p[l] || []).map((c) => ({ name: c.champion, tier: c.tier, rank: c.rank, wr: c.win_rate, pick: c.pick_rate, role: c.role_rate, play: c.play })); return o; }
const readSyn = (j) => ((j.data && j.data.synergies) || []).map((s) => ({ id: s.synergy_champion_id, name: s.synergy_champion_name, play: s.play, win: s.win }));
const readCounters = (j) => ((j.data && j.data.counters) || []).map((c) => ({ id: c.champion_id, name: c.champion_name, play: c.play, win: c.win }));
const strs = (a) => (Array.isArray(a) ? a.map(String) : []);
function readBuild(j) {
  const d = j.data || {}, pick = (x) => (x && Array.isArray(x.ids) && x.ids.length ? { ids: x.ids.map(Number), play: x.play || 0, win: x.win || 0 } : null), many = (a) => (Array.isArray(a) ? a.map(pick).filter(Boolean) : []);
  const r = Array.isArray(d.runes) ? d.runes[0] : d.runes, sk = Array.isArray(d.skill_masteries) ? d.skill_masteries[0] : d.skill_masteries, one = (x) => pick(Array.isArray(x) ? x[0] : x);
  return { core: one(d.core_items), boots: one(d.boots), start: one(d.starter_items), later: [...many(d.fourth_items), ...many(d.fifth_items), ...many(d.last_items)],
    skills: sk ? strs(sk.ids) : [], runes: r ? { main: [r.primary_page_name, ...strs(r.primary_rune_names)], sub: [r.secondary_page_name, ...strs(r.secondary_rune_names)] } : null,
    lanes: ((d.summary && d.summary.positions) || []).map((p) => ({ lane: ({ TOP: 'top', JUNGLE: 'jungle', MID: 'mid', ADC: 'adc', SUPPORT: 'support' })[p.name] || p.name, rate: p.stats.role_rate, wr: p.stats.win_rate, play: p.stats.play })) };
}

// 판수가 적은 승률은 평소 승률 쪽으로 당겨서 과장되지 않게 한다
const est = (win, play, base, k) => (win + k * base) / (play + k);

/** 상대 E의 상성표 → E를 상대하는 챔프 목록 (승률은 추천 챔프 기준) */
function counterList(rows, metaLane, minShare) {
  const total = rows.reduce((t, r) => t + r.play, 0), min = Math.max(40, total * (minShare == null ? 0.004 : minShare));
  const base = Object.fromEntries(metaLane.map((m) => [m.name, m.wr]));
  return rows.filter((r) => r.play >= min).map((r) => ({ name: r.name, play: r.play, wr: 1 - r.win / r.play, s: est(r.play - r.win, r.play, base[r.name] || 0.5, 150) })).sort((a, b) => b.s - a.s);
}
// 같이 움직이는 짝: 라인마다 [앞, 뒤]
const PAIR = { top: ['top', 'jungle'], jungle: ['jungle', 'mid'], mid: ['jungle', 'mid'], adc: ['adc', 'support'], support: ['adc', 'support'] };
const partner = (lane) => PAIR[lane].find((l) => l !== lane);
/** 두 라인의 조합 모으기. byA: {앞 챔프: rows(뒤)}, byB: {뒤 챔프: rows(앞)} */
function duoTable(byA, byB) {
  const m = new Map(), put = (a, b, r) => { if (a === b || !r.play) return; const k = a + '|' + b, o = m.get(k); if (!o || o.play < r.play) m.set(k, { a, b, play: r.play, win: r.win }); };
  for (const [b, rows] of Object.entries(byB)) for (const r of rows) put(r.name, b, r);
  for (const [a, rows] of Object.entries(byA)) for (const r of rows) put(a, r.name, r);
  return [...m.values()];
}
/** opt: vsA/vsB 상대별 목록, metaA/metaB 라인 통계, a/b 고정할 우리 챔프, ban, min */
function rankDuos(duos, o) {
  const opt = o || {}, min = opt.min || 400, wr = (m) => Object.fromEntries((m || []).map((x) => [x.name, x.wr])), wrA = wr(opt.metaA), wrB = wr(opt.metaB), map = (v) => v && Object.fromEntries(v.map((x) => [x.name, x]));
  const A = map(opt.vsA), B = map(opt.vsB), ban = opt.ban || [], cut = (x) => (x ? { wr: x.wr, play: x.play } : null);
  return duos.filter((d) => d.play >= min && (!opt.a || d.a === opt.a) && (!opt.b || d.b === opt.b) && !ban.includes(d.a) && !ban.includes(d.b)).map((d) => {
    const base = ((wrA[d.a] || 0.5) + (wrB[d.b] || 0.5)) / 2; let s = est(d.win, d.play, base, 500); const x = A && A[d.a], y = B && B[d.b];
    if (A) s += x ? x.s - (wrA[d.a] || 0.5) : -0.01; if (B) s += y ? y.s - (wrB[d.b] || 0.5) : -0.01;
    return { ...d, wr: d.win / d.play, s, vsA: cut(x), vsB: cut(y) };
  }).sort((p, q) => q.s - p.s);
}
const OPGG = { LANES, PAIR, partner, upper, parseCompact, req, readMeta, readSyn, readCounters, readBuild, counterList, duoTable, rankDuos, est };
if (typeof module !== 'undefined') module.exports = OPGG;
