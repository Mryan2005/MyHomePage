import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
    type Dispatch,
    type ReactNode,
    type RefObject,
    type SetStateAction,
} from 'react';

type Toggle = Dispatch<SetStateAction<boolean>>;

interface Photo {
    imageUrl: string;
    musicUrl?: string;
}

interface SiteState {
    showPause: boolean;
    setShowPause: Toggle;
    showDone: boolean;
    setShowDone: Toggle;
    showProgress: boolean;
    setShowProgress: Toggle;
    showRheostat: boolean;
    setShowRheostat: Toggle;
    pingHandler: RefObject<(() => void) | null>;
    photo: Photo | null;
    openPhoto: (imageUrl: string, musicUrl?: string) => void;
    closePhoto: () => void;
}

const SiteContext = createContext<SiteState | null>(null);

export function SiteProvider({children}: {children: ReactNode}) {
    const [showPause, setShowPause] = useState(false);
    const [showDone, setShowDone] = useState(false);
    const [showProgress, setShowProgress] = useState(false);
    const [showRheostat, setShowRheostat] = useState(false);
    const [photo, setPhoto] = useState<Photo | null>(null);
    const openPhoto = useCallback((imageUrl: string, musicUrl?: string) => setPhoto({imageUrl, musicUrl}), []);
    const closePhoto = useCallback(() => setPhoto(null), []);
    const pingHandler = useRef<(() => void) | null>(null);

    return (
        <SiteContext.Provider
            value={{
                showPause,
                setShowPause,
                showDone,
                setShowDone,
                showProgress,
                setShowProgress,
                showRheostat,
                setShowRheostat,
                pingHandler,
                photo,
                openPhoto,
                closePhoto,
            }}
        >
            {children}
        </SiteContext.Provider>
    );
}

export function useSite() {
    const state = useContext(SiteContext);
    if (!state) throw new Error('useSite requires SiteProvider');
    return state;
}
