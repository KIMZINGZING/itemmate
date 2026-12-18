// 라이엇 공식 정적 데이터(Data Dragon)를 작게 추려 쓰는 부분
function slimItems(json) {
  const out = {};
  for (const [id, v] of Object.entries(json.data)) {
    if (!/^\d{4}$|^126697$/.test(id)) continue;
    out[id] = { name: v.name, gold: v.gold.total, buy: !!v.gold.purchasable && v.inStore !== false, tags: v.tags || [], final: !(v.into && v.into.length) || (v.tags || []).includes('Boots'),
      maps: Object.keys(v.maps || {}).filter((m) => v.maps[m]).map(Number) };
  }
  return out;
}
function slimChamps(json) {
  const out = {};
  for (const v of Object.values(json.data)) out[v.id] = { key: v.id, num: +v.key, name: v.name, tags: v.tags, res: v.partype };
  return out;
}
module.exports = { slimItems, slimChamps };
