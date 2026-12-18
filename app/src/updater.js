// 자동 업데이트: 새 버전의 내용 파일을 받아 확인한 뒤 다음 실행부터 쓴다
const fs = require('original-fs'), path = require('path'), crypto = require('crypto');
const num = (v) => String(v).split('.').reduce((a, b) => a * 1000 + (+b || 0), 0);
const newer = (a, b) => num(a) > num(b);
const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const dirOf = (app) => path.join(app.getPath('userData'), 'versions');

// 실행할 내용 고르기. 새 버전이 두 번 연속 켜지지 못하면 설치된 원래 버전으로 돌아간다
function choose(app, base) {
  const dir = dirOf(app), sf = path.join(dir, 'state.json'), st = readJson(sf, null);
  if (!st || !newer(st.version, base) || (st.tries || 0) >= 2) return null;
  const f = path.join(dir, path.basename(st.file));
  try { if (sha(fs.readFileSync(f)) !== st.sha256) return null; st.tries = (st.tries || 0) + 1; fs.writeFileSync(sf, JSON.stringify(st)); return { file: f, version: st.version }; } catch { return null; }
}
function markGood(app, running) { const sf = path.join(dirOf(app), 'state.json'), st = readJson(sf, null); if (st && st.tries && st.version === running) { st.tries = 0; try { fs.writeFileSync(sf, JSON.stringify(st)); } catch {} } }

async function check({ app, fetch, base, running, shell }) {
  const get = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(60000), cache: 'no-store' }); if (!r.ok) throw new Error('http ' + r.status); return r; };
  const j = await (await get(`${base}/update.json?t=${Math.floor(Date.now() / 60e3)}`)).json();
  if (!/^\d+\.\d+\.\d+$/.test(j.version) || !/^[\w.-]+\.asar$/.test(j.file) || !/^[0-9a-f]{64}$/.test(j.sha256)) throw new Error('format');
  if (!newer(j.version, running)) return { state: 'latest' };
  if (j.minShell && newer(j.minShell, shell)) return { state: 'reinstall', version: j.version };
  const dir = dirOf(app), f = path.join(dir, j.file), st = readJson(path.join(dir, 'state.json'), null), info = { state: 'ready', version: j.version, notes: (Array.isArray(j.notes) ? j.notes : []).map(String).slice(0, 6) };
  if (st && st.version === j.version && st.sha256 === j.sha256) return (st.tries || 0) >= 2 ? { state: 'latest' } : info;
  const buf = Buffer.from(await (await get(`${base}/${j.file}`)).arrayBuffer());
  if (sha(buf) !== j.sha256) throw new Error('hash');
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f + '.part', buf); fs.renameSync(f + '.part', f);
  fs.writeFileSync(path.join(dir, 'state.json'), JSON.stringify({ version: j.version, file: j.file, sha256: j.sha256, tries: 0 }));
  for (const x of fs.readdirSync(dir)) if (/\.(asar|part)$/.test(x) && x !== j.file && !x.includes(running)) { try { fs.unlinkSync(path.join(dir, x)); } catch {} }
  return info;
}
module.exports = { choose, markGood, check, newer };
