import fileStatusHandler from '../api/file-status';
import {copyFileSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {text} from 'node:stream/consumers';
import compression from 'compression';
import express from 'express';
import {prerenderToNodeStream} from 'react-dom/static';
import {StaticRouter} from 'react-router-dom';
import {App} from './app/app';
import {findPage, pages, siteOrigin} from './app/config/pages';

const browserDist = join(import.meta.dirname, '../browser');
const template = join(import.meta.dirname, 'template.html');
const index = join(browserDist, 'index.html');
const building = process.argv.includes('--prerender');

// Preserve Vite's hashed scripts and styles before replacing index.html with Home.
if (building) copyFileSync(index, template);
const head = readFileSync(template, 'utf8').split('<head>')[1].split('</head>')[0];

async function render(location: string, hostname: string) {
    const {prelude} = await prerenderToNodeStream(
        <html lang="zh-CN">
            <head dangerouslySetInnerHTML={{__html: head}} />
            <body>
                <div id="root" data-ssr={hostname}>
                    <StaticRouter location={location}>
                        <App hostname={hostname} />
                    </StaticRouter>
                </div>
            </body>
        </html>,
        {
            // Inline completed Suspense boundaries, even when the HTML is large.
            // Otherwise React can put /now outside <main> until a script moves it.
            progressiveChunkSize: Infinity,
            signal: AbortSignal.timeout(10000),
            onError(error) { throw error; },
        },
    );
    return text(prelude);
}

async function generatePages() {
    const hostname = new URL(siteOrigin).hostname;
    for (const {path} of pages) {
        const html = await render('/' + path, hostname);
        writeFileSync(join(browserDist, path + '.html'), html);
    }
    copyFileSync(join(browserDist, 'home.html'), index);
    const urls = pages.map(({path}) => '  <url><loc>' + siteOrigin + '/' + path + '</loc></url>');
    writeFileSync(join(browserDist, 'sitemap.xml'), [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls,
        '</urlset>',
        '',
    ].join('\n'));
    writeFileSync(join(browserDist, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + siteOrigin + '/sitemap.xml\n');
}

function serve() {
    const app = express();
    app.use(compression());
    app.get('/api/file-status', fileStatusHandler);
    app.use(express.static(browserDist, {index: false, redirect: false}));
    app.get('/{*path}', async (request, response) => {
        if (!findPage(request.path)) {
            response.redirect('/home');
            return;
        }
        response.type('html').send(await render(request.originalUrl, request.hostname));
    });

    const port = Number(process.env['PORT'] ?? 4000);
    app.listen(port, () => console.info(`MyHomePage SSR listening on port ${port}`));
}

if (building) await generatePages();
else serve();
