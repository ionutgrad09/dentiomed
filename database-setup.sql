-- DentioMed Database Setup Script
-- Rulează acest script în Supabase SQL Editor

-- Tabel pentru programări
CREATE TABLE IF NOT EXISTS appointments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  reason TEXT NOT NULL,
  appointment_date TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel pentru mesaje de contact
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel pentru programul de lucru
CREATE TABLE IF NOT EXISTS working_hours (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL DEFAULT '09:00',
  end_time TIME NOT NULL DEFAULT '18:00',
  is_closed BOOLEAN DEFAULT FALSE
);

-- Populare program implicit (Luni-Vineri: 9-18, Sâmbătă-Duminică: închis)
INSERT INTO working_hours (day_of_week, start_time, end_time, is_closed) VALUES
  (0, '09:00', '18:00', true),  -- Duminică - închis
  (1, '09:00', '18:00', false), -- Luni
  (2, '09:00', '18:00', false), -- Marți
  (3, '09:00', '18:00', false), -- Miercuri
  (4, '09:00', '18:00', false), -- Joi
  (5, '09:00', '18:00', false), -- Vineri
  (6, '09:00', '14:00', true);  -- Sâmbătă - închis

-- Tabel pentru galeria de imagini
CREATE TABLE IF NOT EXISTS gallery_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL,
  title TEXT,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Imagini exemple (folosind imagini gratuite de pe Unsplash)
INSERT INTO gallery_images (url, title, order_index) VALUES
  ('https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1200', 'Cabinet modern', 1),
  ('https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=1200', 'Echipamente de ultimă generație', 2),
  ('https://images.unsplash.com/photo-1629909615184-74f495363b67?w=1200', 'Sala de așteptare confortabilă', 3),
  ('https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=1200', 'Echipa profesionistă', 4);

-- Tabel pentru mesaje globale (banner)
CREATE TABLE IF NOT EXISTS global_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  message TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexuri pentru performanță
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_gallery_order ON gallery_images(order_index);
CREATE INDEX IF NOT EXISTS idx_working_hours_day ON working_hours(day_of_week);

-- Row Level Security (RLS)
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE working_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE global_messages ENABLE ROW LEVEL SECURITY;

-- Politici RLS pentru citire publică
DROP POLICY IF EXISTS "Public can view working hours" ON working_hours;
CREATE POLICY "Public can view working hours" ON working_hours FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view gallery images" ON gallery_images;
CREATE POLICY "Public can view gallery images" ON gallery_images FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view active messages" ON global_messages;
CREATE POLICY "Public can view active messages" ON global_messages FOR SELECT USING (is_active = true);

-- Politici pentru programări
DROP POLICY IF EXISTS "Anyone can create appointments" ON appointments;
CREATE POLICY "Anyone can create appointments" ON appointments FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view all appointments" ON appointments;
CREATE POLICY "Authenticated users can view all appointments" ON appointments FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete appointments" ON appointments;
CREATE POLICY "Authenticated users can delete appointments" ON appointments FOR DELETE USING (auth.role() = 'authenticated');

-- Politici pentru mesaje de contact
DROP POLICY IF EXISTS "Anyone can create contact messages" ON contact_messages;
CREATE POLICY "Anyone can create contact messages" ON contact_messages FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view contact messages" ON contact_messages;
CREATE POLICY "Authenticated users can view contact messages" ON contact_messages FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update contact messages" ON contact_messages;
CREATE POLICY "Authenticated users can update contact messages" ON contact_messages FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete contact messages" ON contact_messages;
CREATE POLICY "Authenticated users can delete contact messages" ON contact_messages FOR DELETE USING (auth.role() = 'authenticated');

-- Politici pentru admin (working_hours, gallery_images, global_messages)
DROP POLICY IF EXISTS "Authenticated users can manage working hours" ON working_hours;
CREATE POLICY "Authenticated users can manage working hours" ON working_hours FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can manage gallery" ON gallery_images;
CREATE POLICY "Authenticated users can manage gallery" ON gallery_images FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can manage messages" ON global_messages;
CREATE POLICY "Authenticated users can manage messages" ON global_messages FOR ALL USING (auth.role() = 'authenticated');
