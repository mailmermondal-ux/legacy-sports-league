"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

type SiteSettings = {
  id: string;
  site_name: string;
  logo_url: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
  footer_text: string | null;
};

type SiteForm = {
  site_name: string;
  logo_url: string;
  phone: string;
  email: string;
  address: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
  twitter_url: string;
  footer_text: string;
};

const initialForm: SiteForm = {
  site_name: "Legacy Sports League",
  logo_url: "",
  phone: "",
  email: "",
  address: "",
  facebook_url: "",
  instagram_url: "",
  youtube_url: "",
  twitter_url: "",
  footer_text:
    "© 2026 Legacy Sports League. All Rights Reserved.",
};

const MAX_LOGO_SIZE = 5 * 1024 * 1024;

const ALLOWED_LOGO_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/svg+xml",
];

export default function SiteSettingsPage() {
  const supabase = createClient();

  const fileInputRef =
    useRef<HTMLInputElement | null>(null);

  const [form, setForm] =
    useState<SiteForm>(initialForm);

  const [settingsId, setSettingsId] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [uploadingLogo, setUploadingLogo] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  // =========================================================
  // FIELD UPDATE
  // =========================================================

  function updateField(
    field: keyof SiteForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // =========================================================
  // LOAD SETTINGS
  // =========================================================

  async function loadSettings() {
    setLoading(true);
    setError("");

    const {
      data,
      error: loadError,
    } = await supabase
      .from("site_settings")
      .select(`
        id,
        site_name,
        logo_url,
        phone,
        email,
        address,
        facebook_url,
        instagram_url,
        youtube_url,
        twitter_url,
        footer_text
      `)
      .order("created_at", {
        ascending: true,
      })
      .limit(1)
      .maybeSingle();

    if (loadError) {
      console.error(
        "SITE SETTINGS LOAD ERROR:",
        loadError
      );

      setError(loadError.message);
      setLoading(false);
      return;
    }

    if (!data) {
      setSettingsId(null);
      setForm(initialForm);
      setLoading(false);
      return;
    }

    const settings =
      data as SiteSettings;

    setSettingsId(settings.id);

    setForm({
      site_name:
        settings.site_name ||
        "Legacy Sports League",

      logo_url:
        settings.logo_url || "",

      phone:
        settings.phone || "",

      email:
        settings.email || "",

      address:
        settings.address || "",

      facebook_url:
        settings.facebook_url || "",

      instagram_url:
        settings.instagram_url || "",

      youtube_url:
        settings.youtube_url || "",

      twitter_url:
        settings.twitter_url || "",

      footer_text:
        settings.footer_text ||
        "© 2026 Legacy Sports League. All Rights Reserved.",
    });

    setLoading(false);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  // =========================================================
  // LOGO UPLOAD
  // =========================================================

  async function handleLogoUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setMessage("");
    setError("");

    // Validate file type
    if (
      !ALLOWED_LOGO_TYPES.includes(
        file.type
      )
    ) {
      setError(
        "Please upload PNG, JPG, JPEG, WebP or SVG files only."
      );

      event.target.value = "";
      return;
    }

    // Validate file size
    if (file.size > MAX_LOGO_SIZE) {
      setError(
        "Logo file must be smaller than 5 MB."
      );

      event.target.value = "";
      return;
    }

    setUploadingLogo(true);

    try {
      const extension =
        file.name
          .split(".")
          .pop()
          ?.toLowerCase() || "png";

      const safeFileName =
        file.name
          .replace(/\s+/g, "-")
          .replace(/[^a-zA-Z0-9._-]/g, "");

      const filePath =
        `logos/${Date.now()}-${safeFileName || `logo.${extension}`}`;

      console.log(
        "Uploading logo:",
        filePath
      );

      const {
        error: uploadError,
      } = await supabase.storage
        .from("site-assets")
        .upload(
          filePath,
          file,
          {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          }
        );

      if (uploadError) {
        console.error(
          "LOGO UPLOAD ERROR:",
          uploadError
        );

        throw new Error(
          `Logo upload failed: ${uploadError.message}`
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
          "Could not generate the public logo URL."
        );
      }

      console.log(
        "Logo public URL:",
        publicUrl
      );

      // Put uploaded URL into form
      setForm((current) => ({
        ...current,
        logo_url: publicUrl,
      }));

      setMessage(
        "Logo uploaded successfully. Click Save Settings to apply it."
      );
    } catch (err) {
      console.error(
        "LOGO UPLOAD FAILED:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload logo."
      );
    } finally {
      setUploadingLogo(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  // =========================================================
  // REMOVE LOGO
  // =========================================================

  function handleRemoveLogo() {
    setForm((current) => ({
      ...current,
      logo_url: "",
    }));

    setMessage(
      "Logo removed from the form. Click Save Settings to apply."
    );

    setError("");
  }

  // =========================================================
  // SAVE SETTINGS
  // =========================================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    const payload = {
      site_name:
        form.site_name.trim() ||
        "Legacy Sports League",

      logo_url:
        form.logo_url.trim() || null,

      phone:
        form.phone.trim() || null,

      email:
        form.email.trim() || null,

      address:
        form.address.trim() || null,

      facebook_url:
        form.facebook_url.trim() || null,

      instagram_url:
        form.instagram_url.trim() || null,

      youtube_url:
        form.youtube_url.trim() || null,

      twitter_url:
        form.twitter_url.trim() || null,

      footer_text:
        form.footer_text.trim() || null,

      updated_at:
        new Date().toISOString(),
    };

    console.log(
      "SITE SETTINGS SAVE PAYLOAD:",
      payload
    );

    try {
      let savedData: SiteSettings | null =
        null;

      // -----------------------------------------------------
      // UPDATE EXISTING RECORD
      // -----------------------------------------------------

      if (settingsId) {
        const {
          data,
          error: updateError,
        } = await supabase
          .from("site_settings")
          .update(payload)
          .eq("id", settingsId)
          .select(`
            id,
            site_name,
            logo_url,
            phone,
            email,
            address,
            facebook_url,
            instagram_url,
            youtube_url,
            twitter_url,
            footer_text
          `)
          .single();

        if (updateError) {
          console.error(
            "SITE SETTINGS UPDATE ERROR:",
            updateError
          );

          throw new Error(
            updateError.message
          );
        }

        savedData =
          data as SiteSettings;
      }

      // -----------------------------------------------------
      // INSERT NEW RECORD
      // -----------------------------------------------------

      else {
        const {
          data,
          error: insertError,
        } = await supabase
          .from("site_settings")
          .insert(payload)
          .select(`
            id,
            site_name,
            logo_url,
            phone,
            email,
            address,
            facebook_url,
            instagram_url,
            youtube_url,
            twitter_url,
            footer_text
          `)
          .single();

        if (insertError) {
          console.error(
            "SITE SETTINGS INSERT ERROR:",
            insertError
          );

          throw new Error(
            insertError.message
          );
        }

        savedData =
          data as SiteSettings;

        setSettingsId(savedData.id);
      }

      console.log(
        "SITE SETTINGS SAVED DATA:",
        savedData
      );

      if (!savedData) {
        throw new Error(
          "Supabase did not return the saved record."
        );
      }

      // -----------------------------------------------------
      // VERIFY IMPORTANT VALUES
      // -----------------------------------------------------

      const savedPhone =
        savedData.phone || "";

      const savedEmail =
        savedData.email || "";

      const savedAddress =
        savedData.address || "";

      const expectedPhone =
        form.phone.trim();

      const expectedEmail =
        form.email.trim();

      const expectedAddress =
        form.address.trim();

      if (
        savedPhone !== expectedPhone ||
        savedEmail !== expectedEmail ||
        savedAddress !== expectedAddress
      ) {
        console.error(
          "SITE SETTINGS VERIFICATION FAILED",
          {
            expected: {
              phone: expectedPhone,
              email: expectedEmail,
              address: expectedAddress,
            },
            received: {
              phone: savedPhone,
              email: savedEmail,
              address: savedAddress,
            },
          }
        );

        throw new Error(
          "Supabase did not persist the entered values. Please check the RLS UPDATE policy on site_settings."
        );
      }

      setMessage(
        "Site settings saved successfully."
      );

      await loadSettings();

    } catch (err) {
      console.error(
        "SITE SETTINGS SAVE FAILED:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save site settings."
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

        <div className="mx-auto max-w-5xl">

          <p className="text-zinc-400">
            Loading site settings...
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

      {/* =====================================================
          STICKY ADMIN HEADER
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-md">

        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              Website Configuration
            </p>

            <h1 className="mt-1 text-xl font-black">
              Site Settings
            </h1>

          </div>

          <Link
            href="/admin"
            className="shrink-0 border border-zinc-700 px-5 py-3 text-xs font-semibold uppercase transition hover:border-amber-400 hover:text-amber-400"
          >
            ← Dashboard
          </Link>

        </div>

      </header>


      <div className="mx-auto max-w-5xl px-6 py-10">

        <p className="text-sm text-zinc-400">
          Manage your website identity, logo and global website information.
        </p>


        {/* =====================================================
            SUCCESS
        ===================================================== */}

        {message && (
          <div className="mt-8 border border-emerald-800 bg-emerald-950/40 px-5 py-4">

            <p className="text-sm font-semibold text-emerald-400">
              {message}
            </p>

          </div>
        )}


        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="mt-8 border border-red-800 bg-red-950/40 px-5 py-4">

            <p className="text-sm font-semibold text-red-400">
              {error}
            </p>

          </div>
        )}


        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-8"
        >

          {/* ===================================================
              BRANDING
          =================================================== */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Branding
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Website Identity
            </h2>


            <div className="mt-6 space-y-6">

              {/* WEBSITE NAME */}

              <div>

                <label
                  htmlFor="site_name"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Website Name
                </label>

                <input
                  id="site_name"
                  type="text"
                  value={form.site_name}
                  onChange={(e) =>
                    updateField(
                      "site_name",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>


              {/* =================================================
                  LOGO UPLOAD
              ================================================= */}

              <div>

                <label className="text-xs font-semibold uppercase text-zinc-300">
                  Website Logo
                </label>

                <div className="mt-2 rounded-xl border border-dashed border-zinc-700 bg-zinc-950 p-6">

                  <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

                    {/* LOGO PREVIEW */}

                    <div className="flex h-32 w-64 items-center justify-center rounded-lg border border-zinc-800 bg-black p-5">

                      {form.logo_url ? (

                        <img
                          src={form.logo_url}
                          alt={form.site_name}
                          className="max-h-24 max-w-full object-contain"
                        />

                      ) : (

                        <div className="text-center">

                          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-zinc-700 text-xl font-black text-zinc-600">
                            L
                          </div>

                          <p className="mt-2 text-[10px] uppercase tracking-widest text-zinc-600">
                            No Logo
                          </p>

                        </div>

                      )}

                    </div>


                    {/* UPLOAD CONTROLS */}

                    <div className="flex flex-col gap-3">

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          fileInputRef.current?.click()
                        }
                        disabled={
                          uploadingLogo ||
                          saving
                        }
                        className="bg-amber-400 px-6 py-3 text-xs font-black uppercase text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {uploadingLogo
                          ? "Uploading..."
                          : "Choose Logo From Computer"}
                      </button>


                      {form.logo_url && (

                        <button
                          type="button"
                          onClick={
                            handleRemoveLogo
                          }
                          disabled={
                            uploadingLogo ||
                            saving
                          }
                          className="border border-red-800 px-6 py-3 text-xs font-bold uppercase text-red-400 transition hover:bg-red-950 disabled:opacity-50"
                        >
                          Remove Logo
                        </button>

                      )}


                      <p className="text-xs leading-5 text-zinc-600">
                        PNG, JPG, JPEG, WebP or SVG
                        <br />
                        Maximum size: 5 MB
                      </p>

                    </div>

                  </div>

                </div>

              </div>


              {/* LOGO URL */}

              <div>

                <label
                  htmlFor="logo_url"
                  className="text-xs font-semibold uppercase text-zinc-300"
                >
                  Logo URL
                  <span className="ml-2 font-normal normal-case text-zinc-600">
                    Automatically populated after upload
                  </span>
                </label>

                <input
                  id="logo_url"
                  type="url"
                  value={form.logo_url}
                  onChange={(e) =>
                    updateField(
                      "logo_url",
                      e.target.value
                    )
                  }
                  disabled={
                    saving ||
                    uploadingLogo
                  }
                  placeholder="Uploaded logo URL will appear here"
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>

            </div>

          </section>


          {/* ===================================================
              CONTACT
          =================================================== */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Contact
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Global Contact Information
            </h2>

            <div className="mt-6 grid gap-6 md:grid-cols-2">

              {/* PHONE */}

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
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>


              {/* EMAIL */}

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
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>


              {/* ADDRESS */}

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
                  className="mt-2 w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>

            </div>

          </section>


          {/* ===================================================
              SOCIAL MEDIA
          =================================================== */}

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
                  [
                    "facebook_url",
                    "Facebook URL",
                  ],
                  [
                    "instagram_url",
                    "Instagram URL",
                  ],
                  [
                    "youtube_url",
                    "YouTube URL",
                  ],
                  [
                    "twitter_url",
                    "X / Twitter URL",
                  ],
                ] as const
              ).map(
                ([field, label]) => (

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
                      className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                    />

                  </div>

                )
              )}

            </div>

          </section>


          {/* ===================================================
              FOOTER
          =================================================== */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Footer
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Footer Text
            </h2>

            <textarea
              id="footer_text"
              rows={3}
              value={form.footer_text}
              onChange={(e) =>
                updateField(
                  "footer_text",
                  e.target.value
                )
              }
              disabled={saving}
              className="mt-6 w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
            />

          </section>


          {/* ===================================================
              SAVE
          =================================================== */}

          <div className="flex flex-col justify-between gap-4 border-t border-zinc-800 pt-6 sm:flex-row sm:items-center">

            <p className="text-xs text-zinc-500">
              These settings will be used across the public website.
            </p>

            <div className="flex gap-3">

              <Link
                href="/admin"
                className="border border-zinc-700 px-6 py-3 text-xs font-bold uppercase transition hover:border-amber-400 hover:text-amber-400"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={
                  saving ||
                  uploadingLogo
                }
                className="bg-amber-400 px-7 py-3 text-xs font-black uppercase text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : "Save Settings"}
              </button>

            </div>

          </div>

        </form>

      </div>

    </main>
  );
}