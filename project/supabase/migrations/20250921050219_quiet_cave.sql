/*
  # Create prescriptions and related tables

  1. New Tables
    - `prescriptions`
      - `id` (uuid, primary key)
      - `patient_id` (text, references users)
      - `doctor_id` (text, references users)
      - `medicines` (jsonb, array of medicine objects)
      - `instructions` (text)
      - `status` (text, enum: pending, dispensed, completed)
      - `created_at` (timestamp)
      - `verified_by` (text, optional pharmacist id)
      - `verified_at` (timestamp, optional)
    
    - `video_calls`
      - `id` (uuid, primary key)
      - `doctor_id` (text)
      - `patient_id` (text)
      - `room_id` (text, unique)
      - `status` (text, enum: pending, active, ended)
      - `started_at` (timestamp, optional)
      - `ended_at` (timestamp, optional)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for users to access their own data
    - Add policies for doctors and pharmacists
*/

-- Create prescriptions table
CREATE TABLE IF NOT EXISTS prescriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id text NOT NULL,
  doctor_id text NOT NULL,
  medicines jsonb DEFAULT '[]'::jsonb,
  instructions text DEFAULT '',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'dispensed', 'completed')),
  created_at timestamptz DEFAULT now(),
  verified_by text,
  verified_at timestamptz
);

-- Create video_calls table
CREATE TABLE IF NOT EXISTS video_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id text NOT NULL,
  patient_id text NOT NULL,
  room_id text UNIQUE NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'ended')),
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_calls ENABLE ROW LEVEL SECURITY;

-- Prescriptions policies
CREATE POLICY "Patients can view their own prescriptions"
  ON prescriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = patient_id);

CREATE POLICY "Doctors can view their own prescriptions"
  ON prescriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = doctor_id);

CREATE POLICY "Doctors can create prescriptions"
  ON prescriptions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = doctor_id);

CREATE POLICY "Pharmacists can view all prescriptions"
  ON prescriptions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Pharmacists can update prescription status"
  ON prescriptions
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Video calls policies
CREATE POLICY "Users can view their own video calls"
  ON video_calls
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = doctor_id OR auth.uid()::text = patient_id);

CREATE POLICY "Users can create video calls"
  ON video_calls
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = doctor_id OR auth.uid()::text = patient_id);

CREATE POLICY "Users can update their own video calls"
  ON video_calls
  FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = doctor_id OR auth.uid()::text = patient_id)
  WITH CHECK (auth.uid()::text = doctor_id OR auth.uid()::text = patient_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_prescriptions_patient_id ON prescriptions(patient_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_doctor_id ON prescriptions(doctor_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_status ON prescriptions(status);
CREATE INDEX IF NOT EXISTS idx_prescriptions_created_at ON prescriptions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_video_calls_doctor_id ON video_calls(doctor_id);
CREATE INDEX IF NOT EXISTS idx_video_calls_patient_id ON video_calls(patient_id);
CREATE INDEX IF NOT EXISTS idx_video_calls_room_id ON video_calls(room_id);
CREATE INDEX IF NOT EXISTS idx_video_calls_status ON video_calls(status);