export interface User {
  id: string;
  email: string;
  role: 'patient' | 'doctor' | 'health_worker' | 'pharmacist';
  name: string;
  phone?: string;
  language: 'en' | 'hi' | 'ta' | 'ml' | 'pa';
  created_at: string;
  profile_image?: string;
  verified: boolean;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  scheduled_time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  symptoms?: string;
  prescription?: string;
  notes?: string;
  consultation_type: 'video' | 'voice' | 'chat';
}

export interface VoiceCommand {
  command: string;
  action: () => void;
  languages: string[];
}

export interface LanguageOption {
  code: 'en' | 'hi' | 'ta' | 'ml' | 'pa';
  name: string;
  nativeName: string;
  flag: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  language?: string;
}

export interface IVRCall {
  id: string;
  phoneNumber: string;
  purpose: 'appointment' | 'prescription' | 'reminder' | 'emergency';
  status: 'initiated' | 'in_progress' | 'completed' | 'failed';
  language: string;
  transcript?: string;
  steps: IVRStep[];
  currentStep: number;
}

export interface IVRStep {
  id: string;
  message: string;
  options: IVROption[];
  input?: string;
  completed: boolean;
}

export interface IVROption {
  key: string;
  label: string;
  action: string;
}

export interface Prescription {
  id: string;
  patient_id: string;
  doctor_id: string;
  medicines: Medicine[];
  instructions: string;
  created_at: string;
  status: 'pending' | 'dispensed' | 'completed';
}

export interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}