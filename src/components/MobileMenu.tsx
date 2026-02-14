import { useState, useEffect } from "react";

interface NavLink {
    label: string;
    href: string;
}

interface MobileMenuProps {
    navLinks: NavLink[];
}

export default function MobileMenu({ navLinks }: MobileMenuProps) {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    return (
        <>
            {/* Hamburger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-center w-10 h-10 text-charcoal hover:text-black transition-colors duration-300"
                aria-label={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
            >
                <div className="relative w-5 h-4">
                    <span
                        className={`absolute left-0 w-full h-[1.5px] bg-current transition-all duration-300 ease-out ${isOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                            }`}
                    />
                    <span
                        className={`absolute left-0 top-1/2 -translate-y-1/2 w-full h-[1.5px] bg-current transition-all duration-300 ease-out ${isOpen ? "opacity-0 scale-x-0" : "opacity-100"
                            }`}
                    />
                    <span
                        className={`absolute left-0 w-full h-[1.5px] bg-current transition-all duration-300 ease-out ${isOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
                            }`}
                    />
                </div>
            </button>

            {/* Overlay */}
            <div
                className={`fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 z-40 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                onClick={() => setIsOpen(false)}
            />

            {/* Menu Panel */}
            <div
                className={`fixed top-0 right-0 h-screen w-[80vw] max-w-xs bg-white shadow-2xl z-50 transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "translate-x-0" : "translate-x-full"
                    }`}
            >
                <div className="flex flex-col h-full">
                    {/* Header area */}
                    <div className="flex items-center justify-between px-6 pt-6 pb-4">
                        <div>
                            <span className="text-lg font-heading font-semibold tracking-wide text-charcoal">
                                Devotion
                            </span>
                            <p className="text-[11px] tracking-[0.2em] uppercase text-stone/60 mt-0.5">
                                Sacred Jewelry
                            </p>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-center w-9 h-9 rounded-full border border-stone/20 text-stone hover:text-charcoal hover:border-charcoal/40 transition-all duration-300"
                            aria-label="Close menu"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.5}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Divider */}
                    <div className="mx-6 h-px bg-gradient-to-r from-stone/20 via-stone/10 to-transparent" />

                    {/* Nav Links */}
                    <nav className="flex flex-col px-6 pt-6 flex-1" aria-label="Mobile navigation">
                        {navLinks.map((link, i) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className="group flex items-center justify-between py-4 text-[15px] font-medium tracking-wide uppercase text-charcoal/80 hover:text-charcoal border-b border-stone/8 transition-all duration-300"
                                style={{
                                    opacity: isOpen ? 1 : 0,
                                    transform: isOpen ? "translateX(0)" : "translateX(20px)",
                                    transition: `opacity 400ms ${i * 100 + 200}ms, transform 400ms ${i * 100 + 200}ms`,
                                }}
                            >
                                <span>{link.label}</span>
                                <svg
                                    className="w-4 h-4 text-stone/30 group-hover:text-charcoal group-hover:translate-x-1 transition-all duration-300"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.5}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                </svg>
                            </a>
                        ))}
                    </nav>

                    {/* Footer */}
                    <div className="px-6 pb-8">
                        <div className="h-px bg-gradient-to-r from-stone/20 via-stone/10 to-transparent mb-5" />
                        <a
                            href="#contact"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-stone/60 hover:text-charcoal transition-colors duration-300"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                            </svg>
                            Get in Touch
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
}
