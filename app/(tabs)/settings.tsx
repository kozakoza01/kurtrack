import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@fastshot/auth';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { useCloudSync } from '@/hooks/useCloudSync';
import LanguageSelector from '@/components/LanguageSelector';
import UpdateFrequencySelector from '@/components/UpdateFrequencySelector';

export default function SettingsScreen() {
  const { colors, toggleTheme, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { preferences, savePreferences } = useCloudSync();

  const [pushNotifications, setPushNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('');
  const [updateFrequency, setUpdateFrequency] = useState('15');
  const [languageSelectorVisible, setLanguageSelectorVisible] = useState(false);
  const [frequencySelectorVisible, setFrequencySelectorVisible] = useState(false);

  useEffect(() => {
    checkBiometricAvailability();
    loadSettings();
  }, []);

  useEffect(() => {
    if (preferences) {
      setPushNotifications(preferences.push_notifications);
      setSoundAlerts(preferences.sound_alerts);
      setBiometricEnabled(preferences.biometric_enabled);
      setUpdateFrequency(preferences.update_frequency.toString());
    }
  }, [preferences]);

  const checkBiometricAvailability = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    const available = compatible && enrolled;

    setBiometricAvailable(available);

    if (available) {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        setBiometricType('Face ID');
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        setBiometricType(i18n.language === 'tr' ? 'Parmak İzi' : 'Fingerprint');
      } else {
        setBiometricType(i18n.language === 'tr' ? 'Biyometrik' : 'Biometric');
      }
    }
  };

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.multiGet([
        'biometricEnabled',
        'pushNotifications',
        'soundAlerts',
        'updateFrequency',
      ]);

      stored.forEach(([key, value]) => {
        if (value) {
          switch (key) {
            case 'biometricEnabled':
              setBiometricEnabled(value === 'true');
              break;
            case 'pushNotifications':
              setPushNotifications(value === 'true');
              break;
            case 'soundAlerts':
              setSoundAlerts(value === 'true');
              break;
            case 'updateFrequency':
              setUpdateFrequency(value);
              break;
          }
        }
      });
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      // Authenticate before enabling
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: t('verifyIdentity'),
        fallbackLabel: t('usePasscode'),
      });

      if (result.success) {
        setBiometricEnabled(true);
        await AsyncStorage.setItem('biometricEnabled', 'true');
        if (isAuthenticated) {
          await savePreferences({ biometric_enabled: true });
        }
        Alert.alert(
          t('biometricEnabled'),
          `${biometricType} ${t('biometricEnabledMessage')}`
        );
      } else {
        Alert.alert(t('authenticationFailed'), t('unableToEnableBiometric'));
      }
    } else {
      setBiometricEnabled(false);
      await AsyncStorage.setItem('biometricEnabled', 'false');
      if (isAuthenticated) {
        await savePreferences({ biometric_enabled: false });
      }
    }
  };

  const handlePushNotificationsToggle = async (value: boolean) => {
    setPushNotifications(value);
    await AsyncStorage.setItem('pushNotifications', value.toString());
    if (isAuthenticated) {
      await savePreferences({ push_notifications: value });
    }
  };

  const handleSoundAlertsToggle = async (value: boolean) => {
    setSoundAlerts(value);
    await AsyncStorage.setItem('soundAlerts', value.toString());
    if (isAuthenticated) {
      await savePreferences({ sound_alerts: value });
    }
  };

  const handleToggleTheme = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleTheme();
  };

  const handleLanguageChange = async (lang: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await i18n.changeLanguage(lang);
    await AsyncStorage.setItem('language', lang);
    if (isAuthenticated) {
      await savePreferences({ language: lang });
    }
  };

  const handleUpdateFrequencyChange = async (freq: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUpdateFrequency(freq);
    await AsyncStorage.setItem('updateFrequency', freq);
    if (isAuthenticated) {
      await savePreferences({ update_frequency: parseInt(freq) });
    }
  };

  const getFrequencyDisplayText = () => {
    const num = parseInt(updateFrequency);
    if (num === 1) {
      return t('oneMinute');
    } else if (num === 60) {
      return t('oneHour');
    } else {
      return `${num} ${t('minutes')}`;
    }
  };

  const handleClearCache = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(t('clearCache'), t('confirmClearCache'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('ok'),
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.multiRemove([
            'recentCalculations',
            'cachedRates',
            'cachedRatesTime',
          ]);
          Alert.alert(t('success'), t('cacheCleared'));
        },
      },
    ]);
  };

  const handleResetOnboarding = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await AsyncStorage.setItem('hasSeenOnboarding', 'false');
    Alert.alert(t('success'), t('onboardingReset'));
  };

  const SettingSection = ({ title }: { title: string }) => (
    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{title}</Text>
  );

  const SettingRow = ({
    icon,
    label,
    value,
    onPress,
    showArrow = true,
    badge,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string;
    onPress?: () => void;
    showArrow?: boolean;
    badge?: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.settingRow,
        {
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
        },
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={22} color={colors.primary} />
        <Text style={[styles.settingLabel, { color: colors.text }]}>{label}</Text>
        {badge && (
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <View style={styles.settingRight}>
        {value && (
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>{value}</Text>
        )}
        {showArrow && (
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        )}
      </View>
    </TouchableOpacity>
  );

  const SettingToggle = ({
    icon,
    label,
    value,
    onValueChange,
    disabled = false,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
    disabled?: boolean;
  }) => (
    <View
      style={[
        styles.settingRow,
        {
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={22} color={colors.primary} />
        <Text style={[styles.settingLabel, { color: colors.text }]}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={(val) => {
          if (!disabled) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onValueChange(val);
          }
        }}
        disabled={disabled}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={value ? colors.accent : colors.textSecondary}
      />
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('settingsTitle')}</Text>
        {isAuthenticated && (
          <View style={[styles.cloudBadge, { backgroundColor: colors.primary + '20' }]}>
            <Ionicons name="cloud-done" size={14} color={colors.primary} />
          </View>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Security */}
        <SettingSection title={t('security').toUpperCase()} />
        {biometricAvailable && (
          <SettingToggle
            icon="finger-print"
            label={`${biometricType} Authentication`}
            value={biometricEnabled}
            onValueChange={handleBiometricToggle}
          />
        )}
        {!biometricAvailable && Platform.OS !== 'web' && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <Ionicons name="information-circle" size={20} color={colors.textSecondary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {t('biometricNotAvailable')}
            </Text>
          </View>
        )}

        {/* Notifications */}
        <SettingSection title={t('notifications').toUpperCase()} />
        <SettingToggle
          icon="notifications"
          label={t('pushNotifications')}
          value={pushNotifications}
          onValueChange={handlePushNotificationsToggle}
        />
        <SettingToggle
          icon="volume-high"
          label={t('soundAlerts')}
          value={soundAlerts}
          onValueChange={handleSoundAlertsToggle}
        />

        {/* Appearance */}
        <SettingSection title={t('appearance').toUpperCase()} />
        <SettingRow
          icon="moon"
          label={t('theme')}
          value={isDark ? t('dark') : t('light')}
          onPress={handleToggleTheme}
        />

        {/* Preferences */}
        <SettingSection title={t('preferences').toUpperCase()} />
        <SettingRow
          icon="language"
          label={t('language')}
          value={i18n.language === 'tr' ? '🇹🇷 Türkçe' : '🇬🇧 English'}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setLanguageSelectorVisible(true);
          }}
        />
        <SettingRow
          icon="time"
          label={t('updateFrequency')}
          value={getFrequencyDisplayText()}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setFrequencySelectorVisible(true);
          }}
        />

        {/* Data */}
        <SettingSection title={t('data').toUpperCase()} />
        <SettingRow icon="trash" label={t('clearCache')} onPress={handleClearCache} />

        {/* About */}
        <SettingSection title={t('about').toUpperCase()} />
        <SettingRow
          icon="information-circle"
          label={t('version')}
          value={Constants.expoConfig?.version || '1.0.0'}
          showArrow={false}
        />
        <SettingRow
          icon="mail"
          label={t('sendFeedback')}
          onPress={() => {
            Linking.openURL('mailto:support@kurtrack.com');
          }}
        />
        <SettingRow
          icon="star"
          label={t('rateUs')}
          onPress={() => {
            Alert.alert(t('rateUs'), t('thankYouSupport'));
          }}
        />
        <SettingRow
          icon="shield-checkmark"
          label={t('privacyPolicy')}
          onPress={() => {
            Linking.openURL('https://kurtrack.com/privacy');
          }}
        />

        {/* Debug */}
        <SettingSection title={t('debug').toUpperCase()} />
        <SettingRow icon="refresh" label={t('resetOnboarding')} onPress={handleResetOnboarding} />

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appInfoText, { color: colors.textSecondary }]}>Kurtrack</Text>
          <Text style={[styles.appInfoText, { color: colors.textSecondary }]}>
            Currency Exchange Tracker for Northern Cyprus
          </Text>
          <Text style={[styles.appInfoText, { color: colors.textSecondary }]}>
            © 2024 Kurtrack. All rights reserved.
          </Text>
        </View>
      </ScrollView>

      {/* Language Selector Modal */}
      <LanguageSelector
        visible={languageSelectorVisible}
        currentLanguage={i18n.language}
        onSelectLanguage={handleLanguageChange}
        onClose={() => setLanguageSelectorVisible(false)}
      />

      {/* Update Frequency Selector Modal */}
      <UpdateFrequencySelector
        visible={frequencySelectorVisible}
        currentFrequency={updateFrequency}
        onSelectFrequency={handleUpdateFrequencyChange}
        onClose={() => setFrequencySelectorVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  cloudBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 8,
    marginLeft: 20,
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 15,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  appInfo: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
    gap: 4,
  },
  appInfoText: {
    fontSize: 12,
  },
});
