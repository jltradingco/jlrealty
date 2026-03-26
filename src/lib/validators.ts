import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const applicationSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Valid phone number required"),
  current_address: z.string().min(5, "Current address is required"),
  employer_name: z.string().min(2, "Employer name is required"),
  employer_phone: z.string().min(10, "Employer phone is required"),
  job_title: z.string().min(2, "Job title is required"),
  monthly_income: z.coerce.number().min(1, "Monthly income is required"),
  reference_name: z.string().min(2, "Reference name is required"),
  reference_phone: z.string().min(10, "Reference phone is required"),
  reference_relationship: z.string().min(2, "Relationship is required"),
  desired_property_id: z.string().uuid("Please select a property"),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export const maintenanceSchema = z.object({
  description: z.string().min(10, "Please describe the issue in detail"),
});

export const rentSubmissionSchema = z.object({
  amount: z.coerce.number().min(1, "Amount is required"),
  payment_date: z.string().min(1, "Payment date is required"),
});

export const leaseSchema = z.object({
  tenant_id: z.string().uuid(),
  property_id: z.string().uuid(),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().min(1, "End date is required"),
  rent_amount: z.coerce.number().min(1, "Rent amount is required"),
});

export const tenantCreateSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  property_id: z.string().uuid(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type MaintenanceInput = z.infer<typeof maintenanceSchema>;
export type RentSubmissionInput = z.infer<typeof rentSubmissionSchema>;
export type LeaseInput = z.infer<typeof leaseSchema>;
export type TenantCreateInput = z.infer<typeof tenantCreateSchema>;
