import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          shadowColor: colors.shadowColor,
        },
        pressed && styles.cardPressed,
      ]}
      onPress={handlePress}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {rate.currency} / TL
        </Text>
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
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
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
    fontSize: 13,
    marginBottom: 4,
  },
  rateValue: {
    fontSize: 20,
    fontWeight: '600',
  },
  divider: {
    width: 1,
    height: 40,
    marginHorizontal: 16,
  },
});
