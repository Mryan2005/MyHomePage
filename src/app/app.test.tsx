import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {App} from './app';
import {refraction} from './components/controls/lens-optics';
import {PhotoViewer} from './components/photo-viewer/photo-viewer.component';
import type {GithubDiscussion} from './interfaces/github-discussion';

vi.mock('./config/home-notification', () => ({
    homeNotification: {sender: '夜桜閑客', message: '新消息', avatar: '/test.webp'},
}));

function renderPage(path: string, hostname = 'localhost') {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <App hostname={hostname} />
        </MemoryRouter>,
    );
}

beforeEach(() => {
    // Browser geometry is covered by the real-browser parity check.
    if (!HTMLDialogElement.prototype.showModal) {
        HTMLDialogElement.prototype.showModal = function () {
            this.open = true;
        };
        HTMLDialogElement.prototype.close = function () {
            this.open = false;
            this.dispatchEvent(new Event('close'));
        };
    }
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe() {}
            disconnect() {}
        },
    );
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

describe('homepage routing', () => {
    it('keeps search metadata in sync when navigating without a reload', () => {
        renderPage('/home');
        const canonical = () => document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
        expect(canonical()).toBe('https://index.mryan2005.top/home');
        const homeTitle = document.title;
        fireEvent.click(screen.getByRole('link', {name: 'Works'}));
        expect(document.title).not.toBe(homeTitle);
        expect(canonical()).toBe('https://index.mryan2005.top/works');
        expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
        const schema = JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!);
        expect(schema.url).toBe(canonical());
        expect(schema.mainEntity['@type']).toBe('ItemList');
    });

    it('shows the same notification on each page load but only once during navigation', () => {
        const firstVisit = renderPage('/');
        const trigger = () => screen.getByRole('button', {name: '主页消息'});
        expect(screen.getByRole('status').textContent).toContain('新消息');
        fireEvent.click(screen.getByRole('button', {name: '关闭消息'}));
        for (const name of ['Works', 'Contact', 'Home']) {
            fireEvent.click(screen.getByRole('link', {name}));
            expect(trigger().getAttribute('aria-expanded')).toBe('false');
        }
        firstVisit.unmount();

        renderPage('/home');
        expect(screen.getByRole('status').textContent).toContain('新消息');
    });

    it('keeps the bell available on other pages without repeating a manually read message', () => {
        renderPage('/works');
        const trigger = () => screen.getByRole('button', {name: '主页消息'});
        expect(trigger().getAttribute('aria-expanded')).toBe('false');
        fireEvent.click(trigger());
        expect(screen.getByRole('status').textContent).toContain('新消息');
        fireEvent.keyDown(document, {key: 'Escape'});
        fireEvent.click(screen.getByRole('link', {name: 'Home'}));
        expect(trigger().getAttribute('aria-expanded')).toBe('false');
    });

    it('renders the clear glass material without blur or tint', () => {
        const {container} = renderPage('/home');
        const glass = container.querySelector<HTMLElement>('.profile-layout .glass-clear');
        expect(glass?.querySelector('feDisplacementMap')).toBeTruthy();
        expect(glass?.querySelector('feGaussianBlur')).toBeNull();
        expect(refraction(1, 5, 12, 1.5)).toBeGreaterThan(0);
        expect(refraction(4.9, 5, 12, 1.5)).toBeLessThan(0.01);
        expect(refraction(5, 5, 12, 1.5)).toBe(0);
        expect(refraction(50, 5, 12, 1.5)).toBe(0);
    });
    it.each(['/', '/help', '/unknown'])('redirects %s to Home', async (path) => {
        renderPage(path);
        expect(await screen.findByRole('heading', {name: '曾经有一个人'})).toBeTruthy();
        expect(screen.getByRole('link', {name: 'Home'}).getAttribute('aria-current')).toBe('page');
    });

    it('shows the contact link and navigates to the embedded map', () => {
        renderPage('/contact');
        expect(screen.getByRole('link', {name: 'ChatGPT: mryan2005'}).getAttribute('href')).toBe(
            'https://chatgpt.com/u/mryan2005',
        );
        const navigation = screen.getByRole('navigation', {name: 'Main navigation'});
        expect(Array.from(navigation.querySelectorAll('a'), link => link.getAttribute('href'))).toEqual([
            '/home', '/works', '/travel', '/now', '/files', '/contact',
        ]);
        fireEvent.click(screen.getByRole('link', {name: 'Travel'}));
        expect(screen.getByTitle('Travel').getAttribute('src')).toBe(
            'https://where-have-i-been-in-my-life.mryan2005.top/',
        );
        expect(screen.getByRole('button', {name: 'Wanderlist'})).toBeTruthy();
    });

    it('hides the registration footer on the configured domain', () => {
        renderPage('/home', 'index.mryan2005.top');
        expect(screen.queryByText('桂ICP备2025056585号-1')).toBeNull();
    });
});

describe('Files', () => {
    it('keeps directory selection, searching, and grid/list views connected', () => {
        const {container} = renderPage('/files');
        expect(container.querySelectorAll('.file-name').length).toBeGreaterThan(0);
        fireEvent.change(screen.getByPlaceholderText('搜索'), {target: {value: 'absent-search-value'}});
        expect(container.querySelectorAll('.file-name')).toHaveLength(0);
        fireEvent.click(screen.getByText('期末复习', {exact: true}));
        expect((screen.getByPlaceholderText('搜索') as HTMLInputElement).value).toBe('');
        fireEvent.click(screen.getByTitle('视图切换'));
        expect(container.querySelector('.file-grid')).toBeNull();
    });
});

describe('Now', () => {
    it('filters task statuses, shows details, and opens the progress panel', async () => {
        const discussion = (title: string, overrides: Partial<GithubDiscussion> = {}): GithubDiscussion => ({
            title,
            url: 'https://example.com/' + title,
            body: '**Original Markdown**',
            createdAt: '2025-01-01T00:00:00Z',
            closed: false,
            category: {name: 'Task'},
            author: {login: 'test'},
            labels: [],
            ...overrides,
        });
        const items = [
            discussion('Ongoing task'),
            discussion('Paused task', {labels: [{name: 'Pause'}]}),
            discussion('Done task', {closed: true}),
            discussion('Other category', {category: {name: 'Ideas'}}),
        ];
        vi.stubGlobal(
            'fetch',
            vi.fn(async (url: string) => ({
                ok: true,
                json: async () => (url.endsWith('update-time.json') ? {lastUpdated: '2026-01-01T13:00:00Z'} : items),
            })),
        );
        renderPage('/now');
        expect(await screen.findByRole('button', {name: /Ongoing task/})).toBeTruthy();
        expect(screen.queryByRole('button', {name: /Paused task|Done task|Other category/})).toBeNull();
        expect(screen.getByText('Original Markdown').tagName).toBe('STRONG');

        fireEvent.click(screen.getByText('暂缓', {exact: true}));
        fireEvent.click(screen.getByRole('button', {name: /Paused task/}));
        expect(screen.getByRole('heading', {name: 'Paused task'})).toBeTruthy();
        fireEvent.click(screen.getByText('已完成', {exact: true}));
        expect(screen.getByRole('button', {name: /Done task/})).toBeTruthy();
        expect(screen.getByRole('heading', {name: 'Ongoing task'})).toBeTruthy();

        fireEvent.click(screen.getByText('Statistics', {exact: true}));
        await waitFor(() => expect(document.querySelector('.progress-panel[open]')).toBeTruthy());
        expect(await screen.findAllByText('25.0%', {selector: '.legend-pct'})).toHaveLength(2);
    });
});

describe('photo preview', () => {
    it('displays the image and closes with Escape', () => {
        const onClose = vi.fn();
        render(<PhotoViewer imageUrl="/test.jpg" onClose={onClose} />);
        expect(screen.getByRole('dialog').querySelector('img')?.getAttribute('src')).toBe('/test.jpg');
        fireEvent.keyDown(document, {key: 'Escape'});
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('closes via the same button used on Home', () => {
        const onClose = vi.fn();
        render(<PhotoViewer imageUrl="/test.jpg" onClose={onClose} />);
        fireEvent.click(screen.getByRole('button', {name: '关闭图片'}));
        expect(onClose).toHaveBeenCalledOnce();
    });
});
