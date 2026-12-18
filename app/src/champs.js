// key|역할|피해(P물리 M마법 X혼합)|특성|핵심 아이템(앞 순서)|상대할 때 한 줄
// 특성: T탱커 B암살/폭딜 V돌진 H큰회복 h회복 S보호막 C강한CC P장거리견제 A평타딜러
const RAW = `
Aatrox|bruiser|P|H V C|6692,6610|Q 끝부분이 아파요. 안쪽이나 옆으로 피하기
Ahri|ap_burst|M|B C P|6655,4645|매혹(E)만 피하면 폭딜이 크게 줄어요
Akali|ap_sin|M|B V|4646,4645|장막 안에 있으면 무리해서 쫓지 않기
Akshan|adc_crit|P|A P|6676,3031|투명으로 돌아와 아군을 부활시켜요. 먼저 잡기
Alistar|tank_sup|M|T V C||점멸 + 띄우기 조심. 궁 켜면 잘 안 죽어요
Ambessa|bruiser|P|V B h|6692,3071|스킬마다 돌진해요. 돌진이 끝난 뒤 반격
Amumu|tank|M|T V C|3068,6653|뭉쳐 있으면 궁에 다 묶여요. 흩어지기
Anivia|ap_dot|M|P C|2503,6653|알 상태일 때 꼭 마무리하기
Annie|ap_burst|M|B C|6655,4645|스킬 4번 쓰면 다음은 기절. 궁 거리 조심
Aphelios|adc_crit|P|A P|3032,3031|이동기가 없어요. 거리 좁히면 유리
Ashe|adc_crit|P|A P C|3032,3031|멀리서 오는 궁 기절 화살 조심
AurelionSol|ap_dot|M|P C|2503,6653|길어질수록 세져요. 초반에 몰아붙이기
Aurora|ap_burst|M|B P|6655,4645|궁 영역에 갇히면 빠져나오기 어려워요
Azir|ap_onhit|M|P C|3115,6653|궁으로 밀어내요. 모래 병사 근처 피하기
Bard|ench|M|C|3118,6616|궁에 맞으면 잠시 멈춰요. 뒤이은 공격 조심
Belveth|bruiser|P|A V h|3153,3124|오래 싸우면 세져요. CC로 끊기
Blitzcrank|tank_sup|M|T C||그랩(Q) 조심. 미니언 뒤에 서기
Brand|ap_dot|M|P B C|2503,6653|뭉치면 궁이 튕겨요. 아군과 거리 두기
Braum|tank_sup|M|T C S||방패로 투사체를 막아요. 옆에서 공격
Briar|bruiser|P|V H A|3153,3071|광분하면 앞만 보고 달려들어요. CC 아껴두기
Caitlyn|adc_crit|P|A P|3031,6676|덫 밟으면 크게 아파요. 바닥 확인
Camille|bruiser|P|V B C|3078,6610|궁에 걸리면 못 도망가요. 벽에서 떨어지기
Cassiopeia|ap_dot|M|P C|6653,3003|궁 쓸 때 등 돌리면 기절 대신 둔화만 걸려요
Chogath|tank|M|T C|3084,6664|체력 낮으면 궁(포식)에 고정 피해로 죽어요
Corki|adc_crit|P|P B|3078,3031|로켓(R)을 멀리서 쏴요. 미니언 뒤에 서기
Darius|bruiser|P|T h|3078,3053|출혈 5번 쌓이기 전에 빠지기
Diana|ap_bruiser|M|V B C|3100,3115|뭉쳐 있으면 궁에 끌려가요. 흩어지기
DrMundo|tank|X|T H|3084,3065|회복이 많아요. 치유 감소 아이템이 좋아요
Draven|adc_crit|P|A B|3072,3031|도끼 떨어지는 곳을 노리기. 초반이 강해요
Ekko|ap_sin|M|B V C|3100,4645|바닥에 큰 원이 보이면 바로 나오기
Elise|ap_sin|M|B C|4645,4646|고치(E)에 맞으면 기절. 미니언 뒤에 서기
Evelynn|ap_sin|M|B V|3100,4645|하트 표시가 뜨면 곧 매혹돼요. 뒤로 빠지기
Ezreal|adc_spell|P|P|3078,3004|Q는 미니언에 막혀요
Fiddlesticks|ap_dot|M|C H|6653,3157|안 보이는 곳에서 궁 쓰고 나와요. 수풀 조심
Fiora|bruiser|P|H B|3078,3074|응수(W)에 CC를 쓰면 오히려 내가 기절해요
Fizz|ap_sin|M|B V|3100,4645|궁 상어가 붙으면 아군과 떨어지기
Galio|tank|M|T C V|6664,6665|도발 + 궁으로 들어와요. AP면 특히 조심
Gangplank|crit_melee|P|B P|3078,3508|술통 근처에 서지 않기
Garen|bruiser|P|T V|6631,3053|체력 낮을수록 궁이 아파요. 체력 관리
Gnar|bruiser|P|T C|3078,3071|분노가 차면 변신해요. 벽 근처 피하기
Gragas|tank|M|T V C B|6664,6665|배치기로 들어와 궁으로 밀어요
Graves|adc_crit|P|B|6676,3031|가까울수록 아파요. 거리 두기
Gwen|ap_onhit|M|h|2510,3115|안개(W) 밖에서 쏘면 안 맞아요
Hecarim|bruiser|P|V C H|3078,3071|궁 공포로 들어와요. 뒤로 물러날 자리 남기기
Heimerdinger|ap_dot|M|P C|2503,6653|포탑부터 부수고 싸우기
Hwei|ap_burst|M|P C|2503,6655|멀리서 긁어요. 계속 움직이기
Illaoi|bruiser|P|T H|3071,3053|촉수 근처에서 싸우지 않기. 궁이면 빠지기
Irelia|bruiser|P|V A h|3153,3078|표식이 있으면 바로 돌진해 와요
Ivern|ench|M|S C|6617,3504|보호막이 많아요. 데이지부터 피하기
Janna|ench|M|S C|6617,3504|회오리와 궁으로 진입을 끊어요
JarvanIV|bruiser|P|T V C|6692,3071|깃발 + 돌진 띄우기 조심. 궁에 갇히지 않기
Jax|bruiser|X|V A C|3078,3153|반격(E) 중엔 평타가 안 들어가요
Jayce|ad_leth|P|P B|3004,6698|문을 통과한 포격이 아파요
Jhin|adc_crit|P|P C|6676,3031|네 번째 탄이 아파요. 연꽃 덫 조심
Jinx|adc_crit|P|A P|3032,3031|처치 관여하면 빨라져요. 먼저 잡기
KSante|tank|P|T V C|3068,6665|궁 쓰면 방어가 낮아져요. 그때 공격
Kaisa|adc_onhit|X|A B V|6672,3124|표식이 쌓이면 궁으로 날아와요
Kalista|adc_onhit|P|A|3153,3124|창이 쌓인 채 빠지면 한번에 터져요
Karma|ench|M|S P|6617,6616|강화 Q가 아파요. 미니언 뒤에 서기
Karthus|ap_dot|M|P|2503,6653|죽어도 스킬을 써요. 체력 낮으면 궁 조심
Kassadin|ap_sin|M|B V|3003,4645|궁을 연속으로 쓸수록 아파져요
Katarina|ap_sin|M|B V|3146,4646|궁 돌 때 쓸 CC를 꼭 아껴두기
Kayle|ap_onhit|X|A h|3115,3124|궁은 무적이에요. 초반에 약해요
Kayn|ad_leth|P|B V h|6698,6692|벽을 타고 들어와요. 벽 근처 조심
Kennen|ap_burst|M|V C B|3152,3157|궁 켜고 들어오면 흩어지기
Khazix|ad_leth|P|B V|6698,3142|혼자 있으면 훨씬 아파요. 아군 옆에 서기
Kindred|adc_crit|P|A h|6672,3031|궁 안에선 아무도 안 죽어요. 끝날 때 마무리
Kled|bruiser|P|V T|3071,3748|말에서 내려도 다시 탈 수 있어요
KogMaw|adc_onhit|X|A P|3153,3124|최대 체력 비례 피해예요. 이동기가 없어요
Leblanc|ap_burst|M|B V C|6655,4645|사슬(E)에 묶이면 터져요. 분신 조심
LeeSin|bruiser|P|V B C|6692,3071|Q 맞으면 바로 날아와요. 궁에 날아가기 조심
Leona|tank_sup|M|T V C||E로 들어와 기절시켜요. 궁 범위 조심
Lillia|ap_dot|M|P C|6653,2503|스킬 맞은 뒤 궁이면 잠들어요
Lissandra|ap_burst|M|C V B|6655,3157|묶고 터뜨려요. 뭉쳐 있지 않기
Locke|ap_sin|M|B V A|3100,4645|체력 낮으면 궁에 처형될 수 있어요
Lucian|adc_crit|P|A B|3508,3031|돌진 뒤 두 발씩 쏴요. 짧은 교전 피하기
Lulu|ench|M|S C|6617,3504|변이(W)에 걸리면 아무것도 못 해요
Lux|ap_burst|M|P C B|6655,4645|속박(Q) 맞으면 궁까지 이어져요
Malphite|tank|M|T V C|3068,6664|궁은 순식간이에요. 뭉쳐 있지 않기
Malzahar|ap_dot|M|C P|2503,6653|궁 제압은 끊어야 풀려요. 보호막 먼저 벗기기
Maokai|tank|M|T C V|3068,6664|묘목 있는 수풀 조심. 궁은 넓게 와요
MasterYi|bruiser|P|A V h|3153,3124|CC를 아껴뒀다 들어올 때 쓰기
Mel|ap_burst|M|P C B|6655,4645|W가 투사체를 반사해요. 빠진 뒤 큰 스킬 쓰기
Milio|ench|M|S h C|6617,3504|궁이 아군 CC를 풀어줘요
MissFortune|adc_crit|P|P A|6676,3031|궁 쓸 때 CC로 끊거나 옆으로 빠지기
MonkeyKing|bruiser|P|V C T|3078,3071|분신에 속지 않기. 궁에 띄워져요
Mordekaiser|ap_bruiser|M|T H|4633,6653|궁에 끌려가면 1대1이에요
Morgana|ap_dot|M|C P S|2503,6653|속박(Q)이 아주 길어요. 미니언 뒤에 서기
Naafiri|ad_leth|P|B V|6698,3142|멀리서 돌진해요. 개들도 피해를 줘요
Nami|ench|M|H C|6616,6617|물방울(Q) 맞으면 기절해요
Nasus|bruiser|P|T h|3078,3053|길어질수록 세져요. 궁이면 거리 두기
Nautilus|tank_sup|M|T V C||그랩 조심. 궁은 따라와서 띄워요
Neeko|ap_burst|M|B C|6655,4645|아군으로 변신해요. 궁 기절 범위 조심
Nidalee|ap_sin|M|P B h|4645,4646|창은 멀리서 맞을수록 아파요
Nilah|crit_melee|P|V A h|3072,3031|W 중엔 평타를 피해요. 스킬로 공격
Nocturne|bruiser|P|V B|3078,3071|궁이면 시야가 꺼지고 날아와요. 뭉치기
Nunu|tank|M|T C h|3068,6664|궁은 CC로 끊을 수 있어요
Olaf|bruiser|P|T H A|3071,3053|궁 중엔 CC가 안 통해요. 거리 벌리기
Orianna|ap_burst|M|P C S|6655,4645|공 위치를 보기. 공 근처에서 궁이 터져요
Ornn|tank|M|T C|3068,6664|양 궁은 두 번 와요. 벽 근처 조심
Pantheon|ad_leth|P|B V C|6692,3142|방패 방향에선 피해를 막아요
Poppy|tank|P|T C|3068,6665|W가 돌진을 막아요. 벽에 밀리면 기절
Pyke|ad_leth|P|B C V|6698,3142|체력 낮으면 궁에 처형돼요
Qiyana|ad_leth|P|B V C|6698,3142|벽 근처에서 궁 맞으면 크게 아파요
Quinn|adc_crit|P|B P|3142,3031|실명에 걸리면 평타가 빗나가요
Rakan|tank_sup|M|V C S||빠르게 들어와 매혹하고 띄워요
Rammus|tank|M|T V C|3075,6664|평타로 때리면 나도 아파요
RekSai|bruiser|P|V B C|6692,3071|땅속에서 나오며 띄워요
Rell|tank_sup|M|T V C||뭉쳐 있으면 궁에 끌려가요
Renata|ench|M|C S|6617,3504|궁 맞으면 아군끼리 때려요. 궁 피하기
Renekton|bruiser|P|V C h|6692,3071|분노가 차면 기절이 길어져요
Rengar|ad_leth|P|B V|6698,3142|수풀에서 뛰어나와요. 수풀 떨어지기
Riven|bruiser|P|V B C|6692,3071|Q 세 번째에 띄워요
Rumble|ap_dot|M|P T|6653,3157|궁 장판 위에 서 있지 않기
Ryze|ap_dot|M|B C|3003,2503|가까이서 묶고 때려요. 거리 두기
Samira|adc_crit|P|B V h|3072,3031|궁을 CC로 끊기. W는 투사체를 막아요
Sejuani|tank|M|T V C|3068,6664|궁 얼음 투척 조심
Senna|adc_crit|P|P H S|3142,3036|영혼이 쌓일수록 멀리서 때려요
Seraphine|ap_dot|M|P C S h|2503,6653|일렬로 서면 궁에 다 걸려요
Sett|bruiser|P|T V C S|6631,3053|주먹(W) 가운데는 고정 피해예요. 옆으로 피하기
Shaco|ad_leth|X|B|6698,3142|상자 밟으면 공포. 분신 조심
Shen|tank|X|T S C|3084,3068|궁으로 아군을 살리고 순간이동해요
Shyvana|bruiser|X|T V|3078,3053|용으로 변해 날아와요. 일렬로 서지 않기
Singed|tank|M|T C|6653,3116|쫓아가면 독에 당해요. 따라가지 않기
Sion|tank|P|T C|3084,3068|죽어도 잠깐 살아나 때려요. 피하기
Sivir|adc_crit|P|A P|3508,3031|E가 스킬 하나를 막아요. 작은 스킬 먼저
Skarner|tank|P|T C V|3084,3068|궁에 최대 3명까지 끌려가요. 흩어지기
Smolder|adc_spell|X|P|3508,3004|중첩이 쌓일수록 세져요. 초반에 잡기
Sona|ench|M|H S C|6617,3504|궁 기절이 일직선이에요. 흩어지기
Soraka|ench|M|H C|6617,3107|회복이 핵심이에요. 먼저 잡기
Swain|ap_dot|M|T H C|6653,4633|궁 중엔 회복해요. 치유 감소가 좋아요
Sylas|ap_bruiser|M|V H B|3152,3100|내 궁을 훔쳐 써요
Syndra|ap_burst|M|P B C|6655,4645|궁은 한 명에게 큰 피해. E 기절 조심
TahmKench|tank|M|T S C|3084,6664|체력이 낮아도 보호막으로 버텨요
Taliyah|ap_burst|M|P C|2503,6655|바닥 돌 위에서 돌진하면 아파요
Talon|ad_leth|P|B V|6698,3142|W가 나갔다 돌아와요. 두 번 피하기
Taric|tank_sup|M|T H C S||궁은 잠시 뒤 전원 무적. 그동안 빠지기
Teemo|ap_dot|M|P A|6653,2503|실명이면 평타가 빗나가요. 버섯 조심
Thresh|tank_sup|M|T C||랜턴으로 아군을 구해요. 그랩 조심
Tristana|adc_crit|P|A B V|3032,3031|폭탄이 붙으면 뒤로 빠지기
Trundle|bruiser|P|T H|3078,3053|궁이 탱커 능력치를 뺏어요
Tryndamere|crit_melee|P|V A|3031,3046|궁 5초는 안 죽어요. 버티고 마무리
TwistedFate|ap_burst|M|P C|3100,4645|노란 카드면 기절. 거리 벌리기
Twitch|adc_onhit|P|A B|3153,3124|투명으로 다가와요. 궁이면 뭉치지 않기
Udyr|bruiser|X|T V H|3068,3078|빠르게 붙어 기절시켜요
Urgot|bruiser|P|T P|3071,3053|체력 낮으면 궁에 끌려가 처형돼요
Varus|adc_onhit|X|P A C|3153,3124|궁 속박이 주변으로 번져요
Vayne|adc_onhit|P|A V|3153,3124|벽에 밀리면 기절. 벽에서 떨어지기
Veigar|ap_burst|M|B P C|6655,4645|감옥(E) 벽에 닿으면 기절. 가만히 있기
Velkoz|ap_dot|M|P B C|2503,6655|궁은 길고 고정 피해예요. 옆으로 피하기
Vex|ap_burst|M|B C P|6655,4645|돌진하면 공포에 걸리기 쉬워요
Vi|bruiser|P|V C B|6692,3071|궁은 못 피해요. 옆 아군도 밀려나요
Viego|bruiser|P|V A h|3153,3078|죽은 아군으로 변신해 회복해요
Viktor|ap_burst|M|P B C|6655,4645|중력장 안에 오래 있으면 기절해요
Vladimir|ap_bruiser|M|H B|4645,4633|웅덩이(W) 중엔 못 맞혀요. 회복 감소가 좋아요
Volibear|bruiser|X|T V H C|6664,3053|두 번째 물기 때 크게 회복해요
Warwick|bruiser|X|V H C|3153,6631|체력 낮으면 빨라져서 쫓아와요
Xayah|adc_crit|P|A C|3508,3031|바닥 깃털을 지나지 않기. 궁은 무적
Xerath|ap_burst|M|P C|6655,4645|아주 멀리서 쏴요. 계속 움직이기
XinZhao|bruiser|P|V C T|6692,3071|궁 안에선 멀리서 쏴도 안 맞아요
Yasuo|crit_melee|P|V A C|3153,3031|바람 장막이 투사체를 막아요
Yone|crit_melee|X|V A C|3153,3031|E가 끝나면 원래 자리로 돌아가요
Yorick|bruiser|P|T h|3078,3071|벽에 갇히면 기본 공격으로 부수기
Yunara|adc_crit|X|A P|3032,3031|궁 중엔 돌진도 해요. 지속 딜이 강해요
Yuumi|ench|M|H C S|6617,3504|붙어 있는 아군을 먼저 잡기
Zaahen|bruiser|P|V H C|3078,3071|중첩이 가득 차면 부활할 수 있어요
Zac|tank|M|T V C H|6664,3084|멀리서 튀어와요. 조각을 밟아 부활 막기
Zed|ad_leth|P|B V|6698,3142|궁 표식이 터지기 전에 보호·무적 쓰기
Zeri|adc_crit|X|A P|3032,3085|Q는 미니언에 막혀요. 궁이면 빨라져요
Ziggs|ap_burst|M|P|6655,4645|멀리서 폭탄을 던져요. 지뢰밭 조심
Zilean|ench|M|C S P|6617,2065|폭탄 두 개면 기절. 궁은 부활이에요
Zoe|ap_burst|M|P B C|6655,4645|수면(E) 맞으면 뒤이은 Q가 아주 아파요
Zyra|ap_dot|M|P C|2503,6653|식물부터 피하거나 부수기. 궁에 띄워져요
`;
const CHAMPS = {};
for (const line of RAW.trim().split('\n')) {
  const [key, role, dmg, tr, core, tip] = line.split('|');
  CHAMPS[key.toLowerCase()] = { key, role, dmg, traits: tr.split(' '), core: core ? core.split(',').map(Number) : [], tip };
}
module.exports = { CHAMPS };
