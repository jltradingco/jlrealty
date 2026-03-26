"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Building2,
  Home,
  AlertTriangle,
  DollarSign,
  Wrench,
  Calendar,
} from "lucide-react";
import { addDays, format, parseISO } from "date-fns";

interface DashboardData {
  totalUnits: number;
  occupied: number;
  vacant: number;
  pendingRent: number;
  openMaintenance: number;
  expiringLeases: { tenant_name: string; end_date: string; address: string }[];
}

export default function ManagerDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();

      const [propertiesRes, rentRes, maintenanceRes, leasesRes] =
        await Promise.all([
          supabase.from("properties").select("status"),
          supabase
            .from("rent_payments")
            .select("id")
            .eq("status", "pending_review"),
          supabase
            .from("maintenance_requests")
            .select("id")
            .eq("status", "open"),
          supabase
            .from("leases")
            .select("end_date, tenant:tenants(full_name), property:properties(address, unit_number)")
            .gte("end_date", new Date().toISOString().split("T")[0])
            .lte(
              "end_date",
              addDays(new Date(), 30).toISOString().split("T")[0]
            ),
        ]);

      const properties = propertiesRes.data || [];
      const occupied = properties.filter((p) => p.status === "occupied").length;

      const expiringLeases = (leasesRes.data || []).map((l: Record<string, unknown>) => ({
        tenant_name: (l.tenant as Record<string, string>)?.full_name || "Unknown",
        end_date: l.end_date as string,
        address: `${(l.property as Record<string, string>)?.address || ""}${(l.property as Record<string, string>)?.unit_number ? ` #${(l.property as Record<string, string>).unit_number}` : ""}`,
      }));

      setData({
        totalUnits: properties.length,
        occupied,
        vacant: properties.filter((p) => p.status === "available").length,
        pendingRent: rentRes.data?.length || 0,
        openMaintenance: maintenanceRes.data?.length || 0,
        expiringLeases,
      });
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

  if (!data) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Manager Dashboard</h1>
      <p className="text-muted-foreground mb-6">
        Overview of your property portfolio.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Total Units
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.totalUnits}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Home className="h-4 w-4" /> Occupied
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.occupied}</p>
            <p className="text-sm text-muted-foreground">
              {data.vacant} vacant
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" /> Pending Rent Reviews
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.pendingRent}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Wrench className="h-4 w-4" /> Open Maintenance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.openMaintenance}</p>
          </CardContent>
        </Card>

        <Card className="sm:col-span-2">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Leases Expiring (30 days)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.expiringLeases.length === 0 ? (
              <p className="text-sm text-muted-foreground">None expiring soon.</p>
            ) : (
              <div className="space-y-2">
                {data.expiringLeases.map((l, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <div>
                      <span className="font-medium">{l.tenant_name}</span>
                      <span className="text-muted-foreground ml-2">
                        {l.address}
                      </span>
                    </div>
                    <Badge variant="destructive" className="flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      {format(parseISO(l.end_date), "MMM d")}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
