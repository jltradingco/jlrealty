import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { tenantCreateSchema } from "@/lib/validators";
import { sendApplicationApproved } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = tenantCreateSchema.parse(body);

    const supabase = createAdminClient();

    // 1. Create auth user with tenant role
    const { data: authData, error: authErr } =
      await supabase.auth.admin.createUser({
        email: data.email,
        password: data.password,
        email_confirm: true,
        user_metadata: { role: "tenant", full_name: data.full_name },
      });

    if (authErr) {
      return NextResponse.json({ error: authErr.message }, { status: 400 });
    }

    // 2. Create tenant record
    const { error: tenantErr } = await supabase.from("tenants").insert({
      user_id: authData.user.id,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone,
      property_id: data.property_id,
    });

    if (tenantErr) {
      return NextResponse.json({ error: tenantErr.message }, { status: 500 });
    }

    // 3. Mark property as occupied
    await supabase
      .from("properties")
      .update({ status: "occupied" })
      .eq("id", data.property_id);

    // 4. Send login email
    sendApplicationApproved(data.email, data.full_name, data.password).catch(
      console.error
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
