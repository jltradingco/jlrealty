import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendRentRejected } from "@/lib/email";

export async function PUT(request: Request) {
  try {
    const { id, action, note } = await request.json();

    if (!id || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const supabase = createAdminClient();
    const status = action === "approve" ? "approved" : "rejected";

    const { error } = await supabase
      .from("rent_payments")
      .update({ status, manager_note: note || null })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // If rejected, notify tenant
    if (action === "reject" && note) {
      const { data: payment } = await supabase
        .from("rent_payments")
        .select("tenant:tenants(email, full_name)")
        .eq("id", id)
        .single();

      if (payment?.tenant) {
        const tenant = payment.tenant as unknown as { email: string; full_name: string };
        sendRentRejected(tenant.email, tenant.full_name, note).catch(
          console.error
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
