import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@fastshot/auth';
import { supabase } from '@/lib/supabase';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Currency } from '@/types';
import i18n from '@/contexts/i18n';
import { LinearGradient } from 'expo-linear-gradient';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface CurrencyAlarm {
  id: string;
  currency: Currency;
  targetRate: number;
  direction: 'rises' | 'falls';
  isActive: boolean;
  createdAt: Date;
}

export default function AlarmsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [targetRate, setTargetRate] = useState('35.00');
  const [direction, setDirection] = useState<'rises' | 'falls'>('falls');
  const [alarms, setAlarms] = useState<CurrencyAlarm[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);

  const loadAlarms = useCallback(async () => {
    setIsLoading(true);
    try {
      if (!isAuthenticated || !user) {
        // Load from local storage
        const stored = await AsyncStorage.getItem('alarms');
        if (stored) {
          setAlarms(JSON.parse(stored));
        }
      } else {
        // Load from cloud
        const { data, error } = await supabase
          .from('currency_alarms')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const cloudAlarms: CurrencyAlarm[] = (data || []).map((item) => ({
          id: item.id,
          currency: item.currency as Currency,
          targetRate: parseFloat(item.target_rate.toString()),
          direction: item.direction as 'rises' | 'falls',
          isActive: item.is_active,
          createdAt: new Date(item.created_at),
        }));

        setAlarms(cloudAlarms);
        // Sync to local storage
        await AsyncStorage.setItem('alarms', JSON.stringify(cloudAlarms));
      }
    } catch (error) {
      console.error('Error loading alarms:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, isAuthenticated]);

  useEffect(() => {
    const init = async () => {
      await loadAlarms();
      await requestNotificationPermissions();
    };
    init();
  }, [loadAlarms]);
     

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('error'), t('notificationPermissionRequired'));
    }
  };

  const handleSetAlarm = async () => {
    if (!targetRate || parseFloat(targetRate) <= 0) {
      Alert.alert(t('error'), t('enterValidRate'));
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      if (!isAuthenticated || !user) {
        // Save locally
        const newAlarm: CurrencyAlarm = {
          id: Date.now().toString(),
          currency,
          targetRate: parseFloat(targetRate),
          direction,
          isActive: true,
          createdAt: new Date(),
        };

        const updatedAlarms = [newAlarm, ...alarms];
        setAlarms(updatedAlarms);
        await AsyncStorage.setItem('alarms', JSON.stringify(updatedAlarms));
      } else {
        // Save to cloud
        const { data, error } = await supabase
          .from('currency_alarms')
          .insert({
            user_id: user.id,
            currency,
            target_rate: parseFloat(targetRate),
            direction,
            is_active: true,
          })
          .select()
          .single();

        if (error) throw error;

        const newAlarm: CurrencyAlarm = {
          id: data.id,
          currency: data.currency as Currency,
          targetRate: parseFloat(data.target_rate.toString()),
          direction: data.direction as 'rises' | 'falls',
          isActive: data.is_active,
          createdAt: new Date(data.created_at),
        };

        setAlarms([newAlarm, ...alarms]);
      }

      // Show success animation
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);

      // Demo notification
      const directionText = direction === 'falls' ? t('rateFell') : t('rateRose');
      await Notifications.scheduleNotificationAsync({
        content: {
          title: t('alarmNotifTitle'),
          body: `${currency} ${targetRate} TL${i18n.language === 'tr' ? "'ye" : ' to TL'} ${directionText}! ${t('buyNow')}`,
        },
        trigger: null,
      });

      setTargetRate('35.00');
    } catch (error) {
      console.error('Error creating alarm:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        t('error'),
        'Unable to create alarm. Please check your connection and try again.',
        [{ text: t('ok'), style: 'default' }]
      );
    }
  };

  const handleToggleAlarm = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const alarm = alarms.find((a) => a.id === id);
      if (!alarm) return;

      if (!isAuthenticated || !user) {
        const updatedAlarms = alarms.map((a) =>
          a.id === id ? { ...a, isActive: !a.isActive } : a
        );
        setAlarms(updatedAlarms);
        await AsyncStorage.setItem('alarms', JSON.stringify(updatedAlarms));
      } else {
        await supabase
          .from('currency_alarms')
          .update({ is_active: !alarm.isActive })
          .eq('id', id);

        setAlarms(
          alarms.map((a) => (a.id === id ? { ...a, isActive: !a.isActive } : a))
        );
      }
    } catch (error) {
      console.error('Error toggling alarm:', error);
    }
  };

  const handleDeleteAlarm = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(t('delete'), t('confirmDeleteAlarm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            if (isAuthenticated && user) {
              await supabase.from('currency_alarms').delete().eq('id', id);
            }

            const updatedAlarms = alarms.filter((a) => a.id !== id);
            setAlarms(updatedAlarms);
            await AsyncStorage.setItem('alarms', JSON.stringify(updatedAlarms));
          } catch (error) {
            console.error('Error deleting alarm:', error);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('alarmsTitle')}</Text>
        {isAuthenticated && (
          <View style={styles.syncBadge}>
            <Ionicons name="cloud-done" size={16} color={colors.primary} />
            <Text style={[styles.syncText, { color: colors.primary }]}>Synced</Text>
          </View>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Alarm Form */}
        <View style={[styles.formCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('setCurrency')}
          </Text>

          <View style={[styles.pickerContainer, { backgroundColor: colors.primary }]}>
            <Picker
              selectedValue={currency}
              onValueChange={(value) => setCurrency(value as Currency)}
              style={styles.picker}
              dropdownIconColor="#FFFFFF"
            >
              <Picker.Item label="EUR" value="EUR" color="#FFFFFF" />
              <Picker.Item label="USD" value="USD" color="#FFFFFF" />
              <Picker.Item label="GBP" value="GBP" color="#FFFFFF" />
            </Picker>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 20 }]}>
            {t('targetRate')}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
            value={targetRate}
            onChangeText={setTargetRate}
            keyboardType="decimal-pad"
            placeholder="35.00"
            placeholderTextColor={colors.textSecondary}
          />

          <View style={styles.directionContainer}>
            <TouchableOpacity
              style={[
                styles.directionButton,
                {
                  backgroundColor:
                    direction === 'rises' ? colors.primary : colors.background,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setDirection('rises');
              }}
            >
              <Ionicons
                name="trending-up"
                size={20}
                color={direction === 'rises' ? '#FFFFFF' : colors.text}
              />
              <Text
                style={[
                  styles.directionText,
                  { color: direction === 'rises' ? '#FFFFFF' : colors.text },
                ]}
              >
                {t('whenRises')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.directionButton,
                {
                  backgroundColor:
                    direction === 'falls' ? colors.primary : colors.background,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setDirection('falls');
              }}
            >
              <Ionicons
                name="trending-down"
                size={20}
                color={direction === 'falls' ? '#FFFFFF' : colors.text}
              />
              <Text
                style={[
                  styles.directionText,
                  { color: direction === 'falls' ? '#FFFFFF' : colors.text },
                ]}
              >
                {t('whenFalls')}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.setButton} onPress={handleSetAlarm}>
            <LinearGradient
              colors={[colors.accent, '#FB923C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.setButtonGradient}
            >
              <Ionicons name="notifications" size={20} color="#FFFFFF" />
              <Text style={styles.setButtonText}>{t('setAlarm')}</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Success Animation */}
          {showSuccess && (
            <View style={[styles.successBadge, { backgroundColor: colors.success + '20' }]}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={[styles.successText, { color: colors.success }]}>
                Alarm created!
              </Text>
            </View>
          )}
        </View>

        {/* Active Alarms */}
        <View style={styles.alarmsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('activeAlarms')}
          </Text>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : alarms.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
              <Ionicons name="alarm-outline" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {t('noAlarms')}
              </Text>
              <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
                {t('noAlarmsDesc')}
              </Text>
            </View>
          ) : (
            alarms.map((alarm) => (
              <View
                key={alarm.id}
                style={[
                  styles.alarmCard,
                  {
                    backgroundColor: colors.card,
                    opacity: alarm.isActive ? 1 : 0.6,
                  },
                ]}
              >
                <View style={styles.alarmHeader}>
                  <View style={styles.alarmHeaderLeft}>
                    <Text style={[styles.alarmCurrency, { color: colors.text }]}>
                      {alarm.currency} / TL
                    </Text>
                    <View
                      style={[
                        styles.directionBadge,
                        {
                          backgroundColor:
                            alarm.direction === 'rises'
                              ? colors.success + '20'
                              : colors.error + '20',
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          alarm.direction === 'rises' ? 'trending-up' : 'trending-down'
                        }
                        size={14}
                        color={alarm.direction === 'rises' ? colors.success : colors.error}
                      />
                      <Text
                        style={[
                          styles.directionBadgeText,
                          {
                            color:
                              alarm.direction === 'rises' ? colors.success : colors.error,
                          },
                        ]}
                      >
                        {alarm.direction === 'rises' ? t('whenRises') : t('whenFalls')}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleToggleAlarm(alarm.id)}
                    style={styles.toggleButton}
                  >
                    <Ionicons
                      name={alarm.isActive ? 'toggle' : 'toggle-outline'}
                      size={32}
                      color={alarm.isActive ? colors.success : colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.alarmDetails}>
                  <View style={styles.alarmDetailRow}>
                    <Text style={[styles.alarmLabel, { color: colors.textSecondary }]}>
                      {t('target')}:
                    </Text>
                    <Text style={[styles.alarmValue, { color: colors.text }]}>
                      {alarm.targetRate.toFixed(2)} TL
                    </Text>
                  </View>
                  <View style={styles.alarmDetailRow}>
                    <Text style={[styles.alarmLabel, { color: colors.textSecondary }]}>
                      {t('currentRate')}:
                    </Text>
                    <Text style={[styles.alarmValue, { color: colors.text }]}>
                      35.20 TL
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.deleteButton, { backgroundColor: colors.error }]}
                  onPress={() => handleDeleteAlarm(alarm.id)}
                >
                  <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.deleteButtonText}>{t('delete')}</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#1E3A8A20',
  },
  syncText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  formCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  pickerContainer: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  picker: {
    color: '#FFFFFF',
    height: 50,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    fontWeight: '600',
    borderWidth: 1,
  },
  directionContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    marginBottom: 20,
  },
  directionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  directionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  setButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  setButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  setButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  successBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  successText: {
    fontSize: 14,
    fontWeight: '600',
  },
  alarmsSection: {
    marginTop: 32,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyState: {
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: 'center',
  },
  alarmCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  alarmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  alarmHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  alarmCurrency: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  directionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  directionBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  toggleButton: {
    padding: 4,
  },
  alarmDetails: {
    marginBottom: 12,
  },
  alarmDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  alarmLabel: {
    fontSize: 14,
  },
  alarmValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
