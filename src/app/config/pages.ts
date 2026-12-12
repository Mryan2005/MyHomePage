export const siteOrigin = 'https://index.mryan2005.top';

export const pages = [
    {
        path: 'home', label: 'Home', id: 'barTitleBox',
        title: 'Mryan2005（夜桜閑客）的个人主页',
        description: '我叫 Mryan2005，也叫夜桜閑客。我学习人工智能，喜欢研究语言模型、开发软件，也写故事、学粤语。这里收录了我的个人介绍、代表项目和近况。',
        type: 'ProfilePage',
    },
    {
        path: 'works', label: 'Works', id: 'barWorksBox',
        title: '个人代表项目与开源作品 · Mryan2005',
        description: '浏览 Mryan2005 的软件与机器人项目，包括 Storyline 影视项目管理系统、DeepCTR 影视推荐系统、ArmSort 多机械臂分拣系统和 NAO 语音控制机器人。',
        type: 'CollectionPage',
    },
    {
        path: 'travel', label: 'Travel', id: 'barTravelBox',
        title: '旅行足迹与地图 · Mryan2005',
        description: '在互动地图上查看 Mryan2005 去过的地方，或打开 Wanderlist，按已到访和想去的地点浏览旅行清单。',
        type: 'WebPage',
    },
    {
        path: 'now', label: 'Now', id: 'barStatusBox',
        title: '夜桜閑客最近过得怎么样了？ · Mryan2005',
        description: '如果一年没见的朋友约我喝咖啡，我会聊些什么？这里记录了夜桜閑客最近的学习计划、生活近况和项目进展。',
        type: 'WebPage',
    },
    {
        path: 'files', label: 'Files', id: 'barFilesBox',
        title: '共享文件与学习资料 · Mryan2005',
        description: '按目录浏览 Mryan2005 分享的软件工程课程作业、期末复习资料、语言学习笔记、代码片段和数据集。',
        type: 'CollectionPage',
    },
    {
        path: 'contact', label: 'Contact', id: 'barContactBox',
        title: '联系我 · Mryan2005（夜桜閑客）',
        description: '通过电子邮件联系 Mryan2005，或访问我的 GitHub、个人博客、Bluesky、ChatGPT 和 ORCID 等公开主页。',
        type: 'ContactPage',
    },
] as const;

export type Page = (typeof pages)[number];

export function findPage(pathname: string) {
    const path = pathname.replace(/\/+$/, '');
    return pages.find(page => '/' + page.path === path);
}
