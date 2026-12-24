import {localize, translations, useLocale} from '../../i18n';
import {GlassSurface} from '../glass-surface/glass-surface';
import {GlassButton, GlassDialog, GlassLink} from '../controls/glass-controls';
import {useMemo, useRef, useState, type MouseEvent} from 'react';
import {getRoadmap} from '../../data/roadmap';
import {closeOnDialogBackdrop} from '../dialog';
import {buildRoadmap} from './roadmap.model';
import './roadmap.scss';

const stages = {
    current: translations('当前节点', '目前階段', 'Current stage', '現在地'),
    past: translations('已走过', '已走過', 'Past', 'これまで'),
    future: translations('未来计划', '未來計畫', 'Future plans', '今後の予定'),
};

const choices = {
    selected: translations('已作选择', '已做選擇', 'Chosen', '選んだ道'),
    skipped: translations('未选走向', '未選擇的路', 'Not chosen', '選ばなかった道'),
    preferred: translations('暂定选择', '暫定選擇', 'Tentative choice', '今のところの第一候補'),
    alternative: translations('备选方向', '其他選項', 'Alternative', '別の選択肢'),
};

export function Roadmap() {
    const locale = useLocale();
    const items = useMemo(() => buildRoadmap(getRoadmap(locale)), [locale]);
    const [selectedIndex, setSelectedIndex] = useState<number>();
    const selectedEvent = selectedIndex === undefined ? undefined : items[selectedIndex];
    const eventDialog = useRef<HTMLDialogElement>(null);

    function openEvent(event: MouseEvent<HTMLButtonElement>, index: number) {
        event.preventDefault();
        event.stopPropagation();
        setSelectedIndex(index);
        eventDialog.current?.showModal();
    }

    return (
        <div className="roadmap-host">
            <section className="roadmap" data-roadmap="" aria-label={localize(locale, '路线图', '路線圖', 'Roadmap', 'ロードマップ')}>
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
                                                        onClick={(event) => openEvent(event, index)}
                                                    >
                                                        {item.title}
                                                    </GlassButton>
                                                </h4>
                                                {item.state ? (
                                                    <span className="roadmap-status">
                                                        <GlassSurface variant="trim" />
                                                        {stages[item.state][locale]}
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
                        <p className="roadmap-empty">
                            {localize(locale, '路线图内容待更新。', '路線圖內容待更新。', 'Roadmap coming soon.', 'ロードマップは準備中です。')}
                        </p>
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
                        aria-label={localize(locale, '关闭事件详情', '關閉事件詳情', 'Close event details', '出来事の詳細を閉じる')}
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
                                {stages[selectedEvent.state][locale]}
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
                                    (choice.status === 'selected' || choice.status === 'preferred'
                                        ? ' preferred-choice'
                                        : '')
                                ).trim()}
                            >
                                <GlassSurface variant="trim" />
                                <div className="choice-header">
                                    <strong>{choice.title}</strong>
                                    <span className="roadmap-status">
                                        <GlassSurface variant="trim" />
                                        {choices[choice.status][locale]}
                                    </span>
                                </div>
                                {choice.retrospective ? (
                                    <span className="roadmap-status">
                                        <GlassSurface variant="trim" />
                                        {localize(
                                            locale,
                                            '回看补充的可能性',
                                            '回顧時補充的可能性',
                                            'A possibility I added in hindsight',
                                            '振り返って付け加えた可能性',
                                        )}
                                    </span>
                                ) : null}

                                {choice.description ? <p className="task-description">{choice.description}</p> : null}

                                {choice.reason ? (
                                    <p className="task-description">
                                        {localize(locale, '选择理由：', '選擇理由：', 'My reasoning: ', '選択の理由：')}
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
