import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useTextGeneration } from '@fastshot/ai';
import * as Haptics from 'expo-haptics';
import { Currency } from '@/types';

interface AICurrencyAnalysisProps {
  currency: Currency;
  buy: number;
  sell: number;
  change: number;
  chartData?: { date: string; value: number }[];
}

export default function AICurrencyAnalysis({
  currency,
  buy,
  sell,
  change,
  chartData,
}: AICurrencyAnalysisProps) {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const { generateText, data, isLoading, error } = useTextGeneration({
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const handleAnalyze = async () => {
    if (expanded && data) {
      setExpanded(false);
      return;
    }

    if (!data) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setExpanded(true);

      const language = i18n.language === 'tr' ? 'Turkish' : 'English';
      const trend = change >= 0 ? 'rising' : 'falling';
      const trendTr = change >= 0 ? 'yükseliş' : 'düşüş';
      const trendText = i18n.language === 'tr' ? trendTr : trend;

      const prompt = `You are a currency market analyst. Analyze ${currency}/TRY in ${language}. Current buy rate: ${buy.toFixed(4)}, sell rate: ${sell.toFixed(4)}, 24h change: ${change.toFixed(2)}% (${trendText} trend). Provide 2-3 sentences about: 1) Recent performance, 2) Key resistance/support levels (if applicable), 3) Brief outlook. Be concise and professional.`;

      await generateText(prompt);
    } else {
      setExpanded(!expanded);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={handleAnalyze}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
        ]}
      >
        <LinearGradient
          colors={
            isDark
              ? ['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.15)']
              : ['rgba(99, 102, 241, 0.1)', 'rgba(139, 92, 246, 0.1)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          <View style={styles.buttonContent}>
            <View style={styles.buttonLeft}>
              <View
                style={[
                  styles.iconBadge,
                  {
                    backgroundColor: isDark
                      ? 'rgba(139, 92, 246, 0.3)'
                      : 'rgba(139, 92, 246, 0.2)',
                  },
                ]}
              >
                <Ionicons
                  name="analytics"
                  size={18}
                  color={isDark ? '#A78BFA' : '#8B5CF6'}
                />
              </View>
              <Text style={[styles.buttonText, { color: colors.text }]}>
                {t('aiSmartAnalysis')}
              </Text>
            </View>
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons
                name={expanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={colors.textSecondary}
              />
            )}
          </View>
        </LinearGradient>
      </Pressable>

      {expanded && (
        <View style={[styles.analysisContainer, { backgroundColor: colors.card }]}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                {t('analyzingCurrency')}
              </Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={colors.error} />
              <Text style={[styles.errorText, { color: colors.error }]}>
                {t('aiAnalysisError')}
              </Text>
            </View>
          ) : data ? (
            <>
              <View style={styles.analysisHeader}>
                <Ionicons
                  name="bulb"
                  size={18}
                  color={isDark ? '#A78BFA' : '#8B5CF6'}
                />
                <Text style={[styles.analysisTitle, { color: colors.text }]}>
                  {t('aiInsights')}
                </Text>
              </View>
              <Text style={[styles.analysisText, { color: colors.text }]}>
                {data}
              </Text>
              <View
                style={[
                  styles.disclaimer,
                  { backgroundColor: colors.border + '30' },
                ]}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={12}
                  color={colors.textSecondary}
                />
                <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
                  {t('aiDisclaimer')}
                </Text>
              </View>
            </>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  button: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  gradient: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  buttonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  analysisContainer: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.15)',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '500',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  analysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  analysisTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  analysisText: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  disclaimerText: {
    fontSize: 10,
    fontWeight: '500',
    flex: 1,
    lineHeight: 14,
  },
});
