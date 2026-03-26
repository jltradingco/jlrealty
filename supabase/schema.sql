-- JL Realty Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Properties table
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  address TEXT NOT NULL,
  unit_number TEXT,
  city TEXT NOT NULL DEFAULT 'Atlanta',
  state TEXT NOT NULL DEFAULT 'GA',
  zip TEXT NOT NULL,
  bedrooms INTEGER NOT NULL,
  bathrooms INTEGER NOT NULL,
  rent_price NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance')),
  description TEXT,
  photos TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Applications table
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  current_address TEXT NOT NULL,
  employer_name TEXT NOT NULL,
  employer_phone TEXT NOT NULL,
  job_title TEXT NOT NULL,
  monthly_income NUMERIC(10,2) NOT NULL,
  reference_name TEXT NOT NULL,
  reference_phone TEXT NOT NULL,
  reference_relationship TEXT NOT NULL,
  desired_property_id UUID REFERENCES properties(id),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'approved', 'denied')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tenants table
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  property_id UUID REFERENCES properties(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Leases table
CREATE TABLE leases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  property_id UUID NOT NULL REFERENCES properties(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  rent_amount NUMERIC(10,2) NOT NULL,
  lease_pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rent payments table
CREATE TABLE rent_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  lease_id UUID NOT NULL REFERENCES leases(id),
  amount NUMERIC(10,2) NOT NULL,
  payment_date DATE NOT NULL,
  proof_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected')),
  manager_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Maintenance requests table
CREATE TABLE maintenance_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  property_id UUID NOT NULL REFERENCES properties(id),
  description TEXT NOT NULL,
  photo_url TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'closed')),
  manager_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contact submissions table
CREATE TABLE contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_leases_updated_at BEFORE UPDATE ON leases FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_rent_payments_updated_at BEFORE UPDATE ON rent_payments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_maintenance_requests_updated_at BEFORE UPDATE ON maintenance_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE leases ENABLE ROW LEVEL SECURITY;
ALTER TABLE rent_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Properties: public read, managers write
CREATE POLICY "Properties are viewable by everyone" ON properties FOR SELECT USING (true);
CREATE POLICY "Managers can insert properties" ON properties FOR INSERT WITH CHECK (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Managers can update properties" ON properties FOR UPDATE USING (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);

-- Applications: public insert, managers read/update
CREATE POLICY "Anyone can submit applications" ON applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Managers can view applications" ON applications FOR SELECT USING (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Managers can update applications" ON applications FOR UPDATE USING (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);

-- Tenants: own row read, managers full access
CREATE POLICY "Tenants can view own record" ON tenants FOR SELECT USING (
  user_id = auth.uid() OR
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Managers can insert tenants" ON tenants FOR INSERT WITH CHECK (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Managers can update tenants" ON tenants FOR UPDATE USING (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);

-- Leases: own read, managers full access
CREATE POLICY "Tenants can view own leases" ON leases FOR SELECT USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid()) OR
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Managers can insert leases" ON leases FOR INSERT WITH CHECK (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Managers can update leases" ON leases FOR UPDATE USING (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);

-- Rent payments: tenants own rows, managers full access
CREATE POLICY "Tenants can view own payments" ON rent_payments FOR SELECT USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid()) OR
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Tenants can submit payments" ON rent_payments FOR INSERT WITH CHECK (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);
CREATE POLICY "Managers can update payments" ON rent_payments FOR UPDATE USING (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);

-- Maintenance: tenants own rows, managers full access
CREATE POLICY "Tenants can view own maintenance" ON maintenance_requests FOR SELECT USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid()) OR
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Tenants can submit maintenance" ON maintenance_requests FOR INSERT WITH CHECK (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);
CREATE POLICY "Managers can update maintenance" ON maintenance_requests FOR UPDATE USING (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);

-- Contact: public insert, managers read
CREATE POLICY "Anyone can submit contact" ON contact_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "Managers can view contacts" ON contact_submissions FOR SELECT USING (
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);

-- ============================================================
-- Storage Buckets
-- ============================================================

INSERT INTO storage.buckets (id, name, public) VALUES ('rent-proofs', 'rent-proofs', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('lease-documents', 'lease-documents', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('maintenance-photos', 'maintenance-photos', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('property-photos', 'property-photos', true);

-- Storage policies
CREATE POLICY "Tenants upload rent proofs" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'rent-proofs' AND auth.uid() IS NOT NULL
);
CREATE POLICY "Users can view own rent proofs" ON storage.objects FOR SELECT USING (
  bucket_id = 'rent-proofs' AND auth.uid() IS NOT NULL
);
CREATE POLICY "Managers upload lease docs" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'lease-documents' AND
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
CREATE POLICY "Authenticated users view lease docs" ON storage.objects FOR SELECT USING (
  bucket_id = 'lease-documents' AND auth.uid() IS NOT NULL
);
CREATE POLICY "Tenants upload maintenance photos" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'maintenance-photos' AND auth.uid() IS NOT NULL
);
CREATE POLICY "Users can view maintenance photos" ON storage.objects FOR SELECT USING (
  bucket_id = 'maintenance-photos' AND auth.uid() IS NOT NULL
);
CREATE POLICY "Anyone can view property photos" ON storage.objects FOR SELECT USING (
  bucket_id = 'property-photos'
);
CREATE POLICY "Managers upload property photos" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'property-photos' AND
  (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'manager'
);
