import {createRoot, hydrateRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {App} from './app/app';
import './styles.scss';

const container = document.getElementById('root');
if (!container) throw new Error('Missing root element');

const app = (
    <BrowserRouter>
        <App hostname={window.location.hostname} />
    </BrowserRouter>
);

if (container.hasAttribute('data-ssr')) {
    hydrateRoot(container, app);
} else {
    createRoot(container).render(app);
}
