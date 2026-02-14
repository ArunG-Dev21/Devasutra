import { useState, useEffect } from "react";
import { toggle, isPlaying, STATE_EVENT } from "../lib/audioController";

export default function SoundToggle() {
    const [playing, setPlaying] = useState(false);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Listen for audio state changes from audioController
        const onAudioChange = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            setPlaying(detail.playing);
        };
        window.addEventListener(STATE_EVENT, onAudioChange);

        // Show toggle once user enters the experience
        const onEnter = () => setVisible(true);
        window.addEventListener("devotion-enter", onEnter);

        // Sync on mount in case already playing
        setPlaying(isPlaying());

        return () => {
            window.removeEventListener(STATE_EVENT, onAudioChange);
            window.removeEventListener("devotion-enter", onEnter);
        };
    }, []);

    if (!visible) return null;

    return (
        <button
            onClick={() => toggle()}
            className="absolute top-5 left-5 z-20 flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-300"
            style={{
                backgroundColor: "rgba(0,0,0,0.2)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: playing ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.5)",
            }}
            aria-label={playing ? "Mute ambient audio" : "Unmute ambient audio"}
        >
            {playing ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z"
                    />
                </svg>
            ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z"
                    />
                </svg>
            )}
            <span className="text-[10px] tracking-wider uppercase font-medium hidden sm:inline">
                {playing ? "Sound On" : "Sound Off"}
            </span>
        </button>
    );
}
