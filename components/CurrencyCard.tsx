import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Polyline } from 'react-native-svg';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { ExchangeRate } from '@/types';
import { formatCurrency, formatPercentage } from '@/utils/formatters';

interface CurrencyCardProps {
  rate: ExchangeRate;
  onPress: () => void;
  onInfoPress: () => void;
}

export default function CurrencyCard({ rate, onPress, onInfoPress }: CurrencyCardProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const isPositive = rate.change >= 0;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const handleInfoPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onInfoPress();
  };

  // Generate mini sparkline data (last 7 points)
  const generateSparklineData = () => {
    const points: number[] = [];
    const baseValue = rate.buy;
    for (let i = 6; i >= 0; i--) {
      points.push(baseValue + (Math.random() - 0.5) * 0.5 - (i * 0.05));
    }
    return points;
  };

  const sparklineData = generateSparklineData();
  const sparklineWidth = 60;
  const sparklineHeight = 20;

  // Normalize data for SVG rendering
  const minValue = Math.min(...sparklineData);
  const maxValue = Math.max(...sparklineData);
  const range = maxValue - minValue || 1;

  const sparklinePoints = sparklineData
    .map((value, index) => {
      const x = (index / (sparklineData.length - 1)) * sparklineWidth;
      const y = sparklineHeight - ((value - minValue) / range) * sparklineHeight;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <Pressable
      style={({ pressed }) =>
        StyleSheet.flatten([
          styles.card,
          {
            backgroundColor: colors.card,
            shadowColor: colors.shadowColor,
          },
          pressed ? styles.cardPressed : undefined,
        ])
      }
      onPress={handlePress}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: colors.text }]}>
            {rate.currency} / TL
          </Text>
          <Svg width={sparklineWidth} height={sparklineHeight} style={styles.sparkline}>
            <Polyline
              points={sparklinePoints}
              fill="none"
              stroke={isPositive ? colors.success : colors.error}
              strokeWidth="2"
            />
          </Svg>
        </View>
        <View style={styles.headerRight}>
          <View
            style={[
              styles.changeContainer,
              {
                backgroundColor: isPositive
                  ? colors.success + '20'
                  : colors.error + '20',
              },
            ]}
          >
            <Ionicons
              name={isPositive ? 'arrow-up' : 'arrow-down'}
              size={16}
              color={isPositive ? colors.success : colors.error}
            />
            <Text
              style={[
                styles.changeText,
                { color: isPositive ? colors.success : colors.error },
              ]}
            >
              {formatPercentage(rate.change)}
            </Text>
          </View>
          <TouchableOpacity onPress={handleInfoPress} style={styles.infoButton}>
            <Ionicons name="information-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.ratesContainer}>
        <View style={styles.rateItem}>
          <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>
            {t('buy')}
          </Text>
          <Text style={[styles.rateValue, { color: colors.text }]}>
            {formatCurrency(rate.buy, '')}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.rateItem}>
          <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>
            {t('sell')}
          </Text>
          <Text style={[styles.rateValue, { color: colors.text }]}>
            {formatCurrency(rate.sell, '')}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    marginHorizontal: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  sparkline: {
    marginTop: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoButton: {
    padding: 4,
  },
  ratesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rateItem: {
    flex: 1,
  },
  rateLabel: {
    fontSize: 14,
    marginBottom: 6,
    fontWeight: '500',
  },
  rateValue: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  divider: {
    width: 1,
    height: 40,
    marginHorizontal: 16,
  },
});
