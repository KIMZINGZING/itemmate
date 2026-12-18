// 챔피언 이름 찾기: 한글, 초성(ㅅㄹㅍ), 줄임말(블크), 영어 모두 됨
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const norm = (s) => s.toLowerCase().replace(/[\s'.·]/g, '');
const cho = (s) => [...s].map((c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
const sub = (q, s) => { let i = 0; for (const c of s) if (c === q[i]) i++; return i === q.length; };
const NICK = { 마이: 'MasterYi', 몰가: 'Morgana', 원숭이: 'MonkeyKing', 아솔: 'AurelionSol', 쓰래쉬: 'Thresh', 스레쉬: 'Thresh', 트런: 'Trundle', 블리츠: 'Blitzcrank', 문도: 'DrMundo', 루블랑: 'Leblanc' };
// 아직 덜 친 글자(세라피 → 세라핀)도 맞게: 마지막 글자의 받침을 무시하고 비교
const open = (c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? String.fromCharCode(0xac00 + n - (n % 28)) : c; };
function findChamps(list, text, lane) {
  const q = norm(text); if (!q) return [];
  const loose = q.slice(0, -1), tail = q.slice(-1), isCho = [...q].every((c) => CHO.includes(c));
  const score = (c) => {
    const n = norm(c.name), k = norm(c.key);
    if (n === q || k === q) return 0; if (NICK[q] === c.key) return 0.5; if (n.startsWith(q)) return 1;
    if (n.startsWith(loose) && n[loose.length] && open(n[loose.length]) === tail) return 1.2;
    if (isCho) { const h = cho(n); return h.startsWith(q) ? 1.5 : h.includes(q) ? 3 : sub(q, h) ? 5 : 99; }
    if (k.startsWith(q)) return 2; if (n.includes(q)) return 3; if (q.length > 1 && sub(q, n)) return n[0] === q[0] ? 3.5 : 6; if (q.length > 2 && k.includes(q)) return 4; return 99;
  };
  return list.map((c) => [score(c), c]).filter((x) => x[0] < 99).map(([n, c]) => [n + (lane && c.lanes && c.lanes.length && !c.lanes.includes(lane) ? 1 : 0), c]) // 그 라인에 자주 가는 챔피언 먼저
    .sort((a, b) => a[0] - b[0] || norm(a[1].name).length - norm(b[1].name).length).slice(0, 8).map((x) => x[1]);
}
if (typeof module !== 'undefined') module.exports = { findChamps };
