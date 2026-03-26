import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { contactSchema } from "@/lib/validators";
import { sendContactConfirmation, sendContactToManager } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = contactSchema.parse(body);

    const supabase = createAdminClient();
    const { error } = await supabase.from("contact_submissions").insert(data);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Send emails (non-blocking)
    sendContactConfirmation(data.email, data.name).catch(console.error);
    sendContactToManager(data.name, data.email, data.message).catch(console.error);

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
