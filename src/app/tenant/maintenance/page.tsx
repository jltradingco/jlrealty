"use client";

import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";
import { maintenanceSchema, type MaintenanceInput } from "@/lib/validators";
import type { MaintenanceRequest, Tenant } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileUpload } from "@/components/shared/file-upload";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Wrench } from "lucide-react";
import { format, parseISO } from "date-fns";

const statusColors: Record<string, "default" | "secondary" | "destructive"> = {
  open: "destructive",
  in_progress: "secondary",
  closed: "default",
};

export default function MaintenancePage() {
  const { toast } = useToast();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MaintenanceInput>({
    resolver: zodResolver(maintenanceSchema),
  });

  const loadData = useCallback(async () => {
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
      const { data: reqs } = await supabase
        .from("maintenance_requests")
        .select("*")
        .eq("tenant_id", t.id)
        .order("created_at", { ascending: false });
      setRequests(reqs || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFileSelect = useCallback((f: File) => setFile(f), []);

  async function onSubmit(data: MaintenanceInput) {
    if (!tenant) return;
    setSubmitting(true);
    try {
      const supabase = createClient();
      let photoUrl: string | null = null;

      if (file) {
        const ext = file.name.split(".").pop();
        const path = `${tenant.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("maintenance-photos")
          .upload(path, file);
        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage
          .from("maintenance-photos")
          .getPublicUrl(path);
        photoUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from("maintenance_requests").insert({
        tenant_id: tenant.id,
        property_id: tenant.property_id,
        description: data.description,
        photo_url: photoUrl,
        status: "open",
      });

      if (error) throw error;

      toast({ title: "Request submitted!", description: "We'll look into it." });
      reset();
      setFile(null);
      loadData();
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
    <div>
      <h1 className="text-2xl font-bold mb-1">Maintenance Requests</h1>
      <p className="text-muted-foreground mb-6">
        Submit a new request or view existing ones.
      </p>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Submit form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">New Request</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={4}
                  placeholder="Describe the issue..."
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.description.message}
                  </p>
                )}
              </div>
              <div>
                <Label>Photo (optional)</Label>
                <FileUpload
                  accept="image/jpeg,image/png"
                  onFileSelect={handleFileSelect}
                  onClear={() => setFile(null)}
                  label="Upload a photo of the issue"
                  className="mt-1"
                />
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                Submit Request
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Existing requests */}
        <div className="space-y-4">
          <h2 className="font-semibold">Your Requests</h2>
          {requests.length === 0 ? (
            <p className="text-muted-foreground text-sm">No requests yet.</p>
          ) : (
            requests.map((r) => (
              <Card key={r.id}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-xs text-muted-foreground">
                        {format(parseISO(r.created_at), "MMM d, yyyy")}
                      </span>
                    </div>
                    <Badge variant={statusColors[r.status]}>
                      {r.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="text-sm">{r.description}</p>
                  {r.manager_note && (
                    <p className="text-sm text-muted-foreground mt-2 border-t pt-2">
                      <span className="font-medium">Manager:</span>{" "}
                      {r.manager_note}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
