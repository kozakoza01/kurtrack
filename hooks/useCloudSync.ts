import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@fastshot/auth';
import { supabase } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  push_notifications: boolean;
  sound_alerts: boolean;
  biometric_enabled: boolean;
  update_frequency: number;
  favorite_currencies: string[];
  watchlist_order: string[];
}

export function useCloudSync() {
  const { user, isAuthenticated } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load preferences from cloud or local storage
  const loadPreferences = useCallback(async () => {
    if (!isAuthenticated || !user) {
      // Load from local storage
      const localPrefs = await AsyncStorage.getItem('preferences');
      if (localPrefs) {
        setPreferences(JSON.parse(localPrefs));
      }
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        const prefs: UserPreferences = {
          theme: data.theme,
          language: data.language,
          push_notifications: data.push_notifications,
          sound_alerts: data.sound_alerts,
          biometric_enabled: data.biometric_enabled,
          update_frequency: data.update_frequency,
          favorite_currencies: data.favorite_currencies,
          watchlist_order: data.watchlist_order,
        };
        setPreferences(prefs);
        // Also save to local storage
        await AsyncStorage.setItem('preferences', JSON.stringify(prefs));
      } else {
        // Create default preferences
        const defaultPrefs: UserPreferences = {
          theme: 'system',
          language: 'en',
          push_notifications: true,
          sound_alerts: true,
          biometric_enabled: false,
          update_frequency: 15,
          favorite_currencies: ['EUR', 'USD', 'GBP'],
          watchlist_order: ['EUR', 'USD', 'GBP'],
        };

        await supabase.from('user_preferences').insert({
          user_id: user.id,
          ...defaultPrefs,
        });

        setPreferences(defaultPrefs);
        await AsyncStorage.setItem('preferences', JSON.stringify(defaultPrefs));
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, isAuthenticated]);

  // Save preferences to cloud
  const savePreferences = useCallback(
    async (newPrefs: Partial<UserPreferences>) => {
      const updated = { ...preferences, ...newPrefs } as UserPreferences;
      setPreferences(updated);

      // Save to local storage immediately
      await AsyncStorage.setItem('preferences', JSON.stringify(updated));

      if (!isAuthenticated || !user) {
        return;
      }

      try {
        await supabase
          .from('user_preferences')
          .update(newPrefs)
          .eq('user_id', user.id);
      } catch (error) {
        console.error('Error saving preferences:', error);
      }
    },
    [user, isAuthenticated, preferences]
  );

  // Sync calculation history
  const syncCalculationHistory = useCallback(
    async (calculation: {
      from_currency: string;
      to_currency: string;
      from_amount: number;
      to_amount: number;
    }) => {
      if (!isAuthenticated || !user) {
        // Save to local storage only
        const stored = await AsyncStorage.getItem('recentCalculations');
        const history = stored ? JSON.parse(stored) : [];
        history.unshift({ ...calculation, timestamp: new Date() });
        await AsyncStorage.setItem(
          'recentCalculations',
          JSON.stringify(history.slice(0, 10))
        );
        return;
      }

      try {
        await supabase.from('calculation_history').insert({
          user_id: user.id,
          ...calculation,
        });
      } catch (error) {
        console.error('Error syncing calculation:', error);
      }
    },
    [user, isAuthenticated]
  );

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  return {
    preferences,
    savePreferences,
    syncCalculationHistory,
    isLoading,
    reload: loadPreferences,
  };
}
