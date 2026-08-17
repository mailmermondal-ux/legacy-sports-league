import Link from "next/link";

import { HeroSlider } from "@/components/home/hero-slider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const supabase = await createClient();

  // =========================================================
  // HERO SLIDES
  // =========================================================

  const {
    data: heroSlides,
    error: heroError,
  } = await supabase
    .from("hero_slides")
    .select(`
      id,
      title,
      highlight_text,
      description,
      image_url,
      mobile_image_url,
      button_one_text,
      button_one_url,
      button_two_text,
      button_two_url
    `)
    .eq("is_active", true)
    .order("display_order", {
      ascending: true,
    });

  if (heroError) {
    console.error(
      "Failed to load hero slides:",
      heroError.message
    );
  }

  // =========================================================
  // TEAMS
  // =========================================================

  const {
    data: teams,
    error: teamsError,
  } = await supabase
    .from("teams")
    .select(`
      id,
      name,
      slug,
      description,
      logo_url,
      image_url,
      player_count,
      accent_color,
      display_order
    `)
    .eq("is_active", true)
    .order("display_order", {
      ascending: true,
    });

  if (teamsError) {
    console.error(
      "Failed to load teams:",
      teamsError.message
    );
  }

  // =========================================================
  // MOMENTS
  // =========================================================

  const {
    data: moments,
    error: momentsError,
  } = await supabase
    .from("moments")
    .select(`
      id,
      title,
      player_name,
      team_id,
      description,
      image_url,
      moment_date,
      display_order,
      is_featured,
      is_active,
      teams (
        name
      )
    `)
    .eq("is_active", true)
    .order("is_featured", {
      ascending: false,
    })
    .order("display_order", {
      ascending: true,
    })
    .limit(4);

  if (momentsError) {
    console.error(
      "Failed to load moments:",
      momentsError.message
    );
  }

  // =========================================================
  // AUCTIONS
  // =========================================================

  const {
    data: auctions,
    error: auctionsError,
  } = await supabase
    .from("auctions")
    .select(`
      id,
      title,
      season,
      auction_date,
      player_name,
      team_id,
      player_image_url,
      bid_amount,
      description,
      display_order,
      is_featured,
      is_active
    `)
    .eq("is_active", true)
    .order("is_featured", {
      ascending: false,
    })
    .order("display_order", {
      ascending: true,
    })
    .limit(3);

  if (auctionsError) {
    console.error(
      "Failed to load auctions:",
      auctionsError.message
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* =====================================================
          GLOBAL HEADER
      ===================================================== */}

      <SiteHeader />


      {/* =====================================================
          HERO
      ===================================================== */}

      <div>
        <HeroSlider
          slides={heroSlides ?? []}
        />
      </div>


      {/* =====================================================
          OUR TEAMS
      ===================================================== */}

      <section className="border-t border-zinc-800 bg-zinc-950 px-6 py-20">

        <div className="mx-auto max-w-7xl">

          <div className="flex items-center justify-center gap-4">

            <span className="h-px w-10 bg-amber-400" />

            <h2 className="text-2xl font-bold uppercase">
              Our Teams
            </h2>

            <span className="h-px w-10 bg-amber-400" />

          </div>

          <p className="mx-auto mt-3 max-w-xl text-center text-sm text-zinc-400">
            Three teams. One league. Countless memories.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">

            {!teams ||
            teams.length === 0 ? (

              <div className="col-span-full rounded-xl border border-dashed border-zinc-700 p-10 text-center">

                <p className="text-zinc-500">
                  No active teams available.
                </p>

              </div>

            ) : (

              teams.map((team) => (

                <Link
                  key={team.id}
                  href={`/teams/${team.slug}`}
                  className="
                    group
                    overflow-hidden
                    border
                    bg-zinc-900
                    transition
                    duration-300
                    hover:-translate-y-1
                    hover:shadow-2xl
                  "
                  style={{
                    borderColor:
                      team.accent_color ??
                      "#3f3f46",
                  }}
                >

                  <div className="relative aspect-square overflow-hidden bg-zinc-800">

                    {team.image_url ? (

                      <img
                        src={team.image_url}
                        alt={team.name}
                        className="
                          h-full
                          w-full
                          object-cover
                          transition
                          duration-500
                          group-hover:scale-105
                        "
                      />

                    ) : (

                      <div className="flex h-full items-center justify-center">

                        <span className="text-2xl font-black uppercase text-zinc-600">
                          {team.name}
                        </span>

                      </div>

                    )}

                    <div
                      className="
                        absolute
                        inset-0
                        bg-gradient-to-t
                        from-black/90
                        via-black/20
                        to-transparent
                      "
                    />

                    {team.logo_url && (

                      <div
                        className="
                          absolute
                          bottom-4
                          left-4
                          flex
                          h-20
                          w-20
                          items-center
                          justify-center
                          rounded-full
                          border
                          border-white/20
                          bg-black/70
                          p-2
                          backdrop-blur
                        "
                      >

                        <img
                          src={team.logo_url}
                          alt={`${team.name} logo`}
                          className="h-full w-full object-contain"
                        />

                      </div>

                    )}

                  </div>

                  <div className="border-t border-zinc-800 p-5 text-center">

                    <h3 className="text-xl font-bold uppercase">
                      {team.name}
                    </h3>

                    <p
                      className="
                        mt-1
                        text-xs
                        uppercase
                        tracking-[0.2em]
                      "
                      style={{
                        color:
                          team.accent_color ??
                          "#a1a1aa",
                      }}
                    >
                      {team.player_count ?? 0} Players
                    </p>

                  </div>

                </Link>

              ))

            )}

          </div>

        </div>

      </section>


      {/* =====================================================
          MOMENT OF THE DAY
      ===================================================== */}

      <section className="border-t border-zinc-800 bg-white px-6 py-20 text-zinc-950">

        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[300px_1fr]">

          <div>

            <p
              className="
                text-xs
                font-bold
                uppercase
                tracking-[0.25em]
                text-amber-600
              "
            >
              The memories
            </p>

            <h2 className="mt-3 text-3xl font-black uppercase">
              Moment of the Day
            </h2>

            <p className="mt-4 text-sm leading-6 text-zinc-600">
              Celebrating the plays that define the game and
              the moments that stay with us forever.
            </p>

            <Link
              href="/moments"
              className="
                mt-6
                inline-flex
                border
                border-zinc-900
                px-5
                py-3
                text-xs
                font-bold
                uppercase
                transition
                hover:bg-zinc-900
                hover:text-white
              "
            >
              View All Moments →
            </Link>

          </div>

          <div
            className="
              grid
              gap-4
              sm:grid-cols-2
              lg:grid-cols-4
            "
          >

            {!moments ||
            moments.length === 0 ? (

              <div
                className="
                  col-span-full
                  flex
                  min-h-60
                  items-center
                  justify-center
                  border
                  border-dashed
                  border-zinc-300
                "
              >

                <p className="text-sm text-zinc-500">
                  No moments available yet.
                </p>

              </div>

            ) : (

              moments.map((moment) => (

                <Link
                  key={moment.id}
                  href={`/moments/${moment.id}`}
                  className="group"
                >

                  <div
                    className="
                      relative
                      aspect-square
                      overflow-hidden
                      bg-zinc-200
                    "
                  >

                    {moment.image_url ? (

                      <img
                        src={moment.image_url}
                        alt={
                          moment.title ||
                          moment.player_name ||
                          "Moment"
                        }
                        className="
                          h-full
                          w-full
                          object-cover
                          transition
                          duration-500
                          group-hover:scale-105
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

                        <span
                          className="
                            text-sm
                            font-semibold
                            text-zinc-400
                          "
                        >
                          No Image
                        </span>

                      </div>

                    )}

                    <div
                      className="
                        absolute
                        inset-0
                        bg-gradient-to-t
                        from-black/70
                        via-transparent
                        to-transparent
                        opacity-0
                        transition
                        group-hover:opacity-100
                      "
                    />

                  </div>

                  <h3 className="mt-3 text-sm font-bold uppercase">
                    {moment.player_name}
                  </h3>

                  <p className="text-xs text-zinc-500">
                    {moment.title}
                  </p>

                  {moment.teams?.[0]?.name && (

                    <p
                      className="
                        mt-1
                        text-[10px]
                        uppercase
                        tracking-wider
                        text-amber-600
                      "
                    >
                      {moment.teams[0].name}
                    </p>

                  )}

                </Link>

              ))

            )}

          </div>

        </div>

      </section>


      {/* =====================================================
          AUCTION HIGHLIGHTS
      ===================================================== */}

      <section
        className="
          border-t
          border-zinc-800
          bg-zinc-950
          px-6
          py-20
        "
      >

        <div
          className="
            mx-auto
            grid
            max-w-7xl
            gap-10
            lg:grid-cols-[300px_1fr]
          "
        >

          <div>

            <p
              className="
                text-xs
                font-bold
                uppercase
                tracking-[0.25em]
                text-amber-400
              "
            >
              The competition
            </p>

            <h2 className="mt-3 text-3xl font-black uppercase">
              Auction Highlights
            </h2>

            <p className="mt-4 text-sm leading-6 text-zinc-400">
              Relive the biggest moments from our seasonal
              player auctions.
            </p>

            <Link
              href="/auctions"
              className="
                mt-6
                inline-flex
                border
                border-zinc-700
                px-5
                py-3
                text-xs
                font-bold
                uppercase
                transition
                hover:border-amber-400
                hover:text-amber-400
              "
            >
              View All Auctions →
            </Link>

          </div>

          <div className="grid gap-5 md:grid-cols-3">

            {!auctions ||
            auctions.length === 0 ? (

              <div
                className="
                  col-span-full
                  flex
                  min-h-[260px]
                  items-center
                  justify-center
                  border
                  border-dashed
                  border-zinc-800
                  bg-zinc-900
                "
              >

                <div className="text-center">

                  <p
                    className="
                      text-sm
                      font-semibold
                      text-zinc-500
                    "
                  >
                    No auction highlights yet.
                  </p>

                  <p className="mt-2 text-xs text-zinc-600">
                    Add an auction from the admin panel.
                  </p>

                </div>

              </div>

            ) : (

              auctions.map((auction) => (

                <article
                  key={auction.id}
                  className="
                    group
                    overflow-hidden
                    border
                    border-zinc-800
                    bg-zinc-900
                    transition
                    duration-300
                    hover:-translate-y-1
                    hover:border-amber-400
                  "
                >

                  <div
                    className="
                      relative
                      aspect-video
                      overflow-hidden
                      bg-zinc-800
                    "
                  >

                    {auction.player_image_url ? (

                      <img
                        src={auction.player_image_url}
                        alt={
                          auction.player_name ||
                          auction.title ||
                          "Auction Highlight"
                        }
                        className="
                          h-full
                          w-full
                          object-cover
                          transition
                          duration-500
                          group-hover:scale-105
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

                        <span
                          className="
                            text-3xl
                            font-black
                            uppercase
                            text-zinc-700
                          "
                        >
                          Auction
                        </span>

                      </div>

                    )}

                    <div
                      className="
                        absolute
                        inset-0
                        bg-gradient-to-t
                        from-black/80
                        via-transparent
                        to-transparent
                      "
                    />

                    {auction.is_featured && (

                      <div
                        className="
                          absolute
                          left-3
                          top-3
                          rounded-full
                          bg-amber-400
                          px-3
                          py-1
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-wider
                          text-black
                        "
                      >
                        Featured
                      </div>

                    )}

                  </div>

                  <div className="p-5">

                    {auction.season && (

                      <p
                        className="
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-[0.2em]
                          text-amber-400
                        "
                      >
                        {auction.season}
                      </p>

                    )}

                    <h3
                      className="
                        mt-2
                        text-lg
                        font-bold
                        uppercase
                      "
                    >
                      {auction.title ||
                        "Auction Highlight"}
                    </h3>

                    {auction.player_name && (

                      <p className="mt-2 text-sm text-zinc-400">
                        {auction.player_name}
                      </p>

                    )}

                    {auction.auction_date && (

                      <p
                        className="
                          mt-2
                          text-[10px]
                          uppercase
                          tracking-wider
                          text-zinc-600
                        "
                      >
                        {new Date(
                          `${auction.auction_date}T00:00:00`
                        ).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </p>

                    )}

                    {auction.bid_amount !== null &&
                      auction.bid_amount !== undefined && (

                        <div
                          className="
                            mt-4
                            border-t
                            border-zinc-800
                            pt-4
                          "
                        >

                          <p
                            className="
                              text-[10px]
                              uppercase
                              tracking-widest
                              text-zinc-500
                            "
                          >
                            Winning Bid
                          </p>

                          <p
                            className="
                              mt-1
                              text-xl
                              font-black
                              text-white
                            "
                          >
                            ₹
                            {Number(
                              auction.bid_amount
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </p>

                        </div>

                      )}

                    {auction.description && (

                      <p
                        className="
                          mt-3
                          line-clamp-2
                          text-xs
                          leading-5
                          text-zinc-500
                        "
                      >
                        {auction.description}
                      </p>

                    )}

                  </div>

                </article>

              ))

            )}

          </div>

        </div>

      </section>


      {/* =====================================================
          FEATURES
      ===================================================== */}

      <section
        className="
          border-y
          border-zinc-800
          bg-zinc-900
          px-6
          py-8
        "
      >

        <div
          className="
            mx-auto
            grid
            max-w-7xl
            gap-8
            md:grid-cols-4
          "
        >

          {[
            ["11 Players", "Per Team On Field"],
            ["Seasonal", "Tournaments & Battles"],
            ["Moments", "That Live Forever"],
            ["Stronger Together", "Join the Legacy"],
          ].map(([title, text]) => (

            <div
              key={title}
              className="text-center"
            >

              <div className="text-amber-400">
                ◈
              </div>

              <h3 className="mt-2 text-sm font-bold">
                {title}
              </h3>

              <p className="mt-1 text-xs text-zinc-500">
                {text}
              </p>

            </div>

          ))}

        </div>

      </section>


      {/* =====================================================
          GLOBAL FOOTER
      ===================================================== */}

      <SiteFooter />

    </main>
  );
}