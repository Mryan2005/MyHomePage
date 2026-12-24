import {useSyncExternalStore} from 'react';

export type Locale = 'zh-CN' | 'zh-TW' | 'en' | 'ja';

export function resolveLocale(languages: readonly string[]): Locale {
    for (const tag of languages) {
        try {
            const {language, script, region} = new Intl.Locale(tag.replaceAll('_', '-'));
            if (language === 'ja' || language === 'en') return language;
            if (language === 'zh' || language === 'yue' || language === 'cmn') {
                if (script === 'Hans') return 'zh-CN';
                if (script === 'Hant' || language === 'yue' || ['HK', 'MO', 'TW'].includes(region ?? ''))
                    return 'zh-TW';
                return 'zh-CN';
            }
        } catch {
            // Skip malformed preferences and try the next language.
        }
    }
    return 'en';
}

function subscribe(update: () => void) {
    window.addEventListener('languagechange', update);
    return () => window.removeEventListener('languagechange', update);
}

function browserLocale() {
    return resolveLocale(navigator.languages?.length ? navigator.languages : [navigator.language]);
}

// Static HTML is Chinese. Each Suspense boundary starts with that same snapshot
// during hydration, then follows browser preferences without remounting the app.
export function useLocale(): Locale {
    return useSyncExternalStore(subscribe, browserLocale, () => 'zh-CN');
}

export function localize(locale: Locale, simplified: string, traditional: string, english: string, japanese: string) {
    return translations(simplified, traditional, english, japanese)[locale];
}

export function translations(simplified: string, traditional: string, english: string, japanese: string): Record<Locale, string> {
    return {'zh-CN': simplified, 'zh-TW': traditional, en: english, ja: japanese};
}
