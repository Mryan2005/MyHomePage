import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {PassThrough} from 'node:stream';
import compression from 'compression';
import express from 'express';
import {renderToPipeableStream} from 'react-dom/server';
import {StaticRouter} from 'react-router-dom';
import {App} from './app/app';

const browserDist = join(import.meta.dirname, '../browser');
const index = readFileSync(join(browserDist, 'index.html'), 'utf8').replace(
    '<div id="root">',
    '<div id="root" data-ssr>',
);
const [beforeApp, afterApp] = index.split('<!--app-html-->');
const pages = new Set(['/home', '/works', '/travel', '/now', '/files', '/contact']);
const app = express();

app.use(compression());
app.use(express.static(browserDist, {index: false, redirect: false}));

app.get('/{*path}', (request, response) => {
    const path = request.path.replace(/\/+$/, '') || '/';
    if (!pages.has(path)) {
        response.redirect('/home');
        return;
    }

    let renderFailed = false;
    let finished = false;
    const markup = (
        <StaticRouter location={request.originalUrl}>
            <App hostname={request.hostname} />
        </StaticRouter>
    );

    const stream = renderToPipeableStream(markup, {
        onAllReady() {
            const content = new PassThrough();
            response
                .status(renderFailed ? 500 : 200)
                .type('html')
                .write(beforeApp);
            content.pipe(response, {end: false});
            content.on('end', () => {
                finished = true;
                response.end(afterApp);
            });
            stream.pipe(content);
        },
        onShellError(error) {
            response.status(500).type('text').send('Unable to render this page.');
            console.error(error);
        },
        onError(error) {
            renderFailed = true;
            console.error(error);
        },
    });
    const timeout = setTimeout(stream.abort, 10_000);
    response.on('close', () => {
        clearTimeout(timeout);
        if (!finished) stream.abort();
    });
});

const port = Number(process.env['PORT'] ?? 4000);
app.listen(port, () => console.info(`MyHomePage SSR listening on port ${port}`));
