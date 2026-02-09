import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useTextGeneration } from '@fastshot/ai';
import * as Haptics from 'expo-haptics';
import { aiCacheService } from '@/services/aiCacheService';
import { ShimmerPlaceholder } from './ShimmerPlaceholder';

interface AIInsightPanelProps {
  rates: {
    currency: string;
    change: number;
    buy: number;
  }[];
}

export default function AIInsightPanel({ rates }: AIInsightPanelProps) {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isCheckingCache, setIsCheckingCache] = useState(true);
  const [cacheHit, setCacheHit] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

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
    }, 20);
  };

  const startPulseAnimation = React.useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const stopPulseAnimation = React.useCallback(() => {
    pulseAnim.setValue(1);
  }, [pulseAnim]);

  const startShimmerAnimation = React.useCallback(() => {
    shimmerAnim.setValue(0);
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      })
    ).start();
  }, [shimmerAnim]);

  const stopShimmerAnimation = React.useCallback(() => {
    shimmerAnim.stopAnimation();
  }, [shimmerAnim]);

  useEffect(() => {
    if (isLoading || isCheckingCache) {
      startPulseAnimation();
      startShimmerAnimation();
    } else {
      stopPulseAnimation();
      stopShimmerAnimation();
    }
  }, [isLoading, isCheckingCache, startPulseAnimation, stopPulseAnimation, startShimmerAnimation, stopShimmerAnimation]);

  const cacheResult = async (text: string) => {
    const ratesSnapshot = rates.map((r) => ({
      currency: r.currency,
      change: r.change,
      buy: r.buy,
    }));

    await aiCacheService.cacheMarketSummary(
      text,
      ratesSnapshot,
      i18n.language
    );
  };

  const checkCacheAndGenerate = React.useCallback(async () => {
    setIsCheckingCache(true);
    setCacheHit(false);

    try {
      // First, check if we have a cached summary
      const cachedSummary = await aiCacheService.getMarketSummary(i18n.language);

      if (cachedSummary) {
        // Cache hit! Use the cached summary
        setCacheHit(true);
        setIsCheckingCache(false);
        setIsTyping(true);
        animateText(cachedSummary.summary_text);
        console.log('✅ AI Cache HIT - Zero cost!');
        return;
      }

      // Cache miss - generate new summary
      console.log('⚡ AI Cache MISS - Generating new summary');
      setIsCheckingCache(false);
      await generateDailySummary();
    } catch (error) {
      console.error('Error checking cache:', error);
      setIsCheckingCache(false);
      await generateDailySummary();
    }
  }, [rates, i18n.language]);

  const generateDailySummary = React.useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const ratesInfo = rates
      .map((r) => `${r.currency} (${r.change >= 0 ? '+' : ''}${r.change.toFixed(2)}%)`)
      .join(', ');

    const language = i18n.language === 'tr' ? 'Turkish' : 'English';

    const prompt = `You are a financial market analyst. Provide a brief 2-3 sentence daily market summary for currency exchange rates in ${language}. Current rates: ${ratesInfo}. Focus on overall market sentiment and key movements. Keep it concise and professional (under 150 words), suitable for a financial app.`;

    await generateText(prompt, { model: 'gpt-4o-mini' }); // Cost-efficient model
  }, [rates, i18n.language, generateText]);

  useEffect(() => {
    // Cleanup expired cache on mount
    aiCacheService.cleanupExpiredCache();

    // Check cache and generate if needed
    checkCacheAndGenerate();
  }, [checkCacheAndGenerate]);

  const handleRefresh = () => {
    // Force regenerate (bypass cache)
    generateDailySummary();
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: pulseAnim }] }]}>
      <LinearGradient
        colors={
          isDark
            ? ['rgba(79, 70, 229, 0.15)', 'rgba(219, 39, 119, 0.15)']
            : ['rgba(99, 102, 241, 0.12)', 'rgba(236, 72, 153, 0.12)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <BlurView
          intensity={isDark ? 30 : 60}
          tint={isDark ? 'dark' : 'light'}
          style={styles.blurContainer}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <View style={styles.titleContainer}>
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: isDark
                        ? 'rgba(147, 51, 234, 0.3)'
                        : 'rgba(147, 51, 234, 0.15)',
                    },
                  ]}
                >
                  <Ionicons
                    name="sparkles"
                    size={20}
                    color={isDark ? '#A78BFA' : '#8B5CF6'}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.title, { color: colors.text }]}>
                      {t('aiDailyMarketSummary')}
                    </Text>
                    {cacheHit && (
                      <View style={[styles.cacheBadge, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)' }]}>
                        <Ionicons name="flash" size={10} color="#22C55E" />
                        <Text style={[styles.cacheText, { color: '#22C55E' }]}>
                          {t('cached')}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    {t('poweredByNewellAI')}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={handleRefresh}
                disabled={isLoading || isCheckingCache}
                style={({ pressed }) => [
                  styles.refreshButton,
                  pressed && styles.refreshButtonPressed,
                ]}
              >
                <Ionicons
                  name="refresh"
                  size={18}
                  color={colors.primary}
                />
              </Pressable>
            </View>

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
                  width="90%"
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
                  width="70%"
                  height={14}
                  borderRadius={4}
                />
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                    {isCheckingCache ? t('checkingCache') : t('analyzingMarket')}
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
            ) : (
              <>
                <Text style={[styles.insightText, { color: colors.text }]}>
                  {displayedText}
                  {isTyping && <Text style={styles.cursor}>|</Text>}
                </Text>

                <View style={[styles.disclaimer, { backgroundColor: colors.border + '30' }]}>
                  <Ionicons
                    name="information-circle-outline"
                    size={14}
                    color={colors.textSecondary}
                  />
                  <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
                    {t('aiDisclaimer')}
                  </Text>
                </View>
              </>
            )}
          </View>
        </BlurView>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 24,
    marginBottom: 20,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  gradient: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  blurContainer: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  cacheBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  cacheText: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  refreshButtonPressed: {
    opacity: 0.6,
    transform: [{ scale: 0.95 }],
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
    marginTop: 8,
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
  insightText: {
    fontSize: 15,
    lineHeight: 22,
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
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  disclaimerText: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
    lineHeight: 16,
  },
});
