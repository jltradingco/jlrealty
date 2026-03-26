-- JL Realty Seed Data
-- Run AFTER schema.sql
-- NOTE: Manager and tenant auth users must be created via Supabase Auth API or dashboard.
-- This script seeds the database tables only.

-- ============================================================
-- Sample Properties (60 units across several complexes)
-- ============================================================

INSERT INTO properties (address, unit_number, city, state, zip, bedrooms, bathrooms, rent_price, status, description, photos) VALUES
-- Peachtree Commons (Units 101-120)
('100 Peachtree Commons Dr', '101', 'Atlanta', 'GA', '30301', 1, 1, 1200.00, 'available', 'Cozy 1BR with updated kitchen and hardwood floors.', '{}'),
('100 Peachtree Commons Dr', '102', 'Atlanta', 'GA', '30301', 1, 1, 1200.00, 'available', 'Corner unit with extra natural light.', '{}'),
('100 Peachtree Commons Dr', '103', 'Atlanta', 'GA', '30301', 2, 1, 1500.00, 'occupied', 'Spacious 2BR with open floor plan.', '{}'),
('100 Peachtree Commons Dr', '104', 'Atlanta', 'GA', '30301', 2, 2, 1650.00, 'available', 'Updated 2BR/2BA with in-unit laundry.', '{}'),
('100 Peachtree Commons Dr', '105', 'Atlanta', 'GA', '30301', 3, 2, 1900.00, 'available', 'Large 3BR with walk-in closets.', '{}'),
('100 Peachtree Commons Dr', '106', 'Atlanta', 'GA', '30301', 1, 1, 1150.00, 'available', 'Efficient 1BR, perfect for professionals.', '{}'),
('100 Peachtree Commons Dr', '107', 'Atlanta', 'GA', '30301', 2, 1, 1450.00, 'occupied', '2BR with balcony overlooking courtyard.', '{}'),
('100 Peachtree Commons Dr', '108', 'Atlanta', 'GA', '30301', 2, 2, 1700.00, 'available', 'Renovated 2BR/2BA, granite countertops.', '{}'),
('100 Peachtree Commons Dr', '109', 'Atlanta', 'GA', '30301', 3, 2, 1950.00, 'available', '3BR end unit with extra storage.', '{}'),
('100 Peachtree Commons Dr', '110', 'Atlanta', 'GA', '30301', 1, 1, 1250.00, 'maintenance', '1BR undergoing renovation.', '{}'),
('100 Peachtree Commons Dr', '201', 'Atlanta', 'GA', '30301', 1, 1, 1300.00, 'available', 'Second floor 1BR with city views.', '{}'),
('100 Peachtree Commons Dr', '202', 'Atlanta', 'GA', '30301', 2, 1, 1550.00, 'available', '2BR with new appliances.', '{}'),
('100 Peachtree Commons Dr', '203', 'Atlanta', 'GA', '30301', 2, 2, 1750.00, 'available', 'Premium 2BR/2BA with vaulted ceilings.', '{}'),
('100 Peachtree Commons Dr', '204', 'Atlanta', 'GA', '30301', 3, 2, 2000.00, 'available', 'Corner 3BR with panoramic windows.', '{}'),
('100 Peachtree Commons Dr', '205', 'Atlanta', 'GA', '30301', 1, 1, 1200.00, 'available', 'Bright 1BR facing south.', '{}'),
('100 Peachtree Commons Dr', '206', 'Atlanta', 'GA', '30301', 2, 1, 1500.00, 'available', '2BR with updated bathroom.', '{}'),
('100 Peachtree Commons Dr', '207', 'Atlanta', 'GA', '30301', 2, 2, 1650.00, 'available', '2BR/2BA with walk-in shower.', '{}'),
('100 Peachtree Commons Dr', '208', 'Atlanta', 'GA', '30301', 3, 2, 1900.00, 'available', '3BR with den area.', '{}'),
('100 Peachtree Commons Dr', '209', 'Atlanta', 'GA', '30301', 1, 1, 1150.00, 'available', 'Studio-style 1BR, open concept.', '{}'),
('100 Peachtree Commons Dr', '210', 'Atlanta', 'GA', '30301', 2, 2, 1700.00, 'available', '2BR/2BA, freshly painted.', '{}'),

-- Magnolia Place (Units 1-20)
('250 Magnolia Place Ln', '1A', 'Atlanta', 'GA', '30305', 1, 1, 1100.00, 'available', 'Ground floor 1BR with patio.', '{}'),
('250 Magnolia Place Ln', '1B', 'Atlanta', 'GA', '30305', 1, 1, 1100.00, 'available', 'Quiet 1BR at rear of building.', '{}'),
('250 Magnolia Place Ln', '2A', 'Atlanta', 'GA', '30305', 2, 1, 1400.00, 'available', '2BR with breakfast bar.', '{}'),
('250 Magnolia Place Ln', '2B', 'Atlanta', 'GA', '30305', 2, 1, 1400.00, 'occupied', '2BR corner unit, lots of light.', '{}'),
('250 Magnolia Place Ln', '3A', 'Atlanta', 'GA', '30305', 2, 2, 1600.00, 'available', '2BR/2BA with garden view.', '{}'),
('250 Magnolia Place Ln', '3B', 'Atlanta', 'GA', '30305', 3, 2, 1800.00, 'available', 'Family-sized 3BR with storage.', '{}'),
('250 Magnolia Place Ln', '4A', 'Atlanta', 'GA', '30305', 1, 1, 1150.00, 'available', 'Top floor 1BR, high ceilings.', '{}'),
('250 Magnolia Place Ln', '4B', 'Atlanta', 'GA', '30305', 2, 1, 1450.00, 'available', '2BR penthouse level.', '{}'),
('250 Magnolia Place Ln', '5A', 'Atlanta', 'GA', '30305', 2, 2, 1650.00, 'available', '2BR/2BA, recently updated.', '{}'),
('250 Magnolia Place Ln', '5B', 'Atlanta', 'GA', '30305', 3, 2, 1850.00, 'available', 'Spacious 3BR with laundry room.', '{}'),
('250 Magnolia Place Ln', '6A', 'Atlanta', 'GA', '30305', 1, 1, 1050.00, 'available', 'Affordable 1BR, great location.', '{}'),
('250 Magnolia Place Ln', '6B', 'Atlanta', 'GA', '30305', 2, 1, 1350.00, 'available', '2BR with new flooring.', '{}'),
('250 Magnolia Place Ln', '7A', 'Atlanta', 'GA', '30305', 2, 2, 1550.00, 'available', '2BR/2BA with pool access.', '{}'),
('250 Magnolia Place Ln', '7B', 'Atlanta', 'GA', '30305', 3, 2, 1750.00, 'available', '3BR near playground.', '{}'),
('250 Magnolia Place Ln', '8A', 'Atlanta', 'GA', '30305', 1, 1, 1100.00, 'available', '1BR with bonus nook.', '{}'),
('250 Magnolia Place Ln', '8B', 'Atlanta', 'GA', '30305', 2, 1, 1400.00, 'available', '2BR, pet friendly.', '{}'),
('250 Magnolia Place Ln', '9A', 'Atlanta', 'GA', '30305', 2, 2, 1600.00, 'available', '2BR/2BA with island kitchen.', '{}'),
('250 Magnolia Place Ln', '9B', 'Atlanta', 'GA', '30305', 3, 2, 1800.00, 'available', '3BR, ideal for families.', '{}'),
('250 Magnolia Place Ln', '10A', 'Atlanta', 'GA', '30305', 1, 1, 1050.00, 'available', 'Cozy 1BR, low utility costs.', '{}'),
('250 Magnolia Place Ln', '10B', 'Atlanta', 'GA', '30305', 2, 2, 1500.00, 'available', '2BR/2BA with upgraded fixtures.', '{}'),

-- Cedar Ridge Apartments (Units 1-20)
('500 Cedar Ridge Blvd', 'A1', 'Decatur', 'GA', '30030', 1, 1, 1000.00, 'available', 'Affordable 1BR near transit.', '{}'),
('500 Cedar Ridge Blvd', 'A2', 'Decatur', 'GA', '30030', 1, 1, 1000.00, 'available', '1BR with updated kitchen.', '{}'),
('500 Cedar Ridge Blvd', 'A3', 'Decatur', 'GA', '30030', 2, 1, 1300.00, 'available', '2BR with open living area.', '{}'),
('500 Cedar Ridge Blvd', 'A4', 'Decatur', 'GA', '30030', 2, 1, 1300.00, 'occupied', '2BR, quiet neighborhood.', '{}'),
('500 Cedar Ridge Blvd', 'A5', 'Decatur', 'GA', '30030', 2, 2, 1500.00, 'available', '2BR/2BA with washer/dryer hookups.', '{}'),
('500 Cedar Ridge Blvd', 'B1', 'Decatur', 'GA', '30030', 1, 1, 1050.00, 'available', '1BR with private entrance.', '{}'),
('500 Cedar Ridge Blvd', 'B2', 'Decatur', 'GA', '30030', 2, 1, 1350.00, 'available', '2BR with covered parking.', '{}'),
('500 Cedar Ridge Blvd', 'B3', 'Decatur', 'GA', '30030', 2, 2, 1550.00, 'available', '2BR/2BA end unit.', '{}'),
('500 Cedar Ridge Blvd', 'B4', 'Decatur', 'GA', '30030', 3, 2, 1750.00, 'available', '3BR townhome style.', '{}'),
('500 Cedar Ridge Blvd', 'B5', 'Decatur', 'GA', '30030', 3, 2, 1800.00, 'available', '3BR with fenced yard.', '{}'),
('500 Cedar Ridge Blvd', 'C1', 'Decatur', 'GA', '30030', 1, 1, 950.00, 'available', 'Value 1BR, close to shops.', '{}'),
('500 Cedar Ridge Blvd', 'C2', 'Decatur', 'GA', '30030', 1, 1, 975.00, 'available', '1BR with ceiling fans.', '{}'),
('500 Cedar Ridge Blvd', 'C3', 'Decatur', 'GA', '30030', 2, 1, 1250.00, 'available', '2BR with pantry.', '{}'),
('500 Cedar Ridge Blvd', 'C4', 'Decatur', 'GA', '30030', 2, 2, 1450.00, 'available', '2BR/2BA, move-in ready.', '{}'),
('500 Cedar Ridge Blvd', 'C5', 'Decatur', 'GA', '30030', 3, 2, 1700.00, 'available', '3BR with home office space.', '{}'),
('500 Cedar Ridge Blvd', 'D1', 'Decatur', 'GA', '30030', 1, 1, 950.00, 'available', '1BR garden level.', '{}'),
('500 Cedar Ridge Blvd', 'D2', 'Decatur', 'GA', '30030', 2, 1, 1250.00, 'available', '2BR with new paint.', '{}'),
('500 Cedar Ridge Blvd', 'D3', 'Decatur', 'GA', '30030', 2, 2, 1450.00, 'available', '2BR/2BA with linen closet.', '{}'),
('500 Cedar Ridge Blvd', 'D4', 'Decatur', 'GA', '30030', 3, 2, 1700.00, 'available', 'Corner 3BR, extra windows.', '{}'),
('500 Cedar Ridge Blvd', 'D5', 'Decatur', 'GA', '30030', 3, 2, 1750.00, 'available', 'Premium 3BR with fireplace.', '{}');

-- ============================================================
-- Seed script for auth users (run via Supabase API/dashboard)
-- ============================================================
-- Manager: manager@jlrealty.com / password123
-- Tenant 1: tenant1@example.com / password123
-- Tenant 2: tenant2@example.com / password123
--
-- After creating auth users, insert tenant records:
--
-- INSERT INTO tenants (user_id, full_name, email, phone, property_id)
-- VALUES
--   ('<tenant1_user_id>', 'Alice Johnson', 'tenant1@example.com', '404-555-0101', (SELECT id FROM properties WHERE unit_number = '103' LIMIT 1)),
--   ('<tenant2_user_id>', 'Bob Williams', 'tenant2@example.com', '404-555-0102', (SELECT id FROM properties WHERE unit_number = '107' LIMIT 1));
--
-- INSERT INTO leases (tenant_id, property_id, start_date, end_date, rent_amount)
-- VALUES
--   ((SELECT id FROM tenants WHERE email = 'tenant1@example.com'), (SELECT id FROM properties WHERE unit_number = '103' LIMIT 1), '2025-01-01', '2026-01-01', 1500.00),
--   ((SELECT id FROM tenants WHERE email = 'tenant2@example.com'), (SELECT id FROM properties WHERE unit_number = '107' LIMIT 1), '2025-06-01', '2026-06-01', 1450.00);

-- JL Realty - Real Properties Seed
-- Saratoga (24 units), Henderson Common (33 units), Madison Square (20 units)
-- 77 total units, ~80% occupied, ~20% available

-- ============================================================
-- SARATOGA — 24 units (1BR, 2BR, 3BR)
-- ============================================================

INSERT INTO properties (address, unit_number, city, state, zip, bedrooms, bathrooms, rent_price, status, description, photos) VALUES
-- 1BR units (8 units: 6 occupied, 2 available)
('Saratoga', '101', 'Atlanta', 'GA', '30301', 1, 1, 500.00, 'occupied', 'Cozy 1BR entry-level unit with updated fixtures.', '{}'),
('Saratoga', '102', 'Atlanta', 'GA', '30301', 1, 1, 525.00, 'occupied', 'Bright 1BR with ceiling fan and new paint.', '{}'),
('Saratoga', '103', 'Atlanta', 'GA', '30301', 1, 1, 550.00, 'occupied', '1BR corner unit with extra closet space.', '{}'),
('Saratoga', '104', 'Atlanta', 'GA', '30301', 1, 1, 575.00, 'available', '1BR with window A/C and laminate floors.', '{}'),
('Saratoga', '105', 'Atlanta', 'GA', '30301', 1, 1, 600.00, 'occupied', 'Renovated 1BR with modern kitchen.', '{}'),
('Saratoga', '106', 'Atlanta', 'GA', '30301', 1, 1, 650.00, 'occupied', '1BR upper level with tree-line view.', '{}'),
('Saratoga', '107', 'Atlanta', 'GA', '30301', 1, 1, 675.00, 'occupied', 'Updated 1BR with new appliances.', '{}'),
('Saratoga', '108', 'Atlanta', 'GA', '30301', 1, 1, 700.00, 'available', 'Premium 1BR end unit, recently renovated.', '{}'),
-- 2BR units (8 units: 7 occupied, 1 available)
('Saratoga', '201', 'Atlanta', 'GA', '30301', 2, 1, 700.00, 'occupied', 'Spacious 2BR with open living area.', '{}'),
('Saratoga', '202', 'Atlanta', 'GA', '30301', 2, 1, 725.00, 'occupied', '2BR with breakfast nook and pantry.', '{}'),
('Saratoga', '203', 'Atlanta', 'GA', '30301', 2, 1, 750.00, 'occupied', '2BR ground floor with patio access.', '{}'),
('Saratoga', '204', 'Atlanta', 'GA', '30301', 2, 1, 775.00, 'occupied', '2BR with new carpet and blinds.', '{}'),
('Saratoga', '205', 'Atlanta', 'GA', '30301', 2, 1, 800.00, 'available', '2BR corner unit with extra windows.', '{}'),
('Saratoga', '206', 'Atlanta', 'GA', '30301', 2, 1, 800.00, 'occupied', '2BR with updated bathroom vanity.', '{}'),
('Saratoga', '207', 'Atlanta', 'GA', '30301', 2, 2, 825.00, 'occupied', '2BR/2BA with double sinks.', '{}'),
('Saratoga', '208', 'Atlanta', 'GA', '30301', 2, 2, 850.00, 'occupied', 'Premium 2BR/2BA with in-unit laundry hookup.', '{}'),
-- 3BR units (8 units: 6 occupied, 2 available)
('Saratoga', '301', 'Atlanta', 'GA', '30301', 3, 2, 850.00, 'occupied', 'Family-sized 3BR with large kitchen.', '{}'),
('Saratoga', '302', 'Atlanta', 'GA', '30301', 3, 2, 875.00, 'occupied', '3BR with walk-in closet in primary.', '{}'),
('Saratoga', '303', 'Atlanta', 'GA', '30301', 3, 2, 900.00, 'available', '3BR end unit with storage room.', '{}'),
('Saratoga', '304', 'Atlanta', 'GA', '30301', 3, 2, 925.00, 'occupied', '3BR with fresh paint and new flooring.', '{}'),
('Saratoga', '305', 'Atlanta', 'GA', '30301', 3, 2, 950.00, 'occupied', '3BR upper level with skyline view.', '{}'),
('Saratoga', '306', 'Atlanta', 'GA', '30301', 3, 2, 950.00, 'occupied', '3BR with fenced patio area.', '{}'),
('Saratoga', '307', 'Atlanta', 'GA', '30301', 3, 2, 975.00, 'available', '3BR recently updated with granite counters.', '{}'),
('Saratoga', '308', 'Atlanta', 'GA', '30301', 3, 2, 1000.00, 'occupied', 'Premium 3BR corner unit, fully renovated.', '{}'),

-- ============================================================
-- HENDERSON COMMON — 33 units (2BR, 3BR, 4BR)
-- ============================================================

-- 2BR units (11 units: 9 occupied, 2 available)
('Henderson Common', '101', 'Atlanta', 'GA', '30310', 2, 1, 600.00, 'occupied', 'Affordable 2BR near community center.', '{}'),
('Henderson Common', '102', 'Atlanta', 'GA', '30310', 2, 1, 625.00, 'occupied', '2BR with updated kitchen cabinets.', '{}'),
('Henderson Common', '103', 'Atlanta', 'GA', '30310', 2, 1, 650.00, 'occupied', '2BR ground level with covered entry.', '{}'),
('Henderson Common', '104', 'Atlanta', 'GA', '30310', 2, 1, 675.00, 'available', '2BR with new vinyl plank flooring.', '{}'),
('Henderson Common', '105', 'Atlanta', 'GA', '30310', 2, 1, 700.00, 'occupied', '2BR corner unit with cross breeze.', '{}'),
('Henderson Common', '106', 'Atlanta', 'GA', '30310', 2, 2, 725.00, 'occupied', '2BR/2BA with linen closet.', '{}'),
('Henderson Common', '107', 'Atlanta', 'GA', '30310', 2, 2, 725.00, 'occupied', '2BR/2BA near playground.', '{}'),
('Henderson Common', '108', 'Atlanta', 'GA', '30310', 2, 2, 750.00, 'occupied', '2BR/2BA with washer/dryer hookups.', '{}'),
('Henderson Common', '109', 'Atlanta', 'GA', '30310', 2, 2, 775.00, 'occupied', '2BR/2BA upper level with balcony.', '{}'),
('Henderson Common', '110', 'Atlanta', 'GA', '30310', 2, 2, 800.00, 'available', '2BR/2BA end unit, move-in ready.', '{}'),
('Henderson Common', '111', 'Atlanta', 'GA', '30310', 2, 2, 800.00, 'occupied', 'Premium 2BR/2BA with ceiling fans throughout.', '{}'),
-- 3BR units (11 units: 9 occupied, 2 available)
('Henderson Common', '201', 'Atlanta', 'GA', '30310', 3, 2, 800.00, 'occupied', '3BR townhome style with private entrance.', '{}'),
('Henderson Common', '202', 'Atlanta', 'GA', '30310', 3, 2, 825.00, 'occupied', '3BR with breakfast bar and pantry.', '{}'),
('Henderson Common', '203', 'Atlanta', 'GA', '30310', 3, 2, 850.00, 'occupied', '3BR with large living room.', '{}'),
('Henderson Common', '204', 'Atlanta', 'GA', '30310', 3, 2, 875.00, 'available', '3BR with new HVAC system.', '{}'),
('Henderson Common', '205', 'Atlanta', 'GA', '30310', 3, 2, 900.00, 'occupied', '3BR corner unit with yard access.', '{}'),
('Henderson Common', '206', 'Atlanta', 'GA', '30310', 3, 2, 900.00, 'occupied', '3BR near laundry facility.', '{}'),
('Henderson Common', '207', 'Atlanta', 'GA', '30310', 3, 2, 925.00, 'occupied', '3BR with updated light fixtures.', '{}'),
('Henderson Common', '208', 'Atlanta', 'GA', '30310', 3, 2, 950.00, 'occupied', '3BR with extra hall closet.', '{}'),
('Henderson Common', '209', 'Atlanta', 'GA', '30310', 3, 2, 975.00, 'available', '3BR upper level with vaulted ceiling.', '{}'),
('Henderson Common', '210', 'Atlanta', 'GA', '30310', 3, 2, 975.00, 'occupied', '3BR with garden tub in primary bath.', '{}'),
('Henderson Common', '211', 'Atlanta', 'GA', '30310', 3, 2, 1000.00, 'occupied', 'Premium 3BR end unit, fully renovated.', '{}'),
-- 4BR units (11 units: 8 occupied, 3 available)
('Henderson Common', '301', 'Atlanta', 'GA', '30310', 4, 2, 1000.00, 'occupied', 'Large 4BR with open floor plan.', '{}'),
('Henderson Common', '302', 'Atlanta', 'GA', '30310', 4, 2, 1025.00, 'occupied', '4BR with separate dining room.', '{}'),
('Henderson Common', '303', 'Atlanta', 'GA', '30310', 4, 2, 1050.00, 'occupied', '4BR corner unit with front and back entry.', '{}'),
('Henderson Common', '304', 'Atlanta', 'GA', '30310', 4, 2, 1050.00, 'available', '4BR with new carpet and fresh paint.', '{}'),
('Henderson Common', '305', 'Atlanta', 'GA', '30310', 4, 2, 1075.00, 'occupied', '4BR with walk-in closets in all bedrooms.', '{}'),
('Henderson Common', '306', 'Atlanta', 'GA', '30310', 4, 3, 1100.00, 'occupied', '4BR/3BA with double vanity in primary.', '{}'),
('Henderson Common', '307', 'Atlanta', 'GA', '30310', 4, 3, 1100.00, 'available', '4BR/3BA near community park.', '{}'),
('Henderson Common', '308', 'Atlanta', 'GA', '30310', 4, 3, 1125.00, 'occupied', '4BR/3BA townhome with garage access.', '{}'),
('Henderson Common', '309', 'Atlanta', 'GA', '30310', 4, 3, 1150.00, 'occupied', '4BR/3BA with laundry room on upper level.', '{}'),
('Henderson Common', '310', 'Atlanta', 'GA', '30310', 4, 3, 1175.00, 'available', '4BR/3BA end unit with backyard.', '{}'),
('Henderson Common', '311', 'Atlanta', 'GA', '30310', 4, 3, 1200.00, 'occupied', 'Premium 4BR/3BA, largest unit in community.', '{}'),

-- ============================================================
-- MADISON SQUARE — 20 units (1BR, 2BR, 3BR)
-- ============================================================

-- 1BR units (6 units: 5 occupied, 1 available)
('Madison Square', '101', 'Atlanta', 'GA', '30308', 1, 1, 800.00, 'occupied', 'Modern 1BR in boutique community.', '{}'),
('Madison Square', '102', 'Atlanta', 'GA', '30308', 1, 1, 825.00, 'occupied', '1BR with quartz countertops.', '{}'),
('Madison Square', '103', 'Atlanta', 'GA', '30308', 1, 1, 850.00, 'occupied', '1BR with stainless steel appliances.', '{}'),
('Madison Square', '104', 'Atlanta', 'GA', '30308', 1, 1, 875.00, 'available', '1BR with oversized windows and city view.', '{}'),
('Madison Square', '105', 'Atlanta', 'GA', '30308', 1, 1, 925.00, 'occupied', '1BR corner unit with walk-in closet.', '{}'),
('Madison Square', '106', 'Atlanta', 'GA', '30308', 1, 1, 950.00, 'occupied', 'Premium 1BR with balcony.', '{}'),
-- 2BR units (8 units: 6 occupied, 2 available)
('Madison Square', '201', 'Atlanta', 'GA', '30308', 2, 2, 950.00, 'occupied', 'Open-concept 2BR/2BA with island kitchen.', '{}'),
('Madison Square', '202', 'Atlanta', 'GA', '30308', 2, 2, 975.00, 'occupied', '2BR/2BA with in-unit washer/dryer.', '{}'),
('Madison Square', '203', 'Atlanta', 'GA', '30308', 2, 2, 1000.00, 'occupied', '2BR/2BA with hardwood floors throughout.', '{}'),
('Madison Square', '204', 'Atlanta', 'GA', '30308', 2, 2, 1000.00, 'available', '2BR/2BA end unit with extra storage.', '{}'),
('Madison Square', '205', 'Atlanta', 'GA', '30308', 2, 2, 1025.00, 'occupied', '2BR/2BA with double vanity in primary bath.', '{}'),
('Madison Square', '206', 'Atlanta', 'GA', '30308', 2, 2, 1050.00, 'occupied', '2BR/2BA upper level with skyline view.', '{}'),
('Madison Square', '207', 'Atlanta', 'GA', '30308', 2, 2, 1075.00, 'available', '2BR/2BA with smart thermostat and USB outlets.', '{}'),
('Madison Square', '208', 'Atlanta', 'GA', '30308', 2, 2, 1100.00, 'occupied', 'Premium 2BR/2BA with breakfast nook.', '{}'),
-- 3BR units (6 units: 5 occupied, 1 available)
('Madison Square', '301', 'Atlanta', 'GA', '30308', 3, 2, 1100.00, 'occupied', 'Spacious 3BR with open living and dining.', '{}'),
('Madison Square', '302', 'Atlanta', 'GA', '30308', 3, 2, 1150.00, 'occupied', '3BR with walk-in closets in all rooms.', '{}'),
('Madison Square', '303', 'Atlanta', 'GA', '30308', 3, 2, 1200.00, 'occupied', '3BR corner unit with wraparound windows.', '{}'),
('Madison Square', '304', 'Atlanta', 'GA', '30308', 3, 2, 1200.00, 'available', '3BR with brand-new kitchen renovation.', '{}'),
('Madison Square', '305', 'Atlanta', 'GA', '30308', 3, 2, 1250.00, 'occupied', '3BR with private terrace.', '{}'),
('Madison Square', '306', 'Atlanta', 'GA', '30308', 3, 2, 1300.00, 'occupied', 'Premium 3BR penthouse-level unit.', '{}');
