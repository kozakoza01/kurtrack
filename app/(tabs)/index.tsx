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
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CurrencyCard from '@/components/CurrencyCard';
import ChartModal from '@/components/ChartModal';
import InfoTooltip from '@/components/InfoTooltip';
import WatchlistManager from '@/components/WatchlistManager';
import AIInsightPanel from '@/components/AIInsightPanel';
import { ExchangeRate, Currency } from '@/types';
import { mockExchangeRates } from '@/utils/mockData';
import { formatTime } from '@/utils/formatters';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useCloudSync } from '@/hooks/useCloudSync';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { isOffline } = useNetworkStatus();
  const { preferences } = useCloudSync();
  const [rates, setRates] = useState<ExchangeRate[]>(mockExchangeRates);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency | null>(null);
  const [chartModalVisible, setChartModalVisible] = useState(false);
  const [infoTooltipVisible, setInfoTooltipVisible] = useState(false);
  const [watchlistModalVisible, setWatchlistModalVisible] = useState(false);
  const [watchlistOrder, setWatchlistOrder] = useState<string[]>(['EUR', 'USD', 'GBP']);
  const [updateFrequency, setUpdateFrequency] = useState(15); // Default 15 minutes

  // Animation for refresh button
  const rotation = useSharedValue(0);

  useEffect(() => {
    loadCachedRates();
    loadWatchlistOrder();
    loadUpdateFrequency();
  }, []);

  useEffect(() => {
    if (preferences?.watchlist_order) {
      setWatchlistOrder(preferences.watchlist_order);
    }
    if (preferences?.update_frequency) {
      setUpdateFrequency(preferences.update_frequency);
    }
  }, [preferences]);

  useEffect(() => {
    if (!isOffline && rates.length === 0) {
      // Only auto-refresh on initial load when coming online
      refreshRates();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOffline]);

  // Auto-refresh based on update frequency
  useEffect(() => {
    if (isOffline || updateFrequency <= 0) {
      return;
    }

    // Set up interval for auto-refresh
    const intervalMs = updateFrequency * 60 * 1000; // Convert minutes to milliseconds
    const intervalId = setInterval(() => {
      console.log(`Auto-refreshing rates (frequency: ${updateFrequency} minutes)`);
      refreshRates();
    }, intervalMs);

    // Cleanup interval on unmount or when frequency changes
    return () => {
      clearInterval(intervalId);
    };
  }, [updateFrequency, isOffline]);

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

  const loadWatchlistOrder = async () => {
    try {
      const stored = await AsyncStorage.getItem('watchlistOrder');
      if (stored) {
        setWatchlistOrder(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading watchlist order:', error);
    }
  };

  const loadUpdateFrequency = async () => {
    try {
      const stored = await AsyncStorage.getItem('updateFrequency');
      if (stored) {
        setUpdateFrequency(parseInt(stored));
      }
    } catch (error) {
      console.error('Error loading update frequency:', error);
    }
  };

  const handleSaveWatchlist = async (newOrder: string[]) => {
    setWatchlistOrder(newOrder);
    await AsyncStorage.setItem('watchlistOrder', JSON.stringify(newOrder));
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
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        t('noInternetConnection'),
        t('offlineMessage'),
        [{ text: t('ok'), style: 'default' }]
      );
      return;
    }

    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Start rotation animation
    rotation.value = withRepeat(
      withTiming(360, {
        duration: 1000,
        easing: Easing.linear,
      }),
      -1,
      false
    );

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

      // Stop rotation animation
      cancelAnimation(rotation);
      rotation.value = withTiming(0, { duration: 200 });

      setRefreshing(false);
    }, 1000);
  };

  // Animated style for refresh button
  const animatedRefreshStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  const handleCardPress = (currency: Currency) => {
    setSelectedCurrency(currency);
    setChartModalVisible(true);
  };

  const getSelectedRate = () => {
    return rates.find((r) => r.currency === selectedCurrency);
  };

  const handleInfoPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInfoTooltipVisible(true);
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
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.watchlistButton, { backgroundColor: colors.card }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setWatchlistModalVisible(true);
            }}
          >
            <Ionicons name="list" size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.refreshButton, { backgroundColor: colors.accent }]}
            onPress={refreshRates}
          >
            <Animated.View style={animatedRefreshStyle}>
              <Ionicons name="refresh" size={24} color="#FFFFFF" />
            </Animated.View>
          </TouchableOpacity>
        </View>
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
        {/* AI Insight Panel */}
        <AIInsightPanel
          rates={rates.map((r) => ({
            currency: r.currency,
            change: r.change,
            buy: r.buy,
          }))}
        />

        {watchlistOrder
          .map((currency) => rates.find((r) => r.currency === currency))
          .filter((rate): rate is ExchangeRate => rate !== undefined)
          .map((rate) => (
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
          currentBuy={getSelectedRate()?.buy}
          currentSell={getSelectedRate()?.sell}
          currentChange={getSelectedRate()?.change}
        />
      )}

      <InfoTooltip
        visible={infoTooltipVisible}
        onClose={() => setInfoTooltipVisible(false)}
      />

      <WatchlistManager
        visible={watchlistModalVisible}
        onClose={() => setWatchlistModalVisible(false)}
        currentOrder={watchlistOrder}
        onSave={handleSaveWatchlist}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  appTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  lastUpdatedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lastUpdatedText: {
    fontSize: 13,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  watchlistButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  refreshButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingTop: 20,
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
