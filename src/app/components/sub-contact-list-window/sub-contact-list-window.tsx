import {GlassLink, GlassPanel} from '../controls/glass-controls';
import {contactslist as contacts} from '../../data/contacts';
import './sub-contact-list-window.scss';

export function Contact() {
    return (
        <div className="contact-window">
            <GlassPanel followWithin=".issue-list" aria-label="Contact" className="issue-window">
                <ul role="list" className="issue-list">
                    {contacts.map((contact) => (
                        <li key={contact.url} className="issue-row">
                            <GlassLink href={contact.url}>
                                <span className="issue-title"> {contact.title} </span>
                            </GlassLink>
                            <span className="status">
                                <span
                                    className={(
                                        'badge' +
                                        (contact.valid ? ' done' : '') +
                                        (!contact.valid ? ' working' : '')
                                    ).trim()}
                                >
                                    {' '}
                                    {contact.valid ? 'Valid' : 'Not Valid'}{' '}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            </GlassPanel>
        </div>
    );
}
