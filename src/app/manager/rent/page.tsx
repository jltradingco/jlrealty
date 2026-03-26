"use client";

import { useEffect, useState, useCallback } from "react";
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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Eye, Check, X } from "lucide-react";
import { format, parseISO } from "date-fns";

type PaymentWithTenant = RentPayment & {
  tenant: { full_name: string; email: string };
};

const statusColors: Record<string, "default" | "secondary" | "destructive"> = {
  pending_review: "secondary",
  approved: "default",
  rejected: "destructive",
};

export default function RentManagementPage() {
  const { toast } = useToast();
  const [payments, setPayments] = useState<PaymentWithTenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewProof, setViewProof] = useState<string | null>(null);
  const [rejectPayment, setRejectPayment] = useState<PaymentWithTenant | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("rent_payments")
      .select("*, tenant:tenants(full_name, email)")
      .order("created_at", { ascending: false });
    setPayments((data as PaymentWithTenant[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleApprove(id: string) {
    setActionLoading(true);
    try {
      const res = await fetch("/api/manager/rent", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "approve" }),
      });
      if (!res.ok) throw new Error("Failed");
      toast({ title: "Payment approved!" });
      loadData();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject() {
    if (!rejectPayment) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/manager/rent", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rejectPayment.id,
          action: "reject",
          note: rejectNote,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast({ title: "Payment rejected, tenant notified." });
      setRejectPayment(null);
      setRejectNote("");
      loadData();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Rent Management</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Review and process rent payment submissions.
      </p>

      {payments.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No payments submitted yet.
        </p>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">
                    {p.tenant?.full_name}
                  </TableCell>
                  <TableCell className="text-sm">
                    {format(parseISO(p.payment_date), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>${Number(p.amount).toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={statusColors[p.status]}>
                      {p.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewProof(p.proof_url)}
                      >
                        <Eye className="h-3 w-3 mr-1" /> View
                      </Button>
                      {p.status === "pending_review" && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApprove(p.id)}
                            disabled={actionLoading}
                          >
                            <Check className="h-3 w-3 mr-1" /> Approve
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setRejectPayment(p)}
                          >
                            <X className="h-3 w-3 mr-1" /> Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* View Proof Dialog */}
      <Dialog open={!!viewProof} onOpenChange={() => setViewProof(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Payment Proof</DialogTitle>
          </DialogHeader>
          {viewProof && (
            <div className="flex justify-center">
              {viewProof.endsWith(".pdf") ? (
                <iframe
                  src={viewProof}
                  className="w-full h-[500px] border rounded"
                  title="Payment proof"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={viewProof}
                  alt="Payment proof"
                  className="max-w-full max-h-[500px] object-contain rounded"
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog
        open={!!rejectPayment}
        onOpenChange={() => setRejectPayment(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Payment</DialogTitle>
          </DialogHeader>
          <div>
            <Label>Note to Tenant</Label>
            <Textarea
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="Reason for rejection..."
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={actionLoading}
            >
              {actionLoading && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              Reject & Notify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
