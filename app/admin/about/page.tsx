"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

type AboutForm = {
  section_key: string;

  title: string;
  subtitle: string;
  description: string;

  image_url: string;

  mission: string;
  vision: string;

  stat_one_label: string;
  stat_one_value: string;

  stat_two_label: string;
  stat_two_value: string;

  stat_three_label: string;
  stat_three_value: string;

  stat_four_label: string;
  stat_four_value: string;

  display_order: number;
  is_active: boolean;
};

const emptyForm: AboutForm = {
  section_key: "main",

  title: "More Than Cricket.",
  subtitle: "Built on Memories.",

  description:
    "Legacy Sports League is more than just a cricket league. It is a community built around competition, friendship, passion and unforgettable memories.",

  image_url: "",

  mission:
    "To create a competitive and enjoyable cricket environment where players can compete, connect and create memories together.",

  vision:
    "To build a lasting cricket community where every season adds another chapter to our legacy.",

  stat_one_label: "Teams",
  stat_one_value: "3",

  stat_two_label: "Players",
  stat_two_value: "33",

  stat_three_label: "Seasons",
  stat_three_value: "6",

  stat_four_label: "Memories",
  stat_four_value: "∞",

  display_order: 1,

  is_active: true,
};

export default function AdminAboutPage() {
  const supabase = createClient();

  const [form, setForm] = useState<AboutForm>(emptyForm);

  const [recordId, setRecordId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadAbout();
  }, []);

  async function loadAbout() {
    setLoading(true);
    setError("");

    try {
      const { data, error: loadError } = await supabase
        .from("about_sections")
        .select("*")
        .eq("section_key", "main")
        .maybeSingle();

      if (loadError) {
        console.error("ABOUT LOAD ERROR:", loadError);

        throw new Error(
          `Failed to load About Us: ${loadError.message}`
        );
      }

      if (data) {
        setRecordId(data.id);

        setForm({
          section_key: data.section_key ?? "main",

          title: data.title ?? "",
          subtitle: data.subtitle ?? "",
          description: data.description ?? "",

          image_url: data.image_url ?? "",

          mission: data.mission ?? "",
          vision: data.vision ?? "",

          stat_one_label: data.stat_one_label ?? "",
          stat_one_value: data.stat_one_value ?? "",

          stat_two_label: data.stat_two_label ?? "",
          stat_two_value: data.stat_two_value ?? "",

          stat_three_label: data.stat_three_label ?? "",
          stat_three_value: data.stat_three_value ?? "",

          stat_four_label: data.stat_four_label ?? "",
          stat_four_value: data.stat_four_value ?? "",

          display_order: data.display_order ?? 1,

          is_active: data.is_active ?? true,
        });
      }
    } catch (loadError) {
      console.error("ABOUT LOAD FAILURE:", loadError);

      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load About Us."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField<K extends keyof AboutForm>(
    field: K,
    value: AboutForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");
    setMessage("");
    setUploading(true);

    try {
      if (!file.type.startsWith("image/")) {
        throw new Error("Please select a valid image file.");
      }

      const maxSize = 10 * 1024 * 1024;

      if (file.size > maxSize) {
        throw new Error(
          "Image must be smaller than 10 MB."
        );
      }

      const extension =
        file.name.split(".").pop()?.toLowerCase() || "jpg";

      const fileName =
        `about-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 8)}.${extension}`;

      const filePath = `about/${fileName}`;

      console.log(
        "Uploading About image:",
        filePath
      );

      const { error: uploadError } =
        await supabase.storage
          .from("site-assets")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

      if (uploadError) {
        console.error(
          "ABOUT IMAGE UPLOAD ERROR:",
          uploadError
        );

        throw new Error(
          `Image upload failed: ${uploadError.message}`
        );
      }

      const {
        data: publicUrlData,
      } = supabase.storage
        .from("site-assets")
        .getPublicUrl(filePath);

      const publicUrl =
        publicUrlData.publicUrl;

      if (!publicUrl) {
        throw new Error(
          "Image uploaded, but public URL could not be generated."
        );
      }

      updateField("image_url", publicUrl);

      setMessage(
        "Image uploaded successfully. Remember to save About Us."
      );
    } catch (uploadError) {
      console.error(
        "ABOUT IMAGE UPLOAD FAILURE:",
        uploadError
      );

      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);

      event.target.value = "";
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        section_key:
          form.section_key.trim() || "main",

        title:
          form.title.trim() || null,

        subtitle:
          form.subtitle.trim() || null,

        description:
          form.description.trim() || null,

        image_url:
          form.image_url.trim() || null,

        mission:
          form.mission.trim() || null,

        vision:
          form.vision.trim() || null,

        stat_one_label:
          form.stat_one_label.trim() || null,

        stat_one_value:
          form.stat_one_value.trim() || null,

        stat_two_label:
          form.stat_two_label.trim() || null,

        stat_two_value:
          form.stat_two_value.trim() || null,

        stat_three_label:
          form.stat_three_label.trim() || null,

        stat_three_value:
          form.stat_three_value.trim() || null,

        stat_four_label:
          form.stat_four_label.trim() || null,

        stat_four_value:
          form.stat_four_value.trim() || null,

        display_order:
          Number(form.display_order) || 1,

        is_active:
          Boolean(form.is_active),
      };

      console.log(
        "Saving About Us payload:",
        payload
      );

      // =====================================================
      // UPDATE EXISTING RECORD
      // =====================================================

      if (recordId) {
        console.log(
          "Updating About record:",
          recordId
        );

        const {
          data: updatedData,
          error: updateError,
        } = await supabase
          .from("about_sections")
          .update(payload)
          .eq("id", recordId)
          .select()
          .single();

        if (updateError) {
          console.error(
            "ABOUT UPDATE ERROR:",
            updateError
          );

          throw new Error(
            `Database update failed: ${updateError.message}${
              updateError.details
                ? ` | ${updateError.details}`
                : ""
            }${
              updateError.hint
                ? ` | Hint: ${updateError.hint}`
                : ""
            }`
          );
        }

        console.log(
          "About Us updated:",
          updatedData
        );

        setMessage(
          "About Us updated successfully."
        );

        return;
      }

      // =====================================================
      // INSERT NEW RECORD
      // =====================================================

      console.log(
        "Creating new About record..."
      );

      const {
        data: insertedData,
        error: insertError,
      } = await supabase
        .from("about_sections")
        .insert(payload)
        .select()
        .single();

      if (insertError) {
        console.error(
          "ABOUT INSERT ERROR:",
          insertError
        );

        throw new Error(
          `Database insert failed: ${insertError.message}${
            insertError.details
              ? ` | ${insertError.details}`
              : ""
          }${
            insertError.hint
              ? ` | Hint: ${insertError.hint}`
              : ""
          }`
        );
      }

      console.log(
        "About Us created:",
        insertedData
      );

      setRecordId(insertedData.id);

      setMessage(
        "About Us created successfully."
      );
    } catch (saveError) {
      console.error(
        "ABOUT SAVE ERROR:",
        saveError
      );

      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to save About Us."
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">

        <div className="mx-auto max-w-6xl">

          <p className="text-sm text-zinc-500">
            Loading About Us...
          </p>

        </div>

      </main>
    );
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      <div className="mx-auto max-w-6xl px-6 py-10">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              Website Content
            </p>

            <h1 className="mt-3 text-4xl font-black">
              About Us
            </h1>

            <p className="mt-3 text-sm text-zinc-400">
              Manage the public About Us page.
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <Link
              href="/admin"
              className="border border-zinc-700 px-5 py-3 text-xs font-semibold uppercase transition hover:border-amber-400 hover:text-amber-400"
            >
              ← Dashboard
            </Link>

            <Link
              href="/about"
              target="_blank"
              rel="noreferrer"
              className="border border-zinc-700 px-5 py-3 text-xs font-semibold uppercase transition hover:border-amber-400 hover:text-amber-400"
            >
              View Page →
            </Link>

          </div>

        </div>


        {/* =================================================
            STATUS MESSAGES
        ================================================= */}

        {message && (

          <div className="mt-8 rounded-xl border border-emerald-800 bg-emerald-950/40 px-5 py-4 text-sm text-emerald-400">

            {message}

          </div>

        )}

        {error && (

          <div className="mt-8 rounded-xl border border-red-800 bg-red-950/40 px-5 py-4 text-sm text-red-400">

            <p className="font-semibold">
              Save failed
            </p>

            <p className="mt-1 whitespace-pre-wrap">
              {error}
            </p>

          </div>

        )}


        {/* =================================================
            FORM
        ================================================= */}

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-8"
        >

          {/* =================================================
              INTRODUCTION
          ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-xl font-bold">
              About Introduction
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Main content shown at the top of the About page.
            </p>


            <div className="mt-6 grid gap-6 md:grid-cols-2">

              {/* TITLE */}

              <div>

                <label className="text-sm font-medium">
                  Main Heading
                </label>

                <input
                  value={form.title}
                  onChange={(event) =>
                    updateField(
                      "title",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                  placeholder="More Than Cricket."
                />

              </div>


              {/* SUBTITLE */}

              <div>

                <label className="text-sm font-medium">
                  Highlight Heading
                </label>

                <input
                  value={form.subtitle}
                  onChange={(event) =>
                    updateField(
                      "subtitle",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                  placeholder="Built on Memories."
                />

              </div>

            </div>


            {/* DESCRIPTION */}

            <div className="mt-6">

              <label className="text-sm font-medium">
                Description
              </label>

              <textarea
                value={form.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value
                  )
                }
                rows={6}
                className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm leading-6 outline-none focus:border-amber-400"
                placeholder="Tell visitors about Legacy Sports League..."
              />

            </div>

          </section>


          {/* =================================================
              IMAGE
          ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-xl font-bold">
              About Image
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Upload the main image for the About page.
            </p>


            <div className="mt-6 grid gap-6 lg:grid-cols-2">

              <div>

                <label className="text-sm font-medium">
                  Upload Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="mt-3 block w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm"
                />

                {uploading && (

                  <p className="mt-3 text-xs text-amber-400">
                    Uploading image...
                  </p>

                )}

                <p className="mt-3 text-xs text-zinc-600">
                  Recommended: JPG or PNG, preferably
                  1200 × 800 px or larger.
                </p>

              </div>


              <div>

                {form.image_url ? (

                  <div className="overflow-hidden rounded-xl border border-zinc-700">

                    <img
                      src={form.image_url}
                      alt="About preview"
                      className="h-64 w-full object-cover"
                    />

                  </div>

                ) : (

                  <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-950">

                    <span className="text-sm text-zinc-600">
                      Image preview
                    </span>

                  </div>

                )}

              </div>

            </div>

          </section>


          {/* =================================================
              MISSION & VISION
          ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-xl font-bold">
              Mission & Vision
            </h2>

            <div className="mt-6 grid gap-6 md:grid-cols-2">

              {/* MISSION */}

              <div>

                <label className="text-sm font-medium">
                  Mission
                </label>

                <textarea
                  value={form.mission}
                  onChange={(event) =>
                    updateField(
                      "mission",
                      event.target.value
                    )
                  }
                  rows={7}
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm leading-6 outline-none focus:border-amber-400"
                  placeholder="Our mission..."
                />

              </div>


              {/* VISION */}

              <div>

                <label className="text-sm font-medium">
                  Vision
                </label>

                <textarea
                  value={form.vision}
                  onChange={(event) =>
                    updateField(
                      "vision",
                      event.target.value
                    )
                  }
                  rows={7}
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm leading-6 outline-none focus:border-amber-400"
                  placeholder="Our vision..."
                />

              </div>

            </div>

          </section>


          {/* =================================================
              STATISTICS
          ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-xl font-bold">
              League Statistics
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              These can be displayed as statistics on the
              public About page.
            </p>


            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

              {/* STAT 1 */}

              <div>

                <label className="text-xs text-zinc-500">
                  Stat 1 Label
                </label>

                <input
                  value={form.stat_one_label}
                  onChange={(event) =>
                    updateField(
                      "stat_one_label",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm"
                  placeholder="Teams"
                />

                <input
                  value={form.stat_one_value}
                  onChange={(event) =>
                    updateField(
                      "stat_one_value",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-lg font-bold"
                  placeholder="3"
                />

              </div>


              {/* STAT 2 */}

              <div>

                <label className="text-xs text-zinc-500">
                  Stat 2 Label
                </label>

                <input
                  value={form.stat_two_label}
                  onChange={(event) =>
                    updateField(
                      "stat_two_label",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm"
                  placeholder="Players"
                />

                <input
                  value={form.stat_two_value}
                  onChange={(event) =>
                    updateField(
                      "stat_two_value",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-lg font-bold"
                  placeholder="33"
                />

              </div>


              {/* STAT 3 */}

              <div>

                <label className="text-xs text-zinc-500">
                  Stat 3 Label
                </label>

                <input
                  value={form.stat_three_label}
                  onChange={(event) =>
                    updateField(
                      "stat_three_label",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm"
                  placeholder="Seasons"
                />

                <input
                  value={form.stat_three_value}
                  onChange={(event) =>
                    updateField(
                      "stat_three_value",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-lg font-bold"
                  placeholder="6"
                />

              </div>


              {/* STAT 4 */}

              <div>

                <label className="text-xs text-zinc-500">
                  Stat 4 Label
                </label>

                <input
                  value={form.stat_four_label}
                  onChange={(event) =>
                    updateField(
                      "stat_four_label",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm"
                  placeholder="Memories"
                />

                <input
                  value={form.stat_four_value}
                  onChange={(event) =>
                    updateField(
                      "stat_four_value",
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-lg font-bold"
                  placeholder="∞"
                />

              </div>

            </div>

          </section>


          {/* =================================================
              SETTINGS
          ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-xl font-bold">
              Page Settings
            </h2>

            <div className="mt-6 flex flex-wrap items-center gap-8">

              <label className="flex items-center gap-3 text-sm">

                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) =>
                    updateField(
                      "is_active",
                      event.target.checked
                    )
                  }
                  className="h-4 w-4 accent-amber-400"
                />

                Active

              </label>


              <div>

                <label className="text-xs text-zinc-500">
                  Display Order
                </label>

                <input
                  type="number"
                  min="1"
                  value={form.display_order}
                  onChange={(event) =>
                    updateField(
                      "display_order",
                      Number(event.target.value)
                    )
                  }
                  className="ml-3 w-24 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                />

              </div>

            </div>

          </section>


          {/* =================================================
              SAVE
          ================================================= */}

          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 sm:flex-row sm:items-center">

            <div>

              <p className="font-semibold">
                {recordId
                  ? "About Us is configured."
                  : "About Us has not been created yet."}
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Save your changes to update the public page.
              </p>

            </div>

            <button
              type="submit"
              disabled={saving || uploading}
              className="bg-amber-400 px-7 py-3 text-sm font-bold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : recordId
                  ? "Update About Us"
                  : "Save About Us"}
            </button>

          </div>

        </form>

      </div>

    </main>
  );
}