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

const Now = lazy(() =>
    import('./components/sub-issue-list-window/sub-issue-list-window').then((module) => ({default: module.Now})),
);

function PhotoOverlay() {
    const {photo, closePhoto} = useSite();
    const location = useLocation();

    useEffect(() => closePhoto(), [location.key, closePhoto]);

    return photo ? <PhotoViewer key={photo.imageUrl} {...photo} onClose={closePhoto} /> : null;
}

export function App({hostname}: {hostname: string}) {
    return (
        <SiteProvider>
            <Topbar />
            <main className="main">
                <Suspense fallback={null}>
                    <Routes>
                        <Route caseSensitive path="/home" element={<Home />} />
                        <Route caseSensitive path="/works" element={<Works />} />
                        <Route caseSensitive path="/travel" element={<Travel />} />
                        <Route caseSensitive path="/now" element={<Now />} />
                        <Route caseSensitive path="/files" element={<Files />} />
                        <Route caseSensitive path="/contact" element={<Contact />} />
                        <Route path="*" element={<Navigate to="/home" replace />} />
                    </Routes>
                </Suspense>
                {hostname !== 'index.mryan2005.top' && <Footbar />}
            </main>
            <ProgressOverview />
            <SlidingAncestorRheostat />
            <PhotoOverlay />
            <ReadingGlass />
        </SiteProvider>
    );
}
