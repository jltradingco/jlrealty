"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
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
import { Bed, Bath, DollarSign, MapPin, Loader2 } from "lucide-react";

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("available");
  const [bedsFilter, setBedsFilter] = useState<string>("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("properties")
        .select("*")
        .order("address")
        .order("unit_number");
      setProperties(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (bedsFilter !== "all" && p.bedrooms !== Number(bedsFilter))
        return false;
      if (minPrice && p.rent_price < Number(minPrice)) return false;
      if (maxPrice && p.rent_price > Number(maxPrice)) return false;
      return true;
    });
  }, [properties, statusFilter, bedsFilter, minPrice, maxPrice]);

  const statusColor = (s: string) => {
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

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-2">Available Properties</h1>
          <p className="text-muted-foreground mb-8">
            Browse our rental units across the Atlanta area.
          </p>

          {/* Filters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 p-4 border rounded-lg bg-muted/30">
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
                  <SelectItem value="1">1 Bed</SelectItem>
                  <SelectItem value="2">2 Beds</SelectItem>
                  <SelectItem value="3">3 Beds</SelectItem>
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

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-20">
              No properties match your filters.
            </p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                Showing {filtered.length} of {properties.length} properties
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((property) => (
                  <Card key={property.id} className="flex flex-col">
                    <div className="h-40 bg-muted rounded-t-lg flex items-center justify-center">
                      <MapPin className="h-12 w-12 text-muted-foreground/30" />
                    </div>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base leading-tight">
                          {property.address}
                          {property.unit_number &&
                            `, Unit ${property.unit_number}`}
                        </CardTitle>
                        <Badge variant={statusColor(property.status) as "default" | "secondary" | "destructive"}>
                          {property.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {property.city}, {property.state} {property.zip}
                      </p>
                    </CardHeader>
                    <CardContent className="flex-1 pb-2">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {property.description}
                      </p>
                      <div className="flex items-center gap-4 mt-3 text-sm">
                        <span className="flex items-center gap-1">
                          <Bed className="h-4 w-4" /> {property.bedrooms} bed
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="h-4 w-4" /> {property.bathrooms}{" "}
                          bath
                        </span>
                        <span className="flex items-center gap-1 font-semibold">
                          <DollarSign className="h-4 w-4" />
                          {Number(property.rent_price).toLocaleString()}/mo
                        </span>
                      </div>
                    </CardContent>
                    <CardFooter>
                      {property.status === "available" ? (
                        <Button asChild className="w-full" size="sm">
                          <Link href={`/apply?property=${property.id}`}>
                            Apply Now
                          </Link>
                        </Button>
                      ) : (
                        <Button
                          className="w-full"
                          size="sm"
                          variant="secondary"
                          disabled
                        >
                          {property.status === "occupied"
                            ? "Occupied"
                            : "Under Maintenance"}
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
