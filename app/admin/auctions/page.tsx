"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { createClient } from "@/lib/supabase/client";

type Team = {
  id: string;
  name: string;
};

type Auction = {
  id: string;
  title: string;
  season: string | null;
  auction_date: string | null;
  player_name: string | null;
  team_id: string | null;
  player_image_url: string | null;
  bid_amount: number | null;
  description: string | null;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;

  teams?: {
    name: string;
  } | null;
};

type AuctionForm = {
  title: string;
  season: string;
  auction_date: string;
  player_name: string;
  team_id: string;
  bid_amount: string;
  description: string;
  display_order: string;
  is_featured: boolean;
  is_active: boolean;
};

const emptyForm: AuctionForm = {
  title: "",
  season: "",
  auction_date: "",
  player_name: "",
  team_id: "",
  bid_amount: "",
  description: "",
  display_order: "1",
  is_featured: false,
  is_active: true,
};

export default function AuctionsAdminPage() {
  const supabase = createClient();

  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingAuction, setEditingAuction] =
    useState<Auction | null>(null);

  const [form, setForm] =
    useState<AuctionForm>(emptyForm);

  const [imageFile, setImageFile] =
    useState<File | null>(null);

  const [imagePreview, setImagePreview] =
    useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================================================
  // LOAD AUCTIONS + TEAMS
  // =========================================================

  async function loadData() {
    setLoading(true);
    setError("");

    const [
      { data: auctionData, error: auctionError },
      { data: teamData, error: teamError },
    ] = await Promise.all([
      supabase
        .from("auctions")
        .select(
          `
          id,
          title,
          season,
          auction_date,
          player_name,
          team_id,
          player_image_url,
          bid_amount,
          description,
          display_order,
          is_featured,
          is_active,
          created_at,
          updated_at,
          teams (
            name
          )
          `
        )
        .order("display_order", {
          ascending: true,
        }),

      supabase
        .from("teams")
        .select("id, name")
        .eq("is_active", true)
        .order("display_order", {
          ascending: true,
        }),
    ]);

    if (auctionError) {
      console.error(auctionError);

      setError(
        `Failed to load auctions: ${auctionError.message}`
      );
    }

    if (teamError) {
      console.error(teamError);

      setError(
        `Failed to load teams: ${teamError.message}`
      );
    }

    setAuctions(
      (auctionData as Auction[]) ?? []
    );

    setTeams(teamData ?? []);

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  // =========================================================
  // ADD
  // =========================================================

  function openAddForm() {
    setEditingAuction(null);

    setForm({
      ...emptyForm,
      display_order: String(
        auctions.length + 1
      ),
    });

    setImageFile(null);
    setImagePreview(null);

    setError("");
    setSuccess("");

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =========================================================
  // EDIT
  // =========================================================

  function openEditForm(auction: Auction) {
    setEditingAuction(auction);

    setForm({
      title: auction.title ?? "",
      season: auction.season ?? "",
      auction_date:
        auction.auction_date ?? "",
      player_name:
        auction.player_name ?? "",
      team_id:
        auction.team_id ?? "",
      bid_amount:
        auction.bid_amount !== null
          ? String(auction.bid_amount)
          : "",
      description:
        auction.description ?? "",
      display_order:
        String(auction.display_order ?? 1),
      is_featured:
        auction.is_featured ?? false,
      is_active:
        auction.is_active ?? true,
    });

    setImageFile(null);

    setImagePreview(
      auction.player_image_url ?? null
    );

    setError("");
    setSuccess("");

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =========================================================
  // CLOSE
  // =========================================================

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingAuction(null);

    setForm(emptyForm);

    setImageFile(null);
    setImagePreview(null);

    setError("");
  }

  // =========================================================
  // IMAGE CHANGE
  // =========================================================

  function handleImageChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(
        "Image must be smaller than 10 MB."
      );
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError(
        "Please select a valid image file."
      );
      return;
    }

    setError("");

    setImageFile(file);

    const previewUrl =
      URL.createObjectURL(file);

    setImagePreview(previewUrl);
  }

  // =========================================================
  // UPLOAD IMAGE
  // =========================================================

  async function uploadImage(file: File) {
    const extension =
      file.name
        .split(".")
        .pop()
        ?.toLowerCase() || "jpg";

    const fileName =
      `auction-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 10)}.${extension}`;

    const filePath =
      `auctions/${fileName}`;

    const { error: uploadError } =
      await supabase.storage
        .from("site-assets")
        .upload(
          filePath,
          file,
          {
            cacheControl: "3600",
            upsert: false,
          }
        );

    if (uploadError) {
      throw new Error(
        `Image upload failed: ${uploadError.message}`
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage
      .from("site-assets")
      .getPublicUrl(filePath);

    return publicUrl;
  }

  // =========================================================
  // SAVE
  // =========================================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!form.title.trim()) {
        throw new Error(
          "Please enter an auction title."
        );
      }

      let playerImageUrl =
        editingAuction?.player_image_url ??
        null;

      if (imageFile) {
        playerImageUrl =
          await uploadImage(imageFile);
      }

      const parsedBidAmount =
        form.bid_amount.trim()
          ? Number(form.bid_amount)
          : null;

      if (
        parsedBidAmount !== null &&
        Number.isNaN(parsedBidAmount)
      ) {
        throw new Error(
          "Please enter a valid bid amount."
        );
      }

      const payload = {
        title: form.title.trim(),

        season:
          form.season.trim() || null,

        auction_date:
          form.auction_date || null,

        player_name:
          form.player_name.trim() || null,

        team_id:
          form.team_id || null,

        player_image_url:
          playerImageUrl,

        bid_amount:
          parsedBidAmount,

        description:
          form.description.trim() || null,

        display_order:
          Number.parseInt(
            form.display_order,
            10
          ) || 1,

        is_featured:
          form.is_featured,

        is_active:
          form.is_active,
      };

      console.log(
        "Auction payload:",
        payload
      );

      // UPDATE

      if (editingAuction) {
        const {
          error: updateError,
        } = await supabase
          .from("auctions")
          .update(payload)
          .eq(
            "id",
            editingAuction.id
          );

        if (updateError) {
          throw new Error(
            `Database update failed: ${updateError.message}`
          );
        }

        setSuccess(
          "Auction updated successfully."
        );
      }

      // INSERT

      else {
        const {
          error: insertError,
        } = await supabase
          .from("auctions")
          .insert(payload);

        if (insertError) {
          throw new Error(
            `Database insert failed: ${insertError.message}`
          );
        }

        setSuccess(
          "Auction created successfully."
        );
      }

      await loadData();

      setForm(emptyForm);
      setEditingAuction(null);

      setImageFile(null);
      setImagePreview(null);

      setShowForm(false);

    } catch (err) {
      console.error(
        "Auction save error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================================================
  // ACTIVE / INACTIVE
  // =========================================================

  async function toggleActive(
    auction: Auction
  ) {
    setError("");

    const {
      error: updateError,
    } = await supabase
      .from("auctions")
      .update({
        is_active:
          !auction.is_active,
      })
      .eq(
        "id",
        auction.id
      );

    if (updateError) {
      setError(
        `Operation failed: ${updateError.message}`
      );

      return;
    }

    await loadData();
  }

  // =========================================================
  // FEATURED
  // =========================================================

  async function toggleFeatured(
    auction: Auction
  ) {
    setError("");

    const {
      error: updateError,
    } = await supabase
      .from("auctions")
      .update({
        is_featured:
          !auction.is_featured,
      })
      .eq(
        "id",
        auction.id
      );

    if (updateError) {
      setError(
        `Operation failed: ${updateError.message}`
      );

      return;
    }

    await loadData();
  }

  // =========================================================
  // DELETE
  // =========================================================

  async function deleteAuction(
    auction: Auction
  ) {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${auction.title}"?`
      );

    if (!confirmed) {
      return;
    }

    setError("");

    const {
      error: deleteError,
    } = await supabase
      .from("auctions")
      .delete()
      .eq(
        "id",
        auction.id
      );

    if (deleteError) {
      setError(
        `Delete failed: ${deleteError.message}`
      );

      return;
    }

    await loadData();
  }

  // =========================================================
  // DATE FORMAT
  // =========================================================

  function formatDate(
    date: string | null
  ) {
    if (!date) {
      return "No date";
    }

    return new Date(
      `${date}T00:00:00`
    ).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  // =========================================================
  // CURRENCY FORMAT
  // =========================================================

  function formatBidAmount(
    amount: number | null
  ) {
    if (
      amount === null ||
      amount === undefined
    ) {
      return "No bid amount";
    }

    return `₹${Number(amount).toLocaleString(
      "en-IN"
    )}`;
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">

          <div>

            <p className="text-sm uppercase tracking-[0.3em] text-amber-400">
              Legacy Sports League
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Auctions
            </h1>

            <p className="mt-3 text-zinc-400">
              Manage auction highlights,
              players and winning bids.
            </p>

          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="w-fit rounded-lg bg-amber-400 px-6 py-3 font-bold text-black transition hover:bg-amber-300"
          >
            + Add Auction
          </button>

        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (

          <div className="mt-6 rounded-xl border border-red-700 bg-red-950/70 px-5 py-4 text-sm text-red-200">

            <strong>
              Operation failed
            </strong>

            <p className="mt-1">
              {error}
            </p>

          </div>

        )}

        {/* =================================================
            SUCCESS
        ================================================= */}

        {success && (

          <div className="mt-6 rounded-xl border border-emerald-700 bg-emerald-950/60 px-5 py-4 text-sm text-emerald-200">
            {success}
          </div>

        )}

        {/* =================================================
            FORM
        ================================================= */}

        {showForm && (

          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
          >

            {/* FORM HEADER */}

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs uppercase tracking-[0.25em] text-amber-400">
                  {editingAuction
                    ? "Edit"
                    : "Create"}
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {editingAuction
                    ? "Edit Auction"
                    : "Add Auction"}
                </h2>

              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:border-zinc-500"
              >
                Cancel
              </button>

            </div>

            {/* FORM GRID */}

            <div className="mt-8 grid gap-6 md:grid-cols-2">

              {/* ===========================================
                  IMAGE
              =========================================== */}

              <div className="md:row-span-4">

                <label className="text-sm font-medium">
                  Player / Auction Image
                </label>

                <div className="mt-2 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950">

                  {imagePreview ? (

                    <img
                      src={imagePreview}
                      alt="Auction preview"
                      className="aspect-square w-full object-cover"
                    />

                  ) : (

                    <div className="flex aspect-square items-center justify-center text-sm text-zinc-600">
                      No image selected
                    </div>

                  )}

                </div>

                <input
                  type="file"
                  accept="image/*"
                  onChange={
                    handleImageChange
                  }
                  className="mt-4 block w-full cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-400 file:mr-4 file:rounded-md file:border-0 file:bg-amber-400 file:px-4 file:py-2 file:font-semibold file:text-black"
                />

                <p className="mt-2 text-xs text-zinc-500">
                  Recommended: high-quality
                  square player image.
                  Maximum 10 MB.
                </p>

              </div>

              {/* ===========================================
                  TITLE
              =========================================== */}

              <div>

                <label className="text-sm font-medium">
                  Auction Title
                </label>

                <input
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title:
                        event.target.value,
                    })
                  }
                  placeholder="Season 3 Auction Highlights"
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                  required
                />

              </div>

              {/* ===========================================
                  SEASON
              =========================================== */}

              <div>

                <label className="text-sm font-medium">
                  Season
                </label>

                <input
                  type="text"
                  value={form.season}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      season:
                        event.target.value,
                    })
                  }
                  placeholder="Season 3"
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>

              {/* ===========================================
                  AUCTION DATE
              =========================================== */}

              <div>

                <label className="text-sm font-medium">
                  Auction Date
                </label>

                <input
                  type="date"
                  value={
                    form.auction_date
                  }
                  onChange={(event) =>
                    setForm({
                      ...form,
                      auction_date:
                        event.target.value,
                    })
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-amber-400"
                />

              </div>

              {/* ===========================================
                  PLAYER
              =========================================== */}

              <div>

                <label className="text-sm font-medium">
                  Player Name
                </label>

                <input
                  type="text"
                  value={
                    form.player_name
                  }
                  onChange={(event) =>
                    setForm({
                      ...form,
                      player_name:
                        event.target.value,
                    })
                  }
                  placeholder="Player Name"
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>

              {/* ===========================================
                  TEAM
              =========================================== */}

              <div>

                <label className="text-sm font-medium">
                  Team
                </label>

                <select
                  value={
                    form.team_id
                  }
                  onChange={(event) =>
                    setForm({
                      ...form,
                      team_id:
                        event.target.value,
                    })
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                >

                  <option value="">
                    Select Team
                  </option>

                  {teams.map(
                    (team) => (

                      <option
                        key={team.id}
                        value={team.id}
                      >
                        {team.name}
                      </option>

                    )
                  )}

                </select>

              </div>

              {/* ===========================================
                  BID
              =========================================== */}

              <div>

                <label className="text-sm font-medium">
                  Winning Bid
                </label>

                <div className="mt-2 flex">

                  <span className="flex items-center rounded-l-lg border border-r-0 border-zinc-700 bg-zinc-800 px-4 text-zinc-400">
                    ₹
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      form.bid_amount
                    }
                    onChange={(event) =>
                      setForm({
                        ...form,
                        bid_amount:
                          event.target
                            .value,
                      })
                    }
                    placeholder="5000"
                    className="w-full rounded-r-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                  />

                </div>

              </div>

              {/* ===========================================
                  DISPLAY ORDER
              =========================================== */}

              <div>

                <label className="text-sm font-medium">
                  Display Order
                </label>

                <input
                  type="number"
                  min="1"
                  value={
                    form.display_order
                  }
                  onChange={(event) =>
                    setForm({
                      ...form,
                      display_order:
                        event.target
                          .value,
                    })
                  }
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>

              {/* ===========================================
                  DESCRIPTION
              =========================================== */}

              <div className="md:col-span-2">

                <label className="text-sm font-medium">
                  Description
                </label>

                <textarea
                  rows={5}
                  value={
                    form.description
                  }
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description:
                        event.target
                          .value,
                    })
                  }
                  placeholder="Describe this auction highlight..."
                  className="mt-2 w-full resize-none rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />

              </div>

              {/* ===========================================
                  OPTIONS
              =========================================== */}

              <div className="flex flex-wrap gap-6 md:col-span-2">

                <label className="flex cursor-pointer items-center gap-3 text-sm">

                  <input
                    type="checkbox"
                    checked={
                      form.is_featured
                    }
                    onChange={(event) =>
                      setForm({
                        ...form,
                        is_featured:
                          event.target
                            .checked,
                      })
                    }
                    className="h-4 w-4 accent-amber-400"
                  />

                  Featured Auction

                </label>

                <label className="flex cursor-pointer items-center gap-3 text-sm">

                  <input
                    type="checkbox"
                    checked={
                      form.is_active
                    }
                    onChange={(event) =>
                      setForm({
                        ...form,
                        is_active:
                          event.target
                            .checked,
                      })
                    }
                    className="h-4 w-4 accent-amber-400"
                  />

                  Active

                </label>

              </div>

            </div>

            {/* FORM ACTIONS */}

            <div className="mt-8 flex gap-3 border-t border-zinc-800 pt-6">

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-amber-400 px-6 py-3 font-bold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Uploading & Saving..."
                  : editingAuction
                    ? "Update Auction"
                    : "Save Auction"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-zinc-700 px-6 py-3 text-sm hover:border-zinc-500 disabled:opacity-50"
              >
                Cancel
              </button>

            </div>

          </form>

        )}

        {/* =================================================
            AUCTION LIST
        ================================================= */}

        <div className="mt-8">

          {loading ? (

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-12 text-center text-zinc-500">
              Loading auctions...
            </div>

          ) : auctions.length === 0 ? (

            <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900 p-16 text-center">

              <h2 className="text-xl font-bold">
                No auctions yet
              </h2>

              <p className="mt-2 text-sm text-zinc-500">
                Add your first auction
                highlight.
              </p>

              <button
                type="button"
                onClick={
                  openAddForm
                }
                className="mt-6 rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-black"
              >
                + Add Auction
              </button>

            </div>

          ) : (

            <div className="space-y-5">

              {auctions.map(
                (auction) => (

                  <article
                    key={
                      auction.id
                    }
                    className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900"
                  >

                    <div className="grid md:grid-cols-[240px_1fr]">

                      {/* IMAGE */}

                      <div className="aspect-square bg-zinc-800">

                        {auction.player_image_url ? (

                          <img
                            src={
                              auction.player_image_url
                            }
                            alt={
                              auction.player_name ||
                              auction.title
                            }
                            className="h-full w-full object-cover"
                          />

                        ) : (

                          <div className="flex h-full items-center justify-center text-zinc-600">
                            No Image
                          </div>

                        )}

                      </div>

                      {/* CONTENT */}

                      <div className="p-6">

                        {/* BADGES */}

                        <div className="flex flex-wrap items-center gap-2">

                          <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300">
                            Order{" "}
                            {
                              auction.display_order
                            }
                          </span>

                          {auction.is_active ? (

                            <span className="rounded-full bg-emerald-950 px-3 py-1 text-xs text-emerald-400">
                              Active
                            </span>

                          ) : (

                            <span className="rounded-full bg-red-950 px-3 py-1 text-xs text-red-400">
                              Inactive
                            </span>

                          )}

                          {auction.is_featured && (

                            <span className="rounded-full bg-amber-950 px-3 py-1 text-xs text-amber-400">
                              Featured
                            </span>

                          )}

                        </div>

                        {/* TITLE */}

                        <h2 className="mt-4 text-2xl font-bold">
                          {
                            auction.title
                          }
                        </h2>

                        {/* PLAYER / TEAM */}

                        <div className="mt-2 flex flex-wrap gap-4 text-sm">

                          {auction.player_name && (

                            <span className="text-amber-400">
                              {
                                auction.player_name
                              }
                            </span>

                          )}

                          {auction.teams?.name && (

                            <span className="text-zinc-400">
                              {
                                auction.teams
                                  .name
                              }
                            </span>

                          )}

                        </div>

                        {/* AUCTION META */}

                        <div className="mt-4 flex flex-wrap gap-5 text-sm">

                          {auction.season && (

                            <div>

                              <span className="text-xs uppercase tracking-wider text-zinc-600">
                                Season
                              </span>

                              <p className="mt-1 text-zinc-300">
                                {
                                  auction.season
                                }
                              </p>

                            </div>

                          )}

                          {auction.auction_date && (

                            <div>

                              <span className="text-xs uppercase tracking-wider text-zinc-600">
                                Auction Date
                              </span>

                              <p className="mt-1 text-zinc-300">
                                {formatDate(
                                  auction.auction_date
                                )}
                              </p>

                            </div>

                          )}

                          {auction.bid_amount !== null && (

                            <div>

                              <span className="text-xs uppercase tracking-wider text-zinc-600">
                                Winning Bid
                              </span>

                              <p className="mt-1 text-lg font-bold text-amber-400">
                                {formatBidAmount(
                                  auction.bid_amount
                                )}
                              </p>

                            </div>

                          )}

                        </div>

                        {/* DESCRIPTION */}

                        {auction.description && (

                          <p className="mt-4 max-w-3xl text-sm leading-6 text-zinc-400">
                            {
                              auction.description
                            }
                          </p>

                        )}

                        {/* ACTIONS */}

                        <div className="mt-6 flex flex-wrap gap-3">

                          <button
                            type="button"
                            onClick={() =>
                              openEditForm(
                                auction
                              )
                            }
                            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm transition hover:border-amber-400 hover:text-amber-400"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              toggleActive(
                                auction
                              )
                            }
                            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm transition hover:border-amber-400 hover:text-amber-400"
                          >
                            {auction.is_active
                              ? "Deactivate"
                              : "Activate"}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              toggleFeatured(
                                auction
                              )
                            }
                            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm transition hover:border-amber-400 hover:text-amber-400"
                          >
                            {auction.is_featured
                              ? "Unfeature"
                              : "Feature"}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              deleteAuction(
                                auction
                              )
                            }
                            className="rounded-lg border border-red-800 px-4 py-2 text-sm text-red-400 transition hover:bg-red-950"
                          >
                            Delete
                          </button>

                        </div>

                      </div>

                    </div>

                  </article>

                )
              )}

            </div>

          )}

        </div>

      </div>

    </main>
  );
}