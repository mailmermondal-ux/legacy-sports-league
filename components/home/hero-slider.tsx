"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type HeroSlide = {
  id: string;
  title: string;
  highlight_text: string | null;
  description: string | null;
  image_url: string;
  mobile_image_url: string | null;
  button_one_text: string | null;
  button_one_url: string | null;
  button_two_text: string | null;
  button_two_url: string | null;
};

type HeroSliderProps = {
  slides: HeroSlide[];
};

export function HeroSlider({
  slides,
}: HeroSliderProps) {
  const [current, setCurrent] = useState(0);

  /* =========================================================
     AUTO SLIDE
  ========================================================= */

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = setInterval(() => {
      setCurrent((value) =>
        value === slides.length - 1 ? 0 : value + 1
      );
    }, 6000);

    return () => clearInterval(timer);
  }, [slides.length]);


  /* =========================================================
     FALLBACK
  ========================================================= */

  if (!slides.length) {
    return (
      <section className="relative min-h-[420px] overflow-hidden bg-zinc-950">
        <div className="mx-auto flex min-h-[420px] max-w-7xl items-center px-6">
          <div className="max-w-3xl">

            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-amber-400">
              Legacy Sports League
            </p>

            <h1
              className="
                mt-5
                text-4xl
                font-black
                uppercase
                tracking-tight
                text-white
                sm:text-5xl
                md:text-6xl
              "
              style={{
                lineHeight: "1.22",
              }}
            >
              Beyond the Game.

              <span className="block text-amber-400">
                Built on Memories.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-zinc-300 md:text-base">
              There are a few seasons. There are a lot of stories.
              We play. We remember. The legacy lives on.
            </p>

          </div>
        </div>
      </section>
    );
  }


  const slide = slides[current];


  return (
    <section
      className="
        relative
        w-full
        overflow-hidden
        bg-black

        /* Mobile */
        aspect-[4/5]

        /* Desktop */
        md:h-[460px]
        lg:h-[480px]
      "
    >

      {/* =====================================================
          HERO IMAGE
      ===================================================== */}

      <picture className="absolute inset-0 block">

        {slide.mobile_image_url && (
          <source
            media="(max-width: 767px)"
            srcSet={slide.mobile_image_url}
          />
        )}

        <img
          src={slide.image_url}
          alt={slide.title}
          className="
            absolute
            inset-0
            h-full
            w-full
            object-fill
          "
        />

      </picture>


      {/* =====================================================
          DARK OVERLAY
      ===================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-gradient-to-r
          from-black/90
          via-black/55
          to-black/10
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-gradient-to-t
          from-black/75
          via-transparent
          to-transparent
        "
      />


      {/* =====================================================
          HERO CONTENT
      ===================================================== */}

      <div className="relative mx-auto h-full max-w-7xl px-6">

        <div className="flex h-full items-center">

          <div
            className="
              max-w-[58%]
              sm:max-w-[60%]
              md:max-w-2xl
            "
          >

            {/* =================================================
                TITLE
            ================================================= */}

            <h1
              className="
                text-3xl
                font-black
                uppercase
                tracking-tight
                text-white

                sm:text-4xl
                md:text-5xl
                lg:text-[52px]
              "
              style={{
                lineHeight: "1.22",
              }}
            >
              {slide.title}
            </h1>


            {/* =================================================
                HIGHLIGHT
            ================================================= */}

            {slide.highlight_text && (
              <h2
                className="
                  mt-2
                  text-2xl
                  font-black
                  uppercase
                  text-amber-400

                  sm:text-3xl
                  md:text-4xl
                  lg:text-[44px]
                "
                style={{
                  lineHeight: "1.05",
                }}
              >
                {slide.highlight_text}
              </h2>
            )}


            {/* =================================================
                DESCRIPTION
            ================================================= */}

            {slide.description && (
              <p
                className="
                  mt-6
                  max-w-lg
                  text-xs
                  leading-5
                  text-zinc-200

                  sm:text-sm

                  md:text-base
                  md:leading-6
                "
              >
                {slide.description}
              </p>
            )}


            {/* =================================================
                BUTTONS
            ================================================= */}

            <div
              className="
                mt-8
                flex
                flex-wrap
                gap-3

                md:mt-10
              "
            >

              {/* =================================================
                  BUTTON ONE
              ================================================= */}

              {slide.button_one_text &&
                slide.button_one_url && (
                  <Link
                    href={slide.button_one_url}
                    className="
                      inline-flex
                      items-center
                      gap-3
                      bg-amber-400
                      px-7
                      py-4
                      text-sm
                      font-bold
                      uppercase
                      text-black
                      transition
                      hover:bg-amber-300

                      md:px-8
                      md:py-4
                    "
                  >
                    {slide.button_one_text}

                    <span className="text-base">
                      →
                    </span>
                  </Link>
                )}


              {/* =================================================
                  BUTTON TWO
              ================================================= */}

              {slide.button_two_text &&
                slide.button_two_url && (
                  <Link
                    href={slide.button_two_url}
                    className="
                      inline-flex
                      items-center
                      gap-3
                      border
                      border-white/30
                      bg-black/30
                      px-7
                      py-4
                      text-sm
                      font-bold
                      uppercase
                      text-white
                      backdrop-blur
                      transition
                      hover:border-amber-400
                      hover:text-amber-400

                      md:px-8
                      md:py-4
                    "
                  >
                    {slide.button_two_text}

                    <span className="text-base">
                      →
                    </span>
                  </Link>
                )}

            </div>

          </div>

        </div>

      </div>


      {/* =====================================================
          SLIDER DOTS
      ===================================================== */}

      {slides.length > 1 && (
        <div
          className="
            absolute
            bottom-4
            left-1/2
            flex
            -translate-x-1/2
            items-center
            gap-2
          "
        >

          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => setCurrent(index)}
              className={`
                h-1.5
                transition-all
                ${
                  index === current
                    ? "w-10 bg-amber-400"
                    : "w-5 bg-white/40"
                }
              `}
            />
          ))}

        </div>
      )}


      {/* =====================================================
          PREVIOUS
      ===================================================== */}

      {slides.length > 1 && (
        <button
          type="button"
          aria-label="Previous slide"
          onClick={() =>
            setCurrent((value) =>
              value === 0
                ? slides.length - 1
                : value - 1
            )
          }
          className="
            absolute
            left-4
            top-1/2
            hidden
            -translate-y-1/2
            rounded-full
            border
            border-white/20
            bg-black/30
            px-4
            py-3
            text-white
            backdrop-blur
            transition
            hover:border-amber-400
            hover:text-amber-400
            md:block
          "
        >
          ←
        </button>
      )}


      {/* =====================================================
          NEXT
      ===================================================== */}

      {slides.length > 1 && (
        <button
          type="button"
          aria-label="Next slide"
          onClick={() =>
            setCurrent((value) =>
              value === slides.length - 1
                ? 0
                : value + 1
            )
          }
          className="
            absolute
            right-4
            top-1/2
            hidden
            -translate-y-1/2
            rounded-full
            border
            border-white/20
            bg-black/30
            px-4
            py-3
            text-white
            backdrop-blur
            transition
            hover:border-amber-400
            hover:text-amber-400
            md:block
          "
        >
          →
        </button>
      )}

    </section>
  );
}