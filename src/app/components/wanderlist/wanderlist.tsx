import {localize, useLocale} from '../../i18n';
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

const groups = [
    {status: 'visited', places: places.filter((place) => place.status === 'visited')},
    {status: 'wishlist', places: places.filter((place) => place.status === 'wishlist')},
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
    const locale = useLocale();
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
                                alt={place.location[locale]}
                                onError={(event) => {
                                    const image = event.currentTarget;
                                    if (image.getAttribute('src') === defaultImage) image.hidden = true;
                                    else image.src = defaultImage;
                                }}
                            />
                        )}
                        <h4>{place.location[locale]}</h4>
                        <p>{place.title[locale]}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function Wanderlist({visible, onClose}: {visible: boolean; onClose: () => void}) {
    const locale = useLocale();
    const groupLabels = {
        visited: localize(locale, '去过', '去過', 'Visited', '行った'),
        wishlist: localize(locale, '想去', '想去', 'To go', '行きたい'),
    };
    const filters = [
        {value: 'all', label: localize(locale, '全部', '全部', 'All', 'すべて')},
        ...groups.map(({status}) => ({value: status, label: groupLabels[status]})),
    ];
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
                    <h2 id="wanderlist-title">{localize(locale, '旅行清单', '旅行清單', 'Wanderlist', '旅リスト')}</h2>
                    <p id="wanderlist-description">
                        {localize(locale, '我去过的地方，和一直想去的地方。', '我去過的地方，和一直想去的地方。',
                            "Places I've been. Places I dream of.", 'これまでに行った場所と、いつか行きたい場所。')}
                    </p>
                </hgroup>
                <GlassButton
                    className="close-button"
                    type="button"
                    aria-label={localize(locale, '关闭旅行清单', '關閉旅行清單', 'Close Wanderlist', '旅リストを閉じる')}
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
                    aria-label={localize(locale, '筛选目的地', '篩選目的地', 'Filter destinations', '行き先を絞り込む')}
                    items={filters}
                    value={activeFilter}
                    onValueChange={(value) => setFilter(value as WanderlistFilter)}
                />
            </header>
            <section className="wanderlist-body" tabIndex={0} aria-label={localize(locale, '目的地', '目的地', 'Destinations', '行き先')} ref={destinationList}>
                <p className="sr-only" role="status">
                    {localize(locale, `显示 ${total} 个目的地`, `顯示 ${total} 個目的地`,
                        `${total} ${total === 1 ? 'destination' : 'destinations'} shown`, `${total} 件の行き先を表示中`)}
                </p>
                {visibleGroups.map((group) => (
                    <DestinationGroup
                        key={group.status}
                        status={group.status}
                        title={groupLabels[group.status]}
                        entries={group.places}
                    />
                ))}
                {total === 0 && (
                    <p className="empty-state">
                        {activeFilter === 'visited'
                            ? localize(locale, '去过的地方会记录在这里。', '去過的地方會記錄在這裡。',
                                'Places visited will find a home here.', '訪れた場所がここに表示されます。')
                            : localize(locale, '很快就会有新的目的地。', '很快就會有新的目的地。',
                                'More places to dream about, soon.', '行きたい場所をもうすぐ追加します。')}
                    </p>
                )}
            </section>
        </GlassDialog>
    );
}
