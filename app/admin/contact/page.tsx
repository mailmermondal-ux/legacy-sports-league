"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

type ContactForm = {
  heading: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  latitude: string;
  longitude: string;
  map_url: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
  twitter_url: string;
};

const initialForm: ContactForm = {
  heading: "Get In Touch",
  description: "",
  phone: "",
  email: "",
  address: "",
  latitude: "",
  longitude: "",
  map_url: "",
  facebook_url: "",
  instagram_url: "",
  youtube_url: "",
  twitter_url: "",
};

export default function AdminContactPage() {
  const supabase = createClient();

  const [form, setForm] = useState<ContactForm>(initialForm);
  const [settingsId, setSettingsId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function updateField(
    field: keyof ContactForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function loadContactSettings() {
    setLoading(true);
    setError("");

    try {
      const { data, error: loadError } = await supabase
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

      if (loadError) {
        console.error(
          "CONTACT LOAD ERROR:",
          loadError
        );

        throw new Error(loadError.message);
      }

      if (!data) {
        setSettingsId(null);
        setForm(initialForm);
        return;
      }

      setSettingsId(data.id);

      setForm({
        heading: data.heading ?? "Get In Touch",
        description: data.description ?? "",
        phone: data.phone ?? "",
        email: data.email ?? "",
        address: data.address ?? "",
        latitude:
          data.latitude !== null
            ? String(data.latitude)
            : "",
        longitude:
          data.longitude !== null
            ? String(data.longitude)
            : "",
        map_url: data.map_url ?? "",
        facebook_url: data.facebook_url ?? "",
        instagram_url: data.instagram_url ?? "",
        youtube_url: data.youtube_url ?? "",
        twitter_url: data.twitter_url ?? "",
      });
    } catch (err) {
      console.error(
        "CONTACT LOAD FAILURE:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load contact settings."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContactSettings();
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    console.log("SAVE CONTACT CLICKED");
    console.log("SETTINGS ID:", settingsId);

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const email = form.email.trim();

      if (email) {
        const emailPattern =
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
          throw new Error(
            "Please enter a valid email address."
          );
        }
      }

      let latitude: number | null = null;
      let longitude: number | null = null;

      if (form.latitude.trim()) {
        latitude = Number(form.latitude);

        if (
          Number.isNaN(latitude) ||
          latitude < -90 ||
          latitude > 90
        ) {
          throw new Error(
            "Latitude must be between -90 and 90."
          );
        }
      }

      if (form.longitude.trim()) {
        longitude = Number(form.longitude);

        if (
          Number.isNaN(longitude) ||
          longitude < -180 ||
          longitude > 180
        ) {
          throw new Error(
            "Longitude must be between -180 and 180."
          );
        }
      }

      const payload = {
        heading:
          form.heading.trim() || "Get In Touch",

        description:
          form.description.trim() || null,

        phone:
          form.phone.trim() || null,

        email:
          email || null,

        address:
          form.address.trim() || null,

        latitude,
        longitude,

        map_url:
          form.map_url.trim() || null,

        facebook_url:
          form.facebook_url.trim() || null,

        instagram_url:
          form.instagram_url.trim() || null,

        youtube_url:
          form.youtube_url.trim() || null,

        twitter_url:
          form.twitter_url.trim() || null,

        updated_at: new Date().toISOString(),
      };

      console.log("CONTACT PAYLOAD:", payload);

      if (settingsId) {
        const { error: updateError } = await supabase
          .from("contact_settings")
          .update(payload)
          .eq("id", settingsId);

        if (updateError) {
          console.error(
            "CONTACT UPDATE ERROR:",
            updateError
          );

          throw new Error(
            `Database update failed: ${updateError.message}`
          );
        }
      } else {
        const {
          data: inserted,
          error: insertError,
        } = await supabase
          .from("contact_settings")
          .insert(payload)
          .select("id")
          .single();

        if (insertError) {
          console.error(
            "CONTACT INSERT ERROR:",
            insertError
          );

          throw new Error(
            `Database insert failed: ${insertError.message}`
          );
        }

        setSettingsId(inserted.id);
      }

      setMessage(
        "Contact information saved successfully."
      );

      await loadContactSettings();
    } catch (err) {
      console.error(
        "CONTACT SAVE ERROR:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save contact information."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-zinc-400">
            Loading contact settings...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      <div className="mx-auto max-w-5xl px-6 py-10">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              Website Content
            </p>

            <h1 className="mt-3 text-4xl font-black">
              Contact
            </h1>

            <p className="mt-3 text-sm text-zinc-400">
              Manage the contact information displayed
              on your public website.
            </p>
          </div>

          <Link
            href="/admin"
            className="w-fit border border-zinc-700 px-5 py-3 text-xs font-semibold uppercase transition hover:border-amber-400 hover:text-amber-400"
          >
            ← Dashboard
          </Link>

        </div>

        {/* SUCCESS */}

        {message && (
          <div className="mt-8 border border-emerald-800 bg-emerald-950/40 px-5 py-4">
            <p className="text-sm font-semibold text-emerald-400">
              {message}
            </p>
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="mt-8 border border-red-800 bg-red-950/40 px-5 py-4">
            <p className="text-sm font-semibold text-red-400">
              {error}
            </p>
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 space-y-8"
        >

          {/* BASIC INFORMATION */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Basic Information
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Contact Section
            </h2>

            <div className="mt-6 space-y-6">

              <div>
                <label
                  htmlFor="heading"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Heading
                </label>

                <input
                  id="heading"
                  type="text"
                  value={form.heading}
                  onChange={(e) =>
                    updateField(
                      "heading",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  rows={5}
                  value={form.description}
                  onChange={(e) =>
                    updateField(
                      "description",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                />
              </div>

            </div>

          </section>

          {/* CONTACT DETAILS */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Contact Details
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Phone, Email & Address
            </h2>

            <div className="mt-6 grid gap-6 md:grid-cols-2">

              <div>
                <label
                  htmlFor="phone"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Phone
                </label>

                <input
                  id="phone"
                  type="text"
                  value={form.phone}
                  onChange={(e) =>
                    updateField(
                      "phone",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  placeholder="+91 99999 99999"
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    updateField(
                      "email",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  placeholder="contact@example.com"
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="address"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Address
                </label>

                <textarea
                  id="address"
                  rows={3}
                  value={form.address}
                  onChange={(e) =>
                    updateField(
                      "address",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                />
              </div>

            </div>

          </section>

          {/* LOCATION */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Location
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Map Information
            </h2>

            <div className="mt-6 grid gap-6 md:grid-cols-2">

              <div>
                <label
                  htmlFor="latitude"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Latitude
                </label>

                <input
                  id="latitude"
                  type="text"
                  value={form.latitude}
                  onChange={(e) =>
                    updateField(
                      "latitude",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  placeholder="22.5726"
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="longitude"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Longitude
                </label>

                <input
                  id="longitude"
                  type="text"
                  value={form.longitude}
                  onChange={(e) =>
                    updateField(
                      "longitude",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  placeholder="88.3639"
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="map_url"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Google Maps URL
                </label>

                <input
                  id="map_url"
                  type="url"
                  value={form.map_url}
                  onChange={(e) =>
                    updateField(
                      "map_url",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  placeholder="https://maps.google.com/..."
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                />
              </div>

            </div>

          </section>

          {/* SOCIAL */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Social Media
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Social Links
            </h2>

            <div className="mt-6 grid gap-6 md:grid-cols-2">

              {(
                [
                  ["facebook_url", "Facebook URL"],
                  ["instagram_url", "Instagram URL"],
                  ["youtube_url", "YouTube URL"],
                  ["twitter_url", "X / Twitter URL"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>

                  <label
                    htmlFor={field}
                    className="text-xs font-semibold uppercase text-zinc-300"
                  >
                    {label}
                  </label>

                  <input
                    id={field}
                    type="url"
                    value={form[field]}
                    onChange={(e) =>
                      updateField(
                        field,
                        e.target.value
                      )
                    }
                    disabled={saving}
                    className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400 disabled:opacity-50"
                  />

                </div>
              ))}

            </div>

          </section>

          {/* ACTIONS */}

          <div className="flex flex-col justify-between gap-4 border-t border-zinc-800 pt-6 sm:flex-row sm:items-center">

            <p className="text-xs text-zinc-500">
              Changes will be reflected on the public
              Contact page.
            </p>

            <div className="flex gap-3">

              <Link
                href="/admin"
                className="border border-zinc-700 px-6 py-3 text-xs font-bold uppercase hover:border-amber-400 hover:text-amber-400"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="bg-amber-400 px-7 py-3 text-xs font-black uppercase text-black hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : "Save Contact"}
              </button>

            </div>

          </div>

        </form>

      </div>

    </main>
  );
}