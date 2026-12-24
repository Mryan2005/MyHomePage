import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, expect, it, vi} from 'vitest';
import {resolveLocale} from './i18n';
import {App} from './app';

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

it.each([
    [['zh'], 'zh-CN'], [['zh-SG'], 'zh-CN'], [['zh-Hans-HK'], 'zh-CN'],
    [['zh-Hant-CN'], 'zh-TW'], [['zh_TW'], 'zh-TW'], [['zh-HK'], 'zh-TW'],
    [['zh-MO'], 'zh-TW'], [['yue-HK'], 'zh-TW'], [['en-GB', 'ja'], 'en'],
    [['fr', 'ja-JP', 'zh'], 'ja'], [['???', 'ja'], 'ja'], [['de'], 'en'], [[], 'en'],
] as const)('matches %j to %s', (languages, expected) => {
    expect(resolveLocale(languages)).toBe(expected);
});

it('follows preference changes without losing the active page or its controls', () => {
    const preferences = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['zh-HK']);
    render(<MemoryRouter initialEntries={['/works']}><App hostname="index.mryan2005.top" /></MemoryRouter>);
    const active = screen.getByRole('link', {name: '作品'});
    expect(document.documentElement.lang).toBe('zh-TW');
    expect(screen.getAllByText('公開儲存庫').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', {name: '說明'}));
    const about = screen.getByText('關於');
    about.focus();
    preferences.mockReturnValue(['fr-FR', 'ja-JP']);
    fireEvent(window, new Event('languagechange'));
    expect(screen.getByText('このページについて')).toBe(document.activeElement);
    expect(document.documentElement.lang).toBe('ja');
    expect(document.title).toContain('プロジェクト');
    preferences.mockReturnValue(['en-US']);
    fireEvent(window, new Event('languagechange'));
    expect(screen.getByRole('link', {name: 'Works'})).toBe(active);
    expect(active.getAttribute('aria-current')).toBe('page');
    expect(document.documentElement.lang).toBe('en');
    expect(document.head.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe('en_US');
    const schema = JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(schema.inLanguage).toBe('en');
    expect(schema.mainEntity.itemListElement[0].name).toBe(screen.getAllByText(/SSPUBot/)[0].textContent?.trim());
});
