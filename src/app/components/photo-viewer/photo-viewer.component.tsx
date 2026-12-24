import {localize, useLocale} from '../../i18n';
import {GlassSurface} from '../glass-surface/glass-surface';
import {GlassButton} from '../controls/glass-controls';
import {useCallback, useEffect, useRef} from 'react';
import {createPortal} from 'react-dom';
import './photo-viewer.component.scss';

interface Props {
    imageUrl: string;
    musicUrl?: string;
    volume?: number;
    loop?: boolean;
    onClose: () => void;
}

export function PhotoViewer({imageUrl, musicUrl, volume = 0.5, loop = true, onClose}: Props) {
    const locale = useLocale();
    const audio = useRef<HTMLAudioElement | null>(null);
    const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
    const closing = useRef(false);

    useEffect(() => {
        if (!musicUrl) return;
        const player = new Audio(musicUrl);
        audio.current = player;
        player.loop = loop;
        player.volume = 0;
        void player
            .play()
            .then(() => {
                if (audio.current !== player || closing.current) return;
                timer.current = setInterval(() => {
                    player.volume = Math.min(player.volume + 0.05, volume);
                    if (player.volume >= volume) clearInterval(timer.current);
                }, 100);
            })
            .catch((error) => console.warn('音乐播放失败:', error));

        return () => {
            clearInterval(timer.current);
            audio.current = null;
            player.pause();
            player.currentTime = 0;
            player.removeAttribute('src');
            player.load();
        };
    }, [musicUrl, volume, loop]);

    const close = useCallback(() => {
        if (closing.current) return;
        closing.current = true;
        clearInterval(timer.current);
        const player = audio.current;
        if (!player || !player.volume) {
            onClose();
            return;
        }
        timer.current = setInterval(() => {
            player.volume = Math.max(0, player.volume - 0.05);
            if (player.volume <= 0.05) {
                clearInterval(timer.current);
                onClose();
            }
        }, 100);
    }, [onClose]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') close();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [close]);

    return createPortal(
        <section
            className="photo-preview viewer"
            role="dialog"
            aria-modal="true"
            aria-label={localize(locale, '图片预览', '圖片預覽', 'Image preview', '画像プレビュー')}
            onClick={(event) => {
                if (event.currentTarget === event.target) close();
            }}
        >
            <GlassButton type="button" aria-label={localize(locale, '关闭图片', '關閉圖片', 'Close image', '画像を閉じる')} className="close-btn" lens onClick={close}>
                ✕
            </GlassButton>
            <figure className="photo-frame">
                <GlassSurface />
                <img src={imageUrl} alt="" />
            </figure>
        </section>,
        document.body,
    );
}
