import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function MomentsPage() {
  const supabase = await createClient();

  const {
    data: moments,
    error,
  } = await supabase
    .from("moments")
    .select(`
      id,
      title,
      player_name,
      description,
      image_url,
      moment_date,
      is_featured,
      display_order,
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
    });

  if (error) {
    console.error(
      "Failed to load moments:",
      error.message
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      <SiteHeader />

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
            The Memories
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
            Moment of the Day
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
            Celebrating the plays, players and moments
            that define Legacy Sports League.
          </p>

        </div>

      </section>

      <section className="px-6 py-16 md:py-20">

        <div className="mx-auto max-w-7xl">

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
                Unable to load moments.
              </p>

              <p className="mt-2 text-xs text-red-500">
                Please try again later.
              </p>

            </div>

          ) : !moments || moments.length === 0 ? (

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
                No moments available yet.
              </p>

              <p className="mt-2 text-sm text-zinc-600">
                Check back soon for more memories.
              </p>

            </div>

          ) : (

            <div
              className="
                grid
                gap-6
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >

              {moments.map((moment) => (

                <article
                  key={moment.id}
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
                      aspect-square
                      overflow-hidden
                      bg-zinc-800
                    "
                  >

                    {moment.image_url ? (

                      <img
                        src={moment.image_url}
                        alt={
                          moment.title ||
                          moment.player_name ||
                          "Moment of the Day"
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
                            uppercase
                            tracking-wider
                            text-zinc-600
                          "
                        >
                          No Image
                        </span>

                      </div>

                    )}

                    {moment.is_featured && (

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

                  <div className="p-6">

                    {moment.teams?.[0]?.name && (

                      <p
                        className="
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-[0.25em]
                          text-amber-400
                        "
                      >
                        {moment.teams[0].name}
                      </p>

                    )}

                    <h2
                      className="
                        mt-2
                        text-xl
                        font-black
                        uppercase
                      "
                    >
                      {moment.title ||
                        "Moment of the Day"}
                    </h2>

                    {moment.player_name && (

                      <p
                        className="
                          mt-2
                          text-sm
                          font-medium
                          text-zinc-300
                        "
                      >
                        {moment.player_name}
                      </p>

                    )}

                    {moment.description && (

                      <p
                        className="
                          mt-4
                          line-clamp-3
                          text-sm
                          leading-6
                          text-zinc-500
                        "
                      >
                        {moment.description}
                      </p>

                    )}

                    {moment.moment_date && (

                      <p
                        className="
                          mt-5
                          border-t
                          border-zinc-800
                          pt-4
                          text-[10px]
                          uppercase
                          tracking-wider
                          text-zinc-600
                        "
                      >
                        {new Date(
                          `${moment.moment_date}T00:00:00`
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

                  </div>

                </article>

              ))}

            </div>

          )}

        </div>

      </section>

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

      <SiteFooter />

    </main>
  );
}