/*
  # Complete Backend Schema for Meditech Healthcare Application

  This migration adds all the necessary tables for the backend API to function properly.

  New Tables:
    - `medicines`: Medicine inventory management
    - `medicine_purchases`: Patient medicine purchase history
    - `appointments`: Doctor-patient appointment scheduling
    - `inventory_movements`: Track stock changes
    - `users`: Extended user profiles (if not exists)

  Extensions:
    - Add missing columns to existing tables
    - Add proper indexes for performance
    - Add RLS policies for security
*/

-- Create medicines table for inventory management
CREATE TABLE IF NOT EXISTS medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  price decimal(10,2) NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  reorder_level integer NOT NULL DEFAULT 10,
  description text,
  manufacturer text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create medicine purchases table
CREATE TABLE IF NOT EXISTS medicine_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id text NOT NULL,
  medicine_id uuid REFERENCES medicines(id) ON DELETE CASCADE,
  quantity integer NOT NULL,
  total_amount decimal(10,2) NOT NULL,
  prescription_id uuid,
  status text DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'cancelled')),
  purchased_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id text NOT NULL,
  doctor_id text NOT NULL,
  scheduled_time timestamptz NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  symptoms text,
  consultation_type text DEFAULT 'video' CHECK (consultation_type IN ('video', 'voice', 'chat')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create inventory movements table for tracking stock changes
CREATE TABLE IF NOT EXISTS inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id uuid REFERENCES medicines(id) ON DELETE CASCADE,
  operation text NOT NULL CHECK (operation IN ('add', 'subtract', 'set')),
  quantity integer NOT NULL,
  previous_stock integer NOT NULL,
  new_stock integer NOT NULL,
  reason text,
  performed_by text,
  created_at timestamptz DEFAULT now()
);

-- Add missing columns to existing tables if they don't exist
DO $$
BEGIN
  -- Add columns to prescriptions table if they don't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'prescriptions' AND column_name = 'pharmacist_notes') THEN
    ALTER TABLE prescriptions ADD COLUMN pharmacist_notes text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'prescriptions' AND column_name = 'updated_at') THEN
    ALTER TABLE prescriptions ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;

  -- Add columns to users table if they don't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'specialization') THEN
    ALTER TABLE users ADD COLUMN specialization text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'medical_history') THEN
    ALTER TABLE users ADD COLUMN medical_history text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'allergies') THEN
    ALTER TABLE users ADD COLUMN allergies text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'current_medications') THEN
    ALTER TABLE users ADD COLUMN current_medications text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'emergency_contact') THEN
    ALTER TABLE users ADD COLUMN emergency_contact jsonb;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'verified') THEN
    ALTER TABLE users ADD COLUMN verified boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'verified_at') THEN
    ALTER TABLE users ADD COLUMN verified_at timestamptz;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'verified_by') THEN
    ALTER TABLE users ADD COLUMN verified_by text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'profile_image') THEN
    ALTER TABLE users ADD COLUMN profile_image text;
  END IF;
END $$;

-- Insert sample medicines data
INSERT INTO medicines (name, category, price, stock, reorder_level, description, manufacturer) VALUES
('Paracetamol 500mg', 'Analgesic', 25.00, 150, 20, 'Pain relief and fever reducer', 'PharmaCorp'),
('Amoxicillin 250mg', 'Antibiotic', 45.00, 75, 15, 'Broad-spectrum antibiotic', 'MedLife'),
('Vitamin D3 1000IU', 'Supplement', 180.00, 200, 30, 'Vitamin D supplement', 'HealthPlus'),
('Omeprazole 20mg', 'Antacid', 65.00, 90, 25, 'Proton pump inhibitor', 'GastroMed'),
('Aspirin 75mg', 'Antiplatelet', 35.00, 120, 20, 'Blood thinner for heart health', 'CardioMed'),
('Cetirizine 10mg', 'Antihistamine', 28.00, 85, 15, 'Allergy relief medication', 'AllergyFree'),
('Metformin 500mg', 'Antidiabetic', 55.00, 60, 20, 'Diabetes management', 'DiabCare'),
('Ibuprofen 400mg', 'NSAID', 40.00, 110, 25, 'Anti-inflammatory pain relief', 'PainRelief'),
('Azithromycin 500mg', 'Antibiotic', 85.00, 45, 10, 'Macrolide antibiotic', 'InfectMed'),
('Calcium 500mg', 'Supplement', 120.00, 95, 20, 'Calcium supplement', 'BoneHealth')
ON CONFLICT DO NOTHING;

-- Enable RLS on new tables
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicine_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;

-- Create policies for medicines table
CREATE POLICY "Medicines are viewable by all authenticated users"
  ON medicines
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only pharmacists can modify medicines"
  ON medicines
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()::text
      AND users.role = 'pharmacist'
    )
  );

-- Create policies for medicine_purchases table
CREATE POLICY "Patients can view their own purchases"
  ON medicine_purchases
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = patient_id);

CREATE POLICY "Patients can create their own purchases"
  ON medicine_purchases
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = patient_id);

-- Create policies for appointments table
CREATE POLICY "Users can view their own appointments"
  ON appointments
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = patient_id OR auth.uid()::text = doctor_id);

CREATE POLICY "Patients can create appointments"
  ON appointments
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = patient_id);

CREATE POLICY "Doctors can update their appointments"
  ON appointments
  FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = doctor_id)
  WITH CHECK (auth.uid()::text = doctor_id);

-- Create policies for inventory_movements table
CREATE POLICY "Pharmacists can view inventory movements"
  ON inventory_movements
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()::text
      AND users.role = 'pharmacist'
    )
  );

CREATE POLICY "Pharmacists can create inventory movements"
  ON inventory_movements
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()::text
      AND users.role = 'pharmacist'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_medicines_category ON medicines(category);
CREATE INDEX IF NOT EXISTS idx_medicines_stock ON medicines(stock);
CREATE INDEX IF NOT EXISTS idx_medicines_name ON medicines(name);

CREATE INDEX IF NOT EXISTS idx_medicine_purchases_patient_id ON medicine_purchases(patient_id);
CREATE INDEX IF NOT EXISTS idx_medicine_purchases_medicine_id ON medicine_purchases(medicine_id);
CREATE INDEX IF NOT EXISTS idx_medicine_purchases_purchased_at ON medicine_purchases(purchased_at DESC);

CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_scheduled_time ON appointments(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);

CREATE INDEX IF NOT EXISTS idx_inventory_movements_medicine_id ON inventory_movements(medicine_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_created_at ON inventory_movements(created_at DESC);

-- Add foreign key relationships for existing tables
DO $$
BEGIN
  -- Add foreign key for prescriptions table if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'prescriptions_patient_id_fkey'
  ) THEN
    ALTER TABLE prescriptions
    ADD CONSTRAINT prescriptions_patient_id_fkey
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'prescriptions_doctor_id_fkey'
  ) THEN
    ALTER TABLE prescriptions
    ADD CONSTRAINT prescriptions_doctor_id_fkey
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;

  -- Add foreign key for video_calls table if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'video_calls_patient_id_fkey'
  ) THEN
    ALTER TABLE video_calls
    ADD CONSTRAINT video_calls_patient_id_fkey
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'video_calls_doctor_id_fkey'
  ) THEN
    ALTER TABLE video_calls
    ADD CONSTRAINT video_calls_doctor_id_fkey
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;
END $$;
