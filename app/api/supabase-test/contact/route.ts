import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request
) {
  try {
    const formData = await request.formData();

    const name =
      String(formData.get("name") ?? "").trim();

    const email =
      String(formData.get("email") ?? "").trim();

    const phone =
      String(formData.get("phone") ?? "").trim();

    const subject =
      String(formData.get("subject") ?? "").trim();

    const message =
      String(formData.get("message") ?? "").trim();

    if (!name) {
      return NextResponse.json(
        {
          error: "Name is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!email) {
      return NextResponse.json(
        {
          error: "Email is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!message) {
      return NextResponse.json(
        {
          error: "Message is required.",
        },
        {
          status: 400,
        }
      );
    }

    const supabase = await createClient();

    const { error } = await supabase
      .from("contact_messages")
      .insert({
        name,
        email,
        phone: phone || null,
        subject: subject || null,
        message,
        status: "new",
        is_read: false,
      });

    if (error) {
      console.error(
        "CONTACT MESSAGE INSERT ERROR:",
        error
      );

      return NextResponse.json(
        {
          error: error.message,
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.redirect(
      new URL(
        "/contact?success=1",
        request.url
      )
    );

  } catch (error) {
    console.error(
      "CONTACT API ERROR:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to send your message.",
      },
      {
        status: 500,
      }
    );
  }
}