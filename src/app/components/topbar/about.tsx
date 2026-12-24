import {GlassLink} from '../controls/glass-controls';
import {localize, useLocale} from '../../i18n';
import type {Page} from '../../config/pages';

export function AboutContent({page}: {page: Page}) {
    const locale = useLocale();
    switch (page.path) {
        case 'home':
            return <>
                <p>{localize(locale,
                    '这是 Mryan2005 的个人主页，展示作品、旅行足迹、任务进展、文件分享和联系方式。',
                    '這是 Mryan2005 的個人首頁，展示作品、旅行足跡、任務進度、共享檔案和聯絡方式。',
                    'This is Mryan2005’s personal site. Explore my projects, travels, current plans and shared files, or get in touch.',
                    'Mryan2005 のホームページです。作品や旅の記録、近況、共有ファイル、連絡先をまとめています。')}</p>
                <p>{localize(locale,
                    '本站使用 React 构建，设计风格致敬 Apple 的简洁美学。',
                    '本站使用 React 建置，設計風格向 Apple 的簡約美學致敬。',
                    'I built this site with React and took design inspiration from Apple’s minimalist style.',
                    'React で制作し、Apple のシンプルなデザインを参考にしました。')}</p>
            </>;
        case 'works':
            return <p>{localize(locale,
                '这里列出了我的开源项目和个人作品。每个项目都标明了仓库是公开还是私有，点击项目名称可打开对应链接。',
                '這裡列出我的開源專案和個人作品。每個專案都標明儲存庫是公開還是私人，點選名稱即可開啟連結。',
                'These are my open-source and personal projects. Each badge tells you whether the repository is public or private. Select a title to open the project.',
                'オープンソースや個人で制作した作品の一覧です。リポジトリの公開・非公開を表示しています。作品名を選ぶとリンクが開きます。')}</p>;
        case 'travel':
            return <p>{localize(locale,
                '这张互动地图用 Where Have I Been 项目的数据展示我去过的地方。',
                '這張互動地圖使用 Where Have I Been 專案的資料，展示我去過的地方。',
                'This interactive map uses data from Where Have I Been to show the places I’ve visited.',
                'Where Have I Been のデータを使って、今まで訪れた場所を地図に表示しています。')}</p>;
        case 'now':
            return <p>
                {localize(locale, '这个近况页面的灵感来自 ', '這個近況頁面的靈感來自 ', 'Inspired by ', 'このページは ')}
                <GlassLink href="https://nownownow.com" target="_blank" rel="noreferrer">nownownow.com</GlassLink>
                {localize(locale, '，记录我最近在关注和忙碌的事。', '，記錄我最近關注和忙碌的事。', ', this page is about what I’m focused on right now.', ' を参考に、最近取り組んでいることをまとめています。')}
            </p>;
        case 'files':
            return <p>{localize(locale,
                '这里列出了我分享的文件和云端文档。状态标记会显示链接是否可用。',
                '這裡列出我分享的檔案和雲端文件。狀態標記會顯示連結是否可用。',
                'Browse my shared files and cloud documents. Status indicators show whether each link is available.',
                '共有ファイルとクラウド上の文書の一覧です。リンクが利用できるかどうかはステータスで確認できます。')}</p>;
        case 'contact':
            return <p>{localize(locale,
                '这里列出了联系我的方式。每项都标明是否有效，点击名称可打开对应链接。',
                '這裡列出我的聯絡方式。每項都標明是否有效，點選名稱即可開啟連結。',
                'Here’s how to reach me. Each badge shows whether the contact method is available. Select a name to open its link.',
                '連絡先の一覧です。各項目に利用状況を表示しています。名前を選ぶとリンクが開きます。')}</p>;
    }
}
