import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await createClient();

  const { data: settings } = await supabase
    .from("site_settings")
    .select("site_name, logo_url")
    .order("created_at", {
      ascending: true,
    })
    .limit(1)
    .maybeSingle();

  const siteName =
    settings?.site_name?.trim() ||
    "Legacy Sports League";

  const logoUrl =
    settings?.logo_url?.trim() || "";

  return (
    <header
      className="
        sticky
        top-0
        z-50
        w-full
        border-b
        border-white/10
        bg-black/90
        backdrop-blur-md
      "
    >
      <div
        className="
          mx-auto
          flex
          h-20
          max-w-7xl
          items-center
          justify-between
          px-6
        "
      >

        {/* =================================================
            LOGO
        ================================================= */}

        <Link
          href="/"
          className="
            flex
            items-center
            shrink-0
          "
        >

          {logoUrl ? (
            <img
              src={logoUrl}
              alt={siteName}
              className="
                h-12
                w-auto
                max-w-[190px]
                object-contain
              "
            />
          ) : (
            <div className="flex items-center gap-3">

              <div
                className="
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-amber-400
                  text-lg
                  font-black
                  text-amber-400
                "
              >
                L
              </div>

              <div>

                <div
                  className="
                    text-lg
                    font-black
                    leading-none
                    tracking-wide
                    text-white
                  "
                >
                  {siteName}
                </div>

                <div
                  className="
                    text-[9px]
                    font-semibold
                    uppercase
                    tracking-[0.2em]
                    text-amber-400
                  "
                >
                  Sports League
                </div>

              </div>

            </div>
          )}

        </Link>


        {/* =================================================
            DESKTOP NAVIGATION
        ================================================= */}

        <nav
          className="
            hidden
            items-center
            gap-8
            md:flex
          "
        >

          <Link
            href="/"
            className="
              text-xs
              font-semibold
              uppercase
              tracking-wide
              text-amber-400
              transition
              hover:text-amber-300
            "
          >
            Home
          </Link>


          <Link
            href="/about"
            className="
              text-xs
              font-semibold
              uppercase
              tracking-wide
              text-white
              transition
              hover:text-amber-400
            "
          >
            About Us
          </Link>


          <Link
            href="/contact"
            className="
              text-xs
              font-semibold
              uppercase
              tracking-wide
              text-white
              transition
              hover:text-amber-400
            "
          >
            Contact
          </Link>


          <Link
            href="/tickets"
            className="
              bg-amber-400
              px-5
              py-3
              text-xs
              font-bold
              uppercase
              text-black
              transition
              hover:bg-amber-300
            "
          >
            Buy Tickets →
          </Link>

        </nav>

      </div>
    </header>
  );
}