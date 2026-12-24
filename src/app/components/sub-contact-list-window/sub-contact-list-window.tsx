import {localize, useLocale} from '../../i18n';
import {GlassSurface} from '../glass-surface/glass-surface';
import {GlassLink, GlassPanel} from '../controls/glass-controls';
import {contactslist as contacts} from '../../data/contacts';
import './sub-contact-list-window.scss';

export function Contact() {
    const locale = useLocale();
    return (
        <div className="contact-window">
            <GlassPanel aria-label={localize(locale, '联系', '聯絡', 'Contact', '連絡先')} className="issue-window">
                <h1 className="sr-only">{localize(locale, '联系 Mryan2005（夜桜閑客）', '聯絡 Mryan2005（夜桜閑客）', 'Contact Mryan2005', 'Mryan2005 への連絡先')}</h1>
                <ul role="list" className="issue-list">
                    {contacts.map((contact) => (
                        <li key={contact.url} className="issue-row">
                            <GlassSurface variant="lens" />
                            <GlassLink href={contact.url}>
                                <span className="issue-title"> {typeof contact.title === 'string' ? contact.title : contact.title[locale]} </span>
                            </GlassLink>
                            <span className="status">
                                <span
                                    className={(
                                        'badge' +
                                        (contact.valid ? ' done' : '') +
                                        (!contact.valid ? ' working' : '')
                                    ).trim()}
                                >
                                    <GlassSurface variant="trim" />
                                    {' '}
                                    {contact.valid
                                        ? localize(locale, '有效', '有效', 'Valid', '有効')
                                        : localize(locale, '暂不可用', '暫時無法使用', 'Unavailable', '利用不可')}{' '}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            </GlassPanel>
        </div>
    );
}
