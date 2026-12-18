// 통계 받기: 한 번에 조금씩 받고, 받은 것은 저장해 다시 묻지 않는다
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const O = require('./opgg.js');
const H = 3600e3;
class Stats {
  constructor(o) { Object.assign(this, o); this.mem = new Map(); this.going = new Map(); this.q = []; this.busy = 0; fs.mkdirSync(this.dir, { recursive: true }); this.clean(); }
  clean() { try { for (const f of fs.readdirSync(this.dir)) { const p = path.join(this.dir, f); if (Date.now() - fs.statSync(p).mtimeMs > 14 * 24 * H) fs.unlinkSync(p); } } catch {} }
  file(k) { return path.join(this.dir, crypto.createHash('sha1').update(k).digest('hex').slice(0, 20) + '.json'); }
  async get(k, [tool, args], read, ttl) {
    let hit = this.mem.get(k);
    if (!hit) { try { hit = JSON.parse(fs.readFileSync(this.file(k), 'utf8')); this.mem.set(k, hit); } catch {} }
    if (hit && Date.now() - hit.t < ttl) return hit.v;
    if (this.going.has(k)) return this.going.get(k);
    const p = this.enqueue(() => this.call(tool, args)).then((j) => { const v = read(j); const e = { t: Date.now(), v }; this.mem.set(k, e); try { fs.writeFileSync(this.file(k), JSON.stringify(e)); } catch {} return v; })
      .catch((e) => { if (hit) return hit.v; throw e; }).finally(() => this.going.delete(k)); // 실패하면 예전 자료라도 보여준다
    this.going.set(k, p); return p;
  }
  enqueue(f) { return new Promise((ok, no) => { this.q.push({ f, ok, no }); this.pump(); }); }
  pump() { while (this.busy < 2 && this.q.length) { const j = this.q.shift(); this.busy++; j.f().then(j.ok, j.no).finally(() => setTimeout(() => { this.busy--; this.pump(); }, 120)); } }
  async call(name, args) {
    const r = await this.fetch(this.url, { method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: { client_app: `ItemMate/${this.version}`, lang: 'ko_KR', ...args } } }) });
    if (!r.ok) throw new Error('http ' + r.status);
    let t = await r.text(); if (/^(event|data):/m.test(t) && t[0] !== '{') t = t.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).join('');
    const j = JSON.parse(t); if (j.error || !j.result || j.result.isError) throw new Error((j.error && j.error.message) || 'bad');
    return O.parseCompact(j.result.content.map((c) => c.text).join('\n'));
  }
  meta() { return this.get('meta', O.req.meta(), O.readMeta, 12 * H); }
  syn(key, my, other) { return this.get(`syn|${key}|${my}`, O.req.syn(key, my, other), O.readSyn, 72 * H); }
  counters(key, lane) { return this.get(`ctr|${key}|${lane}`, O.req.guide(key, lane, key === 'Ashe' ? 'Lux' : 'Ashe'), O.readCounters, 24 * H); }
  build(key, lane, mode) { return this.get(`bld|${key}|${lane}|${mode || 'ranked'}`, O.req.build(key, lane, mode), O.readBuild, 24 * H); }
}
module.exports = { Stats };
