import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendLeaseExpiryWarning } from "@/lib/email";
import { addDays } from "date-fns";

// Vercel Cron: runs daily
// Add to vercel.json: { "crons": [{ "path": "/api/cron/lease-expiry", "schedule": "0 9 * * *" }] }

export async function GET(request: Request) {
  // Verify cron secret in production
  const authHeader = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createAdminClient();
    const today = new Date().toISOString().split("T")[0];
    const thirtyDaysOut = addDays(new Date(), 30)
      .toISOString()
      .split("T")[0];

    const { data: leases } = await supabase
      .from("leases")
      .select(
        "end_date, tenant:tenants(full_name, email), property:properties(address, unit_number)"
      )
      .gte("end_date", today)
      .lte("end_date", thirtyDaysOut);

    let sent = 0;
    for (const lease of leases || []) {
      const tenant = lease.tenant as unknown as { full_name: string; email: string } | null;
      const property = lease.property as unknown as { address: string; unit_number: string | null } | null;
      if (tenant?.email) {
        const address = `${property?.address || ""}${property?.unit_number ? ` #${property.unit_number}` : ""}`;
        await sendLeaseExpiryWarning(
          tenant.email,
          tenant.full_name,
          lease.end_date,
          address
        );
        sent++;
      }
    }

    return NextResponse.json({ success: true, sent });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
