import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types
export interface Appointment {
  id: string;
  name: string;
  email: string;
  phone: string;
  reason: string;
  appointment_date: string;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  created_at: string;
}

export interface WorkingHours {
  id: string;
  day_of_week: number; // 0-6 (0 = Sunday)
  start_time: string;
  end_time: string;
  is_closed: boolean;
}

export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  order_index: number;
  created_at: string;
}

export interface GlobalMessage {
  id: string;
  message: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  created_at: string;
}
