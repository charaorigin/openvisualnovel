import { createEngine } from '@charaorigin/openvn-engine';

const story = [
  '灯塔:山那边亮起一盏灯。;',
  'choose:用手电回应:signal|去山坡上找她:hill -next;',
  'label:signal;',
  ':我照着节奏闪了四下。对面又亮了两下。这回我读懂了，“到家了”。;',
  'jumpLabel:finish;',
  'label:hill;',
  ':我跑到坡顶，发现姐姐正提着灯，给晚归的人照路。;',
  'label:finish;',
  'end;',
].join('\n');

const englishStory = [
  'Keeper:A light came on beyond the hill.;',
  'choose:Flash the light:signal|Climb the hill:hill -next;',
  'label:signal;',
  ':I flashed back. The reply meant home safe.;',
  'jumpLabel:finish;',
  'label:hill;',
  ':My sister was waiting at the top of the hill.;',
  'label:finish;',
  'end;',
].join('\n');

const inputStory = [
  'getUserInput:name -title=名字 -rule=^.{2,}$ -ruleText=请输入两个字 -next;',
  ':你好，{name};',
  ':下一句;',
].join('\n');

const conditionalStory = [
  'setVar:score=2;',
  'choose:(score<1)->隐藏:a|[score>2]->禁用:a|可用:b -next;',
  'label:a;',
  ':错误;',
  'label:b;',
  ':成功;',
].join('\n');

export function createSession(mode: string | null) {
  return createEngine({
    languages:
      mode === 'language'
        ? [
            { code: 'zh-CN', label: '中文' },
            { code: 'en', label: 'English', sceneDir: 'english' },
          ]
        : undefined,
    source: {
      async readText(id) {
        if (id === 'scene/english/start.txt') return englishStory;
        if (mode === 'conditions') {
          return conditionalStory;
        }
        return mode === 'input' ? inputStory : story;
      },
    },
    textDelay: mode === 'slow' ? 1000 : 0,
  });
}
