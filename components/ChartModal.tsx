import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Dimensions,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { LineChart } from 'react-native-chart-kit';
import { Currency } from '@/types';
import { generateChartData } from '@/utils/mockData';

const { width } = Dimensions.get('window');

interface ChartModalProps {
  visible: boolean;
  currency: Currency;
  onClose: () => void;
}

export default function ChartModal({ visible, currency, onClose }: ChartModalProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();

  const chartData = generateChartData(7);
  const values = chartData.map(d => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;

  const data = {
    labels: chartData.map(d => d.date.split(' ')[1]), // Just day number
    datasets: [
      {
        data: values,
        color: (opacity = 1) => `rgba(249, 115, 22, ${opacity})`, // Orange
        strokeWidth: 3,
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
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: colors.accent,
    },
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              {currency} / TL - {t('chartTitle')}
            </Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.chartContainer}>
              <LineChart
                data={data}
                width={width - 48}
                height={220}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
              />
            </View>

            <View style={styles.statsContainer}>
              <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                <Ionicons name="arrow-down" size={24} color={colors.success} />
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  {t('min')}
                </Text>
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {min.toFixed(2)} TL
                </Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                <Ionicons name="arrow-up" size={24} color={colors.error} />
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  {t('max')}
                </Text>
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {max.toFixed(2)} TL
                </Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                <Ionicons name="stats-chart" size={24} color={colors.primary} />
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  {t('avg')}
                </Text>
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {avg.toFixed(2)} TL
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  chart: {
    borderRadius: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
