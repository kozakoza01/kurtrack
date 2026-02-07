import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

const resources = {
  en: {
    translation: {
      // Onboarding
      skip: 'Skip',
      next: 'Next',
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
      noCalculations: 'No calculations yet',
      noCalculationsDesc: 'Start converting currencies to see your history here',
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
      trusted: 'Trusted',
      searchBureaus: 'Search bureaus...',
      away: 'away',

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

      // Alarms - Additional
      notificationPermissionRequired: 'Notification permissions are required for alarms to work.',
      enterValidRate: 'Please enter a valid target rate',
      alarmCreatedSuccess: 'Alarm created successfully!',
      confirmDeleteAlarm: 'Are you sure you want to delete this alarm?',
      now: 'now',
      rateRose: 'rose',
      rateFell: 'dropped',
      buyNow: 'Buy now.',

      // Settings - Additional
      confirmClearCache: 'Are you sure you want to clear all cached data?',
      cacheCleared: 'Cache cleared successfully',
      onboardingReset: 'Onboarding will show on next app launch',
      selectDefaultCurrency: 'Select default currency',
      selectLanguage: 'Select language',
      selectUpdateFrequency: 'Select update frequency',
      thankYouSupport: 'Thank you for your support!',
      resetOnboarding: 'Reset Onboarding',
      debug: 'Debug',
      security: 'Security',
      appearance: 'Appearance',
      profile: 'Profile',

      // Offline Mode
      offlineMode: 'Offline Mode',
      offlineMessage: 'You are currently offline. Showing last known rates.',
      noInternetConnection: 'No internet connection',
      reconnecting: 'Reconnecting...',

      // Location
      locationPermissionDenied: 'Location permission denied',
      locationPermissionMessage: 'Please enable location permissions to see nearby exchange bureaus on the map.',
      enableLocation: 'Enable Location',

      // Info Tooltip
      sourceInfoDetailed: 'Exchange rates are sourced from the Central Bank of Cyprus and updated every 15 minutes during business hours.',
    },
  },
  tr: {
    translation: {
      // Onboarding
      skip: 'Atla',
      next: 'İleri',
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
      noCalculations: 'Henüz hesaplama yok',
      noCalculationsDesc: 'Geçmişinizi görmek için döviz dönüşümü yapmaya başlayın',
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
      trusted: 'Güvenilir',
      searchBureaus: 'Büro ara...',
      away: 'uzakta',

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

      // Alarms - Additional
      notificationPermissionRequired: 'Alarmların çalışması için bildirim izinleri gereklidir.',
      enterValidRate: 'Lütfen geçerli bir hedef kur girin',
      alarmCreatedSuccess: 'Alarm başarıyla oluşturuldu!',
      confirmDeleteAlarm: 'Bu alarmı silmek istediğinizden emin misiniz?',
      now: 'şimdi',
      rateRose: 'yükseldi',
      rateFell: 'düştü',
      buyNow: 'Şimdi alım zamanı.',

      // Settings - Additional
      confirmClearCache: 'Tüm önbelleğe alınmış verileri silmek istediğinizden emin misiniz?',
      cacheCleared: 'Önbellek başarıyla temizlendi',
      onboardingReset: 'Onboarding bir sonraki uygulama başlatıldığında gösterilecek',
      selectDefaultCurrency: 'Varsayılan para birimini seçin',
      selectLanguage: 'Dil seçin',
      selectUpdateFrequency: 'Güncelleme sıklığını seçin',
      thankYouSupport: 'Desteğiniz için teşekkür ederiz!',
      resetOnboarding: 'Onboarding\'i Sıfırla',
      debug: 'Hata Ayıklama',

      // Offline Mode
      offlineMode: 'Çevrimdışı Mod',
      offlineMessage: 'Şu anda çevrimdışısınız. Son bilinen kurlar gösteriliyor.',
      noInternetConnection: 'İnternet bağlantısı yok',
      reconnecting: 'Yeniden bağlanılıyor...',

      // Location
      locationPermissionDenied: 'Konum izni reddedildi',
      locationPermissionMessage: 'Yakındaki döviz bürolarını haritada görmek için konum izinlerini etkinleştirin.',
      enableLocation: 'Konumu Etkinleştir',

      // Info Tooltip
      sourceInfoDetailed: 'Döviz kurları Kıbrıs Merkez Bankası\'ndan alınır ve çalışma saatleri boyunca her 15 dakikada bir güncellenir.',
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
