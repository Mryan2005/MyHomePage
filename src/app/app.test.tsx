import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {App} from './app';
import {shade} from '../../assembly/rim';
import {ray, rimProfile} from './components/controls/lens-optics';
import {advance, capillaryMode} from './components/controls/glass-spring';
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
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['zh-CN']);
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
    vi.restoreAllMocks();
});

describe('homepage routing', () => {
    it('keeps search metadata in sync when navigating without a reload', () => {
        renderPage('/home');
        const canonical = () => document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
        expect(canonical()).toBe('https://index.mryan2005.top/home');
        const homeTitle = document.title;
        fireEvent.click(screen.getByRole('link', {name: '作品'}));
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
        for (const name of ['作品', '联系', '首页']) {
            fireEvent.click(screen.getByRole('link', {name}));
            expect(trigger().getAttribute('aria-expanded')).toBe('false');
        }
        firstVisit.unmount();

        renderPage('/home');
        expect(screen.getByRole('status').textContent).toContain('新消息');
    });

    it('clips the lower rim only while the notification overlaps the home panel', () => {
        const {container} = renderPage('/home');
        const panel = container.querySelector<HTMLElement>('.profile-layout')!;
        const card = container.querySelector<HTMLElement>('#home-message')!;
        const viewport = card.querySelector<SVGSVGElement>(':scope > .glass-surface > svg')!;
        expect(viewport.style.width).toBe('100%');
        expect(viewport.style.height).toBe('100%');
        const request = vi.fn((_callback: FrameRequestCallback) => 1);
        vi.stubGlobal('requestAnimationFrame', request);
        vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(new DOMRect(64, 77, 1152, 660));
        const box = vi.spyOn(card, 'getBoundingClientRect');
        card.style.borderTopLeftRadius = '25px';
        const scroll = (rect: DOMRect) => {
            box.mockReturnValue(rect);
            fireEvent.scroll(panel.parentElement!);
            request.mock.calls.at(-1)![0](16);
            return panel.style.getPropertyValue('--profile-rim-clip');
        };
        expect(scroll(new DOMRect(914, 63, 350, 80))).toContain('M875 -14 H1175 A25 25');
        expect(scroll(new DOMRect(1300, 63, 350, 80))).toBe('');
        expect(scroll(new DOMRect(914, 63, 350, 80))).not.toBe('');
        fireEvent.click(screen.getByRole('button', {name: '关闭消息'}));
        expect(scroll(new DOMRect())).toBe('');
    });

    it('keeps the bell available on other pages without repeating a manually read message', () => {
        renderPage('/works');
        const trigger = () => screen.getByRole('button', {name: '主页消息'});
        expect(trigger().getAttribute('aria-expanded')).toBe('false');
        fireEvent.click(trigger());
        expect(screen.getByRole('status').textContent).toContain('新消息');
        fireEvent.keyDown(document, {key: 'Escape'});
        fireEvent.click(screen.getByRole('link', {name: '首页'}));
        expect(trigger().getAttribute('aria-expanded')).toBe('false');
    });

    it('uses the latest mouse position once per frame and cancels pending updates on leave', () => {
        const {container} = renderPage('/home');
        const nav = screen.getByRole('navigation', {name: '主导航'});
        const drop = container.querySelector<HTMLElement>('.nav-drop')!;
        const schedule = vi.fn((_callback: FrameRequestCallback) => 42);
        const cancel = vi.fn();
        vi.stubGlobal('requestAnimationFrame', schedule);
        vi.stubGlobal('cancelAnimationFrame', cancel);
        const move = (clientX: number) => fireEvent(nav, Object.assign(
            new MouseEvent('pointermove', {bubbles: true, clientX}), {pointerType: 'mouse'},
        ));
        move(40);
        move(123);
        expect(schedule).toHaveBeenCalledTimes(1);
        schedule.mock.calls[0][0](16);
        expect(drop.style.getPropertyValue('--nav-pointer-x')).toBe('123px');
        move(200);
        fireEvent.pointerOut(nav);
        expect(cancel).toHaveBeenCalledWith(42);
        expect(drop.style.getPropertyValue('--nav-pointer-x')).toBe('');
        expect(nav.hasAttribute('data-hovering')).toBe(false);
    });

    it('renders the clear glass material without blur or tint', () => {
        const {container} = renderPage('/home');
        const glass = container.querySelector<HTMLElement>('.profile-layout .glass-clear');
        expect(glass?.querySelector('feDisplacementMap')).toBeTruthy();
        expect(glass?.querySelector('feGaussianBlur')).toBeNull();
        expect(glass?.querySelector('feConvolveMatrix')).toBeNull();
        expect(glass?.querySelector('feDisplacementMap')?.getAttribute('in')).toBe('SourceGraphic');
        expect(glass?.querySelector('canvas')).toBeTruthy();
    });

    it('precomputes scattering in the rim without displacing the plateau', () => {
        const profile = rimProfile(4, 7);
        const peak = ray(1, 4, 7);
        const neighbors = (ray(0, 4, 7).offset + ray(2, 4, 7).offset) / 2;
        expect(profile[64].offset).toBeCloseTo(peak.offset + (neighbors - peak.offset) * peak.scatter / 2);
        expect(profile[256].offset).toBe(0);
        expect(profile.every(sample => Number.isFinite(sample.offset))).toBe(true);
    });

    it('preserves the plateau and scatters only a fraction of the refracted rim', () => {
        const center = ray(50, 5, 12);
        expect(center.offset).toBe(0);
        expect(center.scatter).toBe(0);
        const light = (sample: ReturnType<typeof ray>, x: number, y: number) => {
            const pixel = new Uint8ClampedArray(4);
            shade(pixel, 0, sample.sin, sample.cos, sample.fresnel, sample.scatter, x, y);
            return pixel;
        };
        expect(light(center, 1, 0)[3]).toBe(0);
        expect(center.fresnel).toBeCloseTo(.0204, 3);
        const edge = ray(1, 5, 12);
        expect(edge.offset).toBeGreaterThan(2);
        expect(edge.fresnel).toBeGreaterThan(center.fresnel);
        expect(edge.scatter).toBeGreaterThan(0);
        expect(edge.scatter).toBeLessThan(1);
        expect(light(edge, -.6, -.8)[2]).toBeGreaterThan(light(edge, .6, .8)[2]);
        expect(ray(4.9, 5, 12).offset).toBeLessThan(.01);
    });

    it('rebounds, dissipates energy and is independent of the frame step', () => {
        const mode = capillaryMode(36);
        const peak = advance(0, 0, 1, mode, Math.PI / mode.frequency);
        expect(peak.value).toBeGreaterThan(1);
        expect(advance(peak.value, peak.velocity, 0, mode, .7).value).toBeCloseTo(0, 4);
        const first = advance(0, 0, 1, mode, .02);
        const second = advance(first.value, first.velocity, 1, mode, .02);
        expect(second.value).toBeCloseTo(advance(0, 0, 1, mode, .04).value, 10);
        expect(capillaryMode(100).frequency).toBeLessThan(mode.frequency);
    });
    it.each(['/', '/help', '/unknown'])('redirects %s to Home', async (path) => {
        renderPage(path);
        expect(await screen.findByRole('heading', {name: '曾经有一个人'})).toBeTruthy();
        expect(screen.getByRole('link', {name: '首页'}).getAttribute('aria-current')).toBe('page');
    });

    it('shows the contact link and navigates to the embedded map', () => {
        renderPage('/contact');
        expect(screen.getByRole('link', {name: '邮箱：chat@mryan2005.top'}).getAttribute('href')).toBe(
            'mailto:chat@mryan2005.top',
        );
        expect(screen.getByRole('link', {name: 'ChatGPT: mryan2005'}).getAttribute('href')).toBe(
            'https://chatgpt.com/u/mryan2005',
        );
        const navigation = screen.getByRole('navigation', {name: '主导航'});
        expect(Array.from(navigation.querySelectorAll('a'), link => link.getAttribute('href'))).toEqual([
            '/home', '/works', '/travel', '/now', '/files', '/contact',
        ]);
        fireEvent.click(screen.getByRole('link', {name: '旅行'}));
        expect(screen.getByTitle('旅行地图').getAttribute('src')).toBe(
            'https://where-have-i-been-in-my-life.mryan2005.top/',
        );
        expect(screen.getByRole('button', {name: '旅行清单'})).toBeTruthy();
    });

    it('hides the registration footer on the configured domain', () => {
        renderPage('/home', 'index.mryan2005.top');
        expect(screen.queryByText('桂ICP备2025056585号-1')).toBeNull();
    });
});

describe('Files', () => {
    it('checks links silently on entry, coalesces Ping and cancels on exit', async () => {
        const open = vi.fn();
        const check = vi.fn((_url: string, _options: RequestInit) => new Promise<Response>(() => {}));
        vi.stubGlobal('open', open);
        vi.stubGlobal('fetch', check);
        const {unmount} = renderPage('/files');
        fireEvent.click(screen.getByRole('button', {name: '检测链接'}));
        expect(check).toHaveBeenCalledTimes(1);
        const [path, options] = check.mock.calls[0];
        expect(path).toBe('/api/file-status');
        expect(open).not.toHaveBeenCalled();
        unmount();
        expect(options.signal?.aborted).toBe(true);
    });

    it('keeps directory selection, searching, and grid/list views connected', () => {
        const {container} = renderPage('/files');
        expect(container.querySelectorAll('.file-name').length).toBeGreaterThan(0);
        fireEvent.change(screen.getByPlaceholderText('搜索'), {target: {value: 'absent-search-value'}});
        expect(container.querySelectorAll('.file-name')).toHaveLength(0);
        fireEvent.click(screen.getByText('期末复习', {exact: true}));
        expect((screen.getByPlaceholderText('搜索') as HTMLInputElement).value).toBe('');
        fireEvent.click(screen.getByTitle('视图切换'));
        expect(container.querySelector('.finder-grid')).toBeNull();
        expect(container.querySelector('.list-row')).toBeTruthy();
        fireEvent.click(screen.getByTitle('后退'));
        expect(container.querySelector('.finder-titlebar h2')?.textContent).toBe('软件工程概论作业');
        fireEvent.click(screen.getByTitle('前进'));
        expect(container.querySelector('.finder-titlebar h2')?.textContent).toBe('期末复习');
    });

    it('keeps Finder selection when changing views and dismissing the menu', () => {
        const {container} = renderPage('/files');
        const file = container.querySelector<HTMLButtonElement>('.file-item')!;
        fireEvent.contextMenu(file);
        expect(file.getAttribute('aria-pressed')).toBe('true');
        fireEvent.keyDown(screen.getByRole('group', {name: '文件菜单'}), {key: 'Escape'});
        expect(document.activeElement).toBe(file);
        fireEvent.click(screen.getByTitle('视图切换'));
        const row = container.querySelector('.list-row[aria-pressed=true] .file-name');
        expect(row?.textContent).toBe(file.querySelector('.file-name')?.textContent);
        fireEvent.click(screen.getByRole('region', {name: '目录内容'}));
        expect(container.querySelector('.list-row[aria-pressed=true]')).toBeNull();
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
        fireEvent.click(screen.getByRole('button', {name: '已完成'}));
        expect(screen.getByRole('button', {name: /Done task/})).toBeTruthy();
        expect(screen.getByRole('heading', {name: 'Ongoing task'})).toBeTruthy();

        fireEvent.click(screen.getByText('统计', {exact: true}));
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
