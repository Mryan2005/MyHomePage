import {translations} from '../i18n';

export const siteOrigin = 'https://index.mryan2005.top';

export const pages = [
    {
        path: 'home', label: translations("首页", "首頁", "Home", "ホーム"), id: 'barTitleBox',
        title: translations("Mryan2005（夜桜閑客）的个人主页", "Mryan2005（夜桜閑客）的個人首頁", "Mryan2005 · Personal homepage", "Mryan2005（夜桜閑客）のホームページ"),
        description: translations("我叫 Mryan2005，也叫夜桜閑客。我学习人工智能，喜欢研究语言模型、开发软件，也写故事、学粤语。这里收录了我的个人介绍、代表项目和近况。", "我叫 Mryan2005，也叫夜桜閑客。我主修人工智慧，喜歡研究語言模型、開發軟體，也寫故事、學粵語。這裡收錄了我的自我介紹、代表專案和近況。", "I’m Mryan2005, also known as 夜桜閑客. I study AI, explore language models, build software, write stories and learn Cantonese. Here’s a little about me and what I’m working on.", "Mryan2005、別名は夜桜閑客です。AIを専攻し、言語モデルの研究やソフトウェア開発、物語の執筆、広東語の勉強をしています。自己紹介や主な作品、近況をまとめました。"),
        type: 'ProfilePage',
    },
    {
        path: 'works', label: translations("作品", "作品", "Works", "作品"), id: 'barWorksBox',
        title: translations("个人代表项目与开源作品 · Mryan2005", "代表專案與開源作品 · Mryan2005", "Selected projects and open source · Mryan2005", "主なプロジェクトとオープンソース作品 · Mryan2005"),
        description: translations("浏览 Mryan2005 的软件与机器人项目，包括 Storyline 影视项目管理系统、DeepCTR 影视推荐系统、ArmSort 多机械臂分拣系统和 NAO 语音控制机器人。", "瀏覽 Mryan2005 的軟體與機器人專案，包括 Storyline 影視專案管理系統、DeepCTR 影視推薦系統、ArmSort 多機械臂分揀系統和 NAO 語音控制機器人。", "Explore my software and robotics projects, including Storyline, a DeepCTR movie recommender, the ArmSort sorting system and a voice-controlled NAO robot.", "映像制作管理システム Storyline、DeepCTR を使った映像推薦システム、複数のロボットアームで仕分ける ArmSort、音声で操作する NAO などを紹介します。"),
        type: 'CollectionPage',
    },
    {
        path: 'travel', label: translations("旅行", "旅行", "Travel", "旅"), id: 'barTravelBox',
        title: translations("旅行足迹与地图 · Mryan2005", "旅行足跡與地圖 · Mryan2005", "Travel map · Mryan2005", "旅の記録と地図 · Mryan2005"),
        description: translations("在互动地图上查看 Mryan2005 去过的地方，或打开旅行清单，浏览去过和想去的地方。", "在互動地圖上查看 Mryan2005 去過的地方，或打開旅行清單，瀏覽去過和想去的地方。", "Explore the places I’ve visited on an interactive map, or open Wanderlist to see where I’ve been and where I’d like to go.", "これまで訪れた場所を地図でたどれます。旅リストには、行った場所とこれから行きたい場所をまとめています。"),
        type: 'WebPage',
    },
    {
        path: 'now', label: translations("近况", "近況", "Now", "近況"), id: 'barStatusBox',
        title: translations("夜桜閑客最近过得怎么样了？ · Mryan2005", "夜桜閑客最近過得怎麼樣了？ · Mryan2005", "What I’m doing now · Mryan2005", "夜桜閑客は最近どうしてる？ · Mryan2005"),
        description: translations("如果一年没见的朋友约我喝咖啡，我会聊些什么？这里记录了夜桜閑客最近的学习计划、生活近况和项目进展。", "如果和一年沒見的朋友喝咖啡，我會聊些什麼？這裡記錄了夜桜閑客最近的學習計畫、生活近況和專案進度。", "What would I tell a friend I hadn’t seen in a year over coffee? Here’s the latest on my studies, life and projects.", "一年ぶりに会う友達とコーヒーを飲むなら、何を話すだろう。最近の勉強や暮らし、プロジェクトの進み具合をつづっています。"),
        type: 'WebPage',
    },
    {
        path: 'files', label: translations("文件", "檔案", "Files", "ファイル"), id: 'barFilesBox',
        title: translations("共享文件与学习资料 · Mryan2005", "共享檔案與學習資料 · Mryan2005", "Shared files and study materials · Mryan2005", "共有ファイルと学習資料 · Mryan2005"),
        description: translations("按目录浏览 Mryan2005 分享的软件工程课程作业、期末复习资料、语言学习笔记、代码片段和数据集。", "依目錄瀏覽 Mryan2005 分享的軟體工程作業、期末複習資料、語言學習筆記、程式碼片段和資料集。", "Browse my software engineering coursework, exam revision materials, language notes, code snippets and datasets by folder.", "ソフトウェア工学の課題、期末試験の復習資料、語学ノート、コード例、データセットをフォルダー別に公開しています。"),
        type: 'CollectionPage',
    },
    {
        path: 'contact', label: translations("联系", "聯絡", "Contact", "連絡先"), id: 'barContactBox',
        title: translations("联系我 · Mryan2005（夜桜閑客）", "聯絡我 · Mryan2005（夜桜閑客）", "Contact Mryan2005 (夜桜閑客)", "お問い合わせ · Mryan2005（夜桜閑客）"),
        description: translations("通过电子邮件联系 Mryan2005，或访问我的 GitHub、个人博客、Bluesky、ChatGPT 和 ORCID 等公开主页。", "透過電子郵件聯絡 Mryan2005，或瀏覽我的 GitHub、部落格、Bluesky、ChatGPT 和 ORCID 等公開頁面。", "Email me or find me on GitHub, my blog, Bluesky, ChatGPT and ORCID.", "メールでの連絡先と、GitHub、ブログ、Bluesky、ChatGPT、ORCID などの公開プロフィールを掲載しています。"),
        type: 'ContactPage',
    },
] as const;

export type Page = (typeof pages)[number];

export function findPage(pathname: string) {
    const path = pathname.replace(/\/+$/, '');
    return pages.find(page => '/' + page.path === path);
}
