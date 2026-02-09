import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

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
      noAlarmsDesc: 'Set your first alarm to get notified when rates reach your target',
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
      preferences: 'Preferences',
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
      oneMinute: '1 Minute',
      oneHour: '1 Hour',
      updateEveryMinute: 'Updates every minute',
      updateEveryXMinutes: 'Updates every {{count}} minutes',
      updateEveryHour: 'Updates every hour',
      selectUpdateFrequencyTitle: 'Update Frequency',
      selectUpdateFrequencySubtitle: 'Choose how often rates are refreshed',
      updateFrequencyInfo: 'More frequent updates may consume more battery',

      // Auth
      signIn: 'Sign In',
      signUp: 'Sign Up',
      signOut: 'Sign Out',
      email: 'Email',
      password: 'Password',
      forgotPassword: 'Forgot password?',
      continueWithGoogle: 'Continue with Google',
      continueWithApple: 'Continue with Apple',
      continueWithEmail: 'Continue with Email',
      dontHaveAccount: "Don't have an account?",
      alreadyHaveAccount: 'Already have an account?',
      backToOptions: 'Back to options',
      termsOfService: 'Terms of Service',
      byContinuing: 'By continuing, you agree to our',
      loginFailed: 'Login Failed',
      signInFailed: 'Sign In Failed',
      pleaseCheckCredentials: 'Please check your credentials',
      enterEmailAndPassword: 'Please enter email and password',
      resetPassword: 'Reset Password',
      resetPasswordDesc: 'Enter your email to receive a password reset link',
      sendResetLink: 'Send Reset Link',
      resetLinkSent: 'Reset link sent!',
      checkEmailForReset: 'Check your email for password reset instructions',
      confirmPassword: 'Confirm Password',
      createAccount: 'Create Account',
      passwordsDoNotMatch: 'Passwords do not match',
      signUpFailed: 'Sign Up Failed',
      trackExchangeRatesPrecision: 'Track exchange rates with precision',
      fillAllFields: 'Please fill all fields',
      passwordMinLength: 'Password must be at least 6 characters',
      verifyYourEmail: 'Verify Your Email',
      verificationLinkSent: "We've sent a verification link to",
      checkInbox: 'Please check your inbox.',
      goToSignIn: 'Go to Sign In',
      checkYourEmail: 'Check Your Email',
      verificationEmailSent: "We've sent a verification link to your email address. Please verify your account to continue.",
      joinKurtrack: 'Join Kurtrack to sync your data across devices',
      byCreatingAccount: 'By creating an account, you agree to our',
      passwordMinChars: 'Password (min. 6 characters)',
      enterYourEmail: 'Please enter your email',
      resetFailed: 'Reset Failed',
      resetInstructionsSent: "We've sent password reset instructions to your email address.",
      backToSignIn: 'Back to Sign In',
      rememberPassword: 'Remember your password?',
      resetPasswordInstructions: "Enter your email and we'll send you instructions to reset your password",

      // Profile
      profileTitle: 'Profile',
      signInToSync: 'Sign in to sync your data',
      signInToSyncDesc: 'Create an account to access your currency alarms, preferences, and history across all devices',
      fullName: 'Full Name',
      primaryCurrency: 'Primary Currency',
      calculations: 'Calculations',
      signOutConfirm: 'Are you sure you want to sign out?',
      profileUpdated: 'Profile updated successfully',
      uploadPhoto: 'Upload Photo',
      uploadPhotoComingSoon: 'Photo upload feature coming soon!',
      unableToSaveProfile: 'Unable to save your profile changes. Please try again.',

      // Common
      save: 'Save',
      cancel: 'Cancel',
      ok: 'OK',
      error: 'Error',
      success: 'Success',
      loading: 'Loading...',
      or: 'or',
      and: 'and',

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
      biometricNotAvailable: 'Biometric authentication is not available on this device',
      biometricEnabled: 'Biometric Enabled',
      biometricEnabledMessage: 'authentication has been enabled for Kurtrack.',
      authenticationFailed: 'Authentication Failed',
      unableToEnableBiometric: 'Unable to enable biometric authentication',
      verifyIdentity: 'Verify your identity',
      usePasscode: 'Use passcode',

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

      // Empty States
      noDataAvailable: 'No data available',
      noResultsFound: 'No results found',
      tryDifferentSearch: 'Try a different search term',

      // AI Features
      aiDailyMarketSummary: 'Daily Market Summary',
      poweredByNewellAI: 'Powered by Newell AI',
      analyzingMarket: 'Analyzing market conditions...',
      aiAnalysisError: 'Unable to generate analysis. Please try again.',
      aiDisclaimer: 'This information is analyzed by Newell AI and does not constitute investment advice.',
      aiSmartAnalysis: 'AI Smart Analysis',
      analyzingCurrency: 'Analyzing currency...',
      aiInsights: 'AI Insights',
      cached: 'CACHED',
      checkingCache: 'Checking cache...',
      aiNewsBrief: 'AI News Brief',
      financialNews: 'Financial News',
      aiProcessedNews: 'AI-processed financial news in simple terms',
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
      recentCalculations: 'Son Hesaplamalar',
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
      closesAt: 'kapanıyor',
      opensAt: 'açılıyor',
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
      noAlarmsDesc: 'Kurlar hedefinize ulaştığında bildirim almak için ilk alarmınızı kurun',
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
      preferences: 'Tercihler',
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
      oneMinute: '1 Dakika',
      oneHour: '1 Saat',
      updateEveryMinute: 'Her dakika güncellenir',
      updateEveryXMinutes: 'Her {{count}} dakikada güncellenir',
      updateEveryHour: 'Her saat güncellenir',
      selectUpdateFrequencyTitle: 'Güncelleme Sıklığı',
      selectUpdateFrequencySubtitle: 'Kurların ne sıklıkla yenileneceğini seçin',
      updateFrequencyInfo: 'Daha sık güncellemeler daha fazla pil tüketebilir',

      // Auth
      signIn: 'Giriş Yap',
      signUp: 'Kayıt Ol',
      signOut: 'Çıkış Yap',
      email: 'E-posta',
      password: 'Şifre',
      forgotPassword: 'Şifrenizi mi unuttunuz?',
      continueWithGoogle: 'Google ile Devam Et',
      continueWithApple: 'Apple ile Devam Et',
      continueWithEmail: 'E-posta ile Devam Et',
      dontHaveAccount: 'Hesabınız yok mu?',
      alreadyHaveAccount: 'Zaten hesabınız var mı?',
      backToOptions: 'Seçeneklere dön',
      termsOfService: 'Hizmet Koşulları',
      byContinuing: 'Devam ederek',
      byContinu: 'Devam ederek',
      loginFailed: 'Giriş Başarısız',
      signInFailed: 'Oturum Açma Başarısız',
      pleaseCheckCredentials: 'Lütfen bilgilerinizi kontrol edin',
      enterEmailAndPassword: 'Lütfen e-posta ve şifre girin',
      resetPassword: 'Şifreyi Sıfırla',
      resetPasswordDesc: 'Şifre sıfırlama bağlantısı almak için e-postanızı girin',
      sendResetLink: 'Sıfırlama Bağlantısı Gönder',
      resetLinkSent: 'Sıfırlama bağlantısı gönderildi!',
      checkEmailForReset: 'Şifre sıfırlama talimatları için e-postanızı kontrol edin',
      confirmPassword: 'Şifreyi Onayla',
      createAccount: 'Hesap Oluştur',
      passwordsDoNotMatch: 'Şifreler eşleşmiyor',
      signUpFailed: 'Kayıt Başarısız',
      trackExchangeRatesPrecision: 'Döviz kurlarını hassas bir şekilde takip edin',
      fillAllFields: 'Lütfen tüm alanları doldurun',
      passwordMinLength: 'Şifre en az 6 karakter olmalıdır',
      verifyYourEmail: 'E-postanızı Doğrulayın',
      verificationLinkSent: 'Doğrulama bağlantısını gönderdik',
      checkInbox: 'Lütfen gelen kutunuzu kontrol edin.',
      goToSignIn: 'Giriş Yapmaya Git',
      checkYourEmail: 'E-postanızı Kontrol Edin',
      verificationEmailSent: 'E-posta adresinize bir doğrulama bağlantısı gönderdik. Devam etmek için lütfen hesabınızı doğrulayın.',
      joinKurtrack: 'Verilerinizi cihazlar arasında senkronize etmek için Kurtrack\'e katılın',
      byCreatingAccount: 'Hesap oluşturarak şunu kabul ediyorsunuz:',
      passwordMinChars: 'Şifre (en az 6 karakter)',
      enterYourEmail: 'Lütfen e-postanızı girin',
      resetFailed: 'Sıfırlama Başarısız',
      resetInstructionsSent: 'Şifre sıfırlama talimatlarını e-posta adresinize gönderdik.',
      backToSignIn: 'Giriş Yapmaya Dön',
      rememberPassword: 'Şifrenizi hatırladınız mı?',
      resetPasswordInstructions: 'E-postanızı girin, size şifrenizi sıfırlama talimatlarını gönderelim',

      // Profile
      profileTitle: 'Profil',
      signInToSync: 'Verilerinizi senkronize etmek için giriş yapın',
      signInToSyncDesc: 'Kur alarmlarınıza, tercihlerinize ve geçmişinize tüm cihazlarınızdan erişmek için bir hesap oluşturun',
      fullName: 'Tam Ad',
      primaryCurrency: 'Birincil Para Birimi',
      calculations: 'Hesaplamalar',
      signOutConfirm: 'Çıkış yapmak istediğinizden emin misiniz?',
      profileUpdated: 'Profil başarıyla güncellendi',
      uploadPhoto: 'Fotoğraf Yükle',
      uploadPhotoComingSoon: 'Fotoğraf yükleme özelliği yakında geliyor!',
      unableToSaveProfile: 'Profil değişikliklerinizi kaydedemedik. Lütfen tekrar deneyin.',

      // Common
      save: 'Kaydet',
      cancel: 'İptal',
      ok: 'Tamam',
      error: 'Hata',
      success: 'Başarılı',
      loading: 'Yükleniyor...',
      or: 'veya',
      and: 've',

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
      security: 'Güvenlik',
      appearance: 'Görünüm',
      profile: 'Profil',
      biometricNotAvailable: 'Bu cihazda biyometrik kimlik doğrulama kullanılamıyor',
      biometricEnabled: 'Biyometrik Etkinleştirildi',
      biometricEnabledMessage: 'kimlik doğrulama Kurtrack için etkinleştirildi.',
      authenticationFailed: 'Kimlik Doğrulama Başarısız',
      unableToEnableBiometric: 'Biyometrik kimlik doğrulama etkinleştirilemiyor',
      verifyIdentity: 'Kimliğinizi doğrulayın',
      usePasscode: 'Şifre kullan',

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

      // Empty States
      noDataAvailable: 'Veri mevcut değil',
      noResultsFound: 'Sonuç bulunamadı',
      tryDifferentSearch: 'Farklı bir arama terimi deneyin',

      // AI Features
      aiDailyMarketSummary: 'Günlük Piyasa Özeti',
      poweredByNewellAI: 'Newell AI Destekli',
      analyzingMarket: 'Piyasa koşulları analiz ediliyor...',
      aiAnalysisError: 'Analiz oluşturulamadı. Lütfen tekrar deneyin.',
      aiDisclaimer: 'Bu bilgiler Newell AI tarafından analiz edilmiştir ve yatırım tavsiyesi niteliği taşımamaktadır.',
      aiSmartAnalysis: 'AI Akıllı Analiz',
      analyzingCurrency: 'Kur analiz ediliyor...',
      aiInsights: 'AI Görüşleri',
      cached: 'ÖNBELLEKTEKİ',
      checkingCache: 'Önbellek kontrol ediliyor...',
      aiNewsBrief: 'AI Haber Özeti',
      financialNews: 'Finansal Haberler',
      aiProcessedNews: 'AI ile işlenmiş finansal haberler, basit terimlerle',
    },
  },
};

// Detect device language
const getDeviceLanguage = (): string => {
  const deviceLanguage = Localization.getLocales()[0]?.languageCode || 'en';
  // Support only Turkish and English
  return deviceLanguage === 'tr' ? 'tr' : 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getDeviceLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

// Load saved language or use device language
AsyncStorage.getItem('language').then((lang) => {
  if (lang) {
    i18n.changeLanguage(lang);
  } else {
    // Save device language as default
    const deviceLang = getDeviceLanguage();
    AsyncStorage.setItem('language', deviceLang);
  }
});

export default i18n;
