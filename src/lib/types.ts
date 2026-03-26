export type PropertyStatus = "available" | "occupied" | "maintenance";
export type ApplicationStatus = "new" | "under_review" | "approved" | "denied";
export type RentPaymentStatus = "pending_review" | "approved" | "rejected";
export type MaintenanceStatus = "open" | "in_progress" | "closed";
export type UserRole = "tenant" | "manager";

export interface Property {
  id: string;
  address: string;
  unit_number: string | null;
  city: string;
  state: string;
  zip: string;
  bedrooms: number;
  bathrooms: number;
  rent_price: number;
  status: PropertyStatus;
  description: string | null;
  photos: string[];
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  current_address: string;
  employer_name: string;
  employer_phone: string;
  job_title: string;
  monthly_income: number;
  reference_name: string;
  reference_phone: string;
  reference_relationship: string;
  desired_property_id: string;
  status: ApplicationStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  property?: Property;
}

export interface Tenant {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  property_id: string;
  created_at: string;
  updated_at: string;
  property?: Property;
}

export interface Lease {
  id: string;
  tenant_id: string;
  property_id: string;
  start_date: string;
  end_date: string;
  rent_amount: number;
  lease_pdf_url: string | null;
  created_at: string;
  updated_at: string;
  tenant?: Tenant;
  property?: Property;
}

export interface RentPayment {
  id: string;
  tenant_id: string;
  lease_id: string;
  amount: number;
  payment_date: string;
  proof_url: string;
  status: RentPaymentStatus;
  manager_note: string | null;
  created_at: string;
  updated_at: string;
  tenant?: Tenant;
}

export interface MaintenanceRequest {
  id: string;
  tenant_id: string;
  property_id: string;
  description: string;
  photo_url: string | null;
  status: MaintenanceStatus;
  manager_note: string | null;
  created_at: string;
  updated_at: string;
  tenant?: Tenant;
  property?: Property;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}
