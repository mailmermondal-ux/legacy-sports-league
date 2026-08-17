import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AboutPage() {
  const supabase = await createClient();

  // =========================================================
  // LOAD ABOUT CONTENT
  // =========================================================

  const {
    data: about,
    error,
  } = await supabase
    .from("about_sections")
    .select(`
      id,
      section_key,
      title,
      subtitle,
      description,
      image_url,
      mission,
      vision,
      stat_one_label,
      stat_one_value,
      stat_two_label,
      stat_two_value,
      stat_three_label,
      stat_three_value,
      stat_four_label,
      stat_four_value
    `)
    .eq("section_key", "main")
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error(
      "Failed to load About Us:",
      error.message
    );
  }

  // =========================================================
  // FALLBACK CONTENT
  // =========================================================

  const title =
    about?.title ||
    "More Than Cricket.";

  const subtitle =
    about?.subtitle ||
    "Built on Memories.";

  const description =
    about?.description ||
    "Legacy Sports League is more than just a cricket league. It is a community built around competition, friendship, passion and unforgettable memories.";

  const mission =
    about?.mission ||
    "To create a competitive and enjoyable cricket environment where players can compete, connect and create memories together.";

  const vision =
    about?.vision ||
    "To build a lasting cricket community where every season adds another chapter to our legacy.";

  // =========================================================
  // STATS
  // =========================================================

  const stats = [
    {
      value:
        about?.stat_one_value ||
        "3",
      label:
        about?.stat_one_label ||
        "Teams",
    },
    {
      value:
        about?.stat_two_value ||
        "33",
      label:
        about?.stat_two_label ||
        "Players",
    },
    {
      value:
        about?.stat_three_value ||
        "6",
      label:
        about?.stat_three_label ||
        "Seasons",
    },
    {
      value:
        about?.stat_four_value ||
        "∞",
      label:
        about?.stat_four_label ||
        "Memories",
    },
  ];

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* =====================================================
          GLOBAL HEADER
      ===================================================== */}

      <SiteHeader />


      {/* =====================================================
          ABOUT HERO
          
          Header is fixed, so add top spacing.
      ===================================================== */}

      <section
        className="
          relative
          overflow-hidden
          border-b
          border-zinc-800
          bg-zinc-950
          px-6
          pb-20
          pt-32
          md:pb-28
          md:pt-36
        "
      >

        <div
          className="
            mx-auto
            grid
            max-w-7xl
            gap-12
            lg:grid-cols-2
            lg:items-center
          "
        >

          {/* =================================================
              TEXT
          ================================================= */}

          <div>

            <p
              className="
                text-xs
                font-bold
                uppercase
                tracking-[0.3em]
                text-amber-400
              "
            >
              About Legacy
            </p>


            <h1
              className="
                mt-4
                text-5xl
                font-black
                uppercase
                leading-none
                md:text-6xl
              "
            >
              {title}

              <span className="mt-2 block text-amber-400">
                {subtitle}
              </span>
            </h1>


            <div className="mt-8 h-px w-20 bg-amber-400" />


            <p
              className="
                mt-8
                max-w-xl
                text-base
                leading-8
                text-zinc-400
              "
            >
              {description}
            </p>

          </div>


          {/* =================================================
              IMAGE
          ================================================= */}

          <div className="relative">

            <div
              className="
                absolute
                -inset-3
                border
                border-amber-400/20
              "
            />


            <div
              className="
                relative
                aspect-[4/3]
                overflow-hidden
                bg-zinc-900
              "
            >

              {about?.image_url ? (

                <img
                  src={about.image_url}
                  alt="Legacy Sports League"
                  className="
                    h-full
                    w-full
                    object-cover
                  "
                />

              ) : (

                <div
                  className="
                    flex
                    h-full
                    items-center
                    justify-center
                  "
                >

                  <div className="text-center">

                    <div
                      className="
                        text-7xl
                        font-black
                        text-zinc-800
                      "
                    >
                      L
                    </div>

                    <p
                      className="
                        mt-2
                        text-xs
                        uppercase
                        tracking-[0.3em]
                        text-zinc-600
                      "
                    >
                      Legacy Sports League
                    </p>

                  </div>

                </div>

              )}

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          STATS
      ===================================================== */}

      <section
        className="
          border-b
          border-zinc-800
          bg-zinc-900
          px-6
          py-12
        "
      >

        <div
          className="
            mx-auto
            grid
            max-w-7xl
            grid-cols-2
            md:grid-cols-4
          "
        >

          {stats.map((stat, index) => (

            <div
              key={index}
              className="
                border-r
                border-zinc-800
                px-6
                py-6
                text-center
                last:border-r-0
              "
            >

              <div
                className="
                  text-4xl
                  font-black
                  text-amber-400
                  md:text-5xl
                "
              >
                {stat.value}
              </div>


              <div
                className="
                  mt-2
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.25em]
                  text-zinc-500
                "
              >
                {stat.label}
              </div>

            </div>

          ))}

        </div>

      </section>


      {/* =====================================================
          OUR STORY
      ===================================================== */}

      <section
        className="
          bg-white
          px-6
          py-20
          text-zinc-950
          md:py-28
        "
      >

        <div className="mx-auto max-w-7xl">

          <div
            className="
              grid
              gap-12
              lg:grid-cols-[280px_1fr]
            "
          >

            <div>

              <p
                className="
                  text-xs
                  font-bold
                  uppercase
                  tracking-[0.3em]
                  text-amber-600
                "
              >
                Our Story
              </p>


              <h2
                className="
                  mt-4
                  text-4xl
                  font-black
                  uppercase
                "
              >
                One League.
                <br />
                One Legacy.
              </h2>

            </div>


            <div className="max-w-3xl">

              <p
                className="
                  text-lg
                  leading-9
                  text-zinc-700
                "
              >
                Legacy Sports League was created around a
                simple idea — cricket should be about more
                than just winning.
              </p>


              <p
                className="
                  mt-6
                  text-base
                  leading-8
                  text-zinc-600
                "
              >
                It is about the friendships built between
                matches, the rivalries that make every game
                exciting, the celebrations after a great
                performance and the memories that stay long
                after the final ball.
              </p>


              <p
                className="
                  mt-6
                  text-base
                  leading-8
                  text-zinc-600
                "
              >
                Three teams. Eleven players on the field.
                Seasons of competition. Countless moments
                that become part of our shared story.
              </p>


              <div className="mt-10 h-px w-20 bg-amber-500" />

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          MISSION / VISION
      ===================================================== */}

      <section
        className="
          border-t
          border-zinc-800
          bg-zinc-950
          px-6
          py-20
          md:py-24
        "
      >

        <div className="mx-auto max-w-7xl">

          <div className="grid gap-6 md:grid-cols-2">

            {/* =================================================
                MISSION
            ================================================= */}

            <div
              className="
                border
                border-zinc-800
                bg-zinc-900
                p-8
                md:p-10
              "
            >

              <div
                className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  border
                  border-amber-400
                  text-xl
                  text-amber-400
                "
              >
                ◈
              </div>


              <p
                className="
                  mt-8
                  text-xs
                  font-bold
                  uppercase
                  tracking-[0.3em]
                  text-amber-400
                "
              >
                Our Mission
              </p>


              <h2
                className="
                  mt-3
                  text-2xl
                  font-black
                  uppercase
                "
              >
                Why We Play
              </h2>


              <p
                className="
                  mt-5
                  text-sm
                  leading-7
                  text-zinc-400
                "
              >
                {mission}
              </p>

            </div>


            {/* =================================================
                VISION
            ================================================= */}

            <div
              className="
                border
                border-zinc-800
                bg-zinc-900
                p-8
                md:p-10
              "
            >

              <div
                className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  border
                  border-amber-400
                  text-xl
                  text-amber-400
                "
              >
                ◆
              </div>


              <p
                className="
                  mt-8
                  text-xs
                  font-bold
                  uppercase
                  tracking-[0.3em]
                  text-amber-400
                "
              >
                Our Vision
              </p>


              <h2
                className="
                  mt-3
                  text-2xl
                  font-black
                  uppercase
                "
              >
                Where We Are Going
              </h2>


              <p
                className="
                  mt-5
                  text-sm
                  leading-7
                  text-zinc-400
                "
              >
                {vision}
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          CALL TO ACTION
      ===================================================== */}

      <section
        className="
          border-y
          border-zinc-800
          bg-amber-400
          px-6
          py-16
          text-black
        "
      >

        <div
          className="
            mx-auto
            flex
            max-w-7xl
            flex-col
            items-start
            justify-between
            gap-8
            md:flex-row
            md:items-center
          "
        >

          <div>

            <p
              className="
                text-xs
                font-bold
                uppercase
                tracking-[0.3em]
              "
            >
              Be Part of the Story
            </p>


            <h2
              className="
                mt-3
                text-3xl
                font-black
                uppercase
                md:text-4xl
              "
            >
              The Legacy Continues.
            </h2>

          </div>


          <div className="flex flex-wrap gap-3">

            <Link
              href="/moments"
              className="
                border
                border-black
                px-6
                py-3
                text-xs
                font-bold
                uppercase
                transition
                hover:bg-black
                hover:text-white
              "
            >
              Explore Moments →
            </Link>


            <Link
              href="/auctions"
              className="
                bg-black
                px-6
                py-3
                text-xs
                font-bold
                uppercase
                text-white
                transition
                hover:bg-zinc-800
              "
            >
              Auction Highlights →
            </Link>

          </div>

        </div>

      </section>


      {/* =====================================================
          GLOBAL FOOTER
      ===================================================== */}

      <SiteFooter />

    </main>
  );
}