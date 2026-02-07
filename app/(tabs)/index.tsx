import React, { useState } from 'react';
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
import CurrencyCard from '@/components/CurrencyCard';
import ChartModal from '@/components/ChartModal';
import { ExchangeRate, Currency } from '@/types';
import { mockExchangeRates } from '@/utils/mockData';
import { formatTime } from '@/utils/formatters';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [rates, setRates] = useState<ExchangeRate[]>(mockExchangeRates);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency | null>(null);
  const [chartModalVisible, setChartModalVisible] = useState(false);

  const refreshRates = async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Simulate API call
    setTimeout(() => {
      const updatedRates = mockExchangeRates.map(rate => ({
        ...rate,
        buy: rate.buy + (Math.random() - 0.5) * 0.1,
        sell: rate.sell + (Math.random() - 0.5) * 0.1,
        change: (Math.random() - 0.5) * 2,
        lastUpdated: new Date(),
      }));

      setRates(updatedRates);
      setLastUpdated(new Date());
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
      t('sourceInfo'),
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
});
