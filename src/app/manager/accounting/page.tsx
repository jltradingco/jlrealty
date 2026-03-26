"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, DollarSign } from "lucide-react";
import { format, parseISO } from "date-fns";

interface AccountingRow {
  property_address: string;
  unit_number: string;
  tenant_name: string;
  amount: number;
  payment_date: string;
  status: string;
}

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function AccountingPage() {
  const [rows, setRows] = useState<AccountingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(
    String(new Date().getMonth())
  );
  const [selectedYear, setSelectedYear] = useState(
    String(new Date().getFullYear())
  );

  useEffect(() => {
    async function load() {
      setLoading(true);
      const supabase = createClient();

      const month = Number(selectedMonth);
      const year = Number(selectedYear);
      const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
      const endMonth = month === 11 ? 0 : month + 1;
      const endYear = month === 11 ? year + 1 : year;
      const endDate = `${endYear}-${String(endMonth + 1).padStart(2, "0")}-01`;

      const { data } = await supabase
        .from("rent_payments")
        .select(
          "amount, payment_date, status, tenant:tenants(full_name, property:properties(address, unit_number))"
        )
        .gte("payment_date", startDate)
        .lt("payment_date", endDate)
        .order("payment_date");

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped: AccountingRow[] = (data || []).map((r: any) => ({
        property_address: r.tenant?.property?.address || "",
        unit_number: r.tenant?.property?.unit_number || "",
        tenant_name: r.tenant?.full_name || "",
        amount: Number(r.amount),
        payment_date: String(r.payment_date),
        status: String(r.status),
      }));

      setRows(mapped);
      setLoading(false);
    }
    load();
  }, [selectedMonth, selectedYear]);

  const totalApproved = rows
    .filter((r) => r.status === "approved")
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const totalPending = rows
    .filter((r) => r.status === "pending_review")
    .reduce((sum, r) => sum + Number(r.amount), 0);

  function exportCSV() {
    const header = "Property,Unit,Tenant,Amount,Date,Status\n";
    const csvRows = rows
      .map(
        (r) =>
          `"${r.property_address}","${r.unit_number}","${r.tenant_name}",${r.amount},${r.payment_date},${r.status}`
      )
      .join("\n");
    const blob = new Blob([header + csvRows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rent-summary-${months[Number(selectedMonth)]}-${selectedYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Accounting</h1>
          <p className="text-muted-foreground text-sm">
            Monthly rent summary per unit.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCSV}>
          <Download className="h-4 w-4 mr-2" /> Export CSV
        </Button>
      </div>

      <div className="flex gap-4 mb-6">
        <div>
          <Label className="text-xs">Month</Label>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((m, i) => (
                <SelectItem key={i} value={String(i)}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Year</Label>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <DollarSign className="h-4 w-4" /> Approved Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              ${totalApproved.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <DollarSign className="h-4 w-4" /> Pending Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-600">
              ${totalPending.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : rows.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No payments for {months[Number(selectedMonth)]} {selectedYear}.
        </p>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Tenant</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="text-sm">
                    {r.property_address}
                    {r.unit_number ? ` #${r.unit_number}` : ""}
                  </TableCell>
                  <TableCell className="text-sm">{r.tenant_name}</TableCell>
                  <TableCell>${Number(r.amount).toLocaleString()}</TableCell>
                  <TableCell className="text-sm">
                    {format(parseISO(r.payment_date), "MMM d")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        r.status === "approved"
                          ? "default"
                          : r.status === "rejected"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {r.status.replace("_", " ")}
                    </Badge>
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
