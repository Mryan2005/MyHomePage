import {GlassSurface} from '../glass-surface/glass-surface';
import {GlassButton, GlassDialog, GlassLink} from '../controls/glass-controls';
import {useRef, useState, type MouseEvent} from 'react';
import {ROADMAP} from '../../data/roadmap';
import {closeOnDialogBackdrop} from '../dialog';
import {buildRoadmap, type RoadmapDisplayStage} from './roadmap.model';
import './roadmap.scss';

const items = buildRoadmap(ROADMAP);

export function Roadmap() {
    const [selectedEvent, setSelectedEvent] = useState<RoadmapDisplayStage>();
    const eventDialog = useRef<HTMLDialogElement>(null);

    function openEvent(event: MouseEvent<HTMLButtonElement>, item: RoadmapDisplayStage) {
        event.preventDefault();
        event.stopPropagation();
        setSelectedEvent(item);
        eventDialog.current?.showModal();
    }

    return (
        <div className="roadmap-host">
            <section className="roadmap" data-roadmap="" aria-label="路线图">
                <GlassSurface variant="trim" />
                <div className="roadmap-content">
                    {items.length ? (
                        <ol data-roadmap-items="" role="list">
                            {items.map((item, index) => {
                                const last = index === items.length - 1;
                                return (
                                    <li
                                        key={index}
                                        className={('' + (item.state === 'current' ? ' current-stage' : '')).trim()}
                                        data-roadmap-step=""
                                    >
                                        {!last ? <span data-roadmap-connector="" aria-hidden="true" /> : null}

                                        <span data-roadmap-number="" aria-hidden="true">
                                            {index + 1}
                                        </span>
                                        <details className="roadmap-step-content" open={item.state === 'current'}>
                                            <summary className="roadmap-stage-summary">
                                                <GlassSurface variant="lens" />
                                                <h4 data-roadmap-step-title="">
                                                    <GlassButton
                                                        lens={false}
                                                        className="event-title"
                                                        type="button"
                                                        aria-haspopup="dialog"
                                                        aria-controls="roadmap-event-dialog"
                                                        onClick={(event) => openEvent(event, item)}
                                                    >
                                                        {item.title}
                                                    </GlassButton>
                                                </h4>
                                                {item.state ? (
                                                    <span className="roadmap-status">
                                                        <GlassSurface variant="trim" />
                                                        {item.state === 'current'
                                                            ? '当前节点'
                                                            : item.state === 'past'
                                                              ? '已走过'
                                                              : '未来计划'}
                                                    </span>
                                                ) : null}
                                            </summary>
                                            {item.description ? (
                                                <p data-roadmap-description="">{item.description}</p>
                                            ) : null}
                                        </details>
                                    </li>
                                );
                            })}
                        </ol>
                    ) : (
                        <p className="roadmap-empty">路线图内容待更新。</p>
                    )}
                </div>
            </section>
            <GlassDialog
                className="roadmap-event-dialog"
                id="roadmap-event-dialog"
                aria-labelledby="roadmap-event-title"
                onClick={closeOnDialogBackdrop}
                ref={eventDialog}
            >
                <header className="event-dialog-header">
                    <GlassSurface variant="trim" />
                    <h3 id="roadmap-event-title">{selectedEvent?.title}</h3>
                    <GlassButton
                        className="event-dialog-close"
                        type="button"
                        aria-label="关闭事件详情"
                        autoFocus
                        onClick={() => eventDialog.current?.close()}
                    >
                        ✕
                    </GlassButton>
                </header>
                {selectedEvent ? (
                    <div className="event-dialog-body">
                        {selectedEvent.period ? <p className="event-period">{selectedEvent.period}</p> : null}

                        {selectedEvent.state ? (
                            <span className="roadmap-status">
                                <GlassSurface variant="trim" />
                                {selectedEvent.state === 'current'
                                    ? '当前节点'
                                    : selectedEvent.state === 'past'
                                      ? '已走过'
                                      : '未来计划'}
                            </span>
                        ) : null}

                        {selectedEvent.description ? (
                            <p data-roadmap-description="">{selectedEvent.description}</p>
                        ) : null}

                        {selectedEvent.tasks.length ? (
                            <ul className="roadmap-tasks">
                                {selectedEvent.tasks.map((task, index) => (
                                    <li key={index}>
                                        {task.link ? (
                                            <GlassLink target="_blank" rel="noopener noreferrer" href={task.link}>
                                                {task.title}
                                            </GlassLink>
                                        ) : (
                                            <> {task.title} </>
                                        )}

                                        {task.status ? <span className="roadmap-status"><GlassSurface variant="trim" />{task.status}</span> : null}

                                        {task.description ? (
                                            <p className="task-description">{task.description}</p>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        ) : null}

                        {selectedEvent.choices.map((choice, index) => (
                            <div
                                key={index}
                                className={(
                                    'roadmap-choice' +
                                    (choice.label === '已作选择' || choice.label === '暂定选择'
                                        ? ' preferred-choice'
                                        : '')
                                ).trim()}
                            >
                                <GlassSurface variant="trim" />
                                <div className="choice-header">
                                    <strong>{choice.title}</strong>
                                    <span className="roadmap-status"><GlassSurface variant="trim" />{choice.label}</span>
                                </div>
                                {choice.retrospective ? <span className="roadmap-status"><GlassSurface variant="trim" />回看补充的可能性</span> : null}

                                {choice.description ? <p className="task-description">{choice.description}</p> : null}

                                {choice.reason ? (
                                    <p className="task-description">
                                        {'选择理由：'}
                                        {choice.reason}
                                    </p>
                                ) : null}
                            </div>
                        ))}
                    </div>
                ) : null}
            </GlassDialog>
        </div>
    );
}
