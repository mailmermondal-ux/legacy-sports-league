import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AuctionsPage() {
  const supabase = await createClient();

  // =========================================================
  // LOAD AUCTIONS
  // =========================================================

  const {
    data: auctions,
    error,
  } = await supabase
    .from("auctions")
    .select(`
      id,
      title,
      season,
      auction_date,
      player_name,
      player_image_url,
      bid_amount,
      description,
      display_order,
      is_featured
    `)
    .eq("is_active", true)
    .order("is_featured", {
      ascending: false,
    })
    .order("display_order", {
      ascending: true,
    });

  if (error) {
    console.error(
      "Failed to load auctions:",
      error.message
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* =====================================================
          GLOBAL HEADER
      ===================================================== */}

      <SiteHeader />


      {/* =====================================================
          PAGE HERO
          
          SiteHeader is fixed, so extra top padding is used.
      ===================================================== */}

      <section
        className="
          border-b
          border-zinc-800
          bg-zinc-950
          px-6
          pb-16
          pt-32
          md:pb-20
          md:pt-36
        "
      >

        <div className="mx-auto max-w-7xl">

          <p
            className="
              text-xs
              font-bold
              uppercase
              tracking-[0.3em]
              text-amber-400
            "
          >
            The Competition
          </p>


          <h1
            className="
              mt-3
              text-4xl
              font-black
              uppercase
              md:text-5xl
            "
          >
            Auction Highlights
          </h1>


          <p
            className="
              mt-4
              max-w-2xl
              text-sm
              leading-6
              text-zinc-400
            "
          >
            Relive the biggest moments, biggest bids and
            biggest stories from our seasonal player auctions.
          </p>

        </div>

      </section>


      {/* =====================================================
          AUCTIONS GRID
      ===================================================== */}

      <section className="px-6 py-16 md:py-20">

        <div className="mx-auto max-w-7xl">

          {/* =================================================
              DATABASE ERROR
          ================================================= */}

          {error ? (

            <div
              className="
                rounded-2xl
                border
                border-red-900
                bg-red-950/30
                p-10
                text-center
              "
            >

              <p
                className="
                  text-sm
                  font-semibold
                  text-red-400
                "
              >
                Unable to load auctions.
              </p>


              <p className="mt-2 text-xs text-red-500">
                Please try again later.
              </p>

            </div>

          ) : !auctions || auctions.length === 0 ? (

            /* =================================================
               EMPTY STATE
            ================================================= */

            <div
              className="
                rounded-2xl
                border
                border-dashed
                border-zinc-700
                p-16
                text-center
              "
            >

              <p
                className="
                  text-lg
                  font-semibold
                  text-zinc-500
                "
              >
                No auctions available yet.
              </p>


              <p className="mt-2 text-sm text-zinc-600">
                Check back soon for upcoming auction highlights.
              </p>

            </div>

          ) : (

            /* =================================================
               AUCTIONS
            ================================================= */

            <div
              className="
                grid
                gap-6
                md:grid-cols-2
                lg:grid-cols-3
              "
            >

              {auctions.map((auction) => (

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

                  {/* =========================================
                      IMAGE
                  ========================================= */}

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


                    {/* =======================================
                        FEATURED BADGE
                    ======================================= */}

                    {auction.is_featured && (

                      <div
                        className="
                          absolute
                          left-4
                          top-4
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


                  {/* =========================================
                      CONTENT
                  ========================================= */}

                  <div className="p-6">

                    {/* SEASON */}

                    {auction.season && (

                      <p
                        className="
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-[0.25em]
                          text-amber-400
                        "
                      >
                        {auction.season}
                      </p>

                    )}


                    {/* TITLE */}

                    <h2
                      className="
                        mt-2
                        text-2xl
                        font-black
                        uppercase
                      "
                    >
                      {auction.title ||
                        "Auction Highlight"}
                    </h2>


                    {/* PLAYER */}

                    {auction.player_name && (

                      <p
                        className="
                          mt-3
                          text-sm
                          font-medium
                          text-zinc-300
                        "
                      >
                        {auction.player_name}
                      </p>

                    )}


                    {/* DATE */}

                    {auction.auction_date && (

                      <p
                        className="
                          mt-3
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


                    {/* BID */}

                    {auction.bid_amount !== null &&
                      auction.bid_amount !== undefined && (

                        <div
                          className="
                            mt-5
                            border-t
                            border-zinc-800
                            pt-5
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
                              text-2xl
                              font-black
                              text-white
                            "
                          >
                            ₹
                            {Number(
                              auction.bid_amount
                            ).toLocaleString("en-IN")}
                          </p>

                        </div>

                      )}


                    {/* DESCRIPTION */}

                    {auction.description && (

                      <p
                        className="
                          mt-4
                          line-clamp-3
                          text-sm
                          leading-6
                          text-zinc-500
                        "
                      >
                        {auction.description}
                      </p>

                    )}

                  </div>

                </article>

              ))}

            </div>

          )}

        </div>

      </section>


      {/* =====================================================
          BACK HOME
      ===================================================== */}

      <section
        className="
          border-t
          border-zinc-800
          bg-zinc-900
          px-6
          py-10
        "
      >

        <div
          className="
            mx-auto
            flex
            max-w-7xl
            justify-center
          "
        >

          <Link
            href="/"
            className="
              border
              border-zinc-700
              px-6
              py-3
              text-xs
              font-bold
              uppercase
              transition
              hover:border-amber-400
              hover:text-amber-400
            "
          >
            ← Back to Home
          </Link>

        </div>

      </section>


      {/* =====================================================
          GLOBAL FOOTER
      ===================================================== */}

      <SiteFooter />

    </main>
  );
}