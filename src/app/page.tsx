import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Building2, Users, Shield, Phone } from "lucide-react";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 md:py-32">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Welcome to <span className="text-primary">JL Realty</span>
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Quality rental properties in the greater Atlanta area. Find your
              next home with professional property management you can trust.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <Link href="/properties">View Properties</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/apply">Apply Now</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">
              Why Choose JL Realty?
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: Building2,
                  title: "60+ Units",
                  desc: "Wide selection of 1-3 bedroom apartments across Atlanta and Decatur.",
                },
                {
                  icon: Users,
                  title: "Responsive Management",
                  desc: "Dedicated property managers available for maintenance and support.",
                },
                {
                  icon: Shield,
                  title: "Secure Payments",
                  desc: "Easy online rent submission with receipt tracking and history.",
                },
                {
                  icon: Phone,
                  title: "24/7 Maintenance",
                  desc: "Submit maintenance requests anytime through your tenant portal.",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="text-center p-6 rounded-lg border bg-card"
                >
                  <feature.icon className="h-10 w-10 mx-auto text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Find Your New Home?</h2>
            <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">
              Browse our available properties and submit your application today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                variant="secondary"
              >
                <Link href="/properties">Browse Properties</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              >
                <Link href="/contact">Contact Us</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
