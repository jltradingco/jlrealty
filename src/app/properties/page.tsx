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
import { Loader2, Building2, Bed, DollarSign, Home } from "lucide-react";

interface ComplexSummary {
  name: string;
  slug: string;
  totalUnits: number;
  available: number;
  occupied: number;
  bedRange: string;
  priceMin: number;
  priceMax: number;
  city: string;
  state: string;
  zip: string;
}

function toSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function getComplexName(address: string) {
  // Group by the street address (strip unit numbers)
  return address;
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("properties")
        .select("*")
        .order("address");
      setProperties(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const complexes = useMemo(() => {
    const map = new Map<string, Property[]>();
    for (const p of properties) {
      const name = getComplexName(p.address);
      if (!map.has(name)) map.set(name, []);
      map.get(name)!.push(p);
    }

    const result: ComplexSummary[] = [];
    map.forEach((units, name) => {
      const available = units.filter((u) => u.status === "available").length;
      const occupied = units.filter((u) => u.status === "occupied").length;
      const beds = Array.from(new Set(units.map((u) => u.bedrooms))).sort(
        (a, b) => a - b
      );
      const prices = units.map((u) => Number(u.rent_price));

      result.push({
        name,
        slug: toSlug(name),
        totalUnits: units.length,
        available,
        occupied,
        bedRange:
          beds.length === 1
            ? `${beds[0]}BR`
            : `${beds[0]}-${beds[beds.length - 1]}BR`,
        priceMin: Math.min(...prices),
        priceMax: Math.max(...prices),
        city: units[0].city,
        state: units[0].state,
        zip: units[0].zip,
      });
    });

    // Sort: our 3 main properties first, then others
    const priority = ["saratoga", "henderson-common", "madison-square"];
    result.sort((a, b) => {
      const aIdx = priority.indexOf(a.slug);
      const bIdx = priority.indexOf(b.slug);
      if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
      if (aIdx !== -1) return -1;
      if (bIdx !== -1) return 1;
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [properties]);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-2">Our Properties</h1>
          <p className="text-muted-foreground mb-8">
            Select a community to view available units.
          </p>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : complexes.length === 0 ? (
            <p className="text-center text-muted-foreground py-20">
              No properties found.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {complexes.map((c) => (
                <Link key={c.slug} href={`/properties/${c.slug}`}>
                  <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary/30">
                    <div className="h-44 bg-gradient-to-br from-primary/10 via-muted to-primary/5 rounded-t-lg flex items-center justify-center">
                      <Building2 className="h-16 w-16 text-primary/40" />
                    </div>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-xl">{c.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {c.city}, {c.state} {c.zip}
                      </p>
                    </CardHeader>
                    <CardContent className="pb-3">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Home className="h-4 w-4 text-muted-foreground" />
                          <span>
                            <strong>{c.totalUnits}</strong> units
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Bed className="h-4 w-4 text-muted-foreground" />
                          <span>{c.bedRange}</span>
                        </div>
                        <div className="flex items-center gap-2 col-span-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <span>
                            ${c.priceMin.toLocaleString()} – $
                            {c.priceMax.toLocaleString()}/mo
                          </span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <div className="flex items-center justify-between w-full">
                        {c.available > 0 ? (
                          <Badge variant="default">
                            {c.available} available
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Fully occupied</Badge>
                        )}
                        <Button variant="ghost" size="sm" tabIndex={-1}>
                          View Units →
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
