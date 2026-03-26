"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { createClient } from "@/lib/supabase/client";
import type { Property } from "@/lib/types";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Loader2,
  ArrowLeft,
  Bed,
  Bath,
  DollarSign,
  Building2,
} from "lucide-react";

function toSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function PropertyUnitsPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [bedsFilter, setBedsFilter] = useState<string>("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("properties")
        .select("*")
        .order("unit_number");
      setAllProperties(data || []);
      setLoading(false);
    }
    load();
  }, []);

  // Match properties by slug
  const complexUnits = useMemo(() => {
    return allProperties.filter((p) => toSlug(p.address) === slug);
  }, [allProperties, slug]);

  const complexName = complexUnits[0]?.address || slug;
  const complexCity = complexUnits[0]
    ? `${complexUnits[0].city}, ${complexUnits[0].state} ${complexUnits[0].zip}`
    : "";

  // Available bedroom options for this complex
  const bedOptions = useMemo(() => {
    return Array.from(new Set(complexUnits.map((u) => u.bedrooms))).sort(
      (a, b) => a - b
    );
  }, [complexUnits]);

  const filtered = useMemo(() => {
    return complexUnits.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (bedsFilter !== "all" && p.bedrooms !== Number(bedsFilter))
        return false;
      if (minPrice && p.rent_price < Number(minPrice)) return false;
      if (maxPrice && p.rent_price > Number(maxPrice)) return false;
      return true;
    });
  }, [complexUnits, statusFilter, bedsFilter, minPrice, maxPrice]);

  const availableCount = complexUnits.filter(
    (u) => u.status === "available"
  ).length;
  const occupiedCount = complexUnits.filter(
    (u) => u.status === "occupied"
  ).length;

  const statusColor = (s: string): "default" | "secondary" | "destructive" => {
    switch (s) {
      case "available":
        return "default";
      case "occupied":
        return "secondary";
      case "maintenance":
        return "destructive";
      default:
        return "default";
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="flex-1 flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
        <Footer />
      </>
    );
  }

  if (complexUnits.length === 0) {
    return (
      <>
        <Navbar />
        <main className="flex-1">
          <div className="container mx-auto px-4 py-8">
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Properties
            </Link>
            <p className="text-muted-foreground py-20 text-center">
              Property not found.
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          {/* Back link */}
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> All Properties
          </Link>

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Building2 className="h-8 w-8 text-primary" />
                {complexName}
              </h1>
              <p className="text-muted-foreground mt-1">{complexCity}</p>
            </div>
            <div className="flex gap-3">
              <Badge variant="default" className="text-sm px-3 py-1">
                {availableCount} available
              </Badge>
              <Badge variant="secondary" className="text-sm px-3 py-1">
                {occupiedCount} occupied
              </Badge>
              <Badge variant="outline" className="text-sm px-3 py-1">
                {complexUnits.length} total
              </Badge>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 border rounded-lg bg-muted/30">
            <div>
              <Label className="text-xs">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Bedrooms</Label>
              <Select value={bedsFilter} onValueChange={setBedsFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {bedOptions.map((b) => (
                    <SelectItem key={b} value={String(b)}>
                      {b} Bed
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Min Price</Label>
              <Input
                type="number"
                placeholder="$0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>
            <div>
              <Label className="text-xs">Max Price</Label>
              <Input
                type="number"
                placeholder="No max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <p className="text-sm text-muted-foreground mb-4">
            Showing {filtered.length} of {complexUnits.length} units
          </p>

          {/* Desktop table view */}
          <div className="hidden md:block border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Unit</TableHead>
                  <TableHead>Bedrooms</TableHead>
                  <TableHead>Bathrooms</TableHead>
                  <TableHead>Rent</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((unit) => (
                  <TableRow key={unit.id}>
                    <TableCell className="font-medium">
                      #{unit.unit_number}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1">
                        <Bed className="h-4 w-4 text-muted-foreground" />
                        {unit.bedrooms}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1">
                        <Bath className="h-4 w-4 text-muted-foreground" />
                        {unit.bathrooms}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1 font-semibold">
                        <DollarSign className="h-4 w-4" />
                        {Number(unit.rent_price).toLocaleString()}/mo
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusColor(unit.status)}>
                        {unit.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[250px] truncate">
                      {unit.description}
                    </TableCell>
                    <TableCell>
                      {unit.status === "available" && (
                        <Button asChild size="sm">
                          <Link href={`/apply?property=${unit.id}`}>Apply</Link>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile card view */}
          <div className="md:hidden grid gap-4">
            {filtered.map((unit) => (
              <Card key={unit.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">
                      Unit #{unit.unit_number}
                    </CardTitle>
                    <Badge variant={statusColor(unit.status)}>
                      {unit.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pb-2">
                  <div className="flex items-center gap-4 text-sm mb-2">
                    <span className="flex items-center gap-1">
                      <Bed className="h-4 w-4" /> {unit.bedrooms} bed
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="h-4 w-4" /> {unit.bathrooms} bath
                    </span>
                    <span className="flex items-center gap-1 font-semibold">
                      <DollarSign className="h-4 w-4" />
                      {Number(unit.rent_price).toLocaleString()}/mo
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {unit.description}
                  </p>
                </CardContent>
                {unit.status === "available" && (
                  <CardFooter>
                    <Button asChild size="sm" className="w-full">
                      <Link href={`/apply?property=${unit.id}`}>
                        Apply Now
                      </Link>
                    </Button>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-12">
              No units match your filters.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
