/**
 * Seed script: creates test auth users and tenant records.
 * Run: npx tsx scripts/seed-auth.ts
 * Requires: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 */
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

async function main() {
  console.log("Seeding auth users...\n");

  // 1. Create manager
  const { data: manager, error: mErr } =
    await supabase.auth.admin.createUser({
      email: "manager@jlrealty.com",
      password: "password123",
      email_confirm: true,
      user_metadata: { role: "manager", full_name: "JL Manager" },
    });
  if (mErr) console.error("Manager:", mErr.message);
  else console.log("Manager created:", manager.user.id);

  // 2. Create tenant 1
  const { data: t1, error: t1Err } =
    await supabase.auth.admin.createUser({
      email: "tenant1@example.com",
      password: "password123",
      email_confirm: true,
      user_metadata: { role: "tenant", full_name: "Alice Johnson" },
    });
  if (t1Err) console.error("Tenant1:", t1Err.message);
  else console.log("Tenant 1 created:", t1.user.id);

  // 3. Create tenant 2
  const { data: t2, error: t2Err } =
    await supabase.auth.admin.createUser({
      email: "tenant2@example.com",
      password: "password123",
      email_confirm: true,
      user_metadata: { role: "tenant", full_name: "Bob Williams" },
    });
  if (t2Err) console.error("Tenant2:", t2Err.message);
  else console.log("Tenant 2 created:", t2.user.id);

  if (!t1?.user || !t2?.user) {
    console.error("\nFailed to create tenant users. Exiting.");
    process.exit(1);
  }

  // 4. Get property IDs for occupied units
  const { data: props } = await supabase
    .from("properties")
    .select("id, unit_number")
    .in("unit_number", ["103", "107"]);

  if (!props || props.length < 2) {
    console.error("Properties not found. Run schema.sql and seed.sql first.");
    process.exit(1);
  }

  const prop103 = props.find((p) => p.unit_number === "103")!;
  const prop107 = props.find((p) => p.unit_number === "107")!;

  // 5. Insert tenant records
  const { error: tInsErr } = await supabase.from("tenants").insert([
    {
      user_id: t1.user.id,
      full_name: "Alice Johnson",
      email: "tenant1@example.com",
      phone: "404-555-0101",
      property_id: prop103.id,
    },
    {
      user_id: t2.user.id,
      full_name: "Bob Williams",
      email: "tenant2@example.com",
      phone: "404-555-0102",
      property_id: prop107.id,
    },
  ]);
  if (tInsErr) console.error("Insert tenants:", tInsErr.message);
  else console.log("Tenant records inserted.");

  // 6. Get tenant record IDs
  const { data: tenants } = await supabase
    .from("tenants")
    .select("id, email, property_id");

  const alice = tenants?.find((t) => t.email === "tenant1@example.com")!;
  const bob = tenants?.find((t) => t.email === "tenant2@example.com")!;

  // 7. Insert leases
  const { error: lErr } = await supabase.from("leases").insert([
    {
      tenant_id: alice.id,
      property_id: prop103.id,
      start_date: "2025-01-01",
      end_date: "2026-01-01",
      rent_amount: 1500.0,
    },
    {
      tenant_id: bob.id,
      property_id: prop107.id,
      start_date: "2025-06-01",
      end_date: "2026-06-01",
      rent_amount: 1450.0,
    },
  ]);
  if (lErr) console.error("Insert leases:", lErr.message);
  else console.log("Lease records inserted.");

  console.log("\nSeed complete!");
  console.log("Manager: manager@jlrealty.com / password123");
  console.log("Tenant 1: tenant1@example.com / password123");
  console.log("Tenant 2: tenant2@example.com / password123");
}

main().catch(console.error);
