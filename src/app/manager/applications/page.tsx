"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Application } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { format, parseISO } from "date-fns";

const statusColors: Record<string, "default" | "secondary" | "destructive"> = {
  new: "secondary",
  under_review: "default",
  approved: "default",
  denied: "destructive",
};

export default function ApplicationsPage() {
  const { toast } = useToast();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState<Application | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("applications")
      .select("*, property:properties(address, unit_number)")
      .order("created_at", { ascending: false });
    setApps(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function updateStatus(id: string, status: string) {
    setActionLoading(true);
    try {
      const res = await fetch("/api/manager/applications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed");
      toast({ title: `Application ${status.replace("_", " ")}` });
      setViewing(null);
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
      <h1 className="text-2xl font-bold mb-1">Applications</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Review and process rental applications.
      </p>

      {apps.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No applications yet.
        </p>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="hidden md:table-cell">Property</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apps.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{app.full_name}</TableCell>
                  <TableCell className="text-sm">{app.email}</TableCell>
                  <TableCell className="hidden md:table-cell text-sm">
                    {app.property
                      ? `${(app.property as unknown as { address: string; unit_number?: string }).address}${(app.property as unknown as { unit_number?: string }).unit_number ? ` #${(app.property as unknown as { unit_number: string }).unit_number}` : ""}`
                      : "N/A"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusColors[app.status]}>
                      {app.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-sm">
                    {format(parseISO(app.created_at), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewing(app)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* View Application Dialog */}
      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-muted-foreground">Full Name</p>
                  <p className="font-medium">{viewing.full_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">{viewing.email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{viewing.phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Current Address</p>
                  <p className="font-medium">{viewing.current_address}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Employer</p>
                  <p className="font-medium">{viewing.employer_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Job Title</p>
                  <p className="font-medium">{viewing.job_title}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Monthly Income</p>
                  <p className="font-medium">
                    ${Number(viewing.monthly_income).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Employer Phone</p>
                  <p className="font-medium">{viewing.employer_phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Reference</p>
                  <p className="font-medium">
                    {viewing.reference_name} ({viewing.reference_relationship})
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Reference Phone</p>
                  <p className="font-medium">{viewing.reference_phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <span className="text-muted-foreground">Status:</span>
                <Badge variant={statusColors[viewing.status]}>
                  {viewing.status.replace("_", " ")}
                </Badge>
              </div>
            </div>
          )}
          <DialogFooter className="flex-col sm:flex-row gap-2">
            {viewing?.status === "new" && (
              <Button
                onClick={() => updateStatus(viewing.id, "under_review")}
                disabled={actionLoading}
                variant="secondary"
              >
                Mark Under Review
              </Button>
            )}
            {(viewing?.status === "new" ||
              viewing?.status === "under_review") && (
              <>
                <Button
                  onClick={() => updateStatus(viewing!.id, "approved")}
                  disabled={actionLoading}
                >
                  {actionLoading && (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  )}
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => updateStatus(viewing!.id, "denied")}
                  disabled={actionLoading}
                >
                  Deny
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
