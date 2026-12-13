import {GlassSurface} from '../glass-surface/glass-surface';
import {GlassButton, GlassDialog} from '../controls/glass-controls';
import {GlassSegmentedControl} from '../controls/glass-segmented-control';
import {useEffect, useRef, useState} from 'react';
import {
    WANDERLIST as places,
    WANDERLIST_DEFAULT_IMAGE as defaultImage,
    type WanderlistStatus,
    type WanderlistPlace,
} from '../../data/wanderlist';
import {closeOnDialogBackdrop} from '../dialog';
import './wanderlist.scss';

type WanderlistFilter = 'all' | WanderlistStatus;

const filters: {value: WanderlistFilter; label: string}[] = [
    {value: 'all', label: 'All'},
    {value: 'visited', label: 'Visited'},
    {value: 'wishlist', label: 'To go'},
];
const groups = [
    {status: 'visited', title: 'Visited', places: places.filter((place) => place.status === 'visited')},
    {status: 'wishlist', title: 'To go', places: places.filter((place) => place.status === 'wishlist')},
] as const;

function DestinationGroup({
    status,
    title,
    entries,
}: {
    status: WanderlistStatus;
    title: string;
    entries: readonly WanderlistPlace[];
}) {
    return (
        <section className="destination-group" data-status={status} aria-labelledby={`destinations-${status}`}>
            <h3 id={`destinations-${status}`}>
                {title} <span>{entries.length}</span>
            </h3>
            <ul>
                {entries.map((place) => (
                    <li key={place.id} className="destination-card">
                        <GlassSurface variant="lens" />
                        {place.image && (
                            <img
                                className="destination-image"
                                loading="lazy"
                                decoding="async"
                                width="600"
                                height="360"
                                src={place.image}
                                alt={place.location}
                                onError={(event) => {
                                    const image = event.currentTarget;
                                    if (image.getAttribute('src') === defaultImage) image.hidden = true;
                                    else image.src = defaultImage;
                                }}
                            />
                        )}
                        <h4>{place.location}</h4>
                        <p>{place.title}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function Wanderlist({visible, onClose}: {visible: boolean; onClose: () => void}) {
    const wanderlistDialog = useRef<HTMLDialogElement>(null);
    const destinationList = useRef<HTMLElement>(null);
    const [activeFilter, setActiveFilter] = useState<WanderlistFilter>('all');
    const visibleGroups = groups.filter(
        (group) => group.places.length && (activeFilter === 'all' || group.status === activeFilter),
    );
    const total = visibleGroups.reduce((sum, group) => sum + group.places.length, 0);

    useEffect(() => {
        const dialog = wanderlistDialog.current;
        if (visible && dialog && !dialog.open) {
            setActiveFilter('all');
            dialog.showModal();
            if (destinationList.current) destinationList.current.scrollTop = 0;
        } else if (!visible && dialog?.open) {
            dialog.close();
        }
    }, [visible]);

    function setFilter(filter: WanderlistFilter) {
        setActiveFilter(filter);
        if (destinationList.current) destinationList.current.scrollTop = 0;
    }

    return (
        <GlassDialog
            className="wanderlist-modal"
            aria-labelledby="wanderlist-title"
            aria-describedby="wanderlist-description"
            onClick={closeOnDialogBackdrop}
            onClose={onClose}
            ref={wanderlistDialog}
        >
            <header className="wanderlist-header">
                <GlassSurface variant="trim" />
                <hgroup>
                    <h2 id="wanderlist-title">Wanderlist</h2>
                    <p id="wanderlist-description">Places I've been. Places I dream of.</p>
                </hgroup>
                <GlassButton
                    className="close-button"
                    type="button"
                    aria-label="Close Wanderlist"
                    lens
                    autoFocus
                    onClick={() => wanderlistDialog.current?.close()}
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="m6 6 12 12M18 6 6 18" />
                    </svg>
                </GlassButton>

                <GlassSegmentedControl
                    aria-label="Filter destinations"
                    items={filters}
                    value={activeFilter}
                    onValueChange={(value) => setFilter(value as WanderlistFilter)}
                />
            </header>
            <section className="wanderlist-body" tabIndex={0} aria-label="Destinations" ref={destinationList}>
                <p className="sr-only" role="status">
                    {total} destinations shown
                </p>
                {visibleGroups.map((group) => (
                    <DestinationGroup
                        key={group.status}
                        status={group.status}
                        title={group.title}
                        entries={group.places}
                    />
                ))}
                {total === 0 && (
                    <p className="empty-state">
                        {activeFilter === 'visited'
                            ? 'Places visited will find a home here.'
                            : 'More places to dream about, soon.'}
                    </p>
                )}
            </section>
        </GlassDialog>
    );
}
