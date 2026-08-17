import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

const adminModules = [
  {
    title: "Hero Slides",
    description: "Manage homepage banners",
    href: "/admin/hero-slides",
  },
  {
    title: "Teams",
    description: "Manage league teams",
    href: "/admin/teams",
  },
  {
    title: "Moments",
    description: "Manage Moment of the Day",
    href: "/admin/moments",
  },
  {
    title: "Auctions",
    description: "Manage auction highlights",
    href: "/admin/auctions",
  },
  {
    title: "About Us",
    description: "Manage About page",
    href: "/admin/about",
  },
  {
    title: "Contact",
    description: "Manage contact information",
    href: "/admin/contact",
  },
  {
    title: "Site Settings",
    description: "Manage global website settings",
    href: "/admin/site-settings",
  },
  {
    title: "Messages",
    description: "View contact enquiries",
    href: "/admin/messages",
  },
];

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // =========================================================
  // AUTHENTICATION
  // =========================================================

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  // =========================================================
  // ADMIN USER
  // =========================================================

  const { data: admin } = await supabase
    .from("admin_users")
    .select("display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!admin) {
    redirect("/admin/login");
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="border-b border-zinc-800 pb-8">

          <p className="text-sm uppercase tracking-[0.3em] text-amber-400">
            Legacy Sports League
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            Admin Dashboard
          </h1>

          <p className="mt-3 text-zinc-400">
            Welcome, {admin.display_name ?? user.email}.
          </p>

        </div>


        {/* =====================================================
            CMS MODULES
        ===================================================== */}

        <section className="mt-10">

          <div className="mb-6">

            <h2 className="text-2xl font-semibold">
              Website Management
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Manage all content displayed on the Legacy Sports League
              website.
            </p>

          </div>


          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {adminModules.map((module) => (

              <div
                key={module.title}
                className="group rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-amber-400/50 hover:bg-zinc-900/80"
              >

                <h3 className="text-lg font-semibold">
                  {module.title}
                </h3>

                <p className="mt-2 min-h-10 text-sm leading-5 text-zinc-400">
                  {module.description}
                </p>

                <Link
                  href={module.href}
                  className="mt-6 inline-flex items-center text-sm font-semibold text-amber-400 transition group-hover:text-amber-300"
                >

                  Manage

                  <span className="ml-1 transition-transform group-hover:translate-x-1">
                    →
                  </span>

                </Link>

              </div>

            ))}

          </div>

        </section>


        {/* =====================================================
            QUICK INFORMATION
        ===================================================== */}

        <section className="mt-12 grid gap-5 md:grid-cols-3">

          {/* ADMIN ACCOUNT */}

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <p className="text-sm text-zinc-500">
              Admin Account
            </p>

            <p className="mt-2 font-medium">
              {user.email}
            </p>

          </div>


          {/* ACCESS LEVEL */}

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <p className="text-sm text-zinc-500">
              Access Level
            </p>

            <p className="mt-2 font-medium text-amber-400">
              Website Administrator
            </p>

          </div>


          {/* CMS STATUS */}

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <p className="text-sm text-zinc-500">
              CMS Status
            </p>

            <p className="mt-2 font-medium text-green-400">
              Connected to Supabase
            </p>

          </div>

        </section>


        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer className="mt-12 border-t border-zinc-800 pt-6">

          <div className="flex flex-col justify-between gap-4 text-sm text-zinc-500 md:flex-row md:items-center">

            <p>
              Legacy Sports League CMS
            </p>

            <Link
              href="/"
              className="transition hover:text-amber-400"
            >
              View Website →
            </Link>

          </div>

        </footer>

      </div>

    </main>
  );
}