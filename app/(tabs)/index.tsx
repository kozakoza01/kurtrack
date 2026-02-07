import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CurrencyCard from '@/components/CurrencyCard';
import ChartModal from '@/components/ChartModal';
import { ExchangeRate, Currency } from '@/types';
import { mockExchangeRates } from '@/utils/mockData';
import { formatTime } from '@/utils/formatters';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { isOffline } = useNetworkStatus();
  const [rates, setRates] = useState<ExchangeRate[]>(mockExchangeRates);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency | null>(null);
  const [chartModalVisible, setChartModalVisible] = useState(false);

  useEffect(() => {
    loadCachedRates();
  }, []);

  useEffect(() => {
    if (!isOffline && rates.length === 0) {
      // Only auto-refresh on initial load when coming online
      refreshRates();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOffline]);

  const loadCachedRates = async () => {
    try {
      const cached = await AsyncStorage.getItem('cachedRates');
      const cachedTime = await AsyncStorage.getItem('cachedRatesTime');
      if (cached) {
        setRates(JSON.parse(cached));
        if (cachedTime) {
          setLastUpdated(new Date(cachedTime));
        }
      }
    } catch (error) {
      console.error('Error loading cached rates:', error);
    }
  };

  const cacheRates = async (newRates: ExchangeRate[], timestamp: Date) => {
    try {
      await AsyncStorage.setItem('cachedRates', JSON.stringify(newRates));
      await AsyncStorage.setItem('cachedRatesTime', timestamp.toISOString());
    } catch (error) {
      console.error('Error caching rates:', error);
    }
  };

  const refreshRates = async () => {
    if (isOffline) {
      Alert.alert(t('offlineMode'), t('offlineMessage'));
      return;
    }

    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Simulate API call
    setTimeout(async () => {
      const updatedRates = mockExchangeRates.map(rate => ({
        ...rate,
        buy: rate.buy + (Math.random() - 0.5) * 0.1,
        sell: rate.sell + (Math.random() - 0.5) * 0.1,
        change: (Math.random() - 0.5) * 2,
        lastUpdated: new Date(),
      }));

      setRates(updatedRates);
      const timestamp = new Date();
      setLastUpdated(timestamp);
      await cacheRates(updatedRates, timestamp);
      setRefreshing(false);
    }, 1000);
  };

  const handleCardPress = (currency: Currency) => {
    setSelectedCurrency(currency);
    setChartModalVisible(true);
  };

  const handleInfoPress = () => {
    Alert.alert(
      t('sourceInfo'),
      t('sourceInfoDetailed'),
      [{ text: t('ok'), style: 'default' }]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.appTitle, { color: colors.text }]}>Kurtrack</Text>
          <View style={styles.lastUpdatedContainer}>
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.lastUpdatedText, { color: colors.textSecondary }]}>
              {t('lastUpdated')}: {formatTime(lastUpdated)}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.refreshButton, { backgroundColor: colors.accent }]}
          onPress={refreshRates}
        >
          <Ionicons name="refresh" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Offline Warning Banner */}
      {isOffline && (
        <View style={[styles.offlineBanner, { backgroundColor: colors.error }]}>
          <Ionicons name="cloud-offline" size={20} color="#FFFFFF" />
          <Text style={styles.offlineBannerText}>
            {t('offlineMessage')}
          </Text>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshRates}
            tintColor={colors.primary}
          />
        }
      >
        {rates.map((rate) => (
          <CurrencyCard
            key={rate.currency}
            rate={rate}
            onPress={() => handleCardPress(rate.currency)}
            onInfoPress={handleInfoPress}
          />
        ))}
      </ScrollView>

      {selectedCurrency && (
        <ChartModal
          visible={chartModalVisible}
          currency={selectedCurrency}
          onClose={() => setChartModalVisible(false)}
        />
      )}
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
  appTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  lastUpdatedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lastUpdatedText: {
    fontSize: 13,
  },
  refreshButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    gap: 8,
  },
  offlineBannerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
});
