"use client";

import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";
import { rentSubmissionSchema, type RentSubmissionInput } from "@/lib/validators";
import type { Tenant, Lease } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUpload } from "@/components/shared/file-upload";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function SubmitRentPage() {
  const { toast } = useToast();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [lease, setLease] = useState<Lease | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RentSubmissionInput>({
    resolver: zodResolver(rentSubmissionSchema),
  });

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: t } = await supabase
        .from("tenants")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (t) {
        setTenant(t);
        const { data: l } = await supabase
          .from("leases")
          .select("*")
          .eq("tenant_id", t.id)
          .order("end_date", { ascending: false })
          .limit(1)
          .single();
        if (l) setLease(l);
      }
      setLoading(false);
    }
    load();
  }, []);

  const handleFileSelect = useCallback((f: File) => setFile(f), []);

  async function onSubmit(data: RentSubmissionInput) {
    if (!file || !tenant || !lease) {
      toast({ title: "Please upload proof of payment", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop();
      const path = `${tenant.id}/${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("rent-proofs")
        .upload(path, file);

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from("rent-proofs")
        .getPublicUrl(path);

      const { error: insertErr } = await supabase
        .from("rent_payments")
        .insert({
          tenant_id: tenant.id,
          lease_id: lease.id,
          amount: data.amount,
          payment_date: data.payment_date,
          proof_url: urlData.publicUrl,
          status: "pending_review",
        });

      if (insertErr) throw insertErr;

      toast({ title: "Rent submitted!", description: "Your payment is under review." });
      reset();
      setFile(null);
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to submit",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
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
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-1">Submit Rent Payment</h1>
      <p className="text-muted-foreground mb-6">
        Upload proof of payment (photo or PDF).
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="amount">Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                defaultValue={lease ? Number(lease.rent_amount) : ""}
                {...register("amount")}
              />
              {errors.amount && (
                <p className="text-sm text-destructive mt-1">
                  {errors.amount.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="payment_date">Payment Date</Label>
              <Input
                id="payment_date"
                type="date"
                {...register("payment_date")}
              />
              {errors.payment_date && (
                <p className="text-sm text-destructive mt-1">
                  {errors.payment_date.message}
                </p>
              )}
            </div>
            <div>
              <Label>Proof of Payment</Label>
              <FileUpload
                onFileSelect={handleFileSelect}
                onClear={() => setFile(null)}
                label="Upload receipt, screenshot, or check image"
                className="mt-1"
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              Submit Payment
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
