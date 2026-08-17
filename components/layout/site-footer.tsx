import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

export async function SiteFooter() {
  const supabase = await createClient();

  const { data: settings } = await supabase
    .from("site_settings")
    .select(
      "site_name, logo_url, footer_text, facebook_url, instagram_url, youtube_url, twitter_url"
    )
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

  const footerText =
    settings?.footer_text?.trim() ||
    `© ${new Date().getFullYear()} ${siteName}. All Rights Reserved.`;

  return (
    <footer className="bg-zinc-950 px-6 py-10 text-white">

      <div className="mx-auto max-w-7xl">

        {/* =================================================
            MAIN FOOTER
        ================================================= */}

        <div
          className="
            flex
            flex-col
            justify-between
            gap-8
            md:flex-row
            md:items-center
          "
        >

          {/* LOGO */}

          <div>

            <Link
              href="/"
              className="inline-flex items-center"
            >

              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={siteName}
                  className="
                    h-11
                    w-auto
                    max-w-[180px]
                    object-contain
                  "
                />
              ) : (
                <div>

                  <div className="text-lg font-black">
                    {siteName}
                  </div>

                  <div
                    className="
                      text-[9px]
                      uppercase
                      tracking-[0.2em]
                      text-amber-400
                    "
                  >
                    Sports League
                  </div>

                </div>
              )}

            </Link>

          </div>


          {/* NAVIGATION */}

          <nav
            className="
              flex
              flex-wrap
              gap-6
              text-xs
              uppercase
              text-zinc-400
            "
          >

            <Link
              href="/"
              className="transition hover:text-amber-400"
            >
              Home
            </Link>

            <Link
              href="/about"
              className="transition hover:text-amber-400"
            >
              About Us
            </Link>

            <Link
              href="/moments"
              className="transition hover:text-amber-400"
            >
              Moments
            </Link>

            <Link
              href="/auctions"
              className="transition hover:text-amber-400"
            >
              Auctions
            </Link>

            <Link
              href="/contact"
              className="transition hover:text-amber-400"
            >
              Contact
            </Link>

          </nav>

        </div>


        {/* =================================================
            SOCIAL LINKS
        ================================================= */}

        {(settings?.facebook_url ||
          settings?.instagram_url ||
          settings?.youtube_url ||
          settings?.twitter_url) && (

          <div
            className="
              mt-8
              flex
              flex-wrap
              gap-5
              border-t
              border-zinc-800
              pt-6
            "
          >

            {settings.facebook_url && (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  text-xs
                  font-semibold
                  uppercase
                  text-zinc-500
                  transition
                  hover:text-amber-400
                "
              >
                Facebook
              </a>
            )}

            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  text-xs
                  font-semibold
                  uppercase
                  text-zinc-500
                  transition
                  hover:text-amber-400
                "
              >
                Instagram
              </a>
            )}

            {settings.youtube_url && (
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  text-xs
                  font-semibold
                  uppercase
                  text-zinc-500
                  transition
                  hover:text-amber-400
                "
              >
                YouTube
              </a>
            )}

            {settings.twitter_url && (
              <a
                href={settings.twitter_url}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  text-xs
                  font-semibold
                  uppercase
                  text-zinc-500
                  transition
                  hover:text-amber-400
                "
              >
                X / Twitter
              </a>
            )}

          </div>

        )}


        {/* =================================================
            COPYRIGHT
        ================================================= */}

        <div
          className="
            mt-6
            border-t
            border-zinc-800
            pt-5
            text-center
            text-xs
            text-zinc-600
          "
        >
          {footerText}
        </div>

      </div>

    </footer>
  );
}