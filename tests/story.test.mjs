import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const storyUrl = pathToFileURL(path.join(ROOT, 'src', 'story.js')).href;
const manifestUrl = pathToFileURL(path.join(ROOT, 'src', 'assets-manifest.js')).href;
const { STORY, STORY_BY_ID, CHAPTERS, validateStory } = await import(storyUrl);
const { BACKGROUNDS, BGM } = await import(manifestUrl);

const EXPECTED_COUNTS = [10, 13, 14, 15, 17, 25, 16, 8];
const EXPECTED_CHAPTERS = [
  ['prologue', '序章', '槿与砚'],
  ['ch1', '第一章', '我错了'],
  ['ch2', '第二章', '别丢下我'],
  ['ch3', '第三章', '哥哥养大的孩子'],
  ['ch4', '第四章', '恶心'],
  ['ch5', '第五章', '白房间'],
  ['ch6', '第六章', '别碰我'],
  ['finale', '终章', '风停之后'],
];
const SPEAKERS = new Set(['narrator', 'fangjin', 'fangyan', 'mom', 'dad']);
const REQUIRED_FIELDS = [
  'id', 'chapter', 'speaker', 'text', 'bg', 'sprite', 'expression',
  'sfx', 'bgm', 'effect', 'next',
];
const EXPECTED_BACKGROUNDS = [
  'home_dusk', 'home_night', 'school_gate', 'workshop', 'rain_room', 'riverside',
  'home_confront', 'alley_night', 'facility_corridor', 'facility_room',
  'return_home', 'street_rain', 'rooftop',
];
const EXPECTED_BGMS = [
  'bgm_childhood', 'bgm_abuse', 'bgm_siblings', 'bgm_romance', 'bgm_institution', 'bgm_rooftop',
];
const FINAL_LINES = '我走上天台，毫不犹豫的跳了下去。\n我死了恐怕也没人为我哭泣吧。\n阿砚，对不起，我这也算是爱你一辈子了。';
const ORIGINAL_KEY_LINES = [
  '我叫方槿，有一个小五岁的弟弟，叫方砚。',
  '浣珠槿艳',
  '爸爸我错了，你不要打哥哥了',
  '老公我错了，你别打了',
  '“我错了”这个词我在这个家里听到了太多次，但我不明白我们究竟错在哪里。',
  '哥哥你要去哪里，不要丢下我，我再也不惹你生气了',
  '哼，要不是为了养你们两个，你爸他会去赌博吗？败家玩意儿，我可没钱养两个！',
  '我不要钱，我可以去赚，只要让我留在阿砚身边就好。',
  '阿砚，哥哥不会跟你分开的。',
  '阿砚是我看着长大，甚至是我养大的孩子。',
  '我喜欢你，从小就喜欢。',
  '哥，高考我要考到离这里很远很远的地方，然后带着你私奔。',
  '你们是亲兄弟啊，恶不恶心！',
  '我马上就叫戒同所的人来，你们给我好好反省一下！',
  '妈，妈我错了，是我喜欢的阿砚，跟阿砚没关系。',
  '求你了，别把阿砚送进去。',
  '不，是喜欢我哥，从小就喜欢，你别怪哥哥。',
  '戒同所你们俩必须去一个',
  '我去吧',
  '阿砚怕痛，他受不了的',
  '他们会拿着阿砚的照片一遍又一遍的问我还喜不喜欢他。',
  '我要是回答喜欢，他们就会拿电棒电我。',
  '想到阿砚的脸，我都撑了过去。',
  '为了早点出去，我只好装作“痊愈”的样子。',
  '好在三个月后，我终于被放了出来。',
  '我以最快的速度跑回家中，正巧看到阿砚在收拾东西。',
  '阿砚，哥哥回来了。',
  '别碰我！',
  '阿砚，是哥哥啊',
  '哥哥？恶心！我没有哥哥，我现在最讨厌的就是哥哥！',
  '阿砚，这几个月你在哪',
  '我不回去！我不要回去，我不会回去的，逃离这里，逃离这里就安全了。',
  '哥哥很想你，你不要哥哥了吗？',
  '我说过了我没有哥哥！我们断绝关系，从此以后就是陌生人。',
  '我不这么说，你们两个会去吗？我这都是为了你们好',
  '骗子',
  '我恨你们',
  '我走上天台，毫不犹豫的跳了下去。',
  '我死了恐怕也没人为我哭泣吧。',
  '阿砚，对不起，我这也算是爱你一辈子了。',
];
const OLD_DRAFT_TERMS = ['船票', '外乡女人', '去南方', '只接走一个', '编号', '三十七天'];

function tokens(effect) {
  return String(effect || '').split(/\s+/).filter(Boolean);
}

function allText(story) {
  return story.map((node) => node.text).join('\n');
}

function walkMain(stopId = null) {
  const ids = [];
  let node = STORY[0];
  const guard = new Set();
  while (node && node.id !== stopId) {
    assert.ok(!guard.has(node.id), `主线出现环：${node.id}`);
    guard.add(node.id);
    ids.push(node.id);
    node = node.next ? STORY_BY_ID[node.next] : null;
  }
  return { ids, endedAt: node?.id ?? null };
}

test('118 个节点、8 章且章节数量/顺序严格为 [10,13,14,15,17,25,16,8]', () => {
  assert.ok(Array.isArray(STORY));
  assert.equal(STORY.length, 118);
  assert.equal(CHAPTERS.length, 8);
  assert.deepEqual(
    CHAPTERS.map((chapter) => [chapter.id, chapter.index, chapter.title]),
    EXPECTED_CHAPTERS,
  );
  assert.deepEqual(
    CHAPTERS.map((chapter) => `${chapter.index}·${chapter.title}`),
    [
      '序章·槿与砚', '第一章·我错了', '第二章·别丢下我', '第三章·哥哥养大的孩子',
      '第四章·恶心', '第五章·白房间', '第六章·别碰我', '终章·风停之后',
    ],
  );

  const counts = Object.fromEntries(CHAPTERS.map((chapter) => [chapter.id, 0]));
  for (const node of STORY) counts[node.chapter] += 1;
  assert.deepEqual(CHAPTERS.map((chapter) => counts[chapter.id]), EXPECTED_COUNTS);
  assert.equal(Object.values(counts).reduce((sum, count) => sum + count, 0), 118);

  const runs = [];
  for (const node of STORY) {
    if (runs.at(-1) !== node.chapter) runs.push(node.chapter);
  }
  assert.deepEqual(runs, CHAPTERS.map((chapter) => chapter.id), '章节必须连续且按序排列');
  assert.equal(STORY[0].id, 'p_001');
  assert.equal(STORY[0].chapter, 'prologue');
  assert.equal(STORY.at(-1).id, 'f_008');
  assert.equal(STORY.at(-1).chapter, 'finale');
});

test('validateStory() 为空，id 唯一，必要字段/类型/speaker 合法', () => {
  assert.deepEqual(validateStory(), []);
  const ids = STORY.map((node) => node.id);
  assert.equal(new Set(ids).size, ids.length, '节点 id 不得重复');
  for (const node of STORY) {
    for (const field of REQUIRED_FIELDS) {
      assert.ok(Object.hasOwn(node, field), `${node.id} 缺少字段 ${field}`);
    }
    assert.equal(typeof node.id, 'string');
    assert.match(node.id, /^[a-z][a-z0-9_]*$/);
    assert.equal(typeof node.chapter, 'string');
    assert.equal(typeof node.speaker, 'string');
    assert.ok(SPEAKERS.has(node.speaker), `${node.id} speaker 非法: ${node.speaker}`);
    assert.equal(typeof node.text, 'string');
    assert.ok(node.text.trim().length > 0, `${node.id} 正文为空`);
    for (const nullable of ['bg', 'sprite', 'expression', 'sfx', 'bgm', 'effect']) {
      assert.ok(node[nullable] === null || typeof node[nullable] === 'string',
        `${node.id}.${nullable} 类型非法`);
    }
    if ('choice' in node) {
      assert.ok(node.choice && typeof node.choice === 'object', `${node.id} choice 类型非法`);
      assert.ok(['pseudo', 'forced'].includes(node.choice.type));
      assert.ok(Array.isArray(node.choice.options) && node.choice.options.length > 0);
      for (const option of node.choice.options) {
        assert.equal(typeof option.text, 'string');
        assert.ok(option.text.trim().length > 0);
        assert.equal(typeof option.next, 'string');
      }
    }
  }
});

test('全图校验：next 与 choice.options.next 均合法，沿两类边可达 118/118', () => {
  const validIds = new Set(STORY.map((node) => node.id));
  for (const node of STORY) {
    if (node.next !== null) {
      assert.equal(typeof node.next, 'string', `${node.id}.next 类型非法`);
      assert.ok(validIds.has(node.next), `${node.id}.next 悬空: ${node.next}`);
    }
    if ('choice' in node) {
      for (const option of node.choice.options) {
        assert.ok(validIds.has(option.next), `${node.id} 选项「${option.text}」指向未知节点 ${option.next}`);
      }
    }
    const edges = [];
    if (node.next) edges.push(node.next);
    if ('choice' in node) for (const option of node.choice.options) edges.push(option.next);
    if (node.id === 'f_008') {
      assert.equal(node.next, null);
      assert.equal('choice' in node, false);
      assert.equal(edges.length, 0);
    } else {
      assert.ok(edges.length >= 1, `${node.id} 是意外死路`);
    }
  }

  const reachable = new Set();
  const queue = [STORY[0].id];
  while (queue.length) {
    const id = queue.shift();
    if (reachable.has(id)) continue;
    reachable.add(id);
    const node = STORY_BY_ID[id];
    assert.ok(node, `边指向未知节点 ${id}`);
    if (node.next) queue.push(node.next);
    if ('choice' in node) for (const option of node.choice.options) queue.push(option.next);
  }
  assert.equal(reachable.size, STORY.length, `全图仅可达 ${reachable.size}/${STORY.length}`);
  assert.deepEqual([...reachable].sort(), [...validIds].sort());

  const terminals = STORY.filter((node) => node.next === null);
  assert.deepEqual(terminals.map((node) => node.id), ['f_008'], '只能存在一个终点');
  assert.equal(terminals[0].effect, 'rooftop-final');
  assert.ok(tokens(terminals[0].effect).includes('rooftop-final'));
});

test('validateStory 能识别坏边、重复 id 与非法 forced 选项', () => {
  const brokenEdge = structuredClone(STORY);
  brokenEdge[1].next = 'not_a_node';
  assert.ok(validateStory(brokenEdge).some((msg) => msg.includes('not_a_node')));

  const duplicate = structuredClone(STORY);
  duplicate[2].id = duplicate[1].id;
  assert.ok(validateStory(duplicate).some((msg) => msg.includes('重复节点 id')));

  const badChoice = structuredClone(STORY);
  const forced = badChoice.find((node) => node.id === 'c4_alt_3');
  forced.choice.options.push({ text: '不该出现的第二项', next: 'c4_011' });
  assert.ok(validateStory(badChoice).some((msg) => msg.includes('forced 选项必须只有一个')));
});

test('原文关键句逐项存在，终章三行逐字一致，未混入旧试写情节', () => {
  const joined = allText(STORY);
  for (const line of ORIGINAL_KEY_LINES) {
    assert.ok(joined.includes(line), `缺少原文关键句：${line}`);
  }
  assert.equal(STORY_BY_ID.f_008.text, FINAL_LINES);
  assert.ok(STORY_BY_ID.c4_012.text.includes('「我去吧。」\n「阿砚怕痛，他受不了的。」'));

  const searchable = JSON.stringify({
    texts: STORY.map((node) => node.text),
    choices: STORY.filter((node) => node.choice).map((node) => ({
      label: node.choice.label,
      options: node.choice.options.map((option) => option.text),
    })),
  });
  for (const term of OLD_DRAFT_TERMS) {
    assert.equal(searchable.includes(term), false, `出现旧试写版自创内容：${term}`);
  }
});

test('耳光节点：c4_003 的 effect 含 slap，且全剧 slap 与 phone 各一次', () => {
  const slapNode = STORY_BY_ID.c4_003;
  assert.ok(slapNode, '缺少 c4_003');
  assert.equal(slapNode.sfx, 'slap');
  assert.ok(tokens(slapNode.effect).includes('slap'));
  assert.ok(slapNode.text.includes('她抬手扇了我一巴掌'));

  const allTokens = STORY.flatMap((node) => tokens(node.effect));
  assert.equal(allTokens.filter((token) => token === 'slap').length, 1);
  assert.equal(allTokens.filter((token) => token === 'phone').length, 1);
  assert.equal(STORY_BY_ID.c4_010.sfx, 'message');
  assert.ok(tokens(STORY_BY_ID.c4_010.effect).includes('phone'));
  assert.equal(allTokens.filter((token) => token === 'rooftop-final').length, 1);
});

test('短信伪选项：我去吧 / 让阿砚去→三节点愧疚支线→唯一 forced 我去吧→c4_011', () => {
  const sms = STORY_BY_ID.c4_010;
  assert.equal(sms.speaker, 'mom');
  assert.equal(sms.text, '戒同所你们俩必须去一个');
  assert.equal(sms.choice.type, 'pseudo');
  assert.deepEqual(
    sms.choice.options.map((option) => [option.text, option.next]),
    [['我去吧', 'c4_011'], ['让阿砚去', 'c4_alt_1']],
  );

  const altIds = [];
  let cursor = STORY_BY_ID[sms.choice.options[1].next];
  while (cursor && cursor.id !== 'c4_011') {
    assert.equal(cursor.chapter, 'ch4');
    assert.equal(cursor.speaker, 'narrator');
    if (cursor.id !== 'c4_alt_3') assert.equal('choice' in cursor, false, `${cursor.id} 不应有选择`);
    altIds.push(cursor.id);
    assert.ok(altIds.length <= 6, '愧疚支线必须汇回主线');
    cursor = cursor.next ? STORY_BY_ID[cursor.next] : null;
  }
  assert.equal(cursor?.id, 'c4_011', '愧疚支线必须汇回 c4_011');
  assert.deepEqual(altIds, ['c4_alt_1', 'c4_alt_2', 'c4_alt_3']);

  const forced = STORY_BY_ID.c4_alt_3;
  assert.equal(forced.next, 'c4_011');
  assert.equal(forced.choice.type, 'forced');
  assert.equal(forced.choice.options.length, 1);
  assert.deepEqual(forced.choice.options, [{ text: '我去吧', next: 'c4_011' }]);
  assert.match(forced.text, /愧疚/);
  assert.match(STORY_BY_ID.c4_alt_1.text + STORY_BY_ID.c4_alt_2.text + forced.text, /阿砚/);

  assert.deepEqual(
    STORY.filter((node) => node.choice?.type === 'forced').map((node) => node.id),
    ['c4_alt_3'],
  );
  assert.deepEqual(
    STORY.filter((node) => node.choice).map((node) => node.id),
    ['c4_010', 'c4_alt_3', 'c5_006', 'c5_012'],
    '全剧只应有这三处剧情抉择与一个 forced 节点',
  );
  // 选择“我去吧”后沿主线立即到达短信回复节点。
  assert.equal(STORY_BY_ID.c4_011.next, 'c4_012');
  assert.ok(STORY_BY_ID.c4_012.text.includes('阿砚怕痛，他受不了的'));
});

test('第五章两处抉择各带两个分支节点，共 8 个分支节点并全部汇回主线', () => {
  const ch5 = STORY.filter((node) => node.chapter === 'ch5');
  assert.equal(ch5.length, 25);
  const ch5Choices = ch5.filter((node) => node.choice);
  assert.deepEqual(ch5Choices.map((node) => node.id), ['c5_006', 'c5_012']);
  assert.ok(ch5Choices.every((node) => node.choice.type === 'pseudo'));

  const expectedShape = {
    c5_006: {
      target: 'c5_007',
      options: [
        ['撑住', ['i1_hold_1', 'i1_hold_2']],
        ['假装痊愈', ['i1_fake_1', 'i1_fake_2']],
      ],
    },
    c5_012: {
      target: 'c5_013',
      options: [
        ['撑住', ['i2_hold_1', 'i2_hold_2']],
        ['假装痊愈', ['i2_fake_1', 'i2_fake_2']],
      ],
    },
  };

  // 第五章仅沿 node.next 的主线，应为 17 节点且完全绕开 8 个分支。
  const main = walkMain('c6_001');
  assert.equal(main.endedAt, 'c6_001');
  const mainCh5 = main.ids.filter((id) => STORY_BY_ID[id].chapter === 'ch5');
  assert.equal(mainCh5.length, 17);

  const branchIds = [];
  for (const [choiceId, shape] of Object.entries(expectedShape)) {
    const choiceNode = STORY_BY_ID[choiceId];
    assert.equal(choiceNode.next, shape.target, `${choiceId}.next 应为 ${shape.target}`);
    assert.deepEqual(choiceNode.choice.options.map((option) => option.text),
      shape.options.map(([text]) => text), `${choiceId} 选项文字/顺序不符`);
    shape.options.forEach(([text, expectedBranch], optionIndex) => {
      const option = choiceNode.choice.options[optionIndex];
      const chain = [];
      let node = STORY_BY_ID[option.next];
      while (node && node.id !== shape.target) {
        assert.equal(node.chapter, 'ch5', `${node.id} 应在第五章`);
        assert.equal('choice' in node, false, `分支节点 ${node.id} 不应再有选择`);
        chain.push(node.id);
        assert.ok(chain.length <= 4, `${choiceId} 的「${text}」分支未汇合`);
        node = node.next ? STORY_BY_ID[node.next] : null;
      }
      assert.equal(node?.id, shape.target, `${choiceId} 的「${text}」必须汇入 ${shape.target}`);
      assert.deepEqual(chain, expectedBranch, `${choiceId} 的「${text}」分支链不符`);
      for (const id of chain) {
        assert.equal(mainCh5.includes(id), false, `分支节点 ${id} 不应出现在第五章主线上`);
        assert.equal(branchIds.includes(id), false, `分支节点 ${id} 被多条选项共用`);
        branchIds.push(id);
      }
      const texts = chain.map((id) => STORY_BY_ID[id].text).join('');
      assert.ok(texts.length > 20, `${choiceId} 的「${text}」缺少分支独白`);
    });
  }
  assert.equal(branchIds.length, 8);
  assert.equal(new Set(branchIds).size, 8);
  assert.equal(ch5.length, mainCh5.length + branchIds.length);
  const fullMain = walkMain(null);
  assert.equal(fullMain.endedAt, null);
  assert.equal(fullMain.ids.length, STORY.length - 3 - 8, '纯 next 主线为 118 - 3 愧疚 - 8 白房间分支');
  assert.equal(fullMain.ids.at(-1), 'f_008');
  assert.equal(main.ids.length + 24, fullMain.ids.length, 'c6 16 节点 + 终章 8 节点应接在第五章主线之后');
});

test('终章：原文三行收束，风强度 0.2→1 严格递增，最终节点 rooftop-final', () => {
  const finale = STORY.filter((node) => node.chapter === 'finale');
  assert.equal(finale.length, 8);
  assert.deepEqual(finale.map((node) => node.id), ['f_001', 'f_002', 'f_003', 'f_004', 'f_005', 'f_006', 'f_007', 'f_008']);
  for (let index = 0; index < finale.length - 1; index += 1) {
    assert.equal(finale[index].next, finale[index + 1].id);
    assert.equal('choice' in finale[index], false);
  }
  const wind = finale
    .flatMap((node) => tokens(node.effect))
    .filter((token) => token.startsWith('wind:'))
    .map((token) => Number(token.slice(5)));
  assert.deepEqual(wind, [0.2, 0.34, 0.48, 0.62, 0.76, 0.88, 1]);
  for (let index = 1; index < wind.length; index += 1) assert.ok(wind[index] > wind[index - 1]);

  const last = finale.at(-1);
  assert.equal(last.next, null);
  assert.equal(last.effect, 'rooftop-final');
  assert.equal(last.bg, 'rooftop');
  assert.equal(last.sprite, 'none');
  assert.equal(last.bgm, 'silent');
  assert.equal(last.text, FINAL_LINES);
  // 单一终局：终章所有节点最终只能流向 f_008，没有额外结局分支。
  assert.ok(finale.slice(0, -1).every((node) => !node.choice && node.next));
});

test('13 个故事背景与 6 段 BGM 均在节点中出现，且与素材清单一致', () => {
  const storyBgs = [...new Set(STORY.map((node) => node.bg).filter(Boolean))];
  assert.equal(storyBgs.length, 13);
  assert.deepEqual([...storyBgs].sort(), [...EXPECTED_BACKGROUNDS].sort());
  assert.deepEqual(
    Object.keys(BACKGROUNDS).filter((id) => id !== 'title').sort(),
    [...EXPECTED_BACKGROUNDS].sort(),
  );
  for (const id of EXPECTED_BACKGROUNDS) assert.ok(storyBgs.includes(id), `故事未使用背景 ${id}`);
  assert.equal(Object.keys(BACKGROUNDS).length, 14, '素材清单含标题底图共 14 背景');
  assert.equal(storyBgs.includes('title'), false, 'title 仅用于标题页');
  assert.equal(STORY_BY_ID.c5_001.bg, 'facility_corridor');
  assert.equal(STORY_BY_ID.c5_002.bg, 'facility_room');
  assert.equal(STORY_BY_ID.f_001.bg, 'rooftop');

  const storyBgms = [...new Set(STORY.map((node) => node.bgm).filter((name) => name && name !== 'silent'))];
  assert.equal(storyBgms.length, 6);
  assert.deepEqual([...storyBgms].sort(), [...EXPECTED_BGMS].sort());
  assert.deepEqual(Object.keys(BGM).sort(), [...EXPECTED_BGMS].sort());
  for (const id of EXPECTED_BGMS) assert.ok(storyBgms.includes(id), `故事未使用 BGM ${id}`);
});
