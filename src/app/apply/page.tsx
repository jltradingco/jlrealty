"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { createClient } from "@/lib/supabase/client";
import { applicationSchema, type ApplicationInput } from "@/lib/validators";
import type { Property } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2 } from "lucide-react";

const steps = ["Personal Info", "Employment", "References", "Unit Selection"];

export default function ApplyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <ApplyForm />
    </Suspense>
  );
}

function ApplyForm() {
  const searchParams = useSearchParams();
  const preselectedProperty = searchParams.get("property");
  const { toast } = useToast();

  const [step, setStep] = useState(0);
  const [properties, setProperties] = useState<Property[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      desired_property_id: preselectedProperty || "",
    },
  });

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("status", "available")
        .order("address");
      setProperties(data || []);
    }
    load();
  }, []);

  const fieldsByStep: (keyof ApplicationInput)[][] = [
    ["full_name", "email", "phone", "current_address"],
    ["employer_name", "employer_phone", "job_title", "monthly_income"],
    ["reference_name", "reference_phone", "reference_relationship"],
    ["desired_property_id"],
  ];

  async function nextStep() {
    const valid = await trigger(fieldsByStep[step]);
    if (valid) setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  async function onSubmit(data: ApplicationInput) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to submit");
      setSubmitted(true);
      toast({ title: "Application submitted!", description: "We'll be in touch soon." });
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <>
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20">
          <Card className="max-w-md w-full mx-4">
            <CardHeader className="text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <CardTitle>Application Submitted!</CardTitle>
              <CardDescription>
                Thank you for applying. We&apos;ll review your application and
                contact you at the email provided.
              </CardDescription>
            </CardHeader>
          </Card>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <h1 className="text-3xl font-bold mb-2">Rental Application</h1>
          <p className="text-muted-foreground mb-8">
            Complete all steps to submit your application.
          </p>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-8">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 ${
                    i <= step
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i + 1}
                </div>
                <span className="text-xs hidden sm:block truncate">{s}</span>
                {i < steps.length - 1 && (
                  <div className="h-px flex-1 bg-border" />
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>{steps[step]}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {step === 0 && (
                  <>
                    <div>
                      <Label htmlFor="full_name">Full Name</Label>
                      <Input id="full_name" {...register("full_name")} />
                      {errors.full_name && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.full_name.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" {...register("email")} />
                      {errors.email && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input id="phone" type="tel" {...register("phone")} />
                      {errors.phone && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.phone.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="current_address">Current Address</Label>
                      <Input
                        id="current_address"
                        {...register("current_address")}
                      />
                      {errors.current_address && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.current_address.message}
                        </p>
                      )}
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div>
                      <Label htmlFor="employer_name">Employer Name</Label>
                      <Input
                        id="employer_name"
                        {...register("employer_name")}
                      />
                      {errors.employer_name && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.employer_name.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="employer_phone">Employer Phone</Label>
                      <Input
                        id="employer_phone"
                        type="tel"
                        {...register("employer_phone")}
                      />
                      {errors.employer_phone && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.employer_phone.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="job_title">Job Title</Label>
                      <Input id="job_title" {...register("job_title")} />
                      {errors.job_title && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.job_title.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="monthly_income">Monthly Income ($)</Label>
                      <Input
                        id="monthly_income"
                        type="number"
                        {...register("monthly_income")}
                      />
                      {errors.monthly_income && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.monthly_income.message}
                        </p>
                      )}
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div>
                      <Label htmlFor="reference_name">Reference Name</Label>
                      <Input
                        id="reference_name"
                        {...register("reference_name")}
                      />
                      {errors.reference_name && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.reference_name.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="reference_phone">Reference Phone</Label>
                      <Input
                        id="reference_phone"
                        type="tel"
                        {...register("reference_phone")}
                      />
                      {errors.reference_phone && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.reference_phone.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="reference_relationship">
                        Relationship
                      </Label>
                      <Input
                        id="reference_relationship"
                        {...register("reference_relationship")}
                      />
                      {errors.reference_relationship && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.reference_relationship.message}
                        </p>
                      )}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <div>
                    <Label>Desired Unit</Label>
                    <Select
                      value={watch("desired_property_id")}
                      onValueChange={(v) => setValue("desired_property_id", v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a property" />
                      </SelectTrigger>
                      <SelectContent>
                        {properties.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.address}
                            {p.unit_number ? ` #${p.unit_number}` : ""} —{" "}
                            {p.bedrooms}BR/{p.bathrooms}BA — $
                            {Number(p.rent_price).toLocaleString()}/mo
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.desired_property_id && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.desired_property_id.message}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex justify-between pt-4">
                  {step > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep((s) => s - 1)}
                    >
                      Back
                    </Button>
                  )}
                  <div className="ml-auto">
                    {step < steps.length - 1 ? (
                      <Button type="button" onClick={nextStep}>
                        Next
                      </Button>
                    ) : (
                      <Button type="submit" disabled={submitting}>
                        {submitting && (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        )}
                        Submit Application
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
