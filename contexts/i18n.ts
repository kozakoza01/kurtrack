import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

const resources = {
  en: {
    translation: {
      // Onboarding
      skip: 'Skip',
      start: 'Start',
      onboarding1Title: 'Live Exchange Rates',
      onboarding1Desc: 'Track EUR, USD, and GBP rates in real-time',
      onboarding2Title: 'Find Nearby Bureaus',
      onboarding2Desc: 'Locate the best exchange offices near you',
      onboarding3Title: 'Set Price Alarms',
      onboarding3Desc: 'Get notified when rates hit your target',

      // Tabs
      home: 'Home',
      calculator: 'Calculator',
      bureaus: 'Bureaus',
      alarms: 'Alarms',
      settings: 'Settings',

      // Home
      lastUpdated: 'Last Updated',
      buy: 'Buy',
      sell: 'Sell',
      sourceInfo: 'Source: Central Bank of Cyprus',
      chartTitle: '7-Day History',
      min: 'Min',
      max: 'Max',
      avg: 'Avg',

      // Calculator
      calculatorTitle: 'Calculator & History',
      convert: 'Convert',
      recentCalculations: 'Recent Calculations',
      noCalculations: 'No recent calculations',
      copied: 'Copied ✓',

      // Bureaus
      bureausTitle: 'Bureau Finder',
      all: 'All',
      openNow: 'Open Now',
      bestRates: 'Best Rates',
      closest: 'Closest',
      open: 'Open',
      closed: 'Closed',
      closesAt: 'Closes at',
      opensAt: 'Opens at',
      reviews: 'reviews',
      getDirections: 'Get Directions',
      call: 'Call',
      bestRate: 'Best Rate',

      // Alarms
      alarmsTitle: 'Currency Alarms',
      setCurrency: 'Currency',
      targetRate: 'Target Rate',
      whenRises: 'When Rises',
      whenFalls: 'When Falls',
      setAlarm: 'Set Alarm',
      notificationPreview: 'How you will be notified:',
      alarmNotifTitle: 'iPhone',
      alarmNotifBody: 'EUR 35.00 to TL dropped! Buy now.',
      activeAlarms: 'Active Alarms',
      noAlarms: 'No alarms set',
      noAlarmsDesc: 'Set your first alarm to get notified',
      edit: 'Edit',
      delete: 'Delete',
      target: 'Target',
      currentRate: 'Current rate',

      // Settings
      settingsTitle: 'Settings',
      notifications: 'Notifications',
      pushNotifications: 'Push Notifications',
      soundAlerts: 'Sound Alerts',
      general: 'General',
      defaultCurrency: 'Default Currency',
      language: 'Language',
      theme: 'Theme',
      light: 'Light',
      dark: 'Dark',
      data: 'Data',
      updateFrequency: 'Update Frequency',
      clearCache: 'Clear Cache',
      about: 'About',
      version: 'Version',
      sendFeedback: 'Send Feedback',
      rateUs: 'Rate Us',
      privacyPolicy: 'Privacy Policy',
      minutes: 'minutes',

      // Common
      save: 'Save',
      cancel: 'Cancel',
      ok: 'OK',
      error: 'Error',
      success: 'Success',
      loading: 'Loading...',
    },
  },
  tr: {
    translation: {
      // Onboarding
      skip: 'Atla',
      start: 'Başla',
      onboarding1Title: 'Canlı Döviz Kurları',
      onboarding1Desc: 'EUR, USD ve GBP kurlarını gerçek zamanlı takip edin',
      onboarding2Title: 'Yakındaki Büroları Bulun',
      onboarding2Desc: 'Size en yakın döviz bürolarını keşfedin',
      onboarding3Title: 'Fiyat Alarmları Kurun',
      onboarding3Desc: 'Kur hedeflerinize ulaştığında bildirim alın',

      // Tabs
      home: 'Ana Sayfa',
      calculator: 'Hesaplayıcı',
      bureaus: 'Döviz Büroları',
      alarms: 'Kur Alarmı',
      settings: 'Ayarlar',

      // Home
      lastUpdated: 'Son Güncelleme',
      buy: 'Alış',
      sell: 'Satış',
      sourceInfo: 'Kaynak: Kıbrıs Merkez Bankası',
      chartTitle: '7 Günlük Geçmiş',
      min: 'Min',
      max: 'Maks',
      avg: 'Ort',

      // Calculator
      calculatorTitle: 'Hesaplayıcı & Grafik',
      convert: 'Ters Çevir',
      recentCalculations: '7 Günlük Geçmiş',
      noCalculations: 'Son hesaplama yok',
      copied: 'Kopyalandı ✓',

      // Bureaus
      bureausTitle: 'Döviz Büroları',
      all: 'Tümü',
      openNow: 'Açık Olanlar',
      bestRates: 'En İyi Kurla',
      closest: 'Yakınlar',
      open: 'Açık',
      closed: 'Kapalı',
      closesAt: "kapanıyor",
      opensAt: "açılıyor",
      reviews: 'yorum',
      getDirections: 'Yol Tarifi Al',
      call: 'Ara',
      bestRate: 'En İyi Kur',

      // Alarms
      alarmsTitle: 'Kur Alarmı',
      setCurrency: 'Para Birimi',
      targetRate: 'Hedef Kur',
      whenRises: 'Yükselince',
      whenFalls: 'Düşünce',
      setAlarm: 'Alarm Kur',
      notificationPreview: 'Nasıl bildirim alacaksınız:',
      alarmNotifTitle: 'iPhone',
      alarmNotifBody: 'EUR 35.00 TL\'ye düştü! Şimdi alım zamanı.',
      activeAlarms: 'Aktif Alarmlar',
      noAlarms: 'Henüz alarm kurulmadı',
      noAlarmsDesc: 'Fırsatları kaçırmamak için alarm kur',
      edit: 'Düzenle',
      delete: 'Sil',
      target: 'Hedef',
      currentRate: 'Şu an',

      // Settings
      settingsTitle: 'Ayarlar',
      notifications: 'Bildirimler',
      pushNotifications: 'Push Bildirimleri',
      soundAlerts: 'Sesli Uyarılar',
      general: 'Genel',
      defaultCurrency: 'Varsayılan Para Birimi',
      language: 'Dil',
      theme: 'Tema',
      light: 'Açık',
      dark: 'Koyu',
      data: 'Veri',
      updateFrequency: 'Güncelleme Sıklığı',
      clearCache: 'Önbelleği Temizle',
      about: 'Hakkında',
      version: 'Versiyon',
      sendFeedback: 'Geri Bildirim Gönder',
      rateUs: 'Bizi Değerlendirin',
      privacyPolicy: 'Gizlilik Politikası',
      minutes: 'dakika',

      // Common
      save: 'Kaydet',
      cancel: 'İptal',
      ok: 'Tamam',
      error: 'Hata',
      success: 'Başarılı',
      loading: 'Yükleniyor...',
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'tr',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

// Load saved language
AsyncStorage.getItem('language').then((lang) => {
  if (lang) {
    i18n.changeLanguage(lang);
  }
});

export default i18n;
