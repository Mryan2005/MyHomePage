import {avatarUrl} from './config/avatar';
import {siteOrigin, type Page} from './config/pages';
import {contactslist} from './data/contacts';
import {workslist} from './data/works';

const image = siteOrigin + avatarUrl;
const profile = {
    '@type': 'Person',
    '@id': siteOrigin + '/home#person',
    name: 'Mryan2005',
    alternateName: '夜桜閑客',
    url: siteOrigin + '/home',
    image,
    sameAs: contactslist.filter(contact => contact.valid && contact.url.startsWith('https://')).map(contact => contact.url),
};

function mainEntity(page: Page) {
    if (page.path === 'home') return profile;
    if (page.path === 'works') {
        return {
            '@type': 'ItemList',
            itemListElement: workslist.filter(work => work.public).map((work, i) => ({
                '@type': 'ListItem', position: i + 1, name: work.title, url: work.url,
            })),
        };
    }
}

export function PageMetadata({page}: {page: Page}) {
    const {title, description} = page;
    const url = siteOrigin + '/' + page.path;
    const schema = {
        '@context': 'https://schema.org',
        '@type': page.type,
        name: title,
        description,
        url,
        inLanguage: 'zh-CN',
        isPartOf: {'@type': 'WebSite', name: 'Mryan2005', url: siteOrigin + '/'},
        mainEntity: mainEntity(page),
    };

    // React 19 hoists document metadata into <head> and updates it on navigation.
    return (
        <>
            <title>{title}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={url} />
            <meta property="og:type" content={page.path === 'home' ? 'profile' : 'website'} />
            <meta property="og:site_name" content="Mryan2005" />
            <meta property="og:locale" content="zh_CN" />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={url} />
            <meta property="og:image" content={image} />
            <meta property="og:image:alt" content="夜桜閑客的头像" />
            <meta name="twitter:card" content="summary" />
            <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replace(/</g, '\\u003c')}} />
        </>
    );
}
