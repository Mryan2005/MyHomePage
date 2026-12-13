import {createRoot, hydrateRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {App} from './app/app';
import {loadOptics} from './app/components/controls/lens-optics';
import './styles.scss';

void loadOptics();

const container = document.getElementById('root');
if (!container) throw new Error('Missing root element');

const renderedHost = container.dataset.ssr;
const app = (
    <BrowserRouter>
        <App hostname={window.location.hostname} renderedHost={renderedHost} />
    </BrowserRouter>
);

if (renderedHost) {
    // Static hosts serve the pre-rendered Home page at both / and /home.
    const {pathname, search, hash} = window.location;
    const path = pathname === '/' || pathname === '/index.html' ? '/home' : pathname.replace(/\.html$/, '');
    if (path !== pathname) window.history.replaceState(window.history.state, '', path + search + hash);
    hydrateRoot(container, app);
} else {
    createRoot(container).render(app);
}
