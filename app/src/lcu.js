// 롤 클라이언트의 픽창 읽기 (보기만 하고, 고르기·밴·수락은 하지 않음)
const https = require('https'), http = require('http'), fs = require('fs'), path = require('path');
const YAML = 'C:\\ProgramData\\Riot Games\\Metadata\\league_of_legends.live\\league_of_legends.live.product_settings.yaml';
function lockPaths() {
  const a = [];
  try { const m = fs.readFileSync(YAML, 'utf8').match(/product_install_full_path:\s*"?([^"\r\n]+)"?/); if (m) a.push(path.join(m[1].trim(), 'lockfile')); } catch {}
  for (const d of 'CDEFG') a.push(`${d}:\\Riot Games\\League of Legends\\lockfile`);
  return [...new Set(a)];
}
// lockfile: 클라이언트가 켜져 있는 동안만 생기는 파일. 이름:번호:포트:임시암호:https
function readLock(list) {
  for (const p of list) { try { const [, , port, pw, proto] = fs.readFileSync(p, 'utf8').trim().split(':'); if (+port > 0 && pw && /^https?$/.test(proto)) return { port: +port, pw, proto }; } catch {} }
  return null;
}
function get(lock, url) {
  return new Promise((ok, no) => {
    // 내 컴퓨터 안(127.0.0.1)의 클라이언트에만 묻는다
    const rq = (lock.proto === 'http' ? http : https).get({ host: '127.0.0.1', port: lock.port, path: url, auth: `riot:${lock.pw}`, rejectUnauthorized: false, timeout: 2500, headers: { accept: 'application/json' } }, (r) => {
      let s = ''; r.setEncoding('utf8'); r.on('data', (d) => (s += d)); r.on('end', () => { try { ok({ code: r.statusCode, j: s ? JSON.parse(s) : null }); } catch { ok({ code: r.statusCode, j: null }); } });
    });
    rq.on('timeout', () => rq.destroy(new Error('timeout'))); rq.on('error', no);
  });
}
const LANE = { top: 'top', jungle: 'jungle', middle: 'mid', mid: 'mid', bottom: 'adc', utility: 'support' };
/** 픽창 정보에서 챔피언 번호와 라인만 뽑는다 (소환사 이름은 읽지도 저장하지도 않음) */
function readSession(s) {
  if (!s || !Array.isArray(s.myTeam) || s.isSpectating) return null;
  const acts = (s.actions || []).flat(), me = s.localPlayerCellId;
  const done = (cell) => acts.some((a) => a.type === 'pick' && a.actorCellId === cell && a.completed), hasPick = acts.some((a) => a.type === 'pick');
  const one = (p) => { const own = acts.filter((a) => a.type === 'pick' && a.actorCellId === p.cellId).pop(); const id = p.championId || (own && own.championId) || p.championPickIntent || 0; return { id: id > 0 ? id : 0, lane: LANE[String(p.assignedPosition || '').toLowerCase()] || '', sure: id > 0 && (!hasPick || done(p.cellId)), me: p.cellId === me }; };
  const bans = [...((s.bans && s.bans.myTeamBans) || []), ...((s.bans && s.bans.theirTeamBans) || []), ...acts.filter((a) => a.type === 'ban' && a.completed).map((a) => a.championId)].filter((x) => x > 0);
  const my = s.myTeam.map(one), their = (s.theirTeam || []).map(one);
  if (!my.some((p) => p.me)) return null;
  return { my, their, bans: [...new Set(bans)], bench: (s.benchChampions || []).map((b) => b.championId).filter((x) => x > 0), aram: !!s.benchEnabled, phase: (s.timer && s.timer.phase) || '' };
}
/** 상대 라인 추정: 챔피언별 라인 비율을 보고 가장 그럴듯한 배치를 고른다 */
function guessLanes(names, share) {
  const L = ['top', 'jungle', 'mid', 'adc', 'support']; let best = null, bs = -Infinity;
  (function go(i, used, s, out) { if (s <= bs) return; if (i === names.length) { bs = s; best = out; return; } for (const l of L) if (!used.includes(l)) go(i + 1, [...used, l], s + Math.log(share(names[i], l) + 0.003), [...out, l]); })(0, [], 0, []);
  return best || [];
}
module.exports = { lockPaths, readLock, get, readSession, guessLanes };
