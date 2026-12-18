const { app, BrowserWindow, Tray, Menu, ipcMain, nativeTheme, nativeImage, screen, net } = require('electron');
const https = require('https'), http = require('http'), fs = require('fs'), path = require('path');
const { recommend, lookup, guess } = require('./rules.js');
const { slimItems, slimChamps } = require('./data.js');
const { Stats } = require('./stats.js');
const O = require('./opgg.js'), L = require('./lanes.js'), U = require('./updater.js'), C = require('./lcu.js');
const VERSION = require('../package.json').version, SHELL = global.ITEMMATE_SHELL || VERSION;

// 시험용 주소는 개발 중에만 쓰고, 배포된 프로그램에서는 항상 공식 주소를 쓴다
const DEV = !app.isPackaged;
const LIVE = (DEV && process.env.LIVE_BASE) || 'https://127.0.0.1:2999';
const OPGG_URL = (DEV && process.env.OPGG_BASE) || 'https://mcp-api.op.gg/mcp';
const UPDATE_BASE = (DEV && process.env.UPDATE_BASE) || 'https://raw.githubusercontent.com/KIMZINGZING/itemmate/main';
const DD = (DEV && process.env.DD_BASE) || 'https://ddragon.leagueoflegends.com';
global.ITEMMATE_UP = true; // 여기까지 왔으면 내용 파일은 정상으로 읽힌 것

app.disableHardwareAcceleration(); // 그래픽카드는 게임이 쓰도록 양보
app.setAppUserModelId('kr.itemmate.app');
if (!app.requestSingleInstanceLock()) { app.quit(); return; }

let stats, upd = null, win, tray, quitting = false, last = { state: 'wait' }, fails = 0, lastGame = null, demo = false, pick = null, pickDemo = null;
const file = (n) => path.join(app.getPath('userData'), n);
const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
let cfg = {}, data = require('./snapshot.json');
let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(flush, 300); };
const flush = () => { try { fs.writeFileSync(file('settings.json'), JSON.stringify(cfg)); } catch {} };

function bounds() {
  const b = cfg.bounds;
  if (b && screen.getAllDisplays().some(({ workArea: w }) => b.x < w.x + w.width - 60 && b.x + b.width > w.x + 60 && b.y >= w.y - 10 && b.y < w.y + w.height - 40)) return b;
  return { width: 380, height: 560 };
}
function createWindow(show) {
  win = new BrowserWindow({ ...bounds(), minWidth: 200, minHeight: 130, show: false, title: '아이템메이트', icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#16181d', autoHideMenuBar: true, alwaysOnTop: !!cfg.pin,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false } });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.on('did-finish-load', () => { win.webContents.setZoomFactor(cfg.zoom || 1); push(); });
  win.once('ready-to-show', () => { if (show) { if (cfg.min) { cfg.min = false; save(); win.minimize(); } else win.showInactive(); } });
  const keep = () => { if (!win.isMinimized() && !win.isMaximized() && win.isVisible()) { cfg.bounds = win.getBounds(); save(); } };
  win.on('resize', keep); win.on('move', keep);
  win.on('close', (e) => {
    if (quitting) return;
    e.preventDefault(); win.hide();
    if (!cfg.told && tray) { cfg.told = true; save(); try { tray.displayBalloon({ title: '아이템메이트', content: '꺼진 게 아니라 작업표시줄 오른쪽에서 기다리고 있어요. 게임이 시작되면 다시 떠요.' }); } catch {} }
  });
}
const openWin = () => { if (win.isMinimized()) win.restore(); win.show(); };

// 게임 중이면 게임 화면, 아니면 픽창 화면(로딩이 끝날 때까지 유지)
const current = () => (pick && (last.state === 'wait' || last.state === 'loading') ? pick : last);
function push() {
  if (!win || win.isDestroyed()) return;
  const body = demo === 'pick' ? pickDemo || { state: 'picking' } : demo ? demoView() : current();
  win.webContents.send('view', { ...body, demo: !!demo, ui: { pin: !!cfg.pin, auto: !!cfg.auto, zoom: cfg.zoom || 1 }, patch: data.version, version: VERSION, upd, img: `${DD}/cdn/${data.version}/img` });
}

/* ---------- 게임 정보 읽기 (라이엇 공식 Live Client Data API, 읽기 전용) ---------- */
function getLive() {
  return new Promise((ok, no) => {
    const u = new URL(LIVE + '/liveclientdata/allgamedata');
    // 이 주소는 내 컴퓨터 안의 롤 게임이고 자체 인증서를 쓰므로 여기서만 인증서 확인을 생략
    const rq = (u.protocol === 'https:' ? https : http).get(u, { rejectUnauthorized: false, timeout: 2500 }, (r) => {
      let s = ''; r.setEncoding('utf8'); r.on('data', (d) => (s += d)); r.on('end', () => { try { ok({ code: r.statusCode, j: JSON.parse(s) }); } catch { ok({ code: r.statusCode, j: null }); } });
    });
    rq.on('timeout', () => rq.destroy(new Error('timeout'))); rq.on('error', no);
  });
}
const MAPS = { 11: '소환사의 협곡', 12: '칼바람 나락' };
function toPlayer(p) {
  const m = String(p.rawChampionName || '').match(/displayname_([A-Za-z0-9]+)/i);
  const low = m && m[1].toLowerCase();
  const info = Object.values(data.champs).find((c) => c.key.toLowerCase() === low) || Object.values(data.champs).find((c) => c.name === p.championName);
  return { key: info ? info.key : m ? m[1] : '', name: info ? info.name : p.championName, c: lookup(p.rawChampionName, info && info.key) || guess(info), res: info && info.res, pos: ({ TOP: 'top', JUNGLE: 'jungle', MIDDLE: 'mid', BOTTOM: 'adc', UTILITY: 'support' })[p.position] || '',
    kills: p.scores ? p.scores.kills : 0, deaths: p.scores ? p.scores.deaths : 0, items: (p.items || []).map((i) => ({ id: i.itemID })) };
}
function build(me, allies, enemies, map, modeName) {
  // 서포터가 다른 라인에 갔으면 공격형을 기본으로
  const solo = map === 11 && me.c.role === 'ench' && me.pos && me.pos !== 'support' ? 'ap_burst' : undefined;
  const r = recommend(me, allies, enemies, { itemDb: data.items, map, style: (cfg.styles || {})[me.c.key] || solo, usesMana: me.res === '마나' });
  const full = (x) => ({ ...x, ...item(x.id) });
  return { state: 'game', mode: modeName, me: { key: me.key, name: me.name }, og: popular(me, map), styles: r.styles, items: r.items.map(full), alts: r.alts.map(full), summary: r.summary,
    enemies: enemies.map((e) => ({ key: e.key, name: e.name, tip: e.c.tip, dmg: e.c.dmg, fed: r.summary.fed === e.name })) };
}
// OP.GG에서 많이 가는 핵심 아이템 (받는 동안은 비워 두고, 오면 다시 그림)
const og = new Map();
function popular(me, map) {
  if (!stats || !me.key) return null;
  const k = me.key + '|' + (me.pos || '') + '|' + map; if (og.has(k)) return og.get(k);
  og.set(k, null);
  (async () => {
    const lane = (map === 11 && me.pos) || (await mainLanes(me.name))[0] || 'mid', b = await stats.build(me.key, lane, map === 12 ? 'aram' : 'ranked');
    if (b.core && b.core.play >= 50) { og.set(k, { items: b.core.ids.filter((i) => data.items[i]).map(item), wr: b.core.win / b.core.play, play: b.core.play }); if (demo) push(); else { const g = lastGame && gameView(lastGame); if (g) { last = g; push(); } } }
  })().catch(() => og.delete(k));
  return null;
}
const item = (id) => ({ id, name: data.items[id] ? data.items[id].name : '', gold: data.items[id] ? data.items[id].gold : 0 });
function gameView(j) {
  if (!j || !Array.isArray(j.allPlayers) || !j.allPlayers.length || !j.activePlayer || j.activePlayer.error) return null;
  const ap = j.activePlayer, all = j.allPlayers;
  const mine = all.find((p) => p.riotId && p.riotId === ap.riotId) || all.find((p) => ap.riotIdGameName && p.riotIdGameName === ap.riotIdGameName) || all.find((p) => p.summonerName && p.summonerName === ap.summonerName);
  if (!mine) return null;
  const map = j.gameData && j.gameData.mapNumber, gm = j.gameData && j.gameData.gameMode;
  if (!MAPS[map]) return { state: 'unsupported' };
  const en = all.filter((p) => p.team !== mine.team);
  if (!en.length) return { state: 'noenemy' };
  return build(toPlayer(mine), all.filter((p) => p !== mine && p.team === mine.team).map(toPlayer), en.map(toPlayer), map, gm === 'KIWI' ? '아수라장' : MAPS[map]);
}
async function tick() {
  let wait = 3000;
  try {
    const { code, j } = await getLive(); fails = 0;
    const v = code === 200 ? gameView(j) : null;
    if (v && v.state === 'game') pick = null;
    if (last.state === 'wait') { demo = false; if (win && (!win.isVisible() || win.isMinimized())) win.showInactive(); } // 게임 화면의 포커스를 뺏지 않음
    last = v || (last.state === 'game' ? last : { state: 'loading' });
    lastGame = v ? j : lastGame; wait = v ? 4000 : 2000; push();
  } catch { if (++fails >= 2 && last.state !== 'wait') { last = { state: 'wait' }; lastGame = null; push(); } }
  setTimeout(tick, wait);
}
function demoView() {
  const P = (k, items = []) => toPlayer({ rawChampionName: 'displayname_' + k, items: items.map((itemID) => ({ itemID })), scores: { kills: 0, deaths: 0 } });
  return build(P('Seraphine'), ['Jinx', 'Ornn', 'Vi', 'Ahri'].map((k) => P(k)), ['Mel', 'Ekko', 'Janna', 'Garen', 'Trundle'].map((k) => P(k)), 12, '예시 화면');
}

/* ---------- 바텀 조합 · 카운터 · 챔피언 검색 ---------- */
const byName = (n) => Object.values(data.champs).find((c) => c.name === n);
const mk = (key) => { const i = data.champs[key]; return { key, name: i ? i.name : key, c: lookup('', key) || guess(i), res: i && i.res, kills: 0, deaths: 0, items: [] }; };
const chip = (name, x) => { const c = byName(name); return c ? { key: c.key, name, fav: (cfg.favs || []).includes(c.key), ...x } : null; };
async function mainLanes(name) { const m = await stats.meta(); return O.LANES.map((l) => [l, (m[l].find((c) => c.name === name) || {}).play || 0]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0]); }
const duoJobs = {}, duos = {};
async function allDuos(lane) {
  const [la, lb] = O.PAIR[lane], k = la + lb;
  if (duos[k] && Date.now() - duos[k].t < 6 * 3600e3) return duos[k].v;
  if (!duoJobs[k]) duoJobs[k] = (async () => {
    const m = await stats.meta(), top = (l) => m[l].slice(0, l === 'support' ? 34 : l === 'adc' ? 26 : 32), A = top(la), B = top(lb), a = {}, b = {}; let n = 0, bad = 0;
    const one = async (c, my, o, out) => { const h = byName(c.name); try { if (h) out[c.name] = await stats.syn(h.key, my, o); } catch { bad++; } n++; if (n % 3 === 0 && win && !win.isDestroyed()) win.webContents.send('progress', { k, n: Math.round((n / (A.length + B.length)) * 100) }); };
    await Promise.all([...A.map((c) => one(c, la, lb, a)), ...B.map((c) => one(c, lb, la, b))]);
    if (bad > 20) throw new Error('syn');
    duos[k] = { t: Date.now(), v: O.duoTable(a, b) }; return duos[k].v;
  })().finally(() => { delete duoJobs[k]; });
  return duoJobs[k];
}
const winning = (a) => { const w = a.filter((x) => x.wr >= 0.5); return w.length >= 3 ? w : a.slice(0, 3); }; // 절반 넘게 이기는 챔피언만
const lite = (x) => chip(x.name, { wr: x.wr, play: x.play });
const ask = {
  // lane: 내 라인, foes: { 라인: 상대 챔피언 }, mate: 같이 움직이는 우리 챔피언
  async duo({ lane, foes = {}, mate }) {
    const m = await stats.meta(), [la, lb] = O.PAIR[lane], fa = foes[la], fb = foes[lb], [table, rA, rB] = await Promise.all([allDuos(lane), fa ? stats.counters(fa, la) : null, fb ? stats.counters(fb, lb) : null]);
    const enough = (r) => r && r.reduce((t, x) => t + x.play, 0) >= 300, vsA = enough(rA) ? O.counterList(rA, m[la]) : null, vsB = enough(rB) ? O.counterList(rB, m[lb]) : null, nm = (k) => k && mk(k).name, first = lane === la;
    const opt = { vsA, vsB, metaA: m[la], metaB: m[lb], ban: [nm(fa), nm(fb)].filter(Boolean), min: mate ? 100 : 400 };
    if (mate) opt[first ? 'b' : 'a'] = nm(mate);
    const list = O.rankDuos(table, opt).map((d) => ({ a: chip(d.a), b: chip(d.b), wr: d.wr, play: d.play, vsA: d.vsA, vsB: d.vsB })).filter((d) => d.a && d.b);
    const mine = first ? vsA : vsB, favs = (cfg.favs || []).map((k) => mk(k).name), bottom = la === 'adc';
    return { la, lb, duos: list.slice(0, 12), fav: list.filter((d) => d[first ? 'a' : 'b'].fav).slice(0, 4), solo: mine ? winning(mine.filter((x) => !opt.ban.includes(x.name))).slice(0, 8).map(lite).filter(Boolean) : foes[lane] ? [] : null,
      soloFav: mine ? mine.filter((x) => favs.includes(x.name)).map(lite).filter(Boolean) : [],
      tips: bottom ? L.bottomTip(fa && mk(fa), fb && mk(fb)) : [foes[lane], foes[O.partner(lane)]].filter(Boolean).map((k) => mk(k)).filter((x) => x.c.tip).map((x) => `${x.name}: ${x.c.tip}`) };
  },
  async counter({ lane, key }) {
    const [m, rows] = [await stats.meta(), await stats.counters(key, lane)], total = rows.reduce((t, r) => t + r.play, 0);
    if (total < 300) return { few: true, total, tip: mk(key).c.tip };
    const list = O.counterList(rows, m[lane]).filter((x) => x.name !== mk(key).name), favs = (cfg.favs || []).map((k) => mk(k).name);
    return { total, wr: rows.reduce((t, r) => t + r.win, 0) / total, good: winning(list).slice(0, 10).map(lite).filter(Boolean), bad: list.slice(-6).reverse().map(lite).filter(Boolean), fav: list.filter((x) => favs.includes(x.name)).map(lite).filter(Boolean), tip: mk(key).c.tip };
  },
  async tier({ lane }) { return (await stats.meta())[lane].slice(0, 10).map((x) => chip(x.name, { wr: x.wr, play: x.play })).filter(Boolean); },
  async champ({ key, lane, opp }) {
    const me = mk(key); let lanes = [], b = null, rows = [], off = false, main = null, err = false;
    try { lanes = await mainLanes(me.name); } catch { err = true; }
    lane = lane || lanes[0] || ({ ench: 'support', tank_sup: 'support', adc_crit: 'adc', adc_onhit: 'adc', adc_spell: 'adc', bruiser: 'top', tank: 'top', crit_melee: 'top' })[me.c.role] || 'mid';
    if (!err) { try { [b, rows] = await Promise.all([stats.build(key, lane), stats.counters(key, lane)]); } catch { err = true; } }
    const total = rows.reduce((t, r) => t + r.play, 0), wins = rows.reduce((t, r) => t + r.win, 0), real = b && b.core && b.core.play >= 40 && total >= 1000;
    const out = { key, name: me.name, fav: (cfg.favs || []).includes(key), lane, main: lanes, off: !real, err, total, wr: total ? wins / total : 0, tip: me.c.tip };
    const good = (a) => a.filter((i) => data.items[i]);
    if (real) {
      const core = good(b.core.ids), seen = new Set(core), later = []; for (const x of b.later) { const i = x.ids[0], d = data.items[i]; if (d && d.gold >= 1500 && !d.tags.includes('Boots') && !seen.has(i)) { seen.add(i); later.push(i); } }
      Object.assign(out, { core: core.map(item), coreWr: b.core.win / b.core.play, corePlay: b.core.play, boots: b.boots && data.items[b.boots.ids[0]] ? item(b.boots.ids[0]) : null, later: later.slice(0, 4).map(item), runes: b.runes, skills: b.skills,
        start: good((b.start ? b.start.ids : []).filter((i) => i !== 2003)).map(item) });
      if (!out.start.length || lane === 'support') out.start = L.offBuild(me, lane, null, mk, data.items, RANGE(key)).start.map(item);
      const list = O.counterList(rows, (await stats.meta())[lane]); // 상대 기준 승률이므로 앞쪽이 어려운 상대
      out.hard = list.slice(0, 5).map((x) => chip(x.name, { wr: 1 - x.wr, play: x.play })).filter(Boolean); out.easy = list.slice(-5).reverse().map((x) => chip(x.name, { wr: 1 - x.wr, play: x.play })).filter(Boolean);
      if (lane === 'adc' || lane === 'support') { try { const s = await stats.syn(key, lane, lane === 'adc' ? 'support' : 'adc'); out.mates = s.filter((x) => x.play >= 200).map((x) => ({ ...x, e: O.est(x.win, x.play, 0.5, 400) })).sort((a, c) => c.e - a.e).slice(0, 5).map((x) => chip(x.name, { wr: x.win / x.play, play: x.play })).filter(Boolean); } catch {} }
    } else {
      const r = L.offBuild(me, lane, null, mk, data.items, RANGE(key));
      try { if (lanes[0] && lanes[0] !== lane) main = await stats.build(key, lanes[0]); } catch {}
      Object.assign(out, { core: r.core.map(item), boots: r.boots ? item(r.boots) : null, later: r.later.map(item), start: r.start.map(item), runes: r.runes, skills: (main && main.skills) || (b && b.skills) || [], tips: r.tips });
    }
    if (opp && opp !== key) { const o = mk(opp), row = rows.find((x) => x.name === o.name); out.vs = { key: opp, name: o.name, tip: o.c.tip, wr: row && row.play >= 40 ? row.win / row.play : null, play: row ? row.play : 0, items: L.versus(me, lane, o, data.items).map((x) => ({ ...item(x.id), why: x.why })) }; }
    return out;
  },
  async champs() {
    const ln = {}; let ok = true; try { const m = await stats.meta(); for (const l of O.LANES) for (const c of m[l]) (ln[c.name] = ln[c.name] || []).push(l); } catch { ok = false; }
    return Object.values(data.champs).map((c) => ({ key: c.key, name: c.name, ...(ok ? { lanes: ln[c.name] || [] } : {}) })).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  },
  async update() { return checkUpdate(true); },
  fav({ key }) { const f = new Set(cfg.favs || []); if (data.champs[key]) { if (f.has(key)) f.delete(key); else f.add(key); cfg.favs = [...f]; save(); } return cfg.favs; },
};
const RANGED = new Set(require('./ranged.json')), RANGE = (k) => (RANGED.has(k) ? 550 : 150);
ipcMain.handle('ask', async (_e, n, a) => { try { if (!Object.prototype.hasOwnProperty.call(ask, n)) throw new Error('no'); return { ok: true, v: await ask[n](a || {}) }; } catch (e) { return { ok: false, e: String(e && e.message) }; } });

/* ---------- 픽창 자동 인식 ---------- */
const NUM = {}; const byNum = (n) => { if (!NUM[n]) { const c = [...Object.values(data.champs), ...Object.values(require('./snapshot.json').champs)].find((x) => x.num === n); if (c) NUM[n] = c.key; } return NUM[n]; };
let pickSig = '', pickRun = 0, pickOpen = false;
const ROLE_LANE = { ench: 'support', tank_sup: 'support', adc_crit: 'adc', adc_onhit: 'adc', adc_spell: 'adc', bruiser: 'top', tank: 'top', crit_melee: 'top', ap_burst: 'mid', ap_dot: 'mid', ap_sin: 'mid', ap_bruiser: 'mid', ap_onhit: 'mid', ad_leth: 'jungle' };
async function pickView(s, title) {
  let m = null; try { m = await stats.meta(); } catch {}
  const P = (x) => { const k = byNum(x.id); return { ...x, lane: s.aram ? '' : x.lane, key: k || '', p: k ? mk(k) : null }; }, my = s.my.map(P), their = s.their.map(P), me = my.find((x) => x.me);
  const known = their.filter((x) => x.p);
  const share = (name, l) => { if (!m) return ROLE_LANE[mk(byName(name).key).c.role] === l ? 1 : 0.05; let t = 0, v = 0; for (const k of O.LANES) { const c = m[k].find((q) => q.name === name); if (c) { t += c.play; if (k === l) v = c.play; } } return t ? v / t : ROLE_LANE[mk(byName(name).key).c.role] === l ? 0.9 : 0.02; };
  if (!s.aram && my.every((x) => !x.lane)) { const k = my.filter((x) => x.p), g = C.guessLanes(k.map((x) => x.p.name), share); k.forEach((x, i) => { x.lane = g[i] || ''; }); if (!me.lane) me.lane = cfg.lane || 'support'; } // 라인 배정이 없는 일반 게임
  else if (!s.aram && me.lane && cfg.lane !== me.lane) { cfg.lane = me.lane; save(); }
  const lanes = s.aram ? [] : C.guessLanes(known.map((x) => x.p.name), share); known.forEach((x, i) => { x.lane = x.lane || lanes[i] || ''; });
  const lane = s.aram ? '' : me.lane, at = (l) => known.find((x) => x.lane === l), opp = lane && at(lane), other = lane && O.partner(lane), mate = other && my.find((x) => !x.me && x.lane === other && x.p);
  const face = (x) => ({ key: x.key, name: x.p ? x.p.name : '', lane: x.lane, sure: x.sure, me: x.me });
  const out = { state: 'pick', mode: title || (s.aram ? '칼바람 픽창' : '픽창'), lane, aram: s.aram, team: my.map(face), foes: their.map(face), auto: { lane, opp: opp ? opp.key : null, foes: s.aram ? {} : Object.fromEntries(known.filter((x) => x.lane).map((x) => [x.lane, x.key])), allies: s.aram ? {} : Object.fromEntries(my.filter((x) => !x.me && x.p && x.lane).map((x) => [x.lane, x.key])) }, tips: [], rec: null, recFav: null, mine: null };
  if (!s.aram) {
    const al = my.filter((x) => !x.me && x.p), ap = al.filter((x) => x.p.c.dmg === 'M').length, adn = al.filter((x) => x.p.c.dmg === 'P').length;
    if (al.length >= 3 && !me.sure && lane !== 'support' && lane !== 'adc') { if (!ap) out.tips.push('우리 팀이 물리 피해 위주예요. 마법 피해 챔피언이면 더 좋아요.'); else if (!adn) out.tips.push('우리 팀이 마법 피해 위주예요. 물리 피해 챔피언이면 더 좋아요.'); }
    if (al.length >= 4 && !me.sure && !al.some((x) => x.p.c.traits.includes('T'))) out.tips.push('우리 팀에 앞에서 버텨 줄 챔피언이 없어요.');
    if (lane === 'support' || lane === 'adc') out.tips.push(...L.bottomTip(at('adc') && at('adc').p, at('support') && at('support').p)); else if (opp && opp.p.c.tip) out.tips.push(`${opp.p.name}: ${opp.p.c.tip}`);
  }
  if (lane && !me.sure && m) { // 아직 고르기 전: 지금 나온 픽에 맞는 챔피언 후보
    const taken = new Set([...s.bans.map(byNum), ...my.filter((x) => !x.me).map((x) => x.key), ...their.map((x) => x.key)].filter(Boolean).map((k) => mk(k).name));
    let ctr = null, syn = null;
    if (opp) { try { const rows = await stats.counters(opp.key, lane); if (rows.reduce((t, r) => t + r.play, 0) >= 300) ctr = Object.fromEntries(O.counterList(rows, m[lane]).map((x) => [x.name, x])); } catch {} }
    if (mate) { try { syn = Object.fromEntries((await stats.syn(mate.key, other, lane)).filter((x) => x.play >= 150).map((x) => [x.name, x])); } catch {} }
    const mw = mate ? (m[other].find((x) => x.name === mate.p.name) || { wr: 0.5 }).wr : 0.5;
    const all = m[lane].filter((c) => !taken.has(c.name)).map((c) => {
      const a = ctr && ctr[c.name], b = syn && syn[c.name], base = (c.wr + mw) / 2; let sc = c.wr - Math.max(0, c.tier - 2) * 0.004;
      if (ctr) sc += a ? a.s - c.wr : -0.012; if (syn) sc += b ? (O.est(b.win, b.play, base, 500) - base) : -0.006;
      const why = []; if (a) why.push(`${opp.p.name} 상대 ${(a.wr * 100).toFixed(1)}%`); if (b) why.push(`${mate.p.name} 짝 ${((b.win / b.play) * 100).toFixed(1)}%`); if (!why.length) why.push(`이번 패치 승률 ${(c.wr * 100).toFixed(0)}%`);
      return { ...chip(c.name, {}), why: why.join(' · '), sc };
    }).filter((x) => x.key).sort((a, b) => b.sc - a.sc);
    out.rec = all.slice(0, 6); out.recFav = all.filter((x) => x.fav).slice(0, 3); out.basis = [opp && ctr ? `상대 ${L.LANE_KO[lane]} ${opp.p.name}` : '', mate && syn ? `우리 ${L.LANE_KO[other]} ${mate.p.name}` : ''].filter(Boolean).join(', ');
  }
  if (me.p) { // 고른(또는 올려둔) 챔피언의 룬과 아이템
    const self = { ...me.p, pos: lane }, g = build(self, my.filter((x) => !x.me && x.p).map((x) => x.p), known.map((x) => x.p), s.aram ? 12 : 11, '');
    let runes = null, real = false, skills = []; const l0 = lane || ROLE_LANE[me.p.c.role] || 'mid';
    try { const b = await stats.build(me.key, s.aram ? (await mainLanes(me.p.name))[0] || l0 : l0, s.aram ? 'aram' : 'ranked'); if (b.runes && b.core && b.core.play >= 40) { runes = b.runes; real = true; } skills = b.skills; } catch {}
    if (!runes) runes = L.offBuild(me.p, l0, null, mk, data.items, RANGE(me.key)).runes;
    const on = g.styles.find((x) => x.on); if (on && on.id === 'ap_burst' && me.p.c.role === 'ench') { runes = L.RUNES.ap; real = false; }
    out.me = g.me; out.mine = { sure: me.sure, items: g.items, styles: g.styles, runes, real, skills, start: s.aram ? [] : L.offBuild(me.p, l0, null, mk, data.items, RANGE(me.key)).start.map(item) };
  }
  return out;
}
async function updatePick(s) {
  const sig = JSON.stringify([s.my, s.their, s.bans, s.aram]); if (sig === pickSig) return; pickSig = sig; const run = ++pickRun;
  const v = await pickView(s); if (run !== pickRun || !pickOpen) return; pick = v; push(); // 그사이 픽이 또 바뀌었으면 옛 결과는 버림
}
const LOCKS = DEV && process.env.LOCKFILE ? [process.env.LOCKFILE] : C.lockPaths();
let warmed = false;
async function pickTick() {
  let wait = 3000;
  try {
    const lock = C.readLock(LOCKS);
    if (!lock) { if (pickOpen || pick) { pickOpen = false; pick = null; pickSig = ''; push(); } }
    else {
      if (!warmed) { warmed = true; allDuos(cfg.lane || 'support').catch(() => { warmed = false; }); } // 클라이언트가 켜지면 조합 통계를 미리 받아둠
      const r = await C.get(lock, '/lol-champ-select/v1/session'), s = r.code === 200 ? C.readSession(r.j) : null;
      if (s) {
        wait = 1200; if (!pickOpen) { pickOpen = true; demo = false; pickSig = ''; pick = { state: 'picking' }; push(); if (win && (!win.isVisible() || win.isMinimized())) win.showInactive(); }
        updatePick(s).catch(() => { pickSig = ''; });
      } else if (pickOpen) { // 픽창이 닫힘: 게임으로 넘어갔으면 로딩 동안 유지, 누가 나갔으면 지움
        const p = await C.get(lock, '/lol-gameflow/v1/gameflow-phase'); if (!['ChampSelect', 'GameStart', 'InProgress', 'Reconnect'].includes(p.j)) { pickOpen = false; pick = null; pickSig = ''; push(); }
      }
    }
  } catch {}
  setTimeout(pickTick, wait);
}
async function showPickDemo() {
  const n = (k) => data.champs[k].num || require('./snapshot.json').champs[k].num, T = (k, lane, x) => ({ id: k ? n(k) : 0, lane, sure: !!k, me: false, ...x });
  try { pickDemo = await pickView({ my: [T('Garen', 'top'), T('Vi', 'jungle'), T('Ahri', 'mid'), T('Jinx', 'adc'), { ...T('Lulu', 'support'), sure: false, me: true }], their: [T('Darius', ''), T('LeeSin', ''), T('Nautilus', ''), T('Draven', ''), T(null, '')], bans: [], bench: [], aram: false }, '픽창 예시'); } catch { pickDemo = null; }
  if (demo === 'pick') push();
}

/* ---------- 자동 업데이트 ---------- */
let updT = null, checkedAt = 0, checking = null;
// 게임, 픽창, 예시를 보는 중이 아닐 때만 스스로 다시 켠다
const calm = () => last.state === 'wait' && !pickOpen && !pick && !demo;
function checkUpdate(asked) {
  if (!checking) { checkedAt = Date.now(); checking = U.check({ app, fetch: (u, o) => net.fetch(u, o), base: UPDATE_BASE, running: VERSION, shell: SHELL }).finally(() => { checking = null; }); }
  return checking.then((r) => {
    if (r.state !== 'latest') { const left = upd && upd.version === r.version ? upd : {}; upd = { ...r, later: asked ? false : left.later }; push(); applySoon(); } else if (upd && upd.state !== 'done') { upd = null; push(); }
    return r.state;
  }).catch((e) => { if (asked) throw e; }); // 인터넷이 안 되면 지금 버전 그대로
}
// 받아 둔 새 버전을 저절로 적용. 창이 안 보이면 바로, 보이면 10초를 세고(‘나중에’를 누를 수 있음)
function applySoon() {
  if (updT || !upd || upd.state !== 'ready' || upd.later) return;
  if (!win || win.isDestroyed()) return; if (calm() && (!win.isVisible() || win.isMinimized())) return restart();
  let n = 10; updT = setInterval(() => {
    if (!upd || upd.state !== 'ready' || upd.later) { clearInterval(updT); updT = null; return; }
    if (!calm()) { if (upd.left != null) { delete upd.left; n = 10; push(); } return; } // 게임이 시작되면 멈췄다가 끝난 뒤 다시 셈
    if (n <= 0) { clearInterval(updT); updT = null; return restart(); }
    upd.left = n--; push();
  }, 1000);
}
const checkIfStale = (ms) => { if ((app.isPackaged || process.env.TEST_UPDATE) && Date.now() - checkedAt > ms) checkUpdate(); };
// 바뀐 뒤 처음 켜졌을 때 무엇이 바뀌었는지 잠깐 알려준다
function tellUpdated() {
  if (cfg.seen && cfg.seen !== VERSION && U.newer(VERSION, cfg.seen)) { upd = { state: 'done', version: VERSION, notes: (cfg.notes && cfg.notes.version === VERSION && cfg.notes.list) || [] }; setTimeout(() => { if (upd && upd.state === 'done') { upd = null; push(); } }, 20000); }
  cfg.seen = VERSION; save();
}
function restart() { quitting = true; if (upd && upd.version) cfg.notes = { version: upd.version, list: upd.notes || [] }; cfg.min = win.isMinimized(); flush(); const a = process.argv.slice(1).filter((x) => x !== '--hidden'); if (!win.isVisible()) a.push('--hidden'); app.relaunch({ args: a }); app.exit(0); }

/* ---------- 새 패치의 아이템 이름·가격 받기 ---------- */
async function refreshData() {
  try {
    const j = async (u) => { const r = await net.fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
    const v = (await j(`${DD}/api/versions.json`))[0];
    if (!/^\d+\.\d+\.\d+$/.test(v)) return;
    if (v !== data.version) {
      const [i, c] = await Promise.all([j(`${DD}/cdn/${v}/data/ko_KR/item.json`), j(`${DD}/cdn/${v}/data/ko_KR/champion.json`)]);
      const n = { version: v, items: slimItems(i), champs: slimChamps(c) };
      if (Object.keys(n.items).length < 100 || Object.keys(n.champs).length < 100) return;
      data = n; fs.writeFileSync(file('data.json'), JSON.stringify(n));
      const g = lastGame && gameView(lastGame); if (g) last = g; push();
    }
  } catch {} // 인터넷이 안 되면 저장된 데이터로 계속 동작
}

function setAuto(on) { cfg.auto = on; save(); if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: on, args: ['--hidden'] }); }
function trayMenu() {
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '창 열기', click: openWin }, { label: '예시 화면 보기', click: () => { demo = 'game'; push(); openWin(); } }, { type: 'separator' },
    { label: `업데이트 확인 (지금 ${VERSION})`, click: () => { openWin(); checkUpdate(true).catch(() => {}); } }, { label: '컴퓨터 켤 때 자동 실행', type: 'checkbox', checked: !!cfg.auto, click: (m) => { setAuto(m.checked); push(); } }, { type: 'separator' },
    { label: '완전히 종료', click: () => { quitting = true; app.quit(); } } ]));
}
ipcMain.on('act', (_e, a, v) => {
  if (a === 'pin') { cfg.pin = !cfg.pin; win.setAlwaysOnTop(cfg.pin); }
  else if (a === 'zoom') { cfg.zoom = v === 0 ? 1 : Math.round(Math.min(2.2, Math.max(0.6, (cfg.zoom || 1) + v)) * 10) / 10; win.webContents.setZoomFactor(cfg.zoom); }
  else if (a === 'auto') { setAuto(!cfg.auto); if (tray) trayMenu(); }
  else if (a === 'demo') { demo = !demo ? 'pick' : demo === 'pick' ? 'game' : false; if (demo === 'pick') showPickDemo(); }
  else if (a === 'update') { if (upd && upd.state === 'ready') return restart(); }
  else if (a === 'later') { if (upd) { if (upd.state === 'done') upd = null; else { upd.later = true; delete upd.left; } } }
  else if (a === 'style' && typeof v === 'string') { const cur = current(), key = demo === 'pick' ? 'Lulu' : demo ? 'Seraphine' : cur.me && cur.me.key; if (key) { cfg.styles = { ...(cfg.styles || {}), [key]: v }; const g = lastGame && gameView(lastGame); if (g) last = g; pickSig = ''; if (demo === 'pick') showPickDemo(); } }
  save(); push();
});
app.on('second-instance', () => win && openWin());
app.on('before-quit', () => { quitting = true; flush(); });
app.on('window-all-closed', () => {});
app.whenReady().then(() => {
  cfg = readJson(file('settings.json'), {}); if (!cfg.favs) cfg.favs = ['Lulu', 'Milio'];
  stats = new Stats({ dir: file('stats'), url: OPGG_URL, version: VERSION, fetch: (u, o) => net.fetch(u, o) });
  const saved = readJson(file('data.json'), null);
  const num = (v) => v.split('.').reduce((a, b) => a * 1000 + +b, 0);
  if (saved && saved.items && num(saved.version) > num(data.version)) data = saved;
  nativeTheme.themeSource = 'dark';
  try { tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icon.png')).resize({ width: 16, height: 16 })); tray.setToolTip('아이템메이트'); tray.on('click', openWin); trayMenu(); } catch { tray = null; }
  tellUpdated();
  createWindow(!process.argv.includes('--hidden') || !tray);
  tick(); pickTick(); refreshData(); setInterval(refreshData, 6 * 3600e3);
  win.webContents.once('did-finish-load', () => U.markGood(app, VERSION));
  if (app.isPackaged || process.env.TEST_UPDATE) { setTimeout(() => checkIfStale(30e3), 4000); setInterval(() => checkIfStale(4 * 60e3), 5 * 60e3); for (const e of ['show', 'focus', 'restore']) win.on(e, () => checkIfStale(60e3)); } // 5분마다, 그리고 창을 열거나 누를 때마다
});
