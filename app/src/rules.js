const { CHAMPS } = require('./champs.js');

// 역할별 아이템 후보와 기본 점수 (번호는 라이엇 공식 아이템 번호)
const POOLS = {
  ap_burst:   { boots: 3020, items: { 6655:90, 4645:86, 3089:78, 3157:62, 3135:60, 3102:50, 4646:46, 4628:40, 6653:44, 3118:38, 3137:34, 3165:30, 8010:28 } },
  ap_dot:     { boots: 3020, items: { 2503:90, 6653:88, 3089:76, 3157:58, 3135:60, 3116:50, 3102:46, 8010:42, 4645:40, 3137:34, 3165:34 } },
  ap_sin:     { boots: 3020, items: { 4645:88, 4646:80, 3157:74, 3089:75, 3135:58, 3102:50, 3100:44, 3152:40, 3146:40, 6653:34, 3137:32, 3165:28 } },
  ap_bruiser: { boots: 3020, items: { 4633:86, 6653:78, 3157:66, 3116:56, 3089:58, 4629:44, 8010:46, 3102:44, 3135:50, 3065:34, 2504:30, 3165:34, 4645:46 } },
  ap_onhit:   { boots: 3006, items: { 3115:90, 3089:78, 3157:60, 3135:58, 4645:58, 2510:56, 6653:48, 3102:44, 3124:42, 3091:30, 3165:22 } },
  ench:       { boots: 3158, items: { 6617:88, 6616:74, 3504:74, 6620:70, 3107:62, 6621:60, 3222:50, 3190:48, 2065:44, 3109:30, 3165:22, 3102:20, 3157:22 } },
  adc_crit:   { boots: 3006, items: { 3031:88, 3032:70, 3036:66, 3072:56, 6673:52, 3094:54, 3046:50, 3085:46, 2523:44, 6676:44, 2512:40, 3033:44, 3139:30, 3026:44, 6675:36, 3156:20, 3153:8 } },
  adc_onhit:  { boots: 3006, items: { 3153:90, 3124:88, 3302:74, 6672:62, 3091:54, 3085:52, 3036:30, 3139:36, 3026:44, 3072:36, 3033:26, 6673:30 } },
  adc_spell:  { boots: 3158, items: { 3508:60, 3078:60, 3004:58, 3161:64, 3036:40, 6694:62, 3031:40, 3072:44, 3153:36, 3026:40, 3033:26, 3156:26, 6333:28, 6609:24 } },
  ad_leth:    { boots: 3158, items: { 6698:84, 3142:80, 6694:66, 3814:60, 6699:56, 6696:56, 126697:52, 6697:52, 6695:34, 3179:36, 6676:34, 3071:44, 3026:42, 3156:28, 6333:38, 6609:26, 3033:20 } },
  crit_melee: { boots: 3006, items: { 3031:88, 3153:64, 6673:60, 3036:60, 3072:58, 3046:48, 6333:44, 3026:44, 3033:42, 3053:36, 3156:26, 3091:32, 3139:26 } },
  bruiser:    { boots: 3047, items: { 3071:82, 3053:78, 6610:70, 3161:58, 6692:54, 6333:56, 2501:50, 3748:48, 3078:48, 3026:42, 3156:36, 3065:34, 6665:36, 2517:34, 6609:32, 3742:32, 3153:28, 3143:26, 4401:26, 2504:26, 3091:24, 3075:16 } },
  tank:       { boots: 3047, items: { 3068:80, 3084:74, 6664:72, 2502:62, 6665:62, 2504:54, 3083:44, 3075:48, 4401:46, 3143:46, 3110:44, 3742:46, 3065:42, 8020:36, 2525:38, 3190:32, 6662:26 } },
  tank_sup:   { boots: 3158, items: { 3190:84, 3050:66, 3109:62, 2524:60, 6665:50, 3110:48, 3075:46, 2504:46, 4401:42, 3143:42, 3742:42, 3222:32, 3107:40, 8020:42, 3068:46, 6664:44 } },
};

// 함께 살 수 없거나 효과가 겹치는 아이템 묶음
const GROUPS = [
  [3053,3156,6673,2525], [3078,3100,3508,6662,2510], [3074,3748,6698,6631], [3003,3004,3119,3070],
  [3102,3814], [3036,3033,6694], [3135,3137], [3068,6664], [3165,3033,6609,3075], [3139,3140], [6697,126697], [2503,6655],
];
// 완성되면 이름이 바뀌는 아이템
const UPGRADE = { 3040:3003, 3042:3004, 3121:3119 };

const WHY = {
  3157:'2.5초 무적으로 폭딜을 흘려요', 3102:'스킬 하나를 막아줘요', 3165:'상대 회복을 40% 줄여요', 3033:'상대 회복을 40% 줄여요', 6609:'상대 회복을 40% 줄여요', 3075:'평타 친 상대의 회복을 줄여요',
  3135:'마법 저항력을 40% 무시해요', 3137:'마법 저항력을 30% 무시해요', 3036:'방어구를 35% 무시해요', 6694:'방어구를 35% 무시하고 느려지게 해요', 6653:'최대 체력에 비례해 태워요', 2503:'지속 피해와 주문력을 줘요',
  3089:'총 주문력을 30% 올려요', 4645:'체력 낮은 적을 더 아프게 때려요', 6655:'스킬 폭딜이 강해져요', 4646:'순간 폭딜을 더해줘요', 3116:'스킬 맞은 적을 느리게 해요', 8010:'때릴수록 마법 저항력을 깎아요', 4628:'멀리서 맞히면 위치가 보여요', 3118:'궁 피해와 쿨타임이 좋아져요',
  4633:'오래 싸울수록 세지고 회복해요', 4629:'체력과 이동 속도를 줘요', 3152:'돌진기가 하나 더 생겨요', 3146:'피해를 준 만큼 회복해요', 3100:'스킬 뒤 평타가 강해져요', 3115:'평타에 마법 피해를 더해요', 2510:'스킬 뒤 평타와 회복이 좋아져요',
  6617:'회복·보호막이 다른 아군에게도 가요', 6616:'아군 주문력과 스킬 가속을 올려요', 3504:'아군 공격 속도를 올려요', 6620:'때려서 모은 힘으로 아군을 회복해요', 3107:'넓은 범위를 회복해요', 6621:'회복·보호막 효과를 크게 올려요', 3222:'아군에게 걸린 CC를 풀어요', 3190:'아군 전체에 보호막을 줘요', 2065:'아군 이동 속도를 올려요', 3109:'아군 피해를 대신 받아요',
  3050:'궁 쓸 때 주변 적을 느리게 해요', 2524:'CC를 걸면 아군이 빨라져요', 3031:'치명타 피해가 크게 올라요', 3032:'공격 속도와 치명타를 줘요', 3072:'회복하고 보호막이 생겨요', 6673:'체력이 낮아지면 보호막이 생겨요', 3094:'사거리가 늘어나요', 3046:'공격 속도와 이동 속도를 줘요', 3085:'여러 명을 같이 때려요', 2523:'멀리서 때릴수록 아파요', 6676:'체력 낮은 적을 처형해요', 2512:'궁 뒤 평타가 강해져요', 6675:'평타로 쿨타임을 줄여요', 3139:'걸린 CC를 풀어요', 3026:'죽어도 한 번 되살아나요', 3153:'현재 체력에 비례해 아파요', 3124:'평타 효과가 강해져요', 3302:'방어와 관통을 같이 줘요', 6672:'세 번째 평타가 아파요', 3091:'마법 저항력과 강인함을 줘요', 3156:'마법 폭딜을 막는 보호막이 생겨요',
  3508:'스킬 뒤 평타와 마나를 챙겨요', 3078:'스킬 뒤 평타가 아주 강해요', 3004:'마나만큼 공격력이 올라요', 3003:'마나만큼 주문력이 올라요', 3161:'스킬 피해와 가속이 좋아요', 6698:'주변까지 강하게 때려요', 3142:'빠르게 붙거나 도망가요', 3814:'스킬 하나를 막아줘요', 6699:'스킬 뒤 추가 피해를 줘요', 6696:'처치하면 궁이 빨리 돌아와요', 126697:'처치하면 공격력이 올라요', 6697:'처치하면 공격력이 올라요', 6695:'상대 보호막을 줄여요', 3179:'숨었다 때리면 아파요', 3071:'때릴수록 방어력을 깎아요', 6333:'받는 피해를 나눠서 받아요',
  3053:'체력이 낮아지면 큰 보호막이 생겨요', 6610:'첫 평타가 강하고 회복해요', 6692:'콤보 뒤 보호막이 생겨요', 2501:'체력만큼 공격력이 올라요', 3748:'뒤쪽 적까지 때려요', 3074:'주변을 때리며 회복해요', 6631:'주변을 때리고 느리게 해요', 2517:'모든 피해로 회복해요', 3065:'받는 회복·보호막이 커져요', 6665:'오래 싸우면 더 단단해져요', 3742:'이동 속도가 빨라요', 3143:'치명타 피해를 줄여줘요', 4401:'마법 피해를 맞을수록 단단해져요', 2504:'마법 피해를 막는 보호막이 생겨요', 3068:'주변 적을 계속 태워요', 6664:'마법 방어와 주변 피해를 줘요', 3084:'최대 체력이 계속 늘어요', 2502:'주변 적에게서 체력을 뺏어요', 3083:'안 싸울 때 빠르게 회복해요', 3110:'주변 적 공격 속도를 낮춰요', 8020:'주변 적이 받는 마법 피해를 늘려요', 2525:'체력이 낮아지면 버텨줘요', 6662:'주변 적을 느리게 해요',
  3020:'마법 관통력을 줘요', 3006:'공격 속도를 줘요', 3047:'평타 피해를 10% 줄여요', 3111:'CC 시간을 줄여요', 3158:'스킬이 빨리 돌아와요',
};

const has = (c, t) => c.traits.includes(t);
const names = (l) => l.map((e) => e.name).join(', ');

function lookup(rawName, key) {
  const k = String(key || '').toLowerCase();
  if (CHAMPS[k]) return CHAMPS[k];
  const m = String(rawName || '').match(/displayname_([A-Za-z0-9]+)/i);
  return (m && CHAMPS[m[1].toLowerCase()]) || null;
}
// 모르는 새 챔피언은 라이엇이 붙인 분류로 대강 판단
function guess(info) {
  const t = (info && info.tags) || [];
  const role = t[0] === 'Marksman' ? 'adc_crit' : t[0] === 'Mage' ? 'ap_burst' : t[0] === 'Tank' ? 'tank' : t[0] === 'Support' ? 'ench' : t[0] === 'Assassin' ? 'ad_leth' : 'bruiser';
  return { key: info ? info.key : '', role, dmg: /^ap|ench|tank/.test(role) ? 'M' : 'P', core: [], tip: '', guessed: true,
    traits: t[0] === 'Tank' ? ['T'] : t[0] === 'Assassin' ? ['B', 'V'] : t[0] === 'Marksman' ? ['A'] : [] };
}

function styles(c) {
  if (c.role === 'ench') return [['ench', '서포트형'], ['ap_burst', '공격형']];
  if (['Seraphine', 'Morgana'].includes(c.key)) return [[c.role, '공격형'], ['ench', '서포트형']];
  return [];
}

function threat(e) { // 잘 큰 상대일수록 크게 반영 (점수판에 보이는 킬/데스만 사용)
  return Math.max(0.7, Math.min(1.7, 1 + ((e.kills || 0) - (e.deaths || 0)) * 0.07));
}

function analyze(enemies, itemDb) {
  const g = (t) => enemies.filter((e) => has(e.c, t));
  let m = 0, p = 0;
  for (const e of enemies) {
    const base = ({ ench: 0.4, tank_sup: 0.45, tank: 0.65 })[e.c.role] || 1;
    const w = base * threat(e);
    if (e.c.dmg === 'M') m += w; else if (e.c.dmg === 'P') p += w; else { m += w / 2; p += w / 2; }
  }
  const tagCount = (tag) => enemies.filter((e) => (e.items || []).some((i) => itemDb[i.id] && itemDb[i.id].gold > 1300 && itemDb[i.id].tags.includes(tag)));
  const tot = m + p || 1;
  const fed = enemies.filter((e) => (e.kills || 0) >= 5 && (e.kills || 0) - (e.deaths || 0) >= 3).sort((a, b) => threat(b) - threat(a))[0] || null;
  return {
    ap: Math.round((m / tot) * 100), tanks: g('T'), dive: enemies.filter((e) => has(e.c, 'B') && has(e.c, 'V')), burstM: enemies.filter((e) => has(e.c, 'B') && e.c.dmg === 'M'),
    healers: enemies.filter((e) => has(e.c, 'H')), healScore: g('H').length * 2 + g('h').length, cc: g('C').filter((e) => e.c.role !== 'ap_dot' || has(e.c, 'B')), poke: g('P'), shields: g('S'), autos: g('A'),
    mrBuyers: tagCount('SpellBlock').length ? tagCount('SpellBlock') : [], arBuyers: tagCount('Armor'), fed,
  };
}

function bonuses(a, allies, me) {
  const B = {}; // id -> [{v, why}]
  const add = (ids, v, why) => { if (v > 0) for (const i of ids) (B[i] = B[i] || []).push({ v, why }); };
  const ad = 100 - a.ap;
  const isFront = /tank|bruiser|crit_melee/.test(me.role);
  if (a.dive.length) {
    const n = a.dive.length >= 2 ? 1 : 0.55, w = `파고드는 상대: ${names(a.dive)}`;
    const phys = a.dive.some((e) => e.c.dmg !== 'M');
    add([3157], (phys ? 28 : 22) * n, w); add([6673, 3026], 22 * n, w); add([3190], 16 * n, w); add([3814], 12 * n, w); add([3053, 3109, 3222], 8 * n, w);
    if (!phys || a.dive.filter((e) => e.c.dmg === 'M').length >= 2) add([3102], 14 * n, w);
  }
  if (a.burstM.length) { const n = a.burstM.length >= 2 ? 1 : 0.5, w = `마법 폭딜: ${names(a.burstM)}`; add([3102], 16 * n, w); add([3156], 24 * n, w); add([2504], 14 * n, w); }
  if (a.ap >= 55) { const n = Math.min(1.4, (a.ap - 45) / 20), w = `상대 피해의 ${a.ap}%가 마법`; add([3102], 12 * n, w); add([3156], 20 * n, w); add([4401, 2504], 28 * n, w); add([6664, 3091], 20 * n, w); add([3065], 16 * n, w); add([8020], 14 * n, w); add([3139], 10 * n, w); }
  if (ad >= 60) { const n = Math.min(1.4, (ad - 50) / 20), w = `상대 피해의 ${ad}%가 물리`; add([3157], 14 * n, w); add([3143, 2502], 18 * n, w); add([6333], 24 * n, w); add([3742, 3068], 14 * n, w); add([3110], 12 * n, w); add([3026], 8 * n, w); }
  if (a.autos.length >= 2) { const w = `평타 위주 상대: ${names(a.autos)}`; add([3110], 20, w); add([3143], 14, w); add([3075], 18, w); }
  if (a.tanks.length >= 2) { const w = `단단한 상대: ${names(a.tanks)}`, n = Math.min(1.35, a.tanks.length / 2); add([6653], 22 * n, w); add([3135], 26 * n, w); add([3137], 20 * n, w); add([8010], 18 * n, w); add([3036], 26 * n, w); add([3153], 24 * n, w); add([6694], 20 * n, w); add([3071, 3302], 14 * n, w); }
  else if (a.tanks.length === 0) { const w = '단단한 상대가 없어요'; add([4645], 10, w); add([6655, 3089], 5, w); add([126697, 6697, 6676], 10, w); }
  if (a.healScore >= 2) { const n = a.healScore >= 4 ? 1 : a.healScore === 3 ? 0.7 : 0.45, w = `회복이 큰 상대: ${names(a.healers.length ? a.healers : [])}`; if (a.healers.length) { add([3165], 42 * n, w); add([6609], 40 * n, w); add([3033], 38 * n, w); add([3075], 32 * n, w); } }
  if (a.cc.length >= 3) { const w = `CC가 많은 상대: ${names(a.cc)}`; add([3139], 24, w); add([3222], 26, w); add([3102, 3814], 8, w); if (isFront) add([3091, 2517], 12, w); }
  if (a.poke.length >= 3) { const w = `멀리서 때리는 상대: ${names(a.poke)}`; add([3190, 3107], 10, w); add([3102], 6, w); add([3083], 12, w); }
  if (a.shields.length >= 2) add([6695], 36, `보호막 주는 상대: ${names(a.shields)}`);
  if (a.mrBuyers.length >= 2) { const w = `마법 저항 아이템을 산 상대: ${names(a.mrBuyers)}`; add([3135], 22, w); add([3137, 8010], 14, w); }
  if (a.arBuyers.length >= 2) { const w = `방어력 아이템을 산 상대: ${names(a.arBuyers)}`; add([3036, 6694], 22, w); add([3033], 12, w); add([3071], 12, w); }
  const aa = allies.filter((x) => has(x.c, 'A')), ap = allies.filter((x) => /^ap/.test(x.c.role));
  if (me.role === 'ench' || me.role === 'tank_sup') {
    if (aa.length >= 2) add([3504], 20, `평타 치는 우리 팀: ${names(aa)}`); else if (aa.length === 1) add([3504], 8, `평타 치는 우리 팀: ${names(aa)}`);
    if (ap.length >= 2) add([6616], 20, `마법 쓰는 우리 팀: ${names(ap)}`);
    const front = allies.filter((x) => /bruiser|tank|crit_melee/.test(x.c.role)); if (front.length >= 2) add([3107, 3109], 10, `앞에서 싸우는 우리 팀: ${names(front)}`);
  }
  return B;
}

function pickBoots(a, pool, me, ok) {
  if (me.key === 'Cassiopeia') return null;
  const ad = 100 - a.ap; let id = pool.boots, why = '';
  const front = /bruiser|tank|crit_melee/.test(me.role);
  if (a.cc.length >= 4 || (front && a.cc.length >= 3) || (front && a.ap >= 58)) { id = 3111; why = a.ap >= 58 && a.cc.length < 3 ? `상대 피해의 ${a.ap}%가 마법` : `CC가 많은 상대: ${names(a.cc)}`; }
  else if (front && me.role !== 'crit_melee' && (ad >= 55 || a.autos.length >= 2)) { id = 3047; why = a.autos.length >= 2 ? `평타 위주 상대: ${names(a.autos)}` : `상대 피해의 ${ad}%가 물리`; }
  if (!ok(id)) id = ok(pool.boots) ? pool.boots : null;
  return id ? { id, why: why || WHY[id] || '' , situational: !!why } : null;
}

/** me/allies/enemies: {name,c,kills,deaths,items:[{id}]}, opt:{itemDb,map,style,usesMana} */
function recommend(me, allies, enemies, opt) {
  const { itemDb, map } = opt;
  const st = styles(me.c);
  const styleRole = st.some((s) => s[0] === opt.style) ? opt.style : me.c.role;
  const role = opt.role ? opt.role : styleRole === 'tank_sup' && map === 12 && me.c.role === 'tank_sup' ? 'tank_sup' : styleRole;
  const self = { ...me.c, role };
  const core = role === me.c.role ? me.c.core : role === 'ap_burst' ? [6655, 4645] : role === 'ap_dot' ? [2503, 6653] : role === 'ench' ? [6617] : [];
  const ok = (id) => itemDb[id] && itemDb[id].buy && itemDb[id].maps.includes(map);
  const pool = POOLS[role];
  const a = enemies.length ? analyze(enemies, itemDb) : { ap: 50, tanks: [0], dive: [], burstM: [], healers: [], healScore: 0, cc: [], poke: [], shields: [], autos: [], mrBuyers: [], arBuyers: [], fed: null };
  const B = bonuses(a, allies, self);
  const score = {};
  for (const [id, s] of Object.entries(pool.items)) score[id] = s;
  core.forEach((id, i) => { score[id] = Math.max(score[id] || 0, 96 - i * 6); });
  if (role === 'tank_sup' && map === 12) for (const [id, s] of Object.entries(POOLS.tank.items)) score[id] = Math.max(score[id] || 0, s - 8);
  const list = Object.keys(score).map(Number).filter(ok).filter((id) => !(opt.usesMana === false && itemDb[id].tags.includes('Mana'))).map((id) => {
    const bs = (B[id] || []).slice().sort((x, y) => y.v - x.v);
    // 같은 아이템에 이유가 겹치면 두 번째부터는 절반만 반영
    const bonus = bs.reduce((t, b, i) => t + b.v / (i + 1), 0);
    return { id, s: score[id] + bonus, bonus, why: bs[0] && bs[0].v >= 5 ? bs[0].why : '', core: core.includes(id) };
  }).sort((x, y) => y.s - x.s);

  const owned = new Set(me.items.map((i) => UPGRADE[i.id] || i.id));
  const conflict = (id, chosen) => GROUPS.some((g) => g.includes(id) && chosen.some((c) => c !== id && g.includes(c)));
  const max = me.c.key === 'Cassiopeia' ? 6 : 5;
  const chosen = [];
  const entry = (id) => list.find((x) => x.id === id) || { id, s: 0, why: '', bonus: 0 };
  // 이미 산 완성 아이템은 그대로 두고 남은 자리만 채움
  for (const i of me.items) {
    const id = UPGRADE[i.id] || i.id;
    const it = itemDb[id];
    if (it && it.final && !it.tags.includes('Boots') && it.gold >= 2000 && chosen.length < max && !chosen.some((c) => c.id === id)) chosen.push({ ...entry(id), owned: true });
  }
  const want = [];
  if (core[0] && ok(core[0]) && list.some((x) => x.id === core[0])) want.push(core[0]);
  for (const x of list) if (!want.includes(x.id)) want.push(x.id);
  for (const id of want) {
    if (chosen.length >= max) break;
    const ids = chosen.map((c) => c.id);
    if (ids.includes(id) || conflict(id, ids)) continue;
    chosen.push(entry(id));
  }
  // 관통·증폭·해제 아이템은 공격 아이템 2개가 나온 뒤가 효율적이라 세 번째보다 앞에 오지 않게
  const LATE = [3135, 3137, 3036, 3033, 6694, 3089, 3139];
  for (let i = 0; i < Math.min(2, chosen.length); i++) {
    if (chosen[i].owned || !LATE.includes(chosen[i].id)) continue;
    const j = chosen.findIndex((c, k) => k > i && !c.owned && !LATE.includes(c.id));
    if (j > 0) { const [x] = chosen.splice(j, 1); chosen.splice(i, 0, x); }
  }
  const ids = chosen.map((c) => c.id);
  const alts = list.filter((x) => !ids.includes(x.id) && x.why && x.bonus >= 8).slice(0, 3);
  const bootsOwned = me.items.find((i) => itemDb[i.id] && itemDb[i.id].tags.includes('Boots') && itemDb[i.id].gold >= 900);
  const boots = bootsOwned ? { id: bootsOwned.id, why: '', owned: true } : pickBoots(a, pool, self, ok);
  const out = chosen.map((c) => ({ id: c.id, why: c.why || WHY[c.id] || '', effect: WHY[c.id] || '', situational: !!c.why, owned: !!c.owned }));
  if (boots) out.splice(1, 0, { id: boots.id, why: boots.why || WHY[boots.id] || '', effect: WHY[boots.id] || '', boots: true, situational: !!boots.situational, owned: !!boots.owned });
  const next = out.find((o) => !o.owned); if (next) next.next = true;
  return {
    items: out, alts: alts.map((x) => ({ id: x.id, why: x.why, effect: WHY[x.id] || '' })),
    summary: { ap: a.ap, tanks: a.tanks.length, heal: a.healers.length, cc: a.cc.length, dive: a.dive.length, fed: a.fed ? a.fed.name : null },
    styles: st.map(([id, label]) => ({ id, label, on: id === role })),
  };
}
module.exports = { recommend, lookup, guess, POOLS, WHY, GROUPS, styles };
