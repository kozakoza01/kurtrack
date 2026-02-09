import React, { useState, useEffect } from 'react';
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
import { aiCacheService } from '@/services/aiCacheService';
import { ShimmerPlaceholder } from './ShimmerPlaceholder';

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
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [cacheHit, setCacheHit] = useState(false);
  const [isCheckingCache, setIsCheckingCache] = useState(false);
  const [shouldRegenerate, setShouldRegenerate] = useState(false);

  const { generateText, isLoading, error } = useTextGeneration({
    onSuccess: (text) => {
      setIsTyping(true);
      animateText(text);
      // Cache the result
      cacheResult(text);
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const animateText = (text: string) => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex <= text.length) {
        setDisplayedText(text.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 15);
  };

  const cacheResult = async (text: string) => {
    await aiCacheService.cacheCurrencyInsight(
      currency,
      text,
      buy,
      sell,
      change,
      i18n.language,
      chartData
    );
  };

  const checkCacheAndShouldRegenerate = async () => {
    setIsCheckingCache(true);
    setCacheHit(false);
    setShouldRegenerate(false);

    try {
      // Check if we have a cached insight
      const cachedInsight = await aiCacheService.getCurrencyInsight(
        currency,
        i18n.language
      );

      if (cachedInsight) {
        // Check if price changed significantly (0.5%)
        const shouldRegen = await aiCacheService.shouldRegenerateInsight(
          currency,
          buy
        );

        setShouldRegenerate(shouldRegen);

        if (!shouldRegen) {
          // Cache hit and price hasn't changed significantly
          setCacheHit(true);
          setDisplayedText(cachedInsight.insight_text);
          console.log(`✅ AI Cache HIT for ${currency} - Zero cost!`);
        } else {
          console.log(`⚡ Price changed >0.5% for ${currency} - Regenerating`);
        }
      } else {
        console.log(`⚡ No cache for ${currency} - Will generate on expand`);
      }
    } catch (error) {
      console.error('Error checking cache:', error);
    } finally {
      setIsCheckingCache(false);
    }
  };

  useEffect(() => {
    if (expanded && !displayedText && !isLoading) {
      checkCacheAndShouldRegenerate().then(() => {
        // If we should regenerate or have no cache, generate new analysis
        if (shouldRegenerate || !cacheHit) {
          generateAnalysis();
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, currency, buy]);

  const handleAnalyze = async () => {
    if (expanded && displayedText) {
      // Collapse
      setExpanded(false);
      return;
    }

    if (!expanded) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setExpanded(true);
    }
  };

  const generateAnalysis = async () => {
    const language = i18n.language === 'tr' ? 'Turkish' : 'English';
    const trend = change >= 0 ? 'rising' : 'falling';
    const trendTr = change >= 0 ? 'yükseliş' : 'düşüş';
    const trendText = i18n.language === 'tr' ? trendTr : trend;

    const prompt = `You are a currency market analyst. Analyze ${currency}/TRY in ${language}. Current buy rate: ${buy.toFixed(4)}, sell rate: ${sell.toFixed(4)}, 24h change: ${change.toFixed(2)}% (${trendText} trend). Provide 2-3 brief sentences (under 150 words) about: 1) Recent performance, 2) Key resistance/support levels (if applicable), 3) Brief outlook. Be concise and professional.`;

    await generateText(prompt, { model: 'gpt-4o-mini' }); // Cost-efficient model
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
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text style={[styles.buttonText, { color: colors.text }]}>
                    {t('aiSmartAnalysis')}
                  </Text>
                  {expanded && cacheHit && !shouldRegenerate && (
                    <View style={[styles.cacheBadge, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)' }]}>
                      <Ionicons name="flash" size={9} color="#22C55E" />
                      <Text style={[styles.cacheText, { color: '#22C55E' }]}>
                        {t('cached')}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
            {isLoading || isCheckingCache ? (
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
          {isCheckingCache || (isLoading && !displayedText) ? (
            <View style={styles.shimmerContainer}>
              <ShimmerPlaceholder
                visible={false}
                shimmerColors={[
                  isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
                  isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.15)',
                  isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
                ]}
                style={styles.shimmerLine}
              />
              <ShimmerPlaceholder
                visible={false}
                shimmerColors={[
                  isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
                  isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.15)',
                  isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
                ]}
                width="85%"
                height={14}
                borderRadius={4}
              />
              <ShimmerPlaceholder
                visible={false}
                shimmerColors={[
                  isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
                  isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.15)',
                  isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
                ]}
                width="60%"
                height={14}
                borderRadius={4}
              />
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  {isCheckingCache ? t('checkingCache') : t('analyzingCurrency')}
                </Text>
              </View>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={colors.error} />
              <Text style={[styles.errorText, { color: colors.error }]}>
                {t('aiAnalysisError')}
              </Text>
            </View>
          ) : displayedText ? (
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
                {displayedText}
                {isTyping && <Text style={styles.cursor}>|</Text>}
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
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  cacheBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
  },
  cacheText: {
    fontSize: 8,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  analysisContainer: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.15)',
  },
  shimmerContainer: {
    gap: 8,
  },
  shimmerLine: {
    height: 14,
    borderRadius: 4,
    width: '100%',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    marginTop: 4,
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
  cursor: {
    fontWeight: '300',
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
