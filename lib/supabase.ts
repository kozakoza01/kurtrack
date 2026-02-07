import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types
export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          primary_currency: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['user_profiles']['Insert']>;
      };
      currency_alarms: {
        Row: {
          id: string;
          user_id: string;
          currency: string;
          target_rate: number;
          direction: 'rises' | 'falls';
          is_active: boolean;
          created_at: string;
          triggered_at: string | null;
        };
        Insert: Omit<Database['public']['Tables']['currency_alarms']['Row'], 'id' | 'created_at' | 'triggered_at'>;
        Update: Partial<Database['public']['Tables']['currency_alarms']['Insert']>;
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          theme: 'light' | 'dark' | 'system';
          language: string;
          push_notifications: boolean;
          sound_alerts: boolean;
          biometric_enabled: boolean;
          update_frequency: number;
          favorite_currencies: string[];
          watchlist_order: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_preferences']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['user_preferences']['Insert']>;
      };
      calculation_history: {
        Row: {
          id: string;
          user_id: string;
          from_currency: string;
          to_currency: string;
          from_amount: number;
          to_amount: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['calculation_history']['Row'], 'id' | 'created_at'>;
        Update: never;
      };
    };
  };
}
