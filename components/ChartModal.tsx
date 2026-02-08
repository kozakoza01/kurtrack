import React, { useEffect } from 'react';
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
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { webSafeAnimatedStyle } from '@/utils/webSafeAnimatedStyle';
import { LineChart } from 'react-native-chart-kit';
import { Currency } from '@/types';
import { generateChartData } from '@/utils/mockData';
import AICurrencyAnalysis from './AICurrencyAnalysis';

const { width } = Dimensions.get('window');

interface ChartModalProps {
  visible: boolean;
  currency: Currency;
  onClose: () => void;
  currentBuy?: number;
  currentSell?: number;
  currentChange?: number;
}

export default function ChartModal({
  visible,
  currency,
  onClose,
  currentBuy = 0,
  currentSell = 0,
  currentChange = 0,
}: ChartModalProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();

  // Animation values
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(50);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 300 });
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
      });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(50, { duration: 200 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const animatedContentStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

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
    color: (opacity = 1) => `rgba(249, 115, 22, ${opacity})`,
    labelColor: (opacity = 1) => colors.textSecondary,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '3',
      stroke: '#F97316',
      fill: '#FFFFFF',
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: colors.border,
      strokeWidth: 1,
    },
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View style={webSafeAnimatedStyle(styles.backdrop, animatedBackdropStyle)}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <BlurView intensity={20} style={StyleSheet.absoluteFill} tint="dark" />
        </Animated.View>
        <Animated.View style={webSafeAnimatedStyle(styles.modalContent, { backgroundColor: colors.background }, animatedContentStyle)}>
          <View style={styles.dragHandle}>
            <View style={[styles.dragHandleBar, { backgroundColor: colors.border }]} />
          </View>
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

            {/* AI Currency Analysis */}
            <AICurrencyAnalysis
              currency={currency}
              buy={currentBuy}
              sell={currentSell}
              change={currentChange}
              chartData={chartData}
            />
          </ScrollView>
        </Animated.View>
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
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingBottom: 24,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 20,
  },
  dragHandle: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  dragHandleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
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
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
