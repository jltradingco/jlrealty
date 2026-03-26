"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Lease, Property, Tenant } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Home, Calendar, DollarSign, Clock } from "lucide-react";
import { differenceInDays, format, parseISO } from "date-fns";

export default function TenantDashboard() {
  const [loading, setLoading] = useState(true);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [lease, setLease] = useState<(Lease & { property: Property }) | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: tenantData } = await supabase
        .from("tenants")
        .select("*, property:properties(*)")
        .eq("user_id", user.id)
        .single();

      if (tenantData) {
        setTenant(tenantData);
        const { data: leaseData } = await supabase
          .from("leases")
          .select("*, property:properties(*)")
          .eq("tenant_id", tenantData.id)
          .order("end_date", { ascending: false })
          .limit(1)
          .single();
        if (leaseData) setLease(leaseData);
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!tenant) {
    return <p className="text-muted-foreground">Tenant record not found.</p>;
  }

  const daysUntilExpiry = lease
    ? differenceInDays(parseISO(lease.end_date), new Date())
    : null;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">
        Welcome, {tenant.full_name}
      </h1>
      <p className="text-muted-foreground mb-6">Tenant Dashboard</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Home className="h-4 w-4" /> Unit
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {lease?.property?.address}
              {lease?.property?.unit_number && ` #${lease.property.unit_number}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" /> Monthly Rent
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {lease ? `$${Number(lease.rent_amount).toLocaleString()}` : "N/A"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Lease Period
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium">
              {lease
                ? `${format(parseISO(lease.start_date), "MMM d, yyyy")} — ${format(
                    parseISO(lease.end_date),
                    "MMM d, yyyy"
                  )}`
                : "No active lease"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Clock className="h-4 w-4" /> Lease Expiry
            </CardDescription>
          </CardHeader>
          <CardContent>
            {daysUntilExpiry !== null ? (
              <div className="flex items-center gap-2">
                <p className="text-lg font-semibold">{daysUntilExpiry} days</p>
                {daysUntilExpiry <= 30 && (
                  <Badge variant="destructive">Expiring Soon</Badge>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">N/A</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
