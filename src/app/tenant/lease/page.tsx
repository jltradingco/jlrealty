"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Lease } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, Download } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function LeaseDocumentsPage() {
  const [leases, setLeases] = useState<Lease[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: tenant } = await supabase
        .from("tenants")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (tenant) {
        const { data } = await supabase
          .from("leases")
          .select("*, property:properties(*)")
          .eq("tenant_id", tenant.id)
          .order("end_date", { ascending: false });
        setLeases(data || []);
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

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Lease Documents</h1>
      <p className="text-muted-foreground mb-6">
        View and download your lease agreements.
      </p>

      {leases.length === 0 ? (
        <p className="text-muted-foreground py-8 text-center">
          No leases found.
        </p>
      ) : (
        <div className="grid gap-4">
          {leases.map((lease) => (
            <Card key={lease.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Lease Agreement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="text-sm space-y-1">
                    <p>
                      <span className="text-muted-foreground">Period:</span>{" "}
                      {format(parseISO(lease.start_date), "MMM d, yyyy")} —{" "}
                      {format(parseISO(lease.end_date), "MMM d, yyyy")}
                    </p>
                    <p>
                      <span className="text-muted-foreground">Rent:</span> $
                      {Number(lease.rent_amount).toLocaleString()}/mo
                    </p>
                  </div>
                  {lease.lease_pdf_url ? (
                    <Button asChild variant="outline" size="sm">
                      <a
                        href={lease.lease_pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download PDF
                      </a>
                    </Button>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No PDF uploaded yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
