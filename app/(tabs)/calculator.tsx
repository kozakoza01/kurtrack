import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Pressable,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart } from 'react-native-chart-kit';
import { Currency, Calculation } from '@/types';
import { generateChartData } from '@/utils/mockData';

const { width } = Dimensions.get('window');

const quickAmounts = [100, 200, 500, 1000];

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
};

export default function CalculatorScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [fromCurrency, setFromCurrency] = useState<Currency>('EUR');
  const [toCurrency, setToCurrency] = useState<Currency>('TL');
  const [amount, setAmount] = useState('100');
  const [result, setResult] = useState('3520.00');
  const [recentCalculations, setRecentCalculations] = useState<Calculation[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadRecentCalculations();
  }, []);

  useEffect(() => {
    calculateConversion();
  }, [amount, fromCurrency, toCurrency]);

  const loadRecentCalculations = async () => {
    try {
      const stored = await AsyncStorage.getItem('recentCalculations');
      if (stored) {
        setRecentCalculations(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading calculations:', error);
    }
  };

  const saveCalculation = async (calc: Calculation) => {
    const updated = [calc, ...recentCalculations.slice(0, 2)];
    setRecentCalculations(updated);
    try {
      await AsyncStorage.setItem('recentCalculations', JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving calculation:', error);
    }
  };

  const calculateConversion = () => {
    if (!amount || fromCurrency === toCurrency) {
      setResult('0.00');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount)) {
      setResult('0.00');
      return;
    }

    const rateKey = `${fromCurrency}-${toCurrency}`;
    const rate = exchangeRates[rateKey] || 1;
    const converted = numAmount * rate;

    setResult(converted.toFixed(2));

    // Save calculation
    if (numAmount > 0) {
      const calc: Calculation = {
        id: Date.now().toString(),
        fromCurrency,
        toCurrency,
        fromAmount: numAmount,
        toAmount: converted,
        timestamp: new Date(),
      };
      saveCalculation(calc);
    }
  };

  const handleQuickAmount = (value: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAmount(value.toString());
  };

  const handleReverse = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleCopy = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await Clipboard.setStringAsync(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const chartData = generateChartData(7);
  const data = {
    labels: chartData.map(d => d.date.split(' ')[1]),
    datasets: [
      {
        data: chartData.map(d => d.value),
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('calculatorTitle')}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Amount Buttons */}
        <View style={styles.quickAmountsContainer}>
          {quickAmounts.map((value) => (
            <TouchableOpacity
              key={value}
              style={[
                styles.quickAmountButton,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.accent,
                },
              ]}
              onPress={() => handleQuickAmount(value)}
            >
              <Text style={[styles.quickAmountText, { color: colors.accent }]}>
                {value}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* From Currency */}
        <View style={[styles.inputCard, { backgroundColor: colors.card }]}>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={colors.textSecondary}
            />
            <View style={[styles.pickerContainer, { backgroundColor: colors.primary }]}>
              <Picker
                selectedValue={fromCurrency}
                onValueChange={(value) => setFromCurrency(value as Currency)}
                style={styles.picker}
                dropdownIconColor="#FFFFFF"
              >
                <Picker.Item label="TL" value="TL" color="#FFFFFF" />
                <Picker.Item label="EUR" value="EUR" color="#FFFFFF" />
                <Picker.Item label="USD" value="USD" color="#FFFFFF" />
                <Picker.Item label="GBP" value="GBP" color="#FFFFFF" />
              </Picker>
            </View>
          </View>
        </View>

        {/* Reverse Button */}
        <View style={styles.reverseContainer}>
          <TouchableOpacity
            style={[styles.reverseButton, { backgroundColor: colors.accent }]}
            onPress={handleReverse}
          >
            <Ionicons name="swap-vertical" size={24} color="#FFFFFF" />
            <Text style={styles.reverseText}>{t('convert')}</Text>
          </TouchableOpacity>
        </View>

        {/* To Currency */}
        <View style={[styles.inputCard, { backgroundColor: colors.card }]}>
          <View style={styles.inputRow}>
            <View style={styles.resultContainer}>
              <Text style={[styles.resultText, { color: colors.text }]}>
                {result}
              </Text>
            </View>
            <View style={[styles.pickerContainer, { backgroundColor: colors.primary }]}>
              <Picker
                selectedValue={toCurrency}
                onValueChange={(value) => setToCurrency(value as Currency)}
                style={styles.picker}
                dropdownIconColor="#FFFFFF"
              >
                <Picker.Item label="TL" value="TL" color="#FFFFFF" />
                <Picker.Item label="EUR" value="EUR" color="#FFFFFF" />
                <Picker.Item label="USD" value="USD" color="#FFFFFF" />
                <Picker.Item label="GBP" value="GBP" color="#FFFFFF" />
              </Picker>
            </View>
          </View>
          <TouchableOpacity style={styles.copyButton} onPress={handleCopy}>
            <Ionicons
              name={copied ? 'checkmark-circle' : 'copy-outline'}
              size={24}
              color={copied ? colors.success : colors.textSecondary}
            />
            {copied && (
              <Text style={[styles.copiedText, { color: colors.success }]}>
                {t('copied')}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* 7-Day Chart */}
        <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('recentCalculations')}
          </Text>
          <View style={styles.chartWrapper}>
            <LineChart
              data={data}
              width={width - 80}
              height={180}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          </View>
        </View>

        {/* Recent Calculations */}
        {recentCalculations.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t('recentCalculations')}
            </Text>
            {recentCalculations.map((calc) => (
              <Pressable
                key={calc.id}
                style={[styles.recentCard, { backgroundColor: colors.card }]}
                onPress={() => {
                  setFromCurrency(calc.fromCurrency);
                  setToCurrency(calc.toCurrency);
                  setAmount(calc.fromAmount.toString());
                }}
              >
                <View style={styles.recentRow}>
                  <Text style={[styles.recentAmount, { color: colors.text }]}>
                    {calc.fromAmount.toFixed(2)} {calc.fromCurrency}
                  </Text>
                  <Ionicons name="arrow-forward" size={20} color={colors.textSecondary} />
                  <Text style={[styles.recentAmount, { color: colors.text }]}>
                    {calc.toAmount.toFixed(2)} {calc.toCurrency}
                  </Text>
                </View>
                <Text style={[styles.recentTime, { color: colors.textSecondary }]}>
                  {new Date(calc.timestamp).toLocaleTimeString()}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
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
  quickAmountsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  quickAmountButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  quickAmountText: {
    fontSize: 16,
    fontWeight: '600',
  },
  inputCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 32,
    fontWeight: 'bold',
  },
  resultContainer: {
    flex: 1,
  },
  resultText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  pickerContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    width: 100,
  },
  picker: {
    color: '#FFFFFF',
    height: 50,
  },
  reverseContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  reverseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  reverseText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  copiedText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chartCard: {
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  chartWrapper: {
    alignItems: 'center',
    marginTop: 12,
  },
  chart: {
    borderRadius: 12,
  },
  recentSection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  recentCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  recentAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  recentTime: {
    fontSize: 12,
  },
});
