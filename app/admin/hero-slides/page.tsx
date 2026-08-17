"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type HeroSlide = {
  id: string;
  title: string;
  highlight_text: string | null;
  description: string | null;
  image_url: string;
  mobile_image_url: string | null;
  button_one_text: string | null;
  button_one_url: string | null;
  button_two_text: string | null;
  button_two_url: string | null;
  display_order: number;
  is_active: boolean;
};

type HeroSlideForm = {
  title: string;
  highlight_text: string;
  description: string;
  image_url: string;
  mobile_image_url: string;
  button_one_text: string;
  button_one_url: string;
  button_two_text: string;
  button_two_url: string;
  display_order: number;
  is_active: boolean;
};

const emptyForm: HeroSlideForm = {
  title: "",
  highlight_text: "",
  description: "",
  image_url: "",
  mobile_image_url: "",
  button_one_text: "",
  button_one_url: "",
  button_two_text: "",
  button_two_url: "",
  display_order: 1,
  is_active: true,
};

export default function HeroSlidesPage() {
  const supabase = createClient();

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] =
    useState<HeroSlideForm>(emptyForm);

  const [desktopImageFile, setDesktopImageFile] =
    useState<File | null>(null);

  const [mobileImageFile, setMobileImageFile] =
    useState<File | null>(null);

  async function loadSlides() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("hero_slides")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSlides(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadSlides();
  }, []);

  function startAdd() {
    setEditingId(null);

    setForm({
      ...emptyForm,
      display_order: slides.length + 1,
    });

    setDesktopImageFile(null);
    setMobileImageFile(null);
    setError("");
    setShowForm(true);
  }

  function startEdit(slide: HeroSlide) {
    setEditingId(slide.id);

    setForm({
      title: slide.title,
      highlight_text: slide.highlight_text ?? "",
      description: slide.description ?? "",
      image_url: slide.image_url,
      mobile_image_url: slide.mobile_image_url ?? "",
      button_one_text: slide.button_one_text ?? "",
      button_one_url: slide.button_one_url ?? "",
      button_two_text: slide.button_two_text ?? "",
      button_two_url: slide.button_two_url ?? "",
      display_order: slide.display_order,
      is_active: slide.is_active,
    });

    setDesktopImageFile(null);
    setMobileImageFile(null);
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setDesktopImageFile(null);
    setMobileImageFile(null);
    setError("");
  }

  function updateField(
    field: keyof HeroSlideForm,
    value: string | number | boolean
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function uploadImage(
    file: File,
    prefix: string
  ) {
    const extension =
      file.name.split(".").pop()?.toLowerCase() || "jpg";

    const fileName =
      `${prefix}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("hero-images")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      throw new Error(
        `Image upload failed: ${error.message}`
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage
      .from("hero-images")
      .getPublicUrl(fileName);

    return publicUrl;
  }

  async function saveSlide() {
    if (!form.title.trim()) {
      setError("Please enter a slide title.");
      return;
    }

    if (!editingId && !desktopImageFile) {
      setError("Please select a desktop hero image.");
      return;
    }

    if (!editingId && !mobileImageFile) {
      setError("Please select a mobile hero image.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      console.log("Starting hero slide save...");

      let desktopImageUrl = form.image_url;
      let mobileImageUrl = form.mobile_image_url;

      if (desktopImageFile) {
        console.log("Uploading desktop image...");

        desktopImageUrl = await uploadImage(
          desktopImageFile,
          "hero-desktop"
        );

        console.log(
          "Desktop image uploaded:",
          desktopImageUrl
        );
      }

      if (mobileImageFile) {
        console.log("Uploading mobile image...");

        mobileImageUrl = await uploadImage(
          mobileImageFile,
          "hero-mobile"
        );

        console.log(
          "Mobile image uploaded:",
          mobileImageUrl
        );
      }

      if (!desktopImageUrl) {
        throw new Error(
          "Desktop hero image is required."
        );
      }

      if (!mobileImageUrl) {
        throw new Error(
          "Mobile hero image is required."
        );
      }

      const payload = {
        title: form.title.trim(),
        highlight_text:
          form.highlight_text.trim() || null,
        description:
          form.description.trim() || null,
        image_url: desktopImageUrl,
        mobile_image_url: mobileImageUrl,
        button_one_text:
          form.button_one_text.trim() || null,
        button_one_url:
          form.button_one_url.trim() || null,
        button_two_text:
          form.button_two_text.trim() || null,
        button_two_url:
          form.button_two_url.trim() || null,
        display_order: Number(form.display_order),
        is_active: form.is_active,
      };

      console.log("Saving database record:", payload);

      if (editingId) {
        const { error } = await supabase
          .from("hero_slides")
          .update(payload)
          .eq("id", editingId);

        if (error) {
          throw new Error(
            `Database update failed: ${error.message}`
          );
        }
      } else {
        const { error } = await supabase
          .from("hero_slides")
          .insert(payload);

        if (error) {
          throw new Error(
            `Database insert failed: ${error.message}`
          );
        }
      }

      console.log("Hero slide saved successfully.");

      closeForm();
      await loadSlides();
    } catch (error) {
      console.error("Hero slide save error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteSlide(id: string) {
    if (
      !window.confirm(
        "Are you sure you want to delete this hero slide?"
      )
    ) {
      return;
    }

    setError("");

    const { error } = await supabase
      .from("hero_slides")
      .delete()
      .eq("id", id);

    if (error) {
      setError(
        `Delete failed: ${error.message}`
      );
      return;
    }

    await loadSlides();
  }

  async function toggleActive(slide: HeroSlide) {
    setError("");

    const { error } = await supabase
      .from("hero_slides")
      .update({
        is_active: !slide.is_active,
      })
      .eq("id", slide.id);

    if (error) {
      setError(
        `Status update failed: ${error.message}`
      );
      return;
    }

    await loadSlides();
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-amber-400">
              Legacy Sports League
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Hero Slides
            </h1>

            <p className="mt-2 text-zinc-400">
              Manage desktop and mobile homepage banners.
            </p>
          </div>

          <button
            type="button"
            onClick={startAdd}
            className="rounded-lg bg-amber-400 px-5 py-3 font-semibold text-black hover:bg-amber-300"
          >
            + Add Slide
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div className="sticky top-4 z-50 mt-6 rounded-xl border border-red-700 bg-red-950 p-5 text-red-300 shadow-2xl">
            <p className="font-semibold text-red-200">
              Save failed
            </p>

            <p className="mt-1 text-sm">
              {error}
            </p>
          </div>
        )}

        {/* FORM */}

        {showForm && (
          <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-amber-400">
                  {editingId ? "Edit" : "Create"}
                </p>

                <h2 className="mt-1 text-2xl font-semibold">
                  {editingId
                    ? "Edit Hero Slide"
                    : "Add Hero Slide"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:border-zinc-500 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">

              {/* DESKTOP IMAGE */}

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Desktop Hero Image
                </label>

                <p className="mb-3 text-xs text-zinc-500">
                  Recommended: 1920 × 800 px
                </p>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    setDesktopImageFile(
                      event.target.files?.[0] ?? null
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm"
                />

                {form.image_url &&
                  !desktopImageFile && (
                    <img
                      src={form.image_url}
                      alt="Desktop hero"
                      className="mt-4 h-48 w-full rounded-lg object-cover"
                    />
                  )}

                {desktopImageFile && (
                  <p className="mt-2 text-xs text-zinc-500">
                    Selected: {desktopImageFile.name}
                  </p>
                )}
              </div>

              {/* MOBILE IMAGE */}

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Mobile Hero Image
                </label>

                <p className="mb-3 text-xs text-zinc-500">
                  Recommended: 1080 × 1350 px
                </p>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    setMobileImageFile(
                      event.target.files?.[0] ?? null
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm"
                />

                {form.mobile_image_url &&
                  !mobileImageFile && (
                    <img
                      src={form.mobile_image_url}
                      alt="Mobile hero"
                      className="mt-4 h-48 w-full rounded-lg object-cover"
                    />
                  )}

                {mobileImageFile && (
                  <p className="mt-2 text-xs text-zinc-500">
                    Selected: {mobileImageFile.name}
                  </p>
                )}
              </div>

              {/* MAIN HEADING */}

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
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
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="Beyond the Game."
                />
              </div>

              {/* HIGHLIGHT */}

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Highlight Heading
                </label>

                <input
                  value={form.highlight_text}
                  onChange={(event) =>
                    updateField(
                      "highlight_text",
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="Built on Memories."
                />
              </div>

              {/* ORDER */}

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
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
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                />
              </div>

              {/* DESCRIPTION */}

              <div className="lg:col-span-2">
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Description
                </label>

                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value
                    )
                  }
                  className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="There are a few seasons. There are a lot of stories..."
                />
              </div>

              {/* BUTTON 1 */}

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Button 1 Text
                </label>

                <input
                  value={form.button_one_text}
                  onChange={(event) =>
                    updateField(
                      "button_one_text",
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="JOIN THE MOVEMENT"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Button 1 URL
                </label>

                <input
                  value={form.button_one_url}
                  onChange={(event) =>
                    updateField(
                      "button_one_url",
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="/about"
                />
              </div>

              {/* BUTTON 2 */}

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Button 2 Text
                </label>

                <input
                  value={form.button_two_text}
                  onChange={(event) =>
                    updateField(
                      "button_two_text",
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="VIEW TEAMS"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Button 2 URL
                </label>

                <input
                  value={form.button_two_url}
                  onChange={(event) =>
                    updateField(
                      "button_two_url",
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="/teams"
                />
              </div>
            </div>

            {/* ACTIVE */}

            <label className="mt-6 flex cursor-pointer items-center gap-3">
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

              <span className="text-sm text-zinc-300">
                Active
              </span>
            </label>

            {/* ACTIONS */}

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={saveSlide}
                disabled={saving}
                className="rounded-lg bg-amber-400 px-6 py-3 font-semibold text-black hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Uploading & Saving..."
                  : "Save Slide"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-zinc-700 px-6 py-3 text-sm text-zinc-300 hover:border-zinc-500 hover:text-white"
              >
                Cancel
              </button>
            </div>

          </section>
        )}

        {/* SLIDES */}

        <section className="mt-8">
          {loading ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-zinc-400">
              Loading hero slides...
            </div>
          ) : slides.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900 p-10 text-center">
              <h2 className="text-xl font-semibold">
                No hero slides yet
              </h2>

              <p className="mt-2 text-zinc-400">
                Add your first homepage banner.
              </p>

              <button
                type="button"
                onClick={startAdd}
                className="mt-6 rounded-lg bg-amber-400 px-5 py-3 font-semibold text-black hover:bg-amber-300"
              >
                + Add First Slide
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {slides.map((slide) => (
                <article
                  key={slide.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
                >
                  <div className="grid gap-5 md:grid-cols-[280px_1fr]">

                    <div className="grid grid-cols-2 gap-3">

                      <div>
                        <p className="mb-2 text-xs uppercase tracking-wider text-zinc-500">
                          Desktop
                        </p>

                        <img
                          src={slide.image_url}
                          alt={slide.title}
                          className="h-32 w-full rounded-lg object-cover"
                        />
                      </div>

                      <div>
                        <p className="mb-2 text-xs uppercase tracking-wider text-zinc-500">
                          Mobile
                        </p>

                        {slide.mobile_image_url ? (
                          <img
                            src={slide.mobile_image_url}
                            alt={`${slide.title} mobile`}
                            className="h-32 w-full rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-32 items-center justify-center rounded-lg bg-zinc-800 text-xs text-zinc-500">
                            No mobile image
                          </div>
                        )}
                      </div>

                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300">
                          Order {slide.display_order}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            slide.is_active
                              ? "bg-green-950 text-green-300"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          {slide.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </div>

                      <h2 className="mt-4 text-xl font-bold">
                        {slide.title}
                      </h2>

                      {slide.highlight_text && (
                        <p className="mt-1 text-amber-400">
                          {slide.highlight_text}
                        </p>
                      )}

                      {slide.description && (
                        <p className="mt-3 line-clamp-2 text-sm text-zinc-400">
                          {slide.description}
                        </p>
                      )}

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            startEdit(slide)
                          }
                          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:border-amber-400"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            toggleActive(slide)
                          }
                          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:border-amber-400"
                        >
                          {slide.is_active
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteSlide(slide.id)
                          }
                          className="rounded-lg border border-red-900 px-4 py-2 text-sm text-red-400 hover:bg-red-950"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}