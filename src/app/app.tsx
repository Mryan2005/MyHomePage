import {useLocale} from './i18n';
import {ReadingGlass} from './components/controls/reading-glass';
import {lazy, Suspense, useEffect} from 'react';
import {Navigate, Route, Routes, useLocation} from 'react-router-dom';
import {Footbar} from './components/footbar/footbar';
import {PhotoViewer} from './components/photo-viewer/photo-viewer.component';
import {SlidingAncestorRheostat} from './components/sliding-ancestor-rheostat/sliding-ancestor-rheostat';
import {Contact} from './components/sub-contact-list-window/sub-contact-list-window';
import {Files} from './components/sub-files-list-window/sub-files-list-window';
import {Home} from './components/sub-introduce-myself-window/sub-introduce-myself-window';
import {ProgressOverview} from './components/sub-progress-overview/sub-progress-overview';
import {Travel} from './components/sub-travelling-window/sub-travelling-window';
import {Works} from './components/sub-works-list-window/sub-works-list-window';
import {Topbar} from './components/topbar/topbar.component';
import {SiteProvider, useSite} from './services/site-state';
import {findPage, pages} from './config/pages';
import {PageMetadata} from './page-metadata';

const Now = lazy(() =>
    import('./components/sub-issue-list-window/sub-issue-list-window').then((module) => ({default: module.Now})),
);
const components = {home: Home, works: Works, travel: Travel, now: Now, files: Files, contact: Contact};

function PhotoOverlay() {
    const {photo, closePhoto} = useSite();
    const location = useLocation();

    useEffect(() => closePhoto(), [location.key, closePhoto]);

    return photo ? <PhotoViewer key={photo.imageUrl} {...photo} onClose={closePhoto} /> : null;
}

export function App({hostname, renderedHost}: {hostname: string; renderedHost?: string}) {
    const locale = useLocale();
    useEffect(() => { document.documentElement.lang = locale; }, [locale]);
    const page = findPage(useLocation().pathname);
    return (
        <SiteProvider>
            {page && <PageMetadata page={page} />}
            <Topbar />
            <main className="main">
                <Suspense fallback={null}>
                    <Routes>
                        {pages.map(({path}) => (
                            <Route key={path} caseSensitive path={'/' + path} Component={components[path]} />
                        ))}
                        <Route path="*" element={<Navigate to="/home" replace />} />
                    </Routes>
                </Suspense>
                <Footbar hostname={hostname} renderedHost={renderedHost} />
            </main>
            {page?.path === 'now' && (
                <>
                    <ProgressOverview />
                    <SlidingAncestorRheostat />
                </>
            )}
            <PhotoOverlay />
            <ReadingGlass />
        </SiteProvider>
    );
}
