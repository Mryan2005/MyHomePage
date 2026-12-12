import {useEffect, useState} from 'react';
import {GlassLink} from '../controls/glass-controls';
import {GlassSurface} from '../glass-surface/glass-surface';
import './footbar.scss';

export function Footbar({hostname, renderedHost}: {hostname: string; renderedHost?: string}) {
    // On mirrors, only update the footer while lazy pages are still hydrating.
    const [host, setHost] = useState(renderedHost ?? hostname);
    useEffect(() => setHost(hostname), [hostname]);
    if (host === 'index.mryan2005.top') return null;

    return (
        <footer className="footbar">
            <GlassSurface />
            <GlassLink href="https://beian.miit.gov.cn/" target="_blank">
                桂ICP备2025056585号-1
            </GlassLink>
            <img src="/assets/images/head-logo.png" width="20" alt="" />
            <GlassLink href="https://beian.mps.gov.cn/#/query/webSearch?code=31011502403209" rel="noreferrer" target="_blank">
                沪公网安备31011502403209号
            </GlassLink>
        </footer>
    );
}
