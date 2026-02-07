import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

export default function SettingsScreen() {
  const { colors, toggleTheme, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [defaultCurrency, setDefaultCurrency] = useState('EUR');
  const [updateFrequency, setUpdateFrequency] = useState('15');

  const handleToggleTheme = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleTheme();
  };

  const handleLanguageChange = async (lang: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await i18n.changeLanguage(lang);
    await AsyncStorage.setItem('language', lang);
  };

  const handleClearCache = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      t('clearCache'),
      t('confirmClearCache'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('ok'),
          style: 'destructive',
          onPress: async () => {
            // Clear specific cache items
            await AsyncStorage.multiRemove([
              'recentCalculations',
              'cachedRates',
              'cachedRatesTime',
            ]);
            Alert.alert(t('success'), t('cacheCleared'));
          },
        },
      ]
    );
  };

  const handleResetOnboarding = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await AsyncStorage.setItem('hasSeenOnboarding', 'false');
    Alert.alert(t('success'), t('onboardingReset'));
  };

  const SettingSection = ({ title }: { title: string }) => (
    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
      {title}
    </Text>
  );

  const SettingRow = ({
    icon,
    label,
    value,
    onPress,
    showArrow = true,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string;
    onPress?: () => void;
    showArrow?: boolean;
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
        <Text style={[styles.settingLabel, { color: colors.text }]}>
          {label}
        </Text>
      </View>
      <View style={styles.settingRight}>
        {value && (
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
            {value}
          </Text>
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
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
  }) => (
    <View
      style={[
        styles.settingRow,
        {
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={22} color={colors.primary} />
        <Text style={[styles.settingLabel, { color: colors.text }]}>
          {label}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={(val) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onValueChange(val);
        }}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={value ? colors.accent : colors.textSecondary}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('settingsTitle')}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications */}
        <SettingSection title={t('notifications').toUpperCase()} />
        <SettingToggle
          icon="notifications"
          label={t('pushNotifications')}
          value={pushNotifications}
          onValueChange={setPushNotifications}
        />
        <SettingToggle
          icon="volume-high"
          label={t('soundAlerts')}
          value={soundAlerts}
          onValueChange={setSoundAlerts}
        />

        {/* General */}
        <SettingSection title={t('general').toUpperCase()} />
        <SettingRow
          icon="cash"
          label={t('defaultCurrency')}
          value={defaultCurrency}
          onPress={() => {
            Alert.alert(
              t('defaultCurrency'),
              t('selectDefaultCurrency'),
              [
                { text: 'EUR', onPress: () => setDefaultCurrency('EUR') },
                { text: 'USD', onPress: () => setDefaultCurrency('USD') },
                { text: 'GBP', onPress: () => setDefaultCurrency('GBP') },
                { text: t('cancel'), style: 'cancel' },
              ]
            );
          }}
        />
        <SettingRow
          icon="language"
          label={t('language')}
          value={i18n.language === 'tr' ? 'Türkçe' : 'English'}
          onPress={() => {
            Alert.alert(
              t('language'),
              t('selectLanguage'),
              [
                {
                  text: 'Türkçe',
                  onPress: () => handleLanguageChange('tr'),
                },
                {
                  text: 'English',
                  onPress: () => handleLanguageChange('en'),
                },
                { text: t('cancel'), style: 'cancel' },
              ]
            );
          }}
        />
        <SettingRow
          icon="moon"
          label={t('theme')}
          value={isDark ? t('dark') : t('light')}
          onPress={handleToggleTheme}
        />

        {/* Data */}
        <SettingSection title={t('data').toUpperCase()} />
        <SettingRow
          icon="time"
          label={t('updateFrequency')}
          value={`${updateFrequency} ${t('minutes')}`}
          onPress={() => {
            Alert.alert(
              t('updateFrequency'),
              t('selectUpdateFrequency'),
              [
                { text: '5 min', onPress: () => setUpdateFrequency('5') },
                { text: '15 min', onPress: () => setUpdateFrequency('15') },
                { text: '30 min', onPress: () => setUpdateFrequency('30') },
                { text: '60 min', onPress: () => setUpdateFrequency('60') },
                { text: t('cancel'), style: 'cancel' },
              ]
            );
          }}
        />
        <SettingRow
          icon="trash"
          label={t('clearCache')}
          onPress={handleClearCache}
        />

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
        <SettingRow
          icon="refresh"
          label={t('resetOnboarding')}
          onPress={handleResetOnboarding}
        />

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appInfoText, { color: colors.textSecondary }]}>
            Kurtrack
          </Text>
          <Text style={[styles.appInfoText, { color: colors.textSecondary }]}>
            Currency Exchange Tracker for Northern Cyprus
          </Text>
          <Text style={[styles.appInfoText, { color: colors.textSecondary }]}>
            © 2024 Kurtrack. All rights reserved.
          </Text>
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
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 15,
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
