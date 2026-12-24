import type {Locale} from '../i18n';
export interface Work {

    title: Record<Locale, string>;

    url: string;

    public: boolean;

}
