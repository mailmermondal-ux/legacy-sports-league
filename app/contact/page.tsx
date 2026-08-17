import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ContactSettings = {
  id: string;
  heading: string | null;
  description: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  map_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
};

export default async function ContactPage() {
  const supabase = await createClient();

  // =========================================================
  // LOAD CONTACT SETTINGS
  // =========================================================

  const {
    data: contact,
    error,
  } = await supabase
    .from("contact_settings")
    .select(
      `
        id,
        heading,
        description,
        phone,
        email,
        address,
        latitude,
        longitude,
        map_url,
        facebook_url,
        instagram_url,
        youtube_url,
        twitter_url
      `
    )
    .order("created_at", {
      ascending: true,
    })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(
      "PUBLIC CONTACT ERROR:",
      error.message
    );
  }

  const settings =
    contact as ContactSettings | null;

  // =========================================================
  // FALLBACK CONTENT
  // =========================================================

  const heading =
    settings?.heading ||
    "Get In Touch";

  const description =
    settings?.description ||
    "Have questions or want to know more about the league? We would love to hear from you.";

  const phone =
    settings?.phone || "";

  const email =
    settings?.email || "";

  const address =
    settings?.address || "";

  // =========================================================
  // MAP URL
  // =========================================================

  let mapUrl = "";

  if (
    settings?.map_url &&
    settings.map_url.trim()
  ) {
    mapUrl = settings.map_url;
  } else if (
    settings?.latitude !== null &&
    settings?.latitude !== undefined &&
    settings?.longitude !== null &&
    settings?.longitude !== undefined
  ) {
    mapUrl =
      `https://www.google.com/maps?q=${settings.latitude},${settings.longitude}&output=embed`;
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* =====================================================
          GLOBAL HEADER
      ===================================================== */}

      <SiteHeader />


      {/* =====================================================
          INTRO
          
          SiteHeader is fixed, therefore we need extra
          top padding so the content doesn't hide underneath.
      ===================================================== */}

      <section
        className="
          border-b
          border-zinc-800
          bg-zinc-950
          px-6
          pb-20
          pt-32
          md:pb-24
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
            Contact
          </p>


          <h1
            className="
              mt-4
              max-w-4xl
              text-4xl
              font-black
              uppercase
              md:text-6xl
            "
          >
            {heading}
          </h1>


          <p
            className="
              mt-6
              max-w-2xl
              text-base
              leading-7
              text-zinc-400
            "
          >
            {description}
          </p>

        </div>

      </section>


      {/* =====================================================
          CONTACT INFORMATION + FORM
      ===================================================== */}

      <section
        className="
          bg-white
          px-6
          py-20
          text-zinc-950
          md:py-24
        "
      >

        <div
          className="
            mx-auto
            grid
            max-w-7xl
            gap-12
            lg:grid-cols-2
          "
        >

          {/* =================================================
              LEFT - CONTACT INFORMATION
          ================================================= */}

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
              Reach Us
            </p>


            <h2
              className="
                mt-3
                text-3xl
                font-black
                uppercase
              "
            >
              Let&apos;s Talk
            </h2>


            <p
              className="
                mt-4
                max-w-lg
                text-sm
                leading-7
                text-zinc-600
              "
            >
              {description}
            </p>


            {/* PHONE */}

            {phone && (
              <div
                className="
                  mt-10
                  border-t
                  border-zinc-200
                  pt-6
                "
              >

                <p
                  className="
                    text-[11px]
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-zinc-500
                  "
                >
                  Phone
                </p>


                <a
                  href={`tel:${phone}`}
                  className="
                    mt-2
                    block
                    text-lg
                    font-bold
                    transition
                    hover:text-amber-600
                  "
                >
                  {phone}
                </a>

              </div>
            )}


            {/* EMAIL */}

            {email && (
              <div
                className="
                  mt-6
                  border-t
                  border-zinc-200
                  pt-6
                "
              >

                <p
                  className="
                    text-[11px]
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-zinc-500
                  "
                >
                  Email
                </p>


                <a
                  href={`mailto:${email}`}
                  className="
                    mt-2
                    block
                    break-all
                    text-lg
                    font-bold
                    transition
                    hover:text-amber-600
                  "
                >
                  {email}
                </a>

              </div>
            )}


            {/* ADDRESS */}

            {address && (
              <div
                className="
                  mt-6
                  border-t
                  border-zinc-200
                  pt-6
                "
              >

                <p
                  className="
                    text-[11px]
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-zinc-500
                  "
                >
                  Address
                </p>


                <p
                  className="
                    mt-2
                    whitespace-pre-line
                    text-sm
                    leading-7
                    text-zinc-700
                  "
                >
                  {address}
                </p>

              </div>
            )}


            {/* SOCIAL LINKS */}

            {(settings?.facebook_url ||
              settings?.instagram_url ||
              settings?.youtube_url ||
              settings?.twitter_url) && (

              <div
                className="
                  mt-8
                  border-t
                  border-zinc-200
                  pt-6
                "
              >

                <p
                  className="
                    text-[11px]
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-zinc-500
                  "
                >
                  Follow Us
                </p>


                <div className="mt-4 flex flex-wrap gap-3">

                  {settings.facebook_url && (
                    <a
                      href={settings.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        border
                        border-zinc-300
                        px-4
                        py-2
                        text-xs
                        font-bold
                        uppercase
                        transition
                        hover:border-amber-500
                        hover:text-amber-600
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
                        border
                        border-zinc-300
                        px-4
                        py-2
                        text-xs
                        font-bold
                        uppercase
                        transition
                        hover:border-amber-500
                        hover:text-amber-600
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
                        border
                        border-zinc-300
                        px-4
                        py-2
                        text-xs
                        font-bold
                        uppercase
                        transition
                        hover:border-amber-500
                        hover:text-amber-600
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
                        border
                        border-zinc-300
                        px-4
                        py-2
                        text-xs
                        font-bold
                        uppercase
                        transition
                        hover:border-amber-500
                        hover:text-amber-600
                      "
                    >
                      X
                    </a>
                  )}

                </div>

              </div>
            )}

          </div>


          {/* =================================================
              RIGHT - CONTACT FORM
          ================================================= */}

          <div
            className="
              border
              border-zinc-200
              bg-zinc-50
              p-6
              md:p-8
            "
          >

            <p
              className="
                text-xs
                font-bold
                uppercase
                tracking-[0.25em]
                text-amber-600
              "
            >
              Send A Message
            </p>


            <h2
              className="
                mt-3
                text-2xl
                font-black
                uppercase
              "
            >
              Contact Us
            </h2>


            <form
              action="/api/contact"
              method="POST"
              className="mt-8 space-y-5"
            >

              {/* NAME */}

              <div>

                <label
                  htmlFor="name"
                  className="text-xs font-bold uppercase"
                >
                  Name
                </label>


                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="
                    mt-2
                    w-full
                    border
                    border-zinc-300
                    bg-white
                    px-4
                    py-3
                    text-sm
                    outline-none
                    transition
                    focus:border-amber-500
                  "
                  placeholder="Your name"
                />

              </div>


              {/* EMAIL */}

              <div>

                <label
                  htmlFor="email"
                  className="text-xs font-bold uppercase"
                >
                  Email
                </label>


                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="
                    mt-2
                    w-full
                    border
                    border-zinc-300
                    bg-white
                    px-4
                    py-3
                    text-sm
                    outline-none
                    transition
                    focus:border-amber-500
                  "
                  placeholder="you@example.com"
                />

              </div>


              {/* PHONE */}

              <div>

                <label
                  htmlFor="phone"
                  className="text-xs font-bold uppercase"
                >
                  Phone
                </label>


                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className="
                    mt-2
                    w-full
                    border
                    border-zinc-300
                    bg-white
                    px-4
                    py-3
                    text-sm
                    outline-none
                    transition
                    focus:border-amber-500
                  "
                  placeholder="+91 99999 99999"
                />

              </div>


              {/* SUBJECT */}

              <div>

                <label
                  htmlFor="subject"
                  className="text-xs font-bold uppercase"
                >
                  Subject
                </label>


                <input
                  id="subject"
                  name="subject"
                  type="text"
                  className="
                    mt-2
                    w-full
                    border
                    border-zinc-300
                    bg-white
                    px-4
                    py-3
                    text-sm
                    outline-none
                    transition
                    focus:border-amber-500
                  "
                  placeholder="Subject"
                />

              </div>


              {/* MESSAGE */}

              <div>

                <label
                  htmlFor="message"
                  className="text-xs font-bold uppercase"
                >
                  Message
                </label>


                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  className="
                    mt-2
                    w-full
                    resize-y
                    border
                    border-zinc-300
                    bg-white
                    px-4
                    py-3
                    text-sm
                    outline-none
                    transition
                    focus:border-amber-500
                  "
                  placeholder="Write your message..."
                />

              </div>


              {/* SUBMIT */}

              <button
                type="submit"
                className="
                  w-full
                  bg-amber-400
                  px-6
                  py-4
                  text-xs
                  font-black
                  uppercase
                  text-black
                  transition
                  hover:bg-amber-300
                "
              >
                Send Message →
              </button>

            </form>

          </div>

        </div>

      </section>


      {/* =====================================================
          MAP
      ===================================================== */}

      {mapUrl && (
        <section
          className="
            border-t
            border-zinc-800
            bg-zinc-950
          "
        >

          <div className="mx-auto max-w-7xl">

            <iframe
              title="Legacy Sports League Location"
              src={mapUrl}
              width="100%"
              height="450"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full border-0"
            />

          </div>

        </section>
      )}


      {/* =====================================================
          GLOBAL FOOTER
      ===================================================== */}

      <SiteFooter />

    </main>
  );
}