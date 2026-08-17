"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

export default function AdminMessagesPage() {
  const supabase = createClient();

  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessage | null>(null);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  async function loadMessages() {
    setLoading(true);
    setError("");

    try {
      const { data, error: loadError } =
        await supabase
          .from("contact_messages")
          .select(
            `
              id,
              name,
              email,
              phone,
              subject,
              message,
              is_read,
              created_at
            `
          )
          .order("created_at", {
            ascending: false,
          });

      if (loadError) {
        console.error(
          "MESSAGES LOAD ERROR:",
          loadError
        );

        throw new Error(
          `Failed to load messages: ${loadError.message}`
        );
      }

      setMessages(
        (data ?? []) as ContactMessage[]
      );
    } catch (loadError) {
      console.error(
        "MESSAGES LOAD FAILURE:",
        loadError
      );

      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load messages."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMessages();
  }, []);

  async function toggleRead(
    message: ContactMessage
  ) {
    setUpdatingId(message.id);
    setError("");

    try {
      const newReadState = !message.is_read;

      const { error: updateError } =
        await supabase
          .from("contact_messages")
          .update({
            is_read: newReadState,
          })
          .eq("id", message.id);

      if (updateError) {
        console.error(
          "MESSAGE UPDATE ERROR:",
          updateError
        );

        throw new Error(
          `Failed to update message: ${updateError.message}`
        );
      }

      setMessages((current) =>
        current.map((item) =>
          item.id === message.id
            ? {
                ...item,
                is_read: newReadState,
              }
            : item
        )
      );

      if (
        selectedMessage?.id === message.id
      ) {
        setSelectedMessage({
          ...message,
          is_read: newReadState,
        });
      }
    } catch (updateError) {
      console.error(
        "MESSAGE UPDATE FAILURE:",
        updateError
      );

      setError(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update message."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteMessage(
    message: ContactMessage
  ) {
    const confirmed = window.confirm(
      `Delete the message from ${message.name}?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(message.id);
    setError("");

    try {
      const { error: deleteError } =
        await supabase
          .from("contact_messages")
          .delete()
          .eq("id", message.id);

      if (deleteError) {
        console.error(
          "MESSAGE DELETE ERROR:",
          deleteError
        );

        throw new Error(
          `Failed to delete message: ${deleteError.message}`
        );
      }

      setMessages((current) =>
        current.filter(
          (item) => item.id !== message.id
        )
      );

      if (
        selectedMessage?.id === message.id
      ) {
        setSelectedMessage(null);
      }
    } catch (deleteError) {
      console.error(
        "MESSAGE DELETE FAILURE:",
        deleteError
      );

      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete message."
      );
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(
    dateString: string
  ) {
    return new Intl.DateTimeFormat(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    ).format(new Date(dateString));
  }

  const unreadCount =
    messages.filter(
      (message) => !message.is_read
    ).length;

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">

        <div className="mx-auto max-w-7xl">

          <p className="text-sm text-zinc-500">
            Loading messages...
          </p>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              Communication
            </p>

            <h1 className="mt-3 text-4xl font-black">
              Messages
            </h1>

            <p className="mt-3 text-sm text-zinc-400">
              Manage enquiries submitted through the
              website.
            </p>

          </div>


          <div className="flex flex-wrap gap-3">

            <Link
              href="/admin"
              className="border border-zinc-700 px-5 py-3 text-xs font-semibold uppercase transition hover:border-amber-400 hover:text-amber-400"
            >
              ← Dashboard
            </Link>

            <button
              type="button"
              onClick={loadMessages}
              className="border border-zinc-700 px-5 py-3 text-xs font-semibold uppercase transition hover:border-amber-400 hover:text-amber-400"
            >
              Refresh
            </button>

          </div>

        </div>


        {/* =================================================
            SUMMARY
        ================================================= */}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">

          <div className="border border-zinc-800 bg-zinc-900 p-5">

            <p className="text-xs uppercase tracking-wider text-zinc-500">
              Total Messages
            </p>

            <p className="mt-2 text-3xl font-black">
              {messages.length}
            </p>

          </div>


          <div className="border border-zinc-800 bg-zinc-900 p-5">

            <p className="text-xs uppercase tracking-wider text-zinc-500">
              Unread
            </p>

            <p className="mt-2 text-3xl font-black text-amber-400">
              {unreadCount}
            </p>

          </div>


          <div className="border border-zinc-800 bg-zinc-900 p-5">

            <p className="text-xs uppercase tracking-wider text-zinc-500">
              Read
            </p>

            <p className="mt-2 text-3xl font-black">
              {messages.length -
                unreadCount}
            </p>

          </div>

        </div>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (

          <div className="mt-6 border border-red-800 bg-red-950/40 px-5 py-4">

            <p className="text-sm font-semibold text-red-400">
              {error}
            </p>

          </div>

        )}


        {/* =================================================
            MESSAGES
        ================================================= */}

        <section className="mt-8 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">

          {/* EMPTY */}

          {messages.length === 0 ? (

            <div className="px-6 py-20 text-center">

              <div className="text-5xl text-zinc-700">
                ✉
              </div>

              <h2 className="mt-5 text-xl font-bold">
                No messages yet
              </h2>

              <p className="mt-2 text-sm text-zinc-500">
                Website enquiries will appear here.
              </p>

              <Link
                href="/contact"
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex bg-amber-400 px-5 py-3 text-xs font-bold uppercase text-black"
              >
                Open Contact Page →
              </Link>

            </div>

          ) : (

            <div className="divide-y divide-zinc-800">

              {messages.map((message) => (

                <div
                  key={message.id}
                  className={`p-5 transition ${
                    message.is_read
                      ? "bg-zinc-900"
                      : "bg-zinc-900/80"
                  }`}
                >

                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                    {/* MESSAGE INFO */}

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedMessage(
                          message
                        )
                      }
                      className="text-left"
                    >

                      <div className="flex flex-wrap items-center gap-3">

                        {!message.is_read && (

                          <span className="rounded-full bg-amber-400 px-2 py-1 text-[9px] font-black uppercase text-black">
                            New
                          </span>

                        )}

                        <h2 className="text-lg font-bold transition hover:text-amber-400">
                          {message.name}
                        </h2>

                      </div>


                      <p className="mt-1 text-sm text-zinc-500">
                        {message.email}
                        {message.phone
                          ? ` · ${message.phone}`
                          : ""}
                      </p>


                      {message.subject && (

                        <p className="mt-3 text-sm font-semibold text-zinc-300">
                          {message.subject}
                        </p>

                      )}


                      <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-6 text-zinc-500">
                        {message.message}
                      </p>


                      <p className="mt-3 text-[11px] text-zinc-600">
                        {formatDate(
                          message.created_at
                        )}
                      </p>

                    </button>


                    {/* ACTIONS */}

                    <div className="flex shrink-0 flex-wrap gap-2">

                      <button
                        type="button"
                        disabled={
                          updatingId ===
                          message.id
                        }
                        onClick={() =>
                          toggleRead(message)
                        }
                        className="border border-zinc-700 px-4 py-2 text-[10px] font-bold uppercase transition hover:border-amber-400 hover:text-amber-400 disabled:opacity-50"
                      >
                        {updatingId ===
                        message.id
                          ? "Updating..."
                          : message.is_read
                            ? "Mark Unread"
                            : "Mark Read"}
                      </button>


                      <button
                        type="button"
                        disabled={
                          deletingId ===
                          message.id
                        }
                        onClick={() =>
                          deleteMessage(
                            message
                          )
                        }
                        className="border border-red-900 px-4 py-2 text-[10px] font-bold uppercase text-red-400 transition hover:bg-red-950 disabled:opacity-50"
                      >
                        {deletingId ===
                        message.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </div>


      {/* ===================================================
          MESSAGE MODAL
      =================================================== */}

      {selectedMessage && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() =>
            setSelectedMessage(null)
          }
        >

          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-zinc-700 bg-zinc-900 p-6 shadow-2xl md:p-8"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="flex items-start justify-between gap-5">

              <div>

                <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
                  Website Enquiry
                </p>

                <h2 className="mt-2 text-2xl font-black">
                  {selectedMessage.name}
                </h2>

              </div>


              <button
                type="button"
                onClick={() =>
                  setSelectedMessage(null)
                }
                className="flex h-9 w-9 items-center justify-center border border-zinc-700 text-zinc-400 transition hover:border-amber-400 hover:text-amber-400"
              >
                ×
              </button>

            </div>


            {/* CONTACT DETAILS */}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">

              <div className="border border-zinc-800 bg-zinc-950 p-4">

                <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                  Email
                </p>

                <a
                  href={`mailto:${selectedMessage.email}`}
                  className="mt-2 block break-all text-sm font-semibold text-amber-400"
                >
                  {selectedMessage.email}
                </a>

              </div>


              <div className="border border-zinc-800 bg-zinc-950 p-4">

                <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                  Phone
                </p>

                {selectedMessage.phone ? (

                  <a
                    href={`tel:${selectedMessage.phone}`}
                    className="mt-2 block text-sm font-semibold"
                  >
                    {selectedMessage.phone}
                  </a>

                ) : (

                  <p className="mt-2 text-sm text-zinc-600">
                    Not provided
                  </p>

                )}

              </div>

            </div>


            {/* SUBJECT */}

            {selectedMessage.subject && (

              <div className="mt-4 border border-zinc-800 bg-zinc-950 p-4">

                <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                  Subject
                </p>

                <p className="mt-2 text-sm font-semibold">
                  {selectedMessage.subject}
                </p>

              </div>

            )}


            {/* MESSAGE */}

            <div className="mt-4 border border-zinc-800 bg-zinc-950 p-5">

              <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                Message
              </p>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-zinc-300">
                {selectedMessage.message}
              </p>

            </div>


            {/* DATE */}

            <p className="mt-5 text-xs text-zinc-600">
              Received{" "}
              {formatDate(
                selectedMessage.created_at
              )}
            </p>


            {/* ACTIONS */}

            <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-800 pt-6">

              <button
                type="button"
                disabled={
                  updatingId ===
                  selectedMessage.id
                }
                onClick={() =>
                  toggleRead(
                    selectedMessage
                  )
                }
                className="border border-zinc-700 px-5 py-3 text-xs font-bold uppercase transition hover:border-amber-400 hover:text-amber-400 disabled:opacity-50"
              >
                {selectedMessage.is_read
                  ? "Mark Unread"
                  : "Mark Read"}
              </button>


              <button
                type="button"
                disabled={
                  deletingId ===
                  selectedMessage.id
                }
                onClick={() =>
                  deleteMessage(
                    selectedMessage
                  )
                }
                className="border border-red-900 px-5 py-3 text-xs font-bold uppercase text-red-400 transition hover:bg-red-950 disabled:opacity-50"
              >
                Delete
              </button>

            </div>

          </div>

        </div>

      )}

    </main>
  );
}