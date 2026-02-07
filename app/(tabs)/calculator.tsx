import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart } from 'react-native-chart-kit';
import { Currency, Calculation } from '@/types';
import { generateChartData } from '@/utils/mockData';

const { width } = Dimensions.get('window');

const quickAmounts = [100, 500, 1000, 5000];

// Exchange rates with TL as base
const exchangeRates: Record<string, number> = {
  'TL-EUR': 1 / 35.20,
  'EUR-TL': 35.20,
  'TL-USD': 1 / 32.10,
  'USD-TL': 32.10,
  'TL-GBP': 1 / 41.05,
  'GBP-TL': 41.05,
  'EUR-USD': 35.20 / 32.10,
  'USD-EUR': 32.10 / 35.20,
  'EUR-GBP': 35.20 / 41.05,
  'GBP-EUR': 41.05 / 35.20,
  'USD-GBP': 32.10 / 41.05,
  'GBP-USD': 41.05 / 32.10,
  'TL-TL': 1,
  'EUR-EUR': 1,
  'USD-USD': 1,
  'GBP-GBP': 1,
};

const currencyIcons: Record<Currency, string> = {
  TL: '₺',
  EUR: '€',
  USD: '$',
  GBP: '£',
};

const currencyFlags: Record<Currency, string> = {
  TL: '🇹🇷',
  EUR: '🇪🇺',
  USD: '🇺🇸',
  GBP: '🇬🇧',
};

interface ConversionResult {
  currency: Currency;
  amount: number;
}

export default function CalculatorScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [baseCurrency, setBaseCurrency] = useState<Currency>('TL');
  const [amount, setAmount] = useState('100');
  const [conversions, setConversions] = useState<ConversionResult[]>([]);
  const [recentCalculations, setRecentCalculations] = useState<Calculation[]>([]);
  const swapAnimation = useRef(new Animated.Value(0)).current;
  const scaleAnimations = useRef(quickAmounts.map(() => new Animated.Value(1))).current;

  const loadRecentCalculations = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('calculatorHistory');
      if (stored) {
        const parsed = JSON.parse(stored);
        setRecentCalculations(
          parsed.map((calc: any) => ({
            ...calc,
            timestamp: new Date(calc.timestamp),
          }))
        );
      }
    } catch (error) {
      console.error('Error loading calculations:', error);
    }
  }, []);

  const saveCalculation = useCallback(
    async (from: Currency, to: Currency, fromAmt: number, toAmt: number) => {
      const calc: Calculation = {
        id: Date.now().toString(),
        fromCurrency: from,
        toCurrency: to,
        fromAmount: fromAmt,
        toAmount: toAmt,
        timestamp: new Date(),
      };

      const updated = [calc, ...recentCalculations].slice(0, 10);
      setRecentCalculations(updated);

      try {
        await AsyncStorage.setItem('calculatorHistory', JSON.stringify(updated));
      } catch (error) {
        console.error('Error saving calculation:', error);
      }
    },
    [recentCalculations]
  );

  const calculateConversions = useCallback(() => {
    const numAmount = parseFloat(amount || '0');
    if (isNaN(numAmount)) {
      setConversions([]);
      return;
    }

    const targetCurrencies: Currency[] = ['TL', 'USD', 'EUR', 'GBP'];
    const results: ConversionResult[] = targetCurrencies
      .filter((currency) => currency !== baseCurrency)
      .map((currency) => {
        const rateKey = `${baseCurrency}-${currency}`;
        const rate = exchangeRates[rateKey] || 1;
        return {
          currency,
          amount: numAmount * rate,
        };
      });

    setConversions(results);

    // Save to history if amount is significant
    if (numAmount >= 10 && results.length > 0) {
      const primaryResult = results[0];
      saveCalculation(baseCurrency, primaryResult.currency, numAmount, primaryResult.amount);
    }
  }, [amount, baseCurrency, saveCalculation]);

  useEffect(() => {
    loadRecentCalculations();
  }, [loadRecentCalculations]);

  useEffect(() => {
    calculateConversions();
  }, [calculateConversions]);

  const handleQuickAmount = (value: number, index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Animate button press
    Animated.sequence([
      Animated.timing(scaleAnimations[index], {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnimations[index], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setAmount(value.toString());
  };

  const handleSwapCurrency = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Animate swap
    Animated.sequence([
      Animated.timing(swapAnimation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(swapAnimation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Cycle through currencies
    const currencies: Currency[] = ['TL', 'EUR', 'USD', 'GBP'];
    const currentIndex = currencies.indexOf(baseCurrency);
    const nextIndex = (currentIndex + 1) % currencies.length;
    setBaseCurrency(currencies[nextIndex]);
  };

  const handleDigitPress = (digit: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (digit === '⌫') {
      setAmount((prev) => prev.slice(0, -1) || '0');
    } else if (digit === '.' && amount.includes('.')) {
      return;
    } else if (digit === 'C') {
      setAmount('0');
    } else {
      setAmount((prev) => {
        if (prev === '0' && digit !== '.') return digit;
        if (prev.length >= 12) return prev;
        return prev + digit;
      });
    }
  };

  const handleHistoryItemPress = (calc: Calculation) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setBaseCurrency(calc.fromCurrency);
    setAmount(calc.fromAmount.toString());
  };

  const swapRotate = swapAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const chartData = generateChartData(7);
  const data = {
    labels: chartData.map((d) => d.date.split(' ')[1]),
    datasets: [
      {
        data: chartData.map((d) => d.value),
        color: (opacity = 1) => colors.accent,
        strokeWidth: 2,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: colors.card,
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    decimalPlaces: 2,
    color: (opacity = 1) => colors.accent,
    labelColor: (opacity = 1) => colors.textSecondary,
    style: { borderRadius: 16 },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: colors.accent,
    },
  };

  const keypadButtons = [
    ['7', '8', '9'],
    ['4', '5', '6'],
    ['1', '2', '3'],
    ['.', '0', '⌫'],
  ];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('calculatorTitle')}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Amount Buttons */}
        <View style={styles.quickAmountsContainer}>
          {quickAmounts.map((value, index) => (
            <Animated.View
              key={value}
              style={{ flex: 1, transform: [{ scale: scaleAnimations[index] }] }}
            >
              <TouchableOpacity
                style={[
                  styles.quickAmountButton,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.accent,
                  },
                ]}
                onPress={() => handleQuickAmount(value, index)}
                activeOpacity={0.7}
              >
                <Text style={[styles.quickAmountText, { color: colors.accent }]}>
                  {value >= 1000 ? `${value / 1000}K` : value}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        {/* Input Currency Card */}
        <View style={[styles.inputCard, { backgroundColor: colors.card }]}>
          <View style={styles.currencyHeader}>
            <View style={styles.currencyLabelRow}>
              <Text style={styles.currencyFlag}>{currencyFlags[baseCurrency]}</Text>
              <Text style={[styles.currencyLabel, { color: colors.text }]}>
                {baseCurrency}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.swapButton, { backgroundColor: colors.accent }]}
              onPress={handleSwapCurrency}
              activeOpacity={0.8}
            >
              <Animated.View style={{ transform: [{ rotate: swapRotate }] }}>
                <Ionicons name="swap-horizontal" size={20} color="#FFFFFF" />
              </Animated.View>
            </TouchableOpacity>
          </View>

          <View style={styles.amountContainer}>
            <Text style={[styles.currencySymbol, { color: colors.textSecondary }]}>
              {currencyIcons[baseCurrency]}
            </Text>
            <Text
              style={[styles.amountText, { color: colors.text }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {amount || '0'}
            </Text>
          </View>
        </View>

        {/* Conversion Results */}
        <View style={styles.conversionsContainer}>
          {conversions.map((conversion) => (
            <View
              key={conversion.currency}
              style={[styles.conversionCard, { backgroundColor: colors.card }]}
            >
              <View style={styles.conversionHeader}>
                <View style={styles.currencyLabelRow}>
                  <Text style={styles.conversionFlag}>
                    {currencyFlags[conversion.currency]}
                  </Text>
                  <Text style={[styles.conversionCurrency, { color: colors.text }]}>
                    {conversion.currency}
                  </Text>
                </View>
                <Ionicons name="trending-up" size={16} color={colors.success} />
              </View>
              <View style={styles.conversionAmountRow}>
                <Text style={[styles.conversionSymbol, { color: colors.textSecondary }]}>
                  {currencyIcons[conversion.currency]}
                </Text>
                <Text
                  style={[styles.conversionAmount, { color: colors.text }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {conversion.amount.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Custom Keypad */}
        <View style={[styles.keypadContainer, { backgroundColor: colors.card }]}>
          {keypadButtons.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.keypadRow}>
              {row.map((button) => (
                <TouchableOpacity
                  key={button}
                  style={[
                    styles.keypadButton,
                    button === '⌫' && { backgroundColor: colors.error + '20' },
                  ]}
                  onPress={() => handleDigitPress(button)}
                  activeOpacity={0.6}
                >
                  {button === '⌫' ? (
                    <Ionicons name="backspace-outline" size={28} color={colors.error} />
                  ) : (
                    <Text
                      style={[
                        styles.keypadButtonText,
                        { color: colors.text },
                        button === '.' && { fontSize: 32 },
                      ]}
                    >
                      {button}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))}
          <TouchableOpacity
            style={[styles.clearButton, { backgroundColor: colors.primary }]}
            onPress={() => handleDigitPress('C')}
            activeOpacity={0.8}
          >
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        </View>

        {/* 7-Day Chart */}
        <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('chartTitle')}
          </Text>
          <View style={styles.chartWrapper}>
            <LineChart
              data={data}
              width={width - 72}
              height={180}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          </View>
        </View>

        {/* Recent Calculations */}
        <View style={styles.recentSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('recentCalculations')}
          </Text>
          {recentCalculations.length > 0 ? (
            recentCalculations.map((calc) => {
              const timeAgo = getTimeAgo(calc.timestamp);
              return (
                <Pressable
                  key={calc.id}
                  style={[styles.recentCard, { backgroundColor: colors.card }]}
                  onPress={() => handleHistoryItemPress(calc)}
                  android_ripple={{ color: colors.primary + '20' }}
                >
                  <View style={styles.recentCardContent}>
                    <View style={styles.recentAmountRow}>
                      <Text style={[styles.recentAmount, { color: colors.text }]}>
                        {currencyIcons[calc.fromCurrency]}{' '}
                        {calc.fromAmount.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}{' '}
                        {calc.fromCurrency}
                      </Text>
                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color={colors.textSecondary}
                      />
                      <Text style={[styles.recentAmount, { color: colors.text }]}>
                        {currencyIcons[calc.toCurrency]}{' '}
                        {calc.toAmount.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}{' '}
                        {calc.toCurrency}
                      </Text>
                    </View>
                    <Text style={[styles.recentTime, { color: colors.textSecondary }]}>
                      {timeAgo}
                    </Text>
                  </View>
                  <Ionicons name="reload-circle" size={24} color={colors.accent} />
                </Pressable>
              );
            })
          ) : (
            <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
              <Ionicons name="calculator-outline" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {t('noCalculations')}
              </Text>
              <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
                {t('noCalculationsDesc')}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  quickAmountsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  quickAmountButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  quickAmountText: {
    fontSize: 18,
    fontWeight: '700',
  },
  inputCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  currencyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  currencyLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencyFlag: {
    fontSize: 24,
  },
  currencyLabel: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  swapButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencySymbol: {
    fontSize: 36,
    fontWeight: '600',
  },
  amountText: {
    flex: 1,
    fontSize: 48,
    fontWeight: 'bold',
    letterSpacing: -1,
  },
  conversionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  conversionCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  conversionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  conversionFlag: {
    fontSize: 20,
  },
  conversionCurrency: {
    fontSize: 16,
    fontWeight: '700',
  },
  conversionAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  conversionSymbol: {
    fontSize: 24,
    fontWeight: '600',
  },
  conversionAmount: {
    flex: 1,
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  keypadContainer: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  keypadButton: {
    flex: 1,
    aspectRatio: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  keypadButtonText: {
    fontSize: 28,
    fontWeight: '600',
  },
  clearButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  chartCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  chartWrapper: {
    alignItems: 'center',
    marginTop: 12,
  },
  chart: {
    borderRadius: 12,
  },
  recentSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  recentCardContent: {
    flex: 1,
  },
  recentAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  recentAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  recentTime: {
    fontSize: 13,
    marginTop: 2,
  },
  emptyState: {
    borderRadius: 16,
    padding: 48,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
