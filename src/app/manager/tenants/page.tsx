"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tenant, Lease, Property } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FileUpload } from "@/components/shared/file-upload";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Upload, Edit } from "lucide-react";
import { format, parseISO } from "date-fns";

type TenantWithLease = Tenant & {
  property: Property;
  leases: Lease[];
};

export default function TenantsPage() {
  const { toast } = useToast();
  const [tenants, setTenants] = useState<TenantWithLease[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Add tenant dialog
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    property_id: "",
    password: "",
  });
  const [addLoading, setAddLoading] = useState(false);

  // Edit lease dialog
  const [editLease, setEditLease] = useState<Lease | null>(null);
  const [leaseForm, setLeaseForm] = useState({
    start_date: "",
    end_date: "",
    rent_amount: "",
  });
  const [leaseLoading, setLeaseLoading] = useState(false);

  // Upload PDF dialog
  const [uploadLease, setUploadLease] = useState<Lease | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  // Create lease dialog
  const [createLeaseFor, setCreateLeaseFor] = useState<Tenant | null>(null);
  const [newLeaseForm, setNewLeaseForm] = useState({
    start_date: "",
    end_date: "",
    rent_amount: "",
  });
  const [createLeaseLoading, setCreateLeaseLoading] = useState(false);

  const loadData = useCallback(async () => {
    const supabase = createClient();
    const [tenantsRes, propsRes] = await Promise.all([
      supabase
        .from("tenants")
        .select("*, property:properties(*), leases(*)")
        .order("full_name"),
      supabase
        .from("properties")
        .select("*")
        .eq("status", "available")
        .order("address"),
    ]);
    setTenants((tenantsRes.data as TenantWithLease[]) || []);
    setProperties(propsRes.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddTenant() {
    setAddLoading(true);
    try {
      const res = await fetch("/api/manager/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      toast({ title: "Tenant created!", description: "Login email sent." });
      setShowAdd(false);
      setAddForm({ full_name: "", email: "", phone: "", property_id: "", password: "" });
      loadData();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed",
        variant: "destructive",
      });
    } finally {
      setAddLoading(false);
    }
  }

  async function handleEditLease() {
    if (!editLease) return;
    setLeaseLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("leases")
        .update({
          start_date: leaseForm.start_date,
          end_date: leaseForm.end_date,
          rent_amount: Number(leaseForm.rent_amount),
        })
        .eq("id", editLease.id);
      if (error) throw error;
      toast({ title: "Lease updated!" });
      setEditLease(null);
      loadData();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed",
        variant: "destructive",
      });
    } finally {
      setLeaseLoading(false);
    }
  }

  async function handleUploadPdf() {
    if (!uploadLease || !pdfFile) return;
    setUploadLoading(true);
    try {
      const supabase = createClient();
      const path = `${uploadLease.tenant_id}/${Date.now()}.pdf`;
      const { error: uploadErr } = await supabase.storage
        .from("lease-documents")
        .upload(path, pdfFile);
      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from("lease-documents")
        .getPublicUrl(path);

      const { error } = await supabase
        .from("leases")
        .update({ lease_pdf_url: urlData.publicUrl })
        .eq("id", uploadLease.id);
      if (error) throw error;

      toast({ title: "Lease PDF uploaded!" });
      setUploadLease(null);
      setPdfFile(null);
      loadData();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed",
        variant: "destructive",
      });
    } finally {
      setUploadLoading(false);
    }
  }

  async function handleCreateLease() {
    if (!createLeaseFor) return;
    setCreateLeaseLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("leases").insert({
        tenant_id: createLeaseFor.id,
        property_id: createLeaseFor.property_id,
        start_date: newLeaseForm.start_date,
        end_date: newLeaseForm.end_date,
        rent_amount: Number(newLeaseForm.rent_amount),
      });
      if (error) throw error;
      toast({ title: "Lease created!" });
      setCreateLeaseFor(null);
      setNewLeaseForm({ start_date: "", end_date: "", rent_amount: "" });
      loadData();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed",
        variant: "destructive",
      });
    } finally {
      setCreateLeaseLoading(false);
    }
  }

  async function markVacant(tenantId: string, propertyId: string) {
    const supabase = createClient();
    await supabase
      .from("properties")
      .update({ status: "available" })
      .eq("id", propertyId);
    toast({ title: "Unit marked vacant" });
    loadData();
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Tenants & Leases</h1>
          <p className="text-muted-foreground text-sm">
            Manage tenants, leases, and unit assignments.
          </p>
        </div>
        <Button onClick={() => setShowAdd(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" /> Add Tenant
        </Button>
      </div>

      {tenants.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">No tenants yet.</p>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="hidden md:table-cell">Unit</TableHead>
                <TableHead className="hidden lg:table-cell">Lease</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants.map((t) => {
                const activeLease = t.leases?.[0];
                return (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.full_name}</TableCell>
                    <TableCell className="text-sm">{t.email}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm">
                      {t.property?.address}
                      {t.property?.unit_number && ` #${t.property.unit_number}`}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">
                      {activeLease ? (
                        <span>
                          {format(parseISO(activeLease.start_date), "MM/dd/yy")} —{" "}
                          {format(parseISO(activeLease.end_date), "MM/dd/yy")}
                        </span>
                      ) : (
                        <Badge variant="secondary">No lease</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {activeLease ? (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditLease(activeLease);
                                setLeaseForm({
                                  start_date: activeLease.start_date,
                                  end_date: activeLease.end_date,
                                  rent_amount: String(activeLease.rent_amount),
                                });
                              }}
                            >
                              <Edit className="h-3 w-3 mr-1" /> Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setUploadLease(activeLease)}
                            >
                              <Upload className="h-3 w-3 mr-1" /> PDF
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setCreateLeaseFor(t)}
                          >
                            <Plus className="h-3 w-3 mr-1" /> Lease
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markVacant(t.id, t.property_id)}
                        >
                          Mark Vacant
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Add Tenant Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Tenant</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input
                value={addForm.full_name}
                onChange={(e) =>
                  setAddForm({ ...addForm, full_name: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={addForm.email}
                onChange={(e) =>
                  setAddForm({ ...addForm, email: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={addForm.phone}
                onChange={(e) =>
                  setAddForm({ ...addForm, phone: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Temporary Password</Label>
              <Input
                type="text"
                value={addForm.password}
                onChange={(e) =>
                  setAddForm({ ...addForm, password: e.target.value })
                }
                placeholder="Min 6 characters"
              />
            </div>
            <div>
              <Label>Assign Unit</Label>
              <Select
                value={addForm.property_id}
                onValueChange={(v) =>
                  setAddForm({ ...addForm, property_id: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.address}
                      {p.unit_number ? ` #${p.unit_number}` : ""} — $
                      {Number(p.rent_price).toLocaleString()}/mo
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleAddTenant} disabled={addLoading}>
              {addLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Create Tenant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Lease Dialog */}
      <Dialog open={!!editLease} onOpenChange={() => setEditLease(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Lease</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={leaseForm.start_date}
                onChange={(e) =>
                  setLeaseForm({ ...leaseForm, start_date: e.target.value })
                }
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={leaseForm.end_date}
                onChange={(e) =>
                  setLeaseForm({ ...leaseForm, end_date: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Rent Amount ($)</Label>
              <Input
                type="number"
                value={leaseForm.rent_amount}
                onChange={(e) =>
                  setLeaseForm({ ...leaseForm, rent_amount: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleEditLease} disabled={leaseLoading}>
              {leaseLoading && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload PDF Dialog */}
      <Dialog open={!!uploadLease} onOpenChange={() => setUploadLease(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Lease PDF</DialogTitle>
          </DialogHeader>
          <FileUpload
            accept="application/pdf"
            onFileSelect={(f) => setPdfFile(f)}
            onClear={() => setPdfFile(null)}
            label="Upload lease document (PDF only)"
          />
          <DialogFooter>
            <Button
              onClick={handleUploadPdf}
              disabled={!pdfFile || uploadLoading}
            >
              {uploadLoading && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Lease Dialog */}
      <Dialog
        open={!!createLeaseFor}
        onOpenChange={() => setCreateLeaseFor(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Create Lease for {createLeaseFor?.full_name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={newLeaseForm.start_date}
                onChange={(e) =>
                  setNewLeaseForm({
                    ...newLeaseForm,
                    start_date: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={newLeaseForm.end_date}
                onChange={(e) =>
                  setNewLeaseForm({
                    ...newLeaseForm,
                    end_date: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <Label>Rent Amount ($)</Label>
              <Input
                type="number"
                value={newLeaseForm.rent_amount}
                onChange={(e) =>
                  setNewLeaseForm({
                    ...newLeaseForm,
                    rent_amount: e.target.value,
                  })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleCreateLease}
              disabled={createLeaseLoading}
            >
              {createLeaseLoading && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              Create Lease
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
