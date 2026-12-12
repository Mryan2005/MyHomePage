// Check exactly what a crawler gets from the static deployment, without executing scripts.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const read = file => readFileSync(new URL('../dist/myhomeIndex/browser/' + file, import.meta.url), 'utf8');
const sitemap = new JSDOM(read('sitemap.xml'), {contentType: 'application/xml'}).window.document;
const urls = [...sitemap.querySelectorAll('url > loc')].map(loc => new URL(loc.textContent));
const paths = urls.map(url => url.pathname);
const origin = urls[0].origin;

assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'));
assert.equal(read('index.html'), read('home.html'));
assert.equal(new Set(paths).size, paths.length);

const titles = new Set();
const descriptions = new Set();
for (const url of urls) {
    const path = url.pathname;
    const doc = new JSDOM(read(path.slice(1) + '.html')).window.document;
    const one = selector => {
        const elements = doc.querySelectorAll(selector);
        assert.equal(elements.length, 1, path + ' expected one ' + selector);
        return elements[0];
    };
    assert.equal(url.origin, origin);
    assert.equal(one('head link[rel="canonical"]').href, url.href);
    assert.equal(one('head meta[property="og:url"]').content, url.href);
    assert.equal(JSON.parse(one('script[type="application/ld+json"]').textContent).url, url.href);
    titles.add(one('head title').textContent.trim());
    descriptions.add(one('head meta[name="description"]').content.trim());
    assert.deepEqual([...doc.querySelectorAll('nav a')].map(a => a.getAttribute('href')), paths);
    assert.ok(one('main h1').textContent.trim());
    assert.equal(doc.querySelector('main template'), null, path + ' requires JavaScript to display its content');
    if (path === '/files') assert.ok(doc.querySelector('noscript a[href]'));
    if (path === '/now') assert.ok(one('main article').textContent.trim());
    if (path === '/works') assert.ok(doc.querySelector('main a[href^="https://github.com/"]'));
}
assert.equal(titles.size, urls.length);
assert.equal(descriptions.size, urls.length);
assert.ok(!titles.has('') && !descriptions.has(''));
console.log('Verified crawlable HTML for', paths.join(', '));
