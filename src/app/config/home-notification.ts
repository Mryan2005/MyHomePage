import type {Locale} from '../i18n';
// 每次打开或刷新首页自动弹出一次，站内切换页面不会重复弹出。留空 message 可关闭通知和顶栏入口。
export const homeNotification: {
    sender: string;
    avatar: string;
    message: string;
    localized?: Partial<Record<Locale, string>>;
} = {
    sender: '夜桜閑客',
    avatar: '/assets/images/notification-avatar.webp',
    message: '考试结束了，希望能一志愿上岸，求求了',
    localized: {
        'zh-TW': '考試結束了，希望能考上第一志願，拜託了！',
        en: 'Exams are over! Please, please let me get into my first-choice grad school.',
        ja: '試験が終わった！ どうか、どうか第一志望の大学院に受かりますように。',
    },
};
