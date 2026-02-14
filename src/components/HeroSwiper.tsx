import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import { SWIPER_SLIDES } from "../lib/constants";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

// Background images for each slide (using picsum for demo)
const SLIDE_IMAGES = [
    "https://picsum.photos/seed/devotion1/1200/1600",
    "https://picsum.photos/seed/devotion2/1200/1600",
    "https://picsum.photos/seed/devotion3/1200/1600",
    "https://picsum.photos/seed/devotion4/1200/1600",
    "https://picsum.photos/seed/devotion5/1200/1600",
];

export default function HeroSwiper() {
    return (
        <div className="relative w-full h-full">
            <Swiper
                modules={[Autoplay, Pagination, EffectFade]}
                effect="fade"
                fadeEffect={{ crossFade: true }}
                autoplay={{
                    delay: 5000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                }}
                pagination={{
                    clickable: true,
                    bulletClass: "swiper-pagination-bullet !bg-white/50 !w-2 !h-2 !mx-1.5 !rounded-full transition-all duration-300",
                    bulletActiveClass: "!bg-white !w-8 !rounded-full !opacity-100",
                }}
                loop={true}
                speed={1200}
                className="w-full h-full"
                style={{ "--swiper-pagination-bottom": "2rem" } as React.CSSProperties}
            >
                {SWIPER_SLIDES.map((slide, index) => (
                    <SwiperSlide key={index}>
                        <div className="relative w-full h-full overflow-hidden">
                            {/* Background Image */}
                            <img
                                src={SLIDE_IMAGES[index]}
                                alt={slide.title}
                                loading={index === 0 ? "eager" : "lazy"}
                                className="absolute inset-0 w-full h-full object-cover"
                            />

                            {/* Gradient Overlay */}
                            <div className={`absolute inset-0 bg-gradient-to-t ${slide.bgColor}`} />

                            {/* Content */}
                            <div className="relative h-full flex flex-col justify-end p-8 lg:p-12 xl:p-16 pb-20 lg:pb-24">
                                <div className="max-w-lg">
                                    <span className="inline-block text-gold-light/80 text-xs font-medium tracking-[0.25em] uppercase mb-4">
                                        {slide.subtitle}
                                    </span>
                                    <h2 className="text-4xl lg:text-5xl xl:text-6xl font-heading font-medium text-white mb-5 leading-tight">
                                        {slide.title}
                                    </h2>
                                    <p className="text-white/75 text-base lg:text-lg leading-relaxed font-light max-w-md mb-8">
                                        {slide.description}
                                    </p>

                                    {/* CTA Button */}
                                    <a
                                        href="#products"
                                        className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/95 text-charcoal text-sm font-medium tracking-wider uppercase rounded-full hover:bg-white hover:shadow-lg transition-all duration-300 btn-press"
                                    >
                                        Shop the Collection
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                        </svg>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
}
