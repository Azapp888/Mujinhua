/**
 * 《木槿与砚》剧情数据
 * ------------------------------------------------------------------
 * 以 docs/source-original.md 的用户原文为唯一剧情基准。
 * 全剧 118 个节点：序章 10、第一章 13、第二章 14、第三章 15、
 * 第四章 17（含 3 个愧疚分支）、第五章 25（含 8 个痛苦独白分支）、
 * 第六章 16、终章 8。
 *
 * 节点字段：
 *   id, chapter, speaker, text, bg, sprite, expression, sfx, bgm, effect, next, choice?
 *
 * 约定：
 *   - speaker：narrator / fangjin / fangyan / mom / dad
 *   - bg / bgm 为 null：沿用上一节点；bgm: 'silent' 表示淡出静音
 *   - sprite 为 "角色:造型|角色:造型" 时整体替换立绘；"none" 清空；null 沿用
 *   - expression 为 "角色:表情|角色:表情"；null 沿用；"角色:default" 复原默认表情
 *   - effect：空格分隔的演出标记。
 *       slap            耳光（震屏 + 闪白 + 爆音）
 *       phone           展示母亲短信卡片（只用于真正显示短信的节点）
 *       jolt            冷白闪 + 电流音 + 文字抖动（戒同所的克制意象演出）
 *       petals          亲吻 / 河岸浪漫闪花
 *       wind:0.2~1      终章风声强度，随节点递增
 *       rooftop-final   渐黑、定格 3 秒，再出标题与最终独白
 *   - choice.type：pseudo（普通伪选项）/ forced（被强制回到“我去吧”）
 *   - next: null 表示全剧结束（仅终章最后一节点）
 */

const n = (id, chapter, speaker, text, o = {}) => ({
  id,
  chapter,
  speaker,
  text,
  bg: o.bg ?? null,
  sprite: o.sprite ?? null,
  expression: o.expr ?? null,
  sfx: o.sfx ?? null,
  bgm: o.bgm ?? null,
  effect: o.effect ?? null,
  next: o.next ?? null,
  ...(o.choice ? { choice: o.choice } : {}),
});

export const CHAPTERS = [
  { id: 'prologue', index: '序章', seal: '序', title: '槿与砚', subtitle: '槿花的名字，和一声哥哥' },
  { id: 'ch1', index: '第一章', seal: '一', title: '我错了', subtitle: '那些“我错了”，我们究竟错在哪里' },
  { id: 'ch2', index: '第二章', seal: '二', title: '别丢下我', subtitle: '十五岁那年，只能选一个人' },
  { id: 'ch3', index: '第三章', seal: '三', title: '哥哥养大的孩子', subtitle: '从哥哥，到喜欢的人' },
  { id: 'ch4', index: '第四章', seal: '四', title: '恶心', subtitle: '亲兄弟，恶不恶心' },
  { id: 'ch5', index: '第五章', seal: '五', title: '白房间', subtitle: '三个月，照片，和“痊愈”' },
  { id: 'ch6', index: '第六章', seal: '六', title: '别碰我', subtitle: '这几个月，你在哪' },
  { id: 'finale', index: '终章', seal: '终', title: '风停之后', subtitle: '阿砚，对不起' },
];

export const STORY = [
  // ───────────────────────── 序章 · 槿与砚（10） ─────────────────────────
  n('p_001', 'prologue', 'narrator',
    '我叫方槿，有一个小五岁的弟弟，叫方砚。',
    { bg: 'home_dusk', sprite: 'fangjin:teen|fangyan:child', bgm: 'bgm_childhood', next: 'p_002' }),
  n('p_002', 'prologue', 'narrator',
    '因为妈妈很喜欢木槿花，所以我取了“槿”字。',
    { next: 'p_003' }),
  n('p_003', 'prologue', 'narrator',
    '后面弟弟出生了，他们苦恼给弟弟取什么名字，找了个有关木槿花的成语——浣珠槿艳。因为是男孩，所以选了“艳”的同音字。',
    { next: 'p_004' }),
  n('p_004', 'prologue', 'narrator',
    '长大才知道其实浣珠槿艳并不是什么好词。',
    { next: 'p_005' }),
  n('p_005', 'prologue', 'narrator',
    '阿砚从小就很黏我，总是围在我身边哥哥哥哥的叫，很可爱。',
    { next: 'p_006' }),
  n('p_006', 'prologue', 'fangyan',
    '哥哥！哥哥！',
    { next: 'p_007' }),
  n('p_007', 'prologue', 'narrator',
    '甚至当有亲戚问他喜欢妈妈还是喜欢爸爸的时候，他回答的是喜欢哥哥。',
    { next: 'p_008' }),
  n('p_008', 'prologue', 'fangyan',
    '我喜欢哥哥！',
    { next: 'p_009' }),
  n('p_009', 'prologue', 'narrator',
    '我也很喜欢阿砚。',
    { next: 'p_010' }),
  n('p_010', 'prologue', 'narrator',
    '我揉了揉他的头发。院墙边的木槿开得正好，那时的我以为，只要哥哥在，阿砚就永远不用害怕。',
    { next: 'c1_001' }),

  // ───────────────────────── 第一章 · 我错了（13） ─────────────────────────
  n('c1_001', 'ch1', 'narrator',
    '后来，我爸染上了赌博，把家里输的倾家荡产。',
    { bg: 'home_night', bgm: 'bgm_abuse', sprite: 'fangjin:teen|fangyan:child', next: 'c1_002' }),
  n('c1_002', 'ch1', 'narrator',
    '门被重重推开，酒气先一步灌进屋里。\n每天输完钱一身酒气的回家还要招呼我妈伺候他。',
    { sfx: 'door', next: 'c1_003' }),
  n('c1_003', 'ch1', 'narrator',
    '不听他的还会动手打人，连我弟弟都不放过。',
    { next: 'c1_004' }),
  n('c1_004', 'ch1', 'narrator',
    '阿砚最怕疼了，我不能让我爸欺负他，只好把他护在身下。',
    { expr: 'fangjin:protective', next: 'c1_005' }),
  n('c1_005', 'ch1', 'fangyan',
    '爸爸我错了，你不要打哥哥了',
    { expr: 'fangyan:cry', next: 'c1_006' }),
  n('c1_006', 'ch1', 'mom',
    '老公我错了，你别打了',
    { next: 'c1_007' }),
  n('c1_007', 'ch1', 'narrator',
    '“我错了”这个词我在这个家里听到了太多次，但我不明白我们究竟错在哪里。',
    { next: 'c1_008' }),
  n('c1_008', 'ch1', 'narrator',
    '夜很深的时候，阿砚还缩在我怀里，小手死死抓着我的衣角，哭得一抽一抽。',
    { next: 'c1_009' }),
  n('c1_009', 'ch1', 'fangyan',
    '哥哥，你疼不疼？',
    { next: 'c1_010' }),
  n('c1_010', 'ch1', 'fangjin',
    '哥哥不疼。阿砚别怕，哥哥在。',
    { next: 'c1_011' }),
  n('c1_011', 'ch1', 'narrator',
    '阿砚把脸埋进我怀里，眼泪洇湿了我胸口的衣服。我一下一下拍着他的背，等他哭得没那么厉害了，才敢停下来。',
    { next: 'c1_012' }),
  n('c1_012', 'ch1', 'fangjin',
    '阿砚，哥哥会保护你的。以后他再打你，哥哥还挡在你前面。',
    { next: 'c1_013' }),
  n('c1_013', 'ch1', 'narrator',
    '阿砚最怕疼了。只要能护住他，我挨几下也没什么。\n那时我总以为，只要我挡得够久，这个家总会安静下来。',
    { next: 'c2_001' }),

  // ───────────────────────── 第二章 · 别丢下我（14） ─────────────────────────
  n('c2_001', 'ch2', 'narrator',
    '15岁时，爸妈终于离婚了，但是我们两个只能一人选一个抚养人。',
    { sprite: 'fangjin:teen|fangyan:child', next: 'c2_002' }),
  n('c2_002', 'ch2', 'narrator',
    '必须得让阿砚跟妈妈，所以我主动选择了跟我爸。',
    { next: 'c2_003' }),
  n('c2_003', 'ch2', 'narrator',
    '我收拾好东西准备走的时候，阿砚拉住了我的衣角，红着眼睛说：',
    { next: 'c2_004' }),
  n('c2_004', 'ch2', 'fangyan',
    '哥哥你要去哪里，不要丢下我，我再也不惹你生气了',
    { expr: 'fangyan:cry', next: 'c2_005' }),
  n('c2_005', 'ch2', 'narrator',
    '我最受不了阿砚哭了，我去求我妈，求她收下我。她却冷眼看着我说：',
    { next: 'c2_006' }),
  n('c2_006', 'ch2', 'mom',
    '哼，要不是为了养你们两个，你爸他会去赌博吗？败家玩意儿，我可没钱养两个！',
    { next: 'c2_007' }),
  n('c2_007', 'ch2', 'fangjin',
    '我不要钱，我可以去赚，只要让我留在阿砚身边就好。',
    { next: 'c2_008' }),
  n('c2_008', 'ch2', 'narrator',
    '我看着她，又回头看了一眼满脸是泪的阿砚。只要能和弟弟在一起，日子再苦我都认。',
    { next: 'c2_009' }),
  n('c2_009', 'ch2', 'narrator',
    '幸好她答应了。',
    { next: 'c2_010' }),
  n('c2_010', 'ch2', 'fangjin',
    '阿砚，哥哥不会跟你分开的。',
    {
      bg: 'home_dusk',
      bgm: 'bgm_siblings',
      expr: 'fangjin:protective|fangyan:default',
      next: 'c2_011',
    }),
  n('c2_011', 'ch2', 'fangyan',
    '真的吗？哥哥不走了？',
    { next: 'c2_012' }),
  n('c2_012', 'ch2', 'narrator',
    '我蹲下来，擦掉他脸上的眼泪。院墙边的木槿被晚风吹得轻轻摇晃，他终于破涕为笑。',
    { next: 'c2_013' }),
  n('c2_013', 'ch2', 'fangjin',
    '哥哥不走了。以后哥哥去赚钱，供阿砚读书。',
    { next: 'c2_014' }),
  n('c2_014', 'ch2', 'narrator',
    '我把他的手握得很紧，像这样就能把往后的日子都留住。',
    { next: 'c3_001' }),

  // ───────────────────────── 第三章 · 哥哥养大的孩子（15） ─────────────────────────
  n('c3_001', 'ch3', 'narrator',
    '我妈没什么经济来源，几乎每天夜不归宿。我不知道她在干什么，我也不想问。',
    { sprite: 'fangjin:work', next: 'c3_002' }),
  n('c3_002', 'ch3', 'narrator',
    '连阿砚的家长会每次都是我去的。老师念到他名字的时候，我坐在家长席上，签下自己的名字。',
    { bg: 'school_gate', sprite: 'fangjin:work|fangyan:school', next: 'c3_003' }),
  n('c3_003', 'ch3', 'narrator',
    '我只好辍学打工赚钱养家。除去日常开销和阿砚的学费，我妈还会总是找我要钱。',
    { bg: 'workshop', sprite: 'fangjin:work', next: 'c3_004' }),
  n('c3_004', 'ch3', 'narrator',
    '家里的事她从来没管过，所以我们兄弟俩互相扶持，感情非常好。',
    { bg: 'home_dusk', sprite: 'fangjin:work|fangyan:school', next: 'c3_005' }),
  n('c3_005', 'ch3', 'narrator',
    '阿砚是我看着长大，甚至是我养大的孩子。',
    { next: 'c3_006' }),
  n('c3_006', 'ch3', 'narrator',
    '但不知道从什么时候开始，我对他的感情开始变质了。\n我会看着他出神，会因为他靠近而心跳得厉害。',
    { sfx: 'heartbeat', next: 'c3_007' }),
  n('c3_007', 'ch3', 'narrator',
    '22岁时，阿砚突然走进我的房间在我的嘴角亲了一下。',
    {
      bg: 'rain_room',
      bgm: 'bgm_romance',
      expr: 'fangjin:surprised',
      next: 'c3_008',
    }),
  n('c3_008', 'ch3', 'fangjin',
    '为什么要亲我？',
    { next: 'c3_009' }),
  n('c3_009', 'ch3', 'fangyan',
    '我喜欢你，从小就喜欢。',
    { expr: 'fangyan:confession', next: 'c3_010' }),
  n('c3_010', 'ch3', 'narrator',
    '我看着他一开一合的嘴唇，没忍住捧着他的后脑勺又亲了上去。',
    { sfx: 'heartbeat', effect: 'petals', next: 'c3_011' }),
  n('c3_011', 'ch3', 'narrator',
    '我记得当时我们亲了很久，亲到嘴唇红肿。两人对视上就开始嘲笑对方。',
    { expr: 'fangjin:default|fangyan:default', effect: 'petals', next: 'c3_012' }),
  n('c3_012', 'ch3', 'narrator',
    '我不知道那天我们算不算确认关系，在那之后我们总是躲在房间里接吻。至少其他正常兄弟应该不会像我们这样吧。',
    { next: 'c3_013' }),
  n('c3_013', 'ch3', 'narrator',
    '我们畅谈未来，阿砚说高考要考到离这里很远很远的地方，然后带着我私奔。',
    { bg: 'riverside', effect: 'petals', next: 'c3_014' }),
  n('c3_014', 'ch3', 'fangyan',
    '哥，高考我要考到离这里很远很远的地方，然后带着你私奔。',
    { expr: 'fangyan:confession', next: 'c3_015' }),
  n('c3_015', 'ch3', 'narrator',
    '我望着他被晚风吹起的额发，用力点了点头。\n我好期待。',
    { next: 'c4_001' }),

  // ───────────────────────── 第四章 · 恶心（14 主干 + 3 愧疚分支 = 17） ─────────────────────────
  n('c4_001', 'ch4', 'narrator',
    '但在阿砚高考结束后，我们的事被我妈发现了。她明明从来不管我们的，为什么会发现？',
    {
      bg: 'home_confront',
      bgm: 'bgm_abuse',
      sprite: 'fangjin:work|fangyan:school',
      sfx: 'door',
      next: 'c4_002',
    }),
  n('c4_002', 'ch4', 'mom',
    '你们是亲兄弟啊，恶不恶心！',
    { next: 'c4_003' }),
  n('c4_003', 'ch4', 'narrator',
    '我挡在阿砚面前，她抬手扇了我一巴掌。',
    { sfx: 'slap', effect: 'slap', next: 'c4_004' }),
  n('c4_004', 'ch4', 'mom',
    '我马上就叫戒同所的人来，你们给我好好反省一下！',
    { next: 'c4_005' }),
  n('c4_005', 'ch4', 'narrator',
    '不，不要！那种地方不是人待的，阿砚最怕痛了，他肯定会受不了。',
    { next: 'c4_006' }),
  n('c4_006', 'ch4', 'fangjin',
    '妈，妈我错了，是我喜欢的阿砚，跟阿砚没关系。',
    { expr: 'fangjin:default', next: 'c4_007' }),
  n('c4_007', 'ch4', 'fangjin',
    '求你了，别把阿砚送进去。',
    { next: 'c4_008' }),
  n('c4_008', 'ch4', 'fangyan',
    '不，是喜欢我哥，从小就喜欢，你别怪哥哥。',
    { next: 'c4_009' }),
  n('c4_009', 'ch4', 'narrator',
    '我妈把我们两个分开关在了房间里。房门落锁的声音很沉。\n窗外，巷子沉进浓重的夜色里。我不知道该怎么办，以我妈的性格她肯定会把我们两个都送进去的。\n后面我妈的消息就发了过来：',
    { bg: 'alley_night', sprite: 'fangjin:work', sfx: 'door', next: 'c4_010' }),
  n('c4_010', 'ch4', 'mom',
    '戒同所你们俩必须去一个',
    {
      sfx: 'message',
      effect: 'phone',
      next: 'c4_011',
      choice: {
        type: 'pseudo',
        label: '手机屏幕亮了',
        options: [
          { text: '我去吧', next: 'c4_011' },
          { text: '让阿砚去', next: 'c4_alt_1' },
        ],
      },
    }),
  n('c4_alt_1', 'ch4', 'narrator',
    '让阿砚去。\n那三个字刚在心里成形，我就听见阿砚小时候哭哑的声音：“爸爸我错了，你不要打哥哥了。”\n他那么怕痛。',
    { next: 'c4_alt_2' }),
  n('c4_alt_2', 'ch4', 'narrator',
    '可我也怕。怕疼，怕被关起来，怕进去了就再也回不来。\n我怎么能把自己说不出口的怯懦，推到阿砚身上？',
    { next: 'c4_alt_3' }),
  n('c4_alt_3', 'ch4', 'narrator',
    '我捂住脸，愧疚得抬不起头。\n他是我护着长大的孩子。这个念头，我连想一瞬都不该。\n指尖抖得厉害，心里却只剩一个答案。',
    {
      next: 'c4_011',
      choice: {
        type: 'forced',
        label: '这一次，没有别的答案',
        options: [{ text: '我去吧', next: 'c4_011' }],
      },
    }),
  n('c4_011', 'ch4', 'narrator',
    '我马上回复了她：',
    { next: 'c4_012' }),
  n('c4_012', 'ch4', 'fangjin',
    '「我去吧。」\n「阿砚怕痛，他受不了的。」',
    { sfx: 'tap', next: 'c4_013' }),
  n('c4_013', 'ch4', 'narrator',
    '太好了，至少阿砚就不用进去了，可以在家里等我回来。',
    { next: 'c4_014' }),
  n('c4_014', 'ch4', 'narrator',
    '而在我看不见的房门外，阿砚正被人拖向巷口。他惊恐地回头望向那扇紧闭的房门，连一声“哥哥”都没能喊出口。',
    { sprite: 'fangyan:school', expr: 'fangyan:frightened', next: 'c5_001' }),

  // ───────────────────────── 第五章 · 白房间（17 主干 + 8 分支 = 25） ─────────────────────────
  n('c5_001', 'ch5', 'narrator',
    '铁门在身后合上。\n在戒同所里，几乎每日每夜都是折磨。',
    { bg: 'facility_corridor', bgm: 'bgm_institution', sprite: 'fangjin:patient', sfx: 'door', next: 'c5_002' }),
  n('c5_002', 'ch5', 'narrator',
    '白房间的灯管整夜亮着，发出细微的嗡鸣。桌上只放着一张阿砚的照片。',
    { bg: 'facility_room', sfx: 'static', next: 'c5_003' }),
  n('c5_003', 'ch5', 'narrator',
    '他们会拿着阿砚的照片一遍又一遍的问我还喜不喜欢他。',
    { next: 'c5_004' }),
  n('c5_004', 'ch5', 'fangjin',
    '喜欢。',
    { next: 'c5_005' }),
  n('c5_005', 'ch5', 'narrator',
    '我要是回答喜欢，他们就会拿电棒电我。\n冷白的光压下来，电流声贴着耳膜窜过，手腕一阵发麻。',
    { sfx: 'electric', effect: 'jolt', next: 'c5_006' }),
  n('c5_006', 'ch5', 'narrator',
    '他们又举起照片。冷光下，阿砚在照片里对着我笑。\n我攥紧发抖的手，心里有个声音在问：还要这样硬撑下去吗？',
    {
      next: 'c5_007',
      choice: {
        type: 'pseudo',
        label: '第一次选择 · 在白房间里',
        options: [
          { text: '撑住', next: 'i1_hold_1' },
          { text: '假装痊愈', next: 'i1_fake_1' },
        ],
      },
    }),
  n('i1_hold_1', 'ch5', 'narrator',
    '我咬紧牙，把视线钉在照片上。\n喜欢。我怎么会不喜欢。哪怕那是他们口中的错，我也舍不得否认。',
    { next: 'i1_hold_2' }),
  n('i1_hold_2', 'ch5', 'narrator',
    '冷光再次落下来，电流声贴着耳膜窜过。我蜷起手指，在心里一遍遍描摹阿砚的脸。\n想到阿砚的脸，我都撑了过去。',
    { sfx: 'electric', effect: 'jolt', next: 'c5_007' }),
  n('i1_fake_1', 'ch5', 'narrator',
    '我逼自己别开脸，对着照片挤出两个字：“恶心。”\n说完，舌根先泛起一阵苦。',
    { expr: 'fangjin:feigned', next: 'i1_fake_2' }),
  n('i1_fake_2', 'ch5', 'narrator',
    '我垂下眼，不敢再看照片里的阿砚。每装一次，都像亲手在他和我之间划下一刀。\n可他们盯着我，我只能把这场戏演下去。',
    { next: 'c5_007' }),
  n('c5_007', 'ch5', 'narrator',
    '可他们并不满意，只把照片推得更近，一遍遍追问：“还喜欢吗？”\n白房间里的光没有一丝温度。',
    { expr: 'fangjin:default', next: 'c5_008' }),
  n('c5_008', 'ch5', 'narrator',
    '电流声又响起来。我咬住唇，把闷哼咽回去。\n想到阿砚的脸，我都撑了过去。',
    { sfx: 'electric', effect: 'jolt', next: 'c5_009' }),
  n('c5_009', 'ch5', 'narrator',
    '可日子一天天过去，灯管还是那根灯管，白墙还是那面白墙。\n我渐渐明白，只靠硬撑，不知道什么时候才能出去。',
    { next: 'c5_010' }),
  n('c5_010', 'ch5', 'narrator',
    '为了早点出去，我只好装作“痊愈”的样子。',
    { next: 'c5_011' }),
  n('c5_011', 'ch5', 'narrator',
    '看到阿砚的照片，就作出一副厌恶的表情。\n我练习皱眉、别开眼，练习让声音听起来足够冷漠。',
    { expr: 'fangjin:feigned', next: 'c5_012' }),
  n('c5_012', 'ch5', 'narrator',
    '他们又一次把照片推到我面前，盯着我的脸问：“现在呢？”\n我听见自己的呼吸，也听见心底有什么东西在裂开。',
    {
      expr: 'fangjin:default',
      next: 'c5_013',
      choice: {
        type: 'pseudo',
        label: '第二次选择 · 照片再次推近',
        options: [
          { text: '撑住', next: 'i2_hold_1' },
          { text: '假装痊愈', next: 'i2_fake_1' },
        ],
      },
    }),
  n('i2_hold_1', 'ch5', 'narrator',
    '我抬起头，直直看向照片里的阿砚，没有说话。\n电流声又响起来，冷光把白墙照得发亮。我在心里一遍遍喊他的名字：阿砚，阿砚。撑住，只要撑住……',
    { sfx: 'electric', effect: 'jolt', next: 'i2_hold_2' }),
  n('i2_hold_2', 'ch5', 'narrator',
    '等这一阵过去，我扶着桌沿，才发现手心全是冷汗。\n撑住又怎样呢？我多留一天，就晚一天见到阿砚。要出去，我得先让他们相信，我已经“好了”。',
    { sfx: 'heartbeat', next: 'c5_013' }),
  n('i2_fake_1', 'ch5', 'narrator',
    '我别过脸，让眉梢染上厌恶，声音冷得不像自己：“我早就没感觉了，看着就恶心。”',
    { expr: 'fangjin:feigned', next: 'i2_fake_2' }),
  n('i2_fake_2', 'ch5', 'narrator',
    '指甲陷进掌心，我听见心里有个声音在喊：不是的，阿砚，不是这样的。\n可只要他们肯放我走，只要还能再见到你，我演多少次都愿意。',
    { next: 'c5_013' }),
  n('c5_013', 'ch5', 'narrator',
    '从那以后，我一遍遍练习那种表情。\n每次看到阿砚的照片，我都逼自己把最冷的一面摆出来。',
    { expr: 'fangjin:feigned', next: 'c5_014' }),
  n('c5_014', 'ch5', 'narrator',
    '他们问什么，我就答什么：不喜欢，恶心，早就想通了。\n说得多了，我连镜子都不敢照。',
    { next: 'c5_015' }),
  n('c5_015', 'ch5', 'narrator',
    '好在三个月后，我终于被放了出来。',
    { expr: 'fangjin:default', next: 'c5_016' }),
  n('c5_016', 'ch5', 'narrator',
    '铁门打开时，外面的光有些刺眼。我下意识眯起眼，脚下却虚得发软。',
    { bg: 'facility_corridor', sfx: 'door', next: 'c5_017' }),
  n('c5_017', 'ch5', 'narrator',
    '我站在门外，深深吸了一口气。\n脑子里只剩一个念头：回家，回到阿砚身边。',
    { next: 'c6_001' }),

  // ───────────────────────── 第六章 · 别碰我（16） ─────────────────────────
  n('c6_001', 'ch6', 'narrator',
    '我以最快的速度跑回家中，正巧看到阿砚在收拾东西。',
    {
      bg: 'return_home',
      bgm: 'bgm_siblings',
      sprite: 'fangjin:return|fangyan:injured',
      sfx: 'door',
      next: 'c6_002',
    }),
  n('c6_002', 'ch6', 'fangjin',
    '阿砚，哥哥回来了。',
    { next: 'c6_003' }),
  n('c6_003', 'ch6', 'narrator',
    '我想去抱抱他，他却一把甩开了我的手怒吼道：',
    { bgm: 'bgm_abuse', next: 'c6_004' }),
  n('c6_004', 'ch6', 'fangyan',
    '别碰我！',
    { expr: 'fangyan:angry', sfx: 'heartbeat', next: 'c6_005' }),
  n('c6_005', 'ch6', 'fangjin',
    '阿砚，是哥哥啊',
    { expr: 'fangjin:broken', next: 'c6_006' }),
  n('c6_006', 'ch6', 'fangyan',
    '哥哥？恶心！我没有哥哥，我现在最讨厌的就是哥哥！',
    { next: 'c6_007' }),
  n('c6_007', 'ch6', 'narrator',
    '为什么会这样。\n我看到他眼里满是恐惧和厌恶。我看到了他手上有淤青和疤痕。他为什么会受伤？他不应该好好的待在家里吗？\n我好像想到了什么，全身颤抖着问道。',
    { expr: 'fangjin:broken|fangyan:default', next: 'c6_008' }),
  n('c6_008', 'ch6', 'fangjin',
    '阿砚，这几个月你在哪',
    { next: 'c6_009' }),
  n('c6_009', 'ch6', 'fangyan',
    '我不回去！我不要回去，我不会回去的，逃离这里，逃离这里就安全了。',
    { expr: 'fangyan:default', next: 'c6_010' }),
  n('c6_010', 'ch6', 'narrator',
    '回去？回哪里，戒同所吗，不可能，我妈明明答应我了。\n我浑身发冷。原来这几个月，被送进去的不止我一个——母亲也把阿砚送了进去。',
    { next: 'c6_011' }),
  n('c6_011', 'ch6', 'fangjin',
    '哥哥很想你，你不要哥哥了吗？',
    { next: 'c6_012' }),
  n('c6_012', 'ch6', 'fangyan',
    '我说过了我没有哥哥！我们断绝关系，从此以后就是陌生人。',
    { expr: 'fangyan:angry', next: 'c6_013' }),
  n('c6_013', 'ch6', 'narrator',
    '说完他拿起行李箱看都没看我一眼就走了出去，应该是要去学校报到。',
    {
      sprite: 'fangjin:return|fangyan:leaving',
      expr: 'fangjin:broken',
      sfx: 'suitcase',
      next: 'c6_014',
    }),
  n('c6_014', 'ch6', 'narrator',
    '门外不知什么时候下起了雨。我掏出手机给我妈打了个电话质问她。',
    {
      bg: 'street_rain',
      sprite: 'fangjin:return',
      expr: 'fangjin:broken',
      next: 'c6_015',
    }),
  n('c6_015', 'ch6', 'mom',
    '我不这么说，你们两个会去吗？我这都是为了你们好',
    { next: 'c6_016' }),
  n('c6_016', 'ch6', 'fangjin',
    '「骗子」\n「我恨你们。」',
    { next: 'f_001' }),

  // ───────────────────────── 终章 · 风停之后（8） ─────────────────────────
  n('f_001', 'finale', 'narrator',
    '阿砚在戒同所里面该受了多少苦啊，都是我的错。',
    {
      bg: 'rooftop',
      bgm: 'bgm_rooftop',
      sprite: 'fangjin:return',
      expr: 'fangjin:empty',
      effect: 'wind:0.2',
      next: 'f_002',
    }),
  n('f_002', 'finale', 'narrator',
    '这段感情从一开始就是错的，我就不该和他在一起，或许我就不该求我妈收下我。',
    { effect: 'wind:0.34', next: 'f_003' }),
  n('f_003', 'finale', 'narrator',
    '我真该死，我是个称职的哥哥我就不该出生在这世界上。',
    { effect: 'wind:0.48', next: 'f_004' }),
  n('f_004', 'finale', 'narrator',
    '天台的风从耳边灌进来。那时候阿砚总爱跟在我身后，一声一声地叫哥哥。',
    { sfx: 'wind', effect: 'wind:0.62', next: 'f_005' }),
  n('f_005', 'finale', 'narrator',
    '他那么怕疼，我却以为他好好地待在家里。\n是我以为只要我去，他就能留下。是我没能认出他受过的苦。',
    { effect: 'wind:0.76', next: 'f_006' }),
  n('f_006', 'finale', 'narrator',
    '我想起他拉着行李箱走的样子。他一次都没有回头。\n他一定是对我失望透顶了。',
    { effect: 'wind:0.88', next: 'f_007' }),
  n('f_007', 'finale', 'narrator',
    '风从楼宇间穿过，灰白的天压得很低。\n我一步一步走到天台边。',
    { effect: 'wind:1', next: 'f_008' }),
  n('f_008', 'finale', 'narrator',
    '我走上天台，毫不犹豫的跳了下去。\n我死了恐怕也没人为我哭泣吧。\n阿砚，对不起，我这也算是爱你一辈子了。',
    {
      bg: 'rooftop',
      sprite: 'none',
      bgm: 'silent',
      effect: 'rooftop-final',
      next: null,
    }),
];

export const STORY_BY_ID = Object.fromEntries(STORY.map((node) => [node.id, node]));

const STORY_SPEAKERS = new Set(['narrator', 'fangjin', 'fangyan', 'mom', 'dad']);
const STORY_BACKGROUNDS = new Set([
  'home_dusk', 'home_night', 'school_gate', 'workshop', 'rain_room', 'riverside',
  'home_confront', 'alley_night', 'facility_corridor', 'facility_room',
  'return_home', 'street_rain', 'rooftop',
]);
const STORY_BGMS = new Set([
  'bgm_childhood', 'bgm_abuse', 'bgm_siblings', 'bgm_romance', 'bgm_institution',
  'bgm_rooftop', 'silent',
]);
const STORY_SFX = new Set([
  'slap', 'message', 'electric', 'wind', 'heartbeat', 'door', 'suitcase', 'static', 'tap',
]);
const STORY_LOOKS = {
  fangjin: {
    teen: ['protective'],
    work: ['surprised'],
    patient: ['feigned'],
    return: ['broken', 'empty'],
  },
  fangyan: {
    child: ['cry'],
    school: ['confession', 'frightened'],
    injured: ['angry'],
    leaving: [],
  },
};
const STORY_EFFECT_TOKENS = new Set(['slap', 'phone', 'jolt', 'petals', 'rooftop-final']);

function parseCastPairs(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const pairs = {};
  for (const part of value.split('|')) {
    const idx = part.indexOf(':');
    if (idx <= 0) return null;
    const actor = part.slice(0, idx).trim();
    const key = part.slice(idx + 1).trim();
    if (!actor || !key) return null;
    pairs[actor] = key;
  }
  return pairs;
}

export function validateStory(story = STORY) {
  const errors = [];
  if (!Array.isArray(story)) return ['STORY 必须是数组'];
  const ids = new Set(story.map((item) => item?.id).filter(Boolean));

  for (const [index, node] of story.entries()) {
    const label = node?.id || `#${index + 1}`;
    if (!node || typeof node !== 'object') {
      errors.push(`节点 ${label} 不是对象`);
      continue;
    }
    if (typeof node.id !== 'string' || !node.id) errors.push(`节点 ${label} 缺少 id`);
    if (typeof node.chapter !== 'string' || !CHAPTERS.some((c) => c.id === node.chapter)) {
      errors.push(`${label}: chapter 非法 (${node.chapter})`);
    }
    if (!STORY_SPEAKERS.has(node.speaker)) errors.push(`${label}: speaker 非法 (${node.speaker})`);
    if (typeof node.text !== 'string' || !node.text.trim()) errors.push(`${label}: text 为空`);
    for (const key of ['id', 'chapter', 'speaker', 'text', 'bg', 'sprite', 'expression', 'sfx', 'bgm', 'effect', 'next']) {
      if (!(key in node)) errors.push(`${label}: 缺少字段 ${key}`);
    }
    if (node.bg !== null && !STORY_BACKGROUNDS.has(node.bg)) errors.push(`${label}: bg 非法 (${node.bg})`);
    if (node.bgm !== null && !STORY_BGMS.has(node.bgm)) errors.push(`${label}: bgm 非法 (${node.bgm})`);
    if (node.sfx !== null && !STORY_SFX.has(node.sfx)) errors.push(`${label}: sfx 非法 (${node.sfx})`);

    if (node.sprite !== null) {
      if (node.sprite === 'none') {
        // 清空立绘的节点无需再提供 expression。
      } else {
        const cast = parseCastPairs(node.sprite);
        if (!cast) errors.push(`${label}: sprite 格式非法 (${node.sprite})`);
        else {
          for (const [actor, look] of Object.entries(cast)) {
            if (!STORY_LOOKS[actor]?.[look]) errors.push(`${label}: sprite 造型非法 (${actor}:${look})`);
          }
        }
      }
    }

    if (node.expression !== null) {
      const expr = parseCastPairs(node.expression);
      if (!expr) errors.push(`${label}: expression 格式非法 (${node.expression})`);
      else {
        for (const [actor, expression] of Object.entries(expr)) {
          const looks = STORY_LOOKS[actor];
          if (!looks) {
            errors.push(`${label}: expression 角色非法 (${actor})`);
            continue;
          }
          const allowed = expression === 'default' || Object.values(looks).some((list) => list.includes(expression));
          if (!allowed) errors.push(`${label}: expression 表情非法 (${actor}:${expression})`);
        }
      }
    }

    if (node.effect !== null) {
      if (typeof node.effect !== 'string') errors.push(`${label}: effect 必须是字符串或 null`);
      else {
        for (const token of node.effect.split(/\s+/).filter(Boolean)) {
          if (STORY_EFFECT_TOKENS.has(token)) continue;
          if (token.startsWith('wind:')) {
            const value = Number(token.slice(5));
            if (!Number.isFinite(value) || value < 0 || value > 1) errors.push(`${label}: wind 数值非法 (${token})`);
          } else {
            errors.push(`${label}: effect 标记非法 (${token})`);
          }
        }
      }
    }

    if (node.next !== null && (typeof node.next !== 'string' || !ids.has(node.next))) {
      errors.push(`${label} 指向不存在的节点 ${node.next}`);
    }

    if ('choice' in node) {
      const choice = node.choice;
      if (!choice || typeof choice !== 'object') {
        errors.push(`${label}: choice 不是对象`);
      } else {
        if (!['pseudo', 'forced'].includes(choice.type)) errors.push(`${label}: choice.type 非法 (${choice.type})`);
        if (!Array.isArray(choice.options) || choice.options.length === 0) {
          errors.push(`${label}: choice.options 为空`);
        } else {
          if (choice.type === 'forced' && choice.options.length !== 1) {
            errors.push(`${label}: forced 选项必须只有一个`);
          }
          for (const [optionIndex, option] of choice.options.entries()) {
            if (!option || typeof option.text !== 'string' || !option.text.trim()) {
              errors.push(`${label}: 第 ${optionIndex + 1} 个选项缺少文字`);
            }
            if (!option || typeof option.next !== 'string' || !ids.has(option.next)) {
              errors.push(`${label}: 第 ${optionIndex + 1} 个选项指向不存在的节点 ${option?.next}`);
            }
          }
        }
      }
    }
  }

  const seen = new Set();
  for (const node of story) {
    if (!node?.id) continue;
    if (seen.has(node.id)) errors.push(`重复节点 id: ${node.id}`);
    seen.add(node.id);
  }
  return errors;
}
