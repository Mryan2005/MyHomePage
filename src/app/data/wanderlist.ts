import {translations, type Locale} from '../i18n';

export type WanderlistStatus = 'visited' | 'wishlist';

export interface WanderlistPlace {
    id: string;
    title: Record<Locale, string>;
    location: Record<Locale, string>;
    image?: string;
    status: WanderlistStatus;
}

export const WANDERLIST_DEFAULT_IMAGE = '/assets/images/wanderlist/unvisited-default.png';

// Demo 数据，不代表真实旅行记录；可直接替换、增删以下条目。
// status: 'visited' = 已去过，'wishlist' = 想去。
// image 支持远程图片 URL 或 /assets/images/... 本地路径。
// 未配置 image 的目的地显示为文字条目。照片加载失败时回退到旅行主题缺省图。
export const WANDERLIST: readonly WanderlistPlace[] = [
    {
        id: 'shanghai',
        title: translations('漫步外滩', '漫步外灘', 'A Walk Along the Bund', '外灘を散歩'),
        location: translations('中国上海', '中國上海', 'Shanghai, China', '中国・上海'),
        image: 'https://images.unsplash.com/photo-1548919973-5cef591cdbc9?auto=format&fit=crop&w=800&q=80',
        status: 'visited',
    },
    {
        id: 'great-wall',
        title: translations('登长城', '登長城', 'Walk the Great Wall', '万里の長城を歩く'),
        location: translations('中国北京', '中國北京', 'Beijing, China', '中国・北京'),
        image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=800&q=80',
        status: 'visited',
    },
    {
        id: 'kyoto',
        title: translations('在京都慢慢过几天', '在京都慢慢過幾天', 'Slow Days in Kyoto', '京都でのんびり過ごす休日'),
        location: translations('日本京都', '日本京都', 'Kyoto, Japan', '日本・京都'),
        status: 'wishlist',
    },
    {
        id: 'rome',
        title: translations('探访罗马斗兽场', '探訪羅馬競技場', 'Explore the Colosseum', 'コロッセオを巡る'),
        location: translations('意大利罗马', '義大利羅馬', 'Rome, Italy', 'イタリア・ローマ'),
        image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
        status: 'visited',
    },
    {
        id: 'iceland',
        title: translations('追寻冰岛的瀑布', '追尋冰島的瀑布', 'Chase Icelandic Waterfalls', 'アイスランドの滝巡り'),
        location: translations('冰岛', '冰島', 'Iceland', 'アイスランド'),
        status: 'wishlist',
    },
    {
        id: 'paris',
        title: translations('巴黎的午后', '巴黎的午後', 'An Afternoon in Paris', 'パリの午後'),
        location: translations('法国巴黎', '法國巴黎', 'Paris, France', 'フランス・パリ'),
        image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80',
        status: 'visited',
    },
    {
        id: 'dolomites',
        title: translations('徒步穿越多洛米蒂山脉', '健行穿越多洛米蒂山脈', 'Hike the Dolomites', 'ドロミーティでハイキング'),
        location: translations('意大利多洛米蒂山脉', '義大利多洛米蒂山脈', 'Dolomites, Italy', 'イタリア・ドロミーティ'),
        status: 'wishlist',
    },
    {
        id: 'swiss-alps',
        title: translations('在阿尔卑斯山的天空下', '在阿爾卑斯山的天空下', 'Under an Alpine Sky', 'アルプスの空の下で'),
        location: translations('瑞士阿尔卑斯山', '瑞士阿爾卑斯山', 'Swiss Alps, Switzerland', 'スイス・アルプス'),
        status: 'wishlist',
    },
    {
        id: 'cinque-terre',
        title: translations('漫步五彩海岸', '漫步繽紛海岸', 'Wander the Colorful Coast', '色鮮やかな海辺を歩く'),
        location: translations('意大利五渔村', '義大利五漁村', 'Cinque Terre, Italy', 'イタリア・チンクエテッレ'),
        status: 'wishlist',
    },
    {
        id: 'new-zealand',
        title: translations('沿着风景最美的路走', '沿著風景最美的路走', 'Take the Scenic Route', '景色のいい道を行く'),
        location: translations('新西兰南岛', '紐西蘭南島', 'South Island, New Zealand', 'ニュージーランド・南島'),
        status: 'wishlist',
    },
];
