import type {Locale} from '../i18n';
export interface Contact {

    title: string | Record<Locale, string>;

    url: string;

    valid: boolean;

}
