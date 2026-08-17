"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Team = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  image_url: string | null;
  player_count: number;
  accent_color: string | null;
  display_order: number;
  is_active: boolean;
};

type TeamForm = {
  name: string;
  slug: string;
  description: string;
  logo_url: string;
  image_url: string;
  player_count: number;
  accent_color: string;
  display_order: number;
  is_active: boolean;
};

const emptyForm: TeamForm = {
  name: "",
  slug: "",
  description: "",
  logo_url: "",
  image_url: "",
  player_count: 11,
  accent_color: "#D4A72C",
  display_order: 1,
  is_active: true,
};

export default function TeamsAdminPage() {
  const supabase = createClient();

  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<TeamForm>(emptyForm);

  const [logoFile, setLogoFile] =
    useState<File | null>(null);

  const [teamImageFile, setTeamImageFile] =
    useState<File | null>(null);

  async function loadTeams() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("teams")
      .select("*")
      .order("display_order", {
        ascending: true,
      });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setTeams(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadTeams();
  }, []);

  function startAdd() {
    setEditingId(null);

    setForm({
      ...emptyForm,
      display_order: teams.length + 1,
    });

    setLogoFile(null);
    setTeamImageFile(null);

    setError("");
    setShowForm(true);
  }

  function startEdit(team: Team) {
    setEditingId(team.id);

    setForm({
      name: team.name,
      slug: team.slug,
      description: team.description ?? "",
      logo_url: team.logo_url ?? "",
      image_url: team.image_url ?? "",
      player_count: team.player_count,
      accent_color:
        team.accent_color ?? "#D4A72C",
      display_order: team.display_order,
      is_active: team.is_active,
    });

    setLogoFile(null);
    setTeamImageFile(null);

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);

    setForm(emptyForm);

    setLogoFile(null);
    setTeamImageFile(null);

    setError("");
  }

  function updateField(
    field: keyof TeamForm,
    value: string | number | boolean
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function createSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  async function uploadImage(
    file: File,
    prefix: string
  ) {
    const extension =
      file.name.split(".").pop()?.toLowerCase() ||
      "jpg";

    const fileName =
      `${prefix}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("team-images")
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
      .from("team-images")
      .getPublicUrl(fileName);

    return publicUrl;
  }

  async function saveTeam() {
    if (!form.name.trim()) {
      setError("Please enter a team name.");
      return;
    }

    const slug =
      form.slug.trim() ||
      createSlug(form.name);

    if (!slug) {
      setError("Please enter a valid team slug.");
      return;
    }

    if (!editingId && !teamImageFile && !form.image_url) {
      setError("Please select a team image.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      console.log("Starting team save...");

      let logoUrl = form.logo_url;
      let imageUrl = form.image_url;

      if (logoFile) {
        console.log("Uploading team logo...");

        logoUrl = await uploadImage(
          logoFile,
          "team-logo"
        );

        console.log(
          "Team logo uploaded:",
          logoUrl
        );
      }

      if (teamImageFile) {
        console.log("Uploading team image...");

        imageUrl = await uploadImage(
          teamImageFile,
          "team-image"
        );

        console.log(
          "Team image uploaded:",
          imageUrl
        );
      }

      if (!imageUrl) {
        throw new Error(
          "Team image is required."
        );
      }

      const payload = {
        name: form.name.trim(),

        slug,

        description:
          form.description.trim() || null,

        logo_url:
          logoUrl || null,

        image_url:
          imageUrl || null,

        player_count:
          Number(form.player_count),

        accent_color:
          form.accent_color || null,

        display_order:
          Number(form.display_order),

        is_active:
          form.is_active,
      };

      console.log(
        "Saving team payload:",
        payload
      );

      if (editingId) {
        const { error } = await supabase
          .from("teams")
          .update(payload)
          .eq("id", editingId);

        if (error) {
          throw new Error(
            `Database update failed: ${error.message}`
          );
        }
      } else {
        const { error } = await supabase
          .from("teams")
          .insert(payload);

        if (error) {
          throw new Error(
            `Database insert failed: ${error.message}`
          );
        }
      }

      console.log(
        "Team saved successfully."
      );

      closeForm();

      await loadTeams();

    } catch (error) {
      console.error(
        "Team save error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteTeam(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this team?"
    );

    if (!confirmed) {
      return;
    }

    setError("");

    const { error } = await supabase
      .from("teams")
      .delete()
      .eq("id", id);

    if (error) {
      setError(
        `Delete failed: ${error.message}`
      );
      return;
    }

    await loadTeams();
  }

  async function toggleActive(team: Team) {
    setError("");

    const { error } = await supabase
      .from("teams")
      .update({
        is_active: !team.is_active,
      })
      .eq("id", team.id);

    if (error) {
      setError(
        `Status update failed: ${error.message}`
      );
      return;
    }

    await loadTeams();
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
              Teams
            </h1>

            <p className="mt-2 text-zinc-400">
              Manage league teams, logos and player counts.
            </p>

          </div>

          <button
            type="button"
            onClick={startAdd}
            className="rounded-lg bg-amber-400 px-5 py-3 font-semibold text-black hover:bg-amber-300"
          >
            + Add Team
          </button>

        </div>

        {/* ERROR */}

        {error && (
          <div className="sticky top-4 z-50 mt-6 rounded-xl border border-red-700 bg-red-950 p-5 text-red-300 shadow-2xl">

            <p className="font-semibold text-red-200">
              Operation failed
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
                  {editingId
                    ? "Edit"
                    : "Create"}
                </p>

                <h2 className="mt-1 text-2xl font-semibold">
                  {editingId
                    ? "Edit Team"
                    : "Add Team"}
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

              {/* TEAM IMAGE */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Team Image
                </label>

                <p className="mb-3 text-xs text-zinc-500">
                  Recommended: 800 × 800 px
                </p>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    setTeamImageFile(
                      event.target.files?.[0] ?? null
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm"
                />

                {form.image_url &&
                  !teamImageFile && (
                    <img
                      src={form.image_url}
                      alt={form.name}
                      className="mt-4 h-48 w-full rounded-lg object-cover"
                    />
                  )}

                {teamImageFile && (
                  <p className="mt-2 text-xs text-zinc-500">
                    Selected:{" "}
                    {teamImageFile.name}
                  </p>
                )}

              </div>

              {/* LOGO */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Team Logo
                </label>

                <p className="mb-3 text-xs text-zinc-500">
                  Recommended: 500 × 500 px, transparent PNG
                </p>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) =>
                    setLogoFile(
                      event.target.files?.[0] ?? null
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm"
                />

                {form.logo_url &&
                  !logoFile && (
                    <div className="mt-4 flex h-32 items-center justify-center rounded-lg bg-zinc-950">

                      <img
                        src={form.logo_url}
                        alt={`${form.name} logo`}
                        className="h-24 w-24 object-contain"
                      />

                    </div>
                  )}

                {logoFile && (
                  <p className="mt-2 text-xs text-zinc-500">
                    Selected: {logoFile.name}
                  </p>
                )}

              </div>

              {/* NAME */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Team Name
                </label>

                <input
                  value={form.name}
                  onChange={(event) => {

                    const name =
                      event.target.value;

                    updateField(
                      "name",
                      name
                    );

                    if (!editingId) {
                      updateField(
                        "slug",
                        createSlug(name)
                      );
                    }

                  }}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="Royals"
                />

              </div>

              {/* SLUG */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Slug
                </label>

                <input
                  value={form.slug}
                  onChange={(event) =>
                    updateField(
                      "slug",
                      createSlug(
                        event.target.value
                      )
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="royals"
                />

              </div>

              {/* PLAYER COUNT */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Player Count
                </label>

                <input
                  type="number"
                  min="1"
                  value={form.player_count}
                  onChange={(event) =>
                    updateField(
                      "player_count",
                      Number(
                        event.target.value
                      )
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                />

              </div>

              {/* DISPLAY ORDER */}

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
                      Number(
                        event.target.value
                      )
                    )
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                />

              </div>

              {/* ACCENT COLOR */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Accent Color
                </label>

                <div className="flex gap-3">

                  <input
                    type="color"
                    value={
                      form.accent_color
                    }
                    onChange={(event) =>
                      updateField(
                        "accent_color",
                        event.target.value
                      )
                    }
                    className="h-12 w-16 cursor-pointer rounded border border-zinc-700 bg-zinc-950"
                  />

                  <input
                    value={
                      form.accent_color
                    }
                    onChange={(event) =>
                      updateField(
                        "accent_color",
                        event.target.value
                      )
                    }
                    className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 uppercase outline-none focus:border-amber-400"
                    placeholder="#D4A72C"
                  />

                </div>

              </div>

              {/* DESCRIPTION */}

              <div className="lg:col-span-2">

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Description
                </label>

                <textarea
                  rows={4}
                  value={
                    form.description
                  }
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value
                    )
                  }
                  className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-400"
                  placeholder="The Royals bring experience, passion and competitive spirit..."
                />

              </div>

            </div>

            {/* ACTIVE */}

            <label className="mt-6 flex cursor-pointer items-center gap-3">

              <input
                type="checkbox"
                checked={
                  form.is_active
                }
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
                onClick={saveTeam}
                disabled={saving}
                className="rounded-lg bg-amber-400 px-6 py-3 font-semibold text-black hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Uploading & Saving..."
                  : "Save Team"}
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

        {/* TEAM LIST */}

        <section className="mt-8">

          {loading ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-zinc-400">
              Loading teams...
            </div>
          ) : teams.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900 p-10 text-center">

              <h2 className="text-xl font-semibold">
                No teams yet
              </h2>

              <p className="mt-2 text-zinc-400">
                Add your first league team.
              </p>

              <button
                type="button"
                onClick={startAdd}
                className="mt-6 rounded-lg bg-amber-400 px-5 py-3 font-semibold text-black hover:bg-amber-300"
              >
                + Add First Team
              </button>

            </div>
          ) : (
            <div className="space-y-4">

              {teams.map((team) => (

                <article
                  key={team.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
                >

                  <div className="grid gap-5 md:grid-cols-[220px_1fr]">

                    {/* IMAGE */}

                    <div className="relative overflow-hidden rounded-xl bg-zinc-800">

                      {team.image_url ? (
                        <img
                          src={team.image_url}
                          alt={team.name}
                          className="h-44 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-44 items-center justify-center text-zinc-600">
                          No Image
                        </div>
                      )}

                      {team.logo_url && (
                        <div className="absolute bottom-3 left-3 flex h-16 w-16 items-center justify-center rounded-full border border-amber-400/50 bg-black/70 p-2">

                          <img
                            src={team.logo_url}
                            alt={`${team.name} logo`}
                            className="h-full w-full object-contain"
                          />

                        </div>
                      )}

                    </div>

                    {/* DETAILS */}

                    <div>

                      <div className="flex flex-wrap items-center gap-3">

                        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300">
                          Order{" "}
                          {team.display_order}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            team.is_active
                              ? "bg-green-950 text-green-300"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          {team.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>

                        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300">
                          {team.player_count} Players
                        </span>

                      </div>

                      <h2 className="mt-4 text-2xl font-bold uppercase">
                        {team.name}
                      </h2>

                      <p className="mt-1 text-sm text-amber-400">
                        /{team.slug}
                      </p>

                      {team.description && (
                        <p className="mt-3 line-clamp-2 text-sm text-zinc-400">
                          {team.description}
                        </p>
                      )}

                      <div className="mt-5 flex flex-wrap gap-3">

                        <button
                          type="button"
                          onClick={() =>
                            startEdit(team)
                          }
                          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:border-amber-400"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            toggleActive(team)
                          }
                          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:border-amber-400"
                        >
                          {team.is_active
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteTeam(team.id)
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