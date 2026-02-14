import { useState } from "react";

export default function IntroOverlay() {
    const [exiting, setExiting] = useState(false);

    const handleEnter = () => {
        setExiting(true);
        // Dispatch custom event — index.astro script handles audio + cleanup
        window.dispatchEvent(new CustomEvent("devotion-enter"));
    };

    return (
        <div
            id="intro-overlay"
            className={`fixed inset-0 z-[100] flex items-center justify-center transition-all duration-[600ms] ease-out ${exiting
                ? "opacity-0 backdrop-blur-sm pointer-events-none scale-[1.02]"
                : "opacity-100"
                }`}
            style={{ backgroundColor: "hsl(30 10% 12%)" }}
            role="dialog"
            aria-modal="true"
            aria-label="Welcome to Devotion"
        >
            {/* Background ambient orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute w-[500px] h-[500px] rounded-full blur-[120px] opacity-20"
                    style={{
                        background: "radial-gradient(circle, hsl(38 60% 50%) 0%, transparent 70%)",
                        top: "20%",
                        left: "15%",
                        animation: "pulse 6s ease-in-out infinite",
                    }}
                />
                <div
                    className="absolute w-[400px] h-[400px] rounded-full blur-[100px] opacity-15"
                    style={{
                        background: "radial-gradient(circle, hsl(38 40% 40%) 0%, transparent 70%)",
                        bottom: "15%",
                        right: "20%",
                        animation: "pulse 6s ease-in-out infinite 2s",
                    }}
                />
            </div>

            {/* Content */}
            <div className="relative text-center px-6 flex flex-col items-center">
                {/* Top accent */}
                <span
                    className="text-[10px] tracking-[0.5em] uppercase font-medium mb-6"
                    style={{ color: "hsl(38 50% 55% / 0.5)" }}
                >
                    Devotional Jewelry
                </span>

                {/* Logo / Brand */}
                <h1
                    className="text-5xl sm:text-6xl lg:text-7xl font-heading font-medium tracking-wide"
                    style={{ color: "hsl(30 10% 90%)" }}
                >
                    Devotion
                </h1>

                {/* Divider */}
                <div
                    className="w-10 h-px mx-auto mt-6 mb-8"
                    style={{ backgroundColor: "hsl(38 50% 55% / 0.3)" }}
                />

                {/* Tagline */}
                <p
                    className="text-sm sm:text-base font-light max-w-[22rem] mx-auto mb-12 leading-relaxed"
                    style={{ color: "hsl(30 10% 90% / 0.35)" }}
                >
                    Handcrafted ritual bracelets & sacred ornaments rooted in centuries of tradition
                </p>

                {/* Enter Button */}
                <button
                    onClick={handleEnter}
                    className="group relative inline-flex items-center gap-3 px-10 py-4 rounded-full transition-all duration-500 cursor-pointer"
                    style={{
                        border: "1px solid hsl(38 50% 55% / 0.25)",
                        color: "hsl(30 10% 90% / 0.75)",
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "hsl(38 50% 55% / 0.5)";
                        e.currentTarget.style.color = "hsl(30 10% 95%)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "hsl(38 50% 55% / 0.25)";
                        e.currentTarget.style.color = "hsl(30 10% 90% / 0.75)";
                    }}
                >
                    {/* Sound wave icon */}
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        style={{ color: "hsl(38 50% 55% / 0.7)" }}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z"
                        />
                    </svg>
                    <span className="text-sm tracking-[0.2em] uppercase font-medium">
                        Explore the Collection
                    </span>

                    {/* Subtle animated ring */}
                    <span
                        className="absolute inset-0 rounded-full animate-ping pointer-events-none"
                        style={{
                            border: "1px solid hsl(38 50% 55% / 0.08)",
                            animationDuration: "3.5s",
                        }}
                    />
                </button>

                {/* Hint */}
                <p
                    className="text-[10px] tracking-[0.15em] uppercase mt-8"
                    style={{ color: "hsl(30 10% 90% / 0.15)" }}
                >
                    ✦ Ambient chants enabled ✦
                </p>
            </div>
        </div>
    );
}
