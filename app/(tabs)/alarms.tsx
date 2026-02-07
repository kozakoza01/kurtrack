import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Currency, CurrencyAlarm } from '@/types';
import i18n from '@/contexts/i18n';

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

export default function AlarmsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [targetRate, setTargetRate] = useState('35.00');
  const [direction, setDirection] = useState<'rises' | 'falls'>('falls');
  const [alarms, setAlarms] = useState<CurrencyAlarm[]>([]);

  useEffect(() => {
    const initAlarms = async () => {
      await loadAlarms();
      await requestNotificationPermissions();
    };
    initAlarms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        t('error'),
        t('notificationPermissionRequired')
      );
    }
  };

  const loadAlarms = async () => {
    try {
      const stored = await AsyncStorage.getItem('alarms');
      if (stored) {
        setAlarms(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading alarms:', error);
    }
  };

  const saveAlarms = async (updatedAlarms: CurrencyAlarm[]) => {
    try {
      await AsyncStorage.setItem('alarms', JSON.stringify(updatedAlarms));
      setAlarms(updatedAlarms);
    } catch (error) {
      console.error('Error saving alarms:', error);
    }
  };

  const handleSetAlarm = async () => {
    if (!targetRate || parseFloat(targetRate) <= 0) {
      Alert.alert(t('error'), t('enterValidRate'));
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const newAlarm: CurrencyAlarm = {
      id: Date.now().toString(),
      currency,
      targetRate: parseFloat(targetRate),
      direction,
      isActive: true,
      createdAt: new Date(),
    };

    const updatedAlarms = [newAlarm, ...alarms];
    await saveAlarms(updatedAlarms);

    // Schedule notification (for demo purposes)
    const directionText = direction === 'falls' ? t('rateFell') : t('rateRose');
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t('alarmNotifTitle'),
        body: `${currency} ${targetRate} TL${i18n.language === 'tr' ? "'ye" : ' to TL'} ${directionText}! ${t('buyNow')}`,
        data: { alarmId: newAlarm.id },
      },
      trigger: null, // Immediate notification for demo
    });

    Alert.alert(t('success'), t('alarmCreatedSuccess'));
    setTargetRate('35.00');
  };

  const handleDeleteAlarm = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      t('delete'),
      t('confirmDeleteAlarm'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: () => {
            const updatedAlarms = alarms.filter(a => a.id !== id);
            saveAlarms(updatedAlarms);
          },
        },
      ]
    );
  };

  const handleToggleAlarm = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updatedAlarms = alarms.map(alarm =>
      alarm.id === id ? { ...alarm, isActive: !alarm.isActive } : alarm
    );
    saveAlarms(updatedAlarms);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('alarmsTitle')}
        </Text>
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
                  backgroundColor: direction === 'rises' ? colors.primary : colors.background,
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
                  backgroundColor: direction === 'falls' ? colors.primary : colors.background,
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

          <TouchableOpacity
            style={[styles.setButton, { backgroundColor: colors.accent }]}
            onPress={handleSetAlarm}
          >
            <Ionicons name="notifications" size={20} color="#FFFFFF" />
            <Text style={styles.setButtonText}>{t('setAlarm')}</Text>
          </TouchableOpacity>
        </View>

        {/* Notification Preview */}
        <View style={styles.previewSection}>
          <Text style={[styles.previewTitle, { color: colors.textSecondary }]}>
            {t('notificationPreview')}
          </Text>
          <View style={[styles.notificationPreview, { backgroundColor: colors.card }]}>
            <View style={styles.notifHeader}>
              <View style={[styles.notifIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="notifications" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.notifContent}>
                <Text style={[styles.notifTitle, { color: colors.text }]}>
                  {t('alarmNotifTitle')}
                </Text>
                <Text style={[styles.notifBody, { color: colors.textSecondary }]}>
                  {`${currency} ${targetRate} TL${i18n.language === 'tr' ? "'ye" : ' to TL'} ${direction === 'falls' ? t('rateFell') : t('rateRose')}! ${t('buyNow')}`}
                </Text>
                <Text style={[styles.notifTime, { color: colors.textSecondary }]}>
                  {t('now')}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Active Alarms */}
        <View style={styles.alarmsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('activeAlarms')}
          </Text>

          {alarms.length === 0 ? (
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
                        name={alarm.direction === 'rises' ? 'trending-up' : 'trending-down'}
                        size={14}
                        color={alarm.direction === 'rises' ? colors.success : colors.error}
                      />
                      <Text
                        style={[
                          styles.directionBadgeText,
                          {
                            color: alarm.direction === 'rises' ? colors.success : colors.error,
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  setButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  previewSection: {
    marginTop: 24,
  },
  previewTitle: {
    fontSize: 14,
    marginBottom: 12,
  },
  notificationPreview: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  notifHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  notifIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifContent: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  notifBody: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  notifTime: {
    fontSize: 11,
  },
  alarmsSection: {
    marginTop: 32,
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
