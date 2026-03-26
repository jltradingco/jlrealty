"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { RentPayment } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { format, parseISO } from "date-fns";

const statusColors: Record<string, "default" | "secondary" | "destructive"> = {
  pending_review: "secondary",
  approved: "default",
  rejected: "destructive",
};

export default function PaymentHistoryPage() {
  const [payments, setPayments] = useState<RentPayment[]>([]);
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
          .from("rent_payments")
          .select("*")
          .eq("tenant_id", tenant.id)
          .order("payment_date", { ascending: false });
        setPayments(data || []);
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
      <h1 className="text-2xl font-bold mb-1">Payment History</h1>
      <p className="text-muted-foreground mb-6">
        Track all your rent payment submissions.
      </p>

      {payments.length === 0 ? (
        <p className="text-muted-foreground py-8 text-center">
          No payments found.
        </p>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    {format(parseISO(p.payment_date), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>${Number(p.amount).toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={statusColors[p.status]}>
                      {p.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                    {p.manager_note || "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
