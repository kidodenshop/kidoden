"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

const HeartIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

type Bullet = {
  text: string;
  colorClass: string;
  dotClass: string;
};

type Slide = {
  type: "banner" | "classic" | "kids-collection";
  image: string;
  mobileImage?: string;
  alt?: string;
  tagline?: string;
  titlePrefix?: string;
  titleRest?: string;
  subtitle?: string;
  description?: string;
  cta?: string;
  link: string;
  badge?: string;
  bullets?: Bullet[];
};

const slides: Slide[] = [
  {
    type: "banner",
    image: "/hero_slider/festive-offer.png",
    mobileImage: "/hero_slider/festive-offer-mobile.png",
    alt: "Festive Season Special Offer - Up to 40% Off",
    link: "/shop",
  },
  {
    type: "classic",
    image: "/hero_slider/hero-banner.png",
    mobileImage: "/hero_slider/slider-mobile-1st.png",
    alt: "Kidoden Kids Clothing",
    tagline: "Soft on skin, gentle on smiles",
    titlePrefix: "Kidoden",
    titleRest: " Kids Clothing",
    subtitle: "Made with love for little ones",
    description: "Soft, comfortable and thoughtfully designed clothing for babies and kids, from everyday essentials to special occasions.",
    cta: "Shop Now",
    link: "/shop",
    badge: undefined,
  },
  {
    type: "kids-collection",
    image: "/hero_slider/2nd-slider.png",
    mobileImage: "/hero_slider/mobile-2nd-slider.png",
    alt: "Style for kids - Kidoden Kids Collection",
    tagline: "TREND ON",
    titlePrefix: "style",
    titleRest: " for kids",
    bullets: [
      { text: "Trendy Looks", colorClass: "text-[#1a4263]", dotClass: "bg-[#1a4263]" },
      { text: "Every Age", colorClass: "text-[#f0959f]", dotClass: "bg-[#f0959f]" },
      { text: "Every Occasion", colorClass: "text-[#4E9F8E]", dotClass: "bg-[#4E9F8E]" },
    ],
    description: "From playful everyday outfits to picture-perfect moments — we've got styles they'll love to wear.",
    cta: "Explore Styles",
    link: "/shop?category=clothing",
  }
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance slides every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full h-[72vh] sm:h-[75vh] md:h-[60vh] lg:h-[65vh] xl:h-[75vh] overflow-hidden bg-[#fffbf9] select-none group">
      {/* Slides Container */}
      <div className="relative w-full h-full">
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          const altText =
            slide.alt ||
            (slide.type === "classic"
              ? `${slide.titlePrefix ?? ""}${slide.titleRest ?? ""}`
              : "Kidoden Kids Collection");

          return (
            <div
              key={index}
              className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
            >
              {/* Background Image (Absolute across all screen sizes) */}
              <div className="absolute inset-0 w-full h-full">
                {slide.mobileImage ? (
                  <>
                    {/* Mobile image */}
                    <Image
                      src={slide.mobileImage}
                      alt={altText}
                      fill
                      sizes="100vw"
                      className={`object-cover md:hidden ${
                        slide.type === "classic"
                          ? "object-bottom"
                          : slide.type === "kids-collection"
                          ? "object-[center_15%]"
                          : "object-center"
                      }`}
                      priority={index === 0}
                    />
                    {/* Desktop image */}
                    <Image
                      src={slide.image}
                      alt={altText}
                      fill
                      sizes="100vw"
                      className={`object-cover hidden md:block ${
                        slide.type === "banner" ? "object-center" : "object-right md:object-center"
                      }`}
                      priority={index === 0}
                    />
                  </>
                ) : (
                  <Image
                    src={slide.image}
                    alt={altText}
                    fill
                    sizes="100vw"
                    className="object-cover object-right md:object-center"
                    priority={index === 0}
                  />
                )}
              </div>

              {slide.type === "banner" ? (
                /* Full clickable banner link */
                <Link
                  href={slide.link}
                  className="absolute inset-0 z-20 w-full h-full cursor-pointer focus:outline-hidden"
                  aria-label={slide.alt || "Shop Festive Offer"}
                />
              ) : (
                /* Text Content Overlay (Slide-specific vertical alignment on mobile) */
                <div className={`relative z-20 w-full md:max-w-8xl md:mx-auto px-6 h-full flex flex-col items-center text-center md:items-start md:text-left ${slide.type === "classic"
                  ? "justify-end pb-14 md:justify-center md:pb-0"
                  : "justify-start pt-10 md:justify-center md:pt-0"
                  }`}>
                  <div
                    className={`w-[85%] sm:w-[80%] md:w-[60%] lg:w-[50%] transition-all duration-1000 ease-out delay-150 ${isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                      }`}
                  >
                    {slide.type === "classic" ? (
                      // Slide 1 Layout (Original style, original colors, no overlay)
                      <div className="bg-white/75 backdrop-blur-xs rounded-[2rem] p-6 border border-white/40 shadow-xs md:bg-transparent md:backdrop-blur-none md:rounded-none md:border-none md:p-0 md:shadow-none">
                        <span className="text-brand-pink md:text-brand-navy/60 font-black tracking-[0.2em] text-xs sm:text-xs md:text-sm uppercase mb-2 md:mb-3 block">
                          {slide.tagline}
                        </span>
                        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold font-sans text-brand-navy mb-3 md:mb-4 tracking-tight leading-[1.15] md:leading-[1.1]">
                          <span className="text-brand-pink">{slide.titlePrefix}</span>
                          {slide.titleRest}
                          <span className="block text-brand-navy/80 font-bold text-base sm:text-xl md:text-2xl mt-1.5 md:mt-2">
                            {slide.subtitle}
                          </span>
                        </h1>
                        <p className="hidden sm:block text-base md:text-lg text-brand-navy/80 mb-6 md:mb-8 leading-relaxed font-semibold max-w-xs sm:max-w-sm md:max-w-md mx-auto md:mx-0">
                          {slide.description}
                        </p>
                      </div>
                    ) : (
                      // Slide 2 Layout (Style For Kids custom layout, original colors, no overlay)
                      <div>
                        <span className="text-brand-pink font-bold tracking-[0.2em] text-xs sm:text-xs md:text-sm uppercase mb-1 md:mb-3 block">
                          {slide.tagline}
                        </span>
                        <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold font-sans text-brand-navy mb-2 md:mb-4 tracking-tight leading-[1.15] md:leading-[1.1] flex flex-wrap items-center justify-center md:justify-start gap-x-1.5 md:gap-x-2">
                          <span className="text-brand-pink font-dancing font-medium normal-case text-5xl sm:text-6xl md:text-7xl lg:text-8xl pr-0.5">
                            {slide.titlePrefix}
                          </span>
                          <span>{slide.titleRest}</span>
                        </h2>

                        {/* Age group badge (original colors) */}
                        {slide.badge && (
                          <div className="mb-3 md:mb-5">
                            <span className="inline-block bg-brand-pink/15 text-brand-pink border border-brand-pink/20 font-extrabold text-[10px] sm:text-xs md:text-sm px-4 py-1.5 md:px-5 md:py-2 rounded-full uppercase tracking-wider shadow-xs">
                              {slide.badge}
                            </span>
                          </div>
                        )}

                        {/* Colored Bullets */}
                        <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-1.5 text-[10px] sm:text-xs md:text-sm font-extrabold uppercase tracking-wider mb-2.5 md:mb-7 select-none">
                          {slide.bullets?.map((bullet, idx) => (
                            <span
                              key={idx}
                              className={`flex items-center gap-1.5 ${bullet.colorClass}`}
                            >
                              <span
                                className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full shrink-0 ${bullet.dotClass}`}
                              />
                              {bullet.text}
                            </span>
                          ))}
                        </div>

                        <p className="hidden sm:block text-base md:text-lg text-brand-navy/80 mb-6 md:mb-8 leading-relaxed font-semibold max-w-xs sm:max-w-sm md:max-w-md mx-auto md:mx-0">
                          {slide.description}
                        </p>
                      </div>
                    )}

                    <Link
                      href={slide.link}
                      className="inline-flex items-center justify-center px-6 py-3 sm:px-8 sm:py-4 text-xs sm:text-base font-bold text-white transition-all bg-brand-pink hover:bg-brand-navy rounded-full tracking-wide shadow-md hover:shadow-lg mt-3 md:mt-2"
                    >
                      {slide.cta}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination Dots */}
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
              idx === currentSlide ? "bg-white w-6 shadow-sm ring-1 ring-black/15" : "bg-white/70 hover:bg-white ring-1 ring-black/10"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
