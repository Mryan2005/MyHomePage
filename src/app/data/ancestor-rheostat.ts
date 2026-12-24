import {translations, type Locale} from '../i18n';

export interface AncestorRank {
    level: number;
    name: Record<Locale, string>;
    description: Record<Locale, string>;
    image: string;
    accent: string;
}

// 初始风评档位；当前状态由该档位对应的 ANCESTOR_FORWARD_HINT 获取。
export const ANCESTOR_CURRENT_VIBE = 1;

// 是否允许拉到低于“当前风评”档位的位置。设为 false 时，滑片最低只能回到当前风评档位。
export const ANCESTOR_ALLOW_PULL_BACK = false;

// 禁止回拉时会随机显示其中一条提示。
export const ANCESTOR_BLOCKED_BACKWARD_MESSAGES = [
    translations(
        '欸！别往回拉了，再往回走，就真的是裤衩都不剩了',
        '欸！別再往回拉了，再退下去，真的連底褲都不剩了',
        'Hey, stop pulling back! Any further and I’ll lose my underwear too!',
        'ちょっと、もう戻さないで！ これ以上戻ったらパンツまでなくなるよ！',
    ),
];

// 成功往前拉时显示的提示，键为目标档位（0-5）。
export const ANCESTOR_FORWARD_HINT: Record<number, Record<Locale, string>> = {
    0: translations('被考研试题折磨得死去活来', '被研究所考題折磨得死去活來', 'These grad school exams are killing me.', '院試の問題にボロボロにされた…'),
    1: translations('我要上岸', '我要上榜', 'I’m getting into grad school!', '絶対に院試に受かるぞ！'),
    2: translations('阿海，今后也请多多指教啦', '阿海，今後也請多多指教啦', 'Ah Hai, here’s to more adventures together!', '阿海、これからもよろしくね！'),
    3: translations('该弃code炒股了', '該棄 code 炒股了', 'Time to trade code for stocks.', 'そろそろコードを捨てて株をやるか。'),
    4: translations('立足港沪，神性初显。', '立足港滬，神性初顯。', 'Hong Kong and Shanghai are home. Divinity stirs.', '香港と上海に根を下ろし、神の片鱗を見せる。'),
    5: translations('登上龙虎榜，尽显龙象', '登上龍虎榜，盡顯龍象', 'Made the Dragon and Tiger list. Behold my power!', '龍虎榜に名を連ね、龍と象の力を見せつける'),
};

export const ANCESTOR_RANKS: AncestorRank[] = [
    {
        level: 0,
        name: translations('小难閑客', '小難閑客', 'Poor Xianke', '不憫な閑客'),
        description: translations('一无是处', '一無是處', 'Good for nothing', '取り柄なし'),
        image: '/assets/images/ancestor-ranks/rank-0.png',
        accent: '#7aa0c8',
    },
    {
        level: 1,
        name: translations('牢閑客', '牢閑客', 'Old Xianke', '牢閑客'),
        description: translations('毫无成就', '毫無成就', 'Nothing to show for it', '実績なし'),
        image: '/assets/images/ancestor-ranks/rank-1.png',
        accent: '#c45a4a',
    },
    {
        level: 2,
        name: translations('閑客子', '閑客子', 'Master Xianke', '閑客子'),
        description: translations('还在干这行，不好不坏', '還在做這行，不好不壞', 'Still at it, doing okay', 'この道でぼちぼちやっている'),
        image: '/assets/images/ancestor-ranks/rank-2.png',
        accent: '#8aa7d9',
    },
    {
        level: 3,
        name: translations('閑客圣', '閑客聖', 'Saint Xianke', '閑客聖'),
        description: translations('有所作为', '有所作為', 'Making a mark', 'ひとかどの人物に'),
        image: '/assets/images/ancestor-ranks/rank-3.png',
        accent: '#e8c56a',
    },
    {
        level: 4,
        name: translations('閑客神', '閑客神', 'God Xianke', '閑客神'),
        description: translations('立足港沪', '立足港滬', 'At home in Hong Kong and Shanghai', '香港と上海に根を下ろす'),
        image: '/assets/images/ancestor-ranks/rank-4.png',
        accent: '#ffc85c',
    },
    {
        level: 5,
        name: translations('閑客祖', '閑客祖', 'Ancestor Xianke', '閑客祖'),
        description: translations('弃笔炒股', '棄筆炒股', 'Traded the pen for stocks', '筆を置いて株取引へ'),
        image: '/assets/images/ancestor-ranks/rank-5.png',
        accent: '#ffd56a',
    },
];
