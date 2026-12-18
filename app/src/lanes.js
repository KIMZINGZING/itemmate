// 원래 가지 않는 라인에 갈 때(예: 탑 세라핀) 쓰는 빌드 규칙
const { recommend, WHY } = require('./rules.js');
const LANE_KO = { top: '탑', jungle: '정글', mid: '미드', adc: '원딜', support: '서폿' };
const TYPICAL = { top: 'Garen', jungle: 'LeeSin', mid: 'Ahri', adc: 'Jinx', support: 'Leona' };

function laneRole(c, lane) {
  if (c.role === 'ench' && lane !== 'support') return c.key === 'Seraphine' ? 'ap_dot' : 'ap_burst';
  if (c.role === 'tank_sup' && lane !== 'support') return 'tank';
  if (c.role === 'tank' && lane === 'support') return 'tank_sup';
  return c.role;
}
const RUNES = {
  ap: { main: ['마법', '신비로운 유성', '마나순환 팔찌', '깨달음', '주문 작열'], sub: ['영감', '비스킷 배달', '우주적 통찰력'] },
  apTop: { main: ['마법', '신비로운 유성', '마나순환 팔찌', '깨달음', '주문 작열'], sub: ['결의', '뼈 방패', '과잉성장'] },
  sin: { main: ['지배', '감전', '피의 맛', '육감', '보물 사냥꾼'], sub: ['정밀', '승전보', '최후의 일격'] },
  adc: { main: ['정밀', '치명적 속도', '승전보', '전설: 민첩함', '최후의 일격'], sub: ['영감', '마법의 신발', '비스킷 배달'] },
  fight: { main: ['정밀', '정복자', '승전보', '전설: 민첩함', '최후의 저항'], sub: ['결의', '뼈 방패', '과잉성장'] },
  tank: { main: ['결의', '착취의 손아귀', '생명의 샘', '뼈 방패', '과잉성장'], sub: ['영감', '마법의 신발', '비스킷 배달'] },
  tankSup: { main: ['결의', '여진', '생명의 샘', '뼈 방패', '불굴의 의지'], sub: ['영감', '마법공학 점멸기', '우주적 통찰력'] },
  ench: { main: ['마법', '콩콩이 소환', '마나순환 팔찌', '깨달음', '주문 작열'], sub: ['결의', '소생', '생명의 샘'] },
};
function runesFor(role, lane) {
  if (role === 'ench') return RUNES.ench; if (role === 'tank_sup') return RUNES.tankSup; if (role === 'tank') return RUNES.tank;
  if (/^adc/.test(role)) return RUNES.adc; if (role === 'bruiser' || role === 'crit_melee' || role === 'ap_bruiser' || role === 'ap_onhit') return RUNES.fight;
  if (role === 'ap_sin' || role === 'ad_leth') return RUNES.sin; return lane === 'top' ? RUNES.apTop : RUNES.ap;
}
function startFor(role, lane, range) {
  if (lane === 'support') return [3865]; if (lane === 'jungle') return [1101];
  if (/tank/.test(role)) return [1054]; if (/^ap_(burst|dot|sin)|ench/.test(role)) return [1056]; return [1055];
}
function tips(c, role, lane, range) {
  const t = [], soft = /^(ap_burst|ap_dot|ench|adc)/.test(role), ranged = range >= 400;
  if (lane === 'top' && soft) { t.push(ranged ? '사거리로 초반에 계속 견제하고, 상대가 붙으면 바로 물러나세요.' : '초반 교환은 짧게 하세요.'); t.push('탑은 길어서 갱에 약해요. 강가에 와드를 꼭 박으세요.'); t.push('우리 팀에 앞에서 맞아 줄 챔피언이 있을 때 고르면 좋아요.'); }
  else if (lane === 'jungle' && (soft || role === 'tank_sup')) { t.push('정글 몬스터를 잡는 속도가 느리고 체력이 많이 깎여요. 일반 게임에서 먼저 해보세요.'); t.push('혼자 싸우지 말고 라인이 밀려 있는 곳으로 갱을 가세요.'); }
  else if (lane === 'mid' && (c.role === 'ench' || c.role === 'tank_sup')) { t.push('혼자 킬 내기보다 라인을 빨리 밀고 옆 라인을 도와주세요.'); t.push('암살자를 만나면 포탑 근처에서 안전하게 하세요.'); }
  else if (lane === 'adc' && /^ap/.test(role)) { t.push('우리 팀에 물리 피해를 줄 챔피언이 있는지 먼저 확인하세요.'); t.push('스킬로 라인을 밀고 포탑 근처에서 안전하게 크세요.'); }
  else if (lane === 'adc' && !/^adc/.test(role)) { t.push('상대 원딜보다 사거리가 짧아요. 부시를 이용해 짧게 싸우세요.'); t.push('먼저 들어가 주는 서폿과 잘 맞아요.'); }
  else if (lane === 'support' && /^adc|ad_leth|crit_melee/.test(role)) { t.push('초반 견제로 이득을 봐야 해요. 늦어질수록 약해져요.'); t.push('우리 팀을 지켜 줄 스킬이 적으니 자리를 잘 잡으세요.'); }
  else if (lane === 'support' && /^ap/.test(role)) { t.push('스킬로 견제하되 미니언은 원딜에게 양보하세요.'); t.push('몸이 약하니 와드 박으러 혼자 가지 마세요.'); }
  else if (soft) t.push('몸이 약하니 와드를 먼저 박고 움직이세요.'); else t.push('원래 가던 라인이 아니라 초반은 안전하게 하세요.');
  return t;
}
/** c: 챔피언 특성, mk(key): 상대 만들기 */
function offBuild(me, lane, opp, mk, itemDb, range) {
  const role = laneRole(me.c, lane), o = { itemDb, map: 11, usesMana: me.res === '마나', role };
  const gen = recommend(me, [], Object.entries(TYPICAL).filter(([, k]) => k !== me.key).map(([, k]) => mk(k)), o);
  const boots = gen.items.find((x) => x.boots), items = gen.items.filter((x) => !x.boots).map((x) => x.id);
  return { role, boots: boots ? boots.id : null, core: items.slice(0, 3), later: items.slice(3), start: startFor(role, lane, range), runes: runesFor(role, lane), tips: tips(me.c, role, lane, range) };
}
// 특정 상대 한 명에게 좋은 아이템
function versus(me, lane, opp, itemDb) {
  const role = laneRole(me.c, lane), r = recommend(me, [], [opp], { itemDb, map: 11, usesMana: me.res === '마나', role });
  return [...r.items.filter((x) => x.situational && !x.boots), ...r.alts].slice(0, 3).map((x) => ({ id: x.id, why: WHY[x.id] }));
}
// 상대 바텀의 성격을 보고 한 줄 조언
function bottomTip(a, s) {
  const c = s && s.c, has = (t) => c && c.traits.includes(t), out = [];
  if (c) {
    if (c.role === 'tank_sup' || (has('C') && has('V'))) out.push(`${s.name}: 먼저 들어와 묶는 서폿이에요. 미니언 뒤에 서고, 묶는 스킬이 빠졌을 때 싸우세요.`);
    else if (c.role === 'ench') out.push(`${s.name}: 지켜 주는 서폿이에요. 늦어질수록 세지니 초반에 먼저 싸움을 거는 쪽이 좋아요.`);
    else if (has('P')) out.push(`${s.name}: 멀리서 때리는 서폿이에요. 회복·보호막으로 버티거나, 빠르게 들어가서 잡으세요.`);
  }
  if (a) { const r = a.c.traits; if (r.includes('V') || r.includes('B')) out.push(`${a.name}: 폭딜이 강해요. 체력이 깎였을 때 무리하지 마세요.`); else if (a.c.tip) out.push(`${a.name}: ${a.c.tip}`); }
  return out;
}
module.exports = { laneRole, offBuild, versus, bottomTip, LANE_KO, RUNES };
