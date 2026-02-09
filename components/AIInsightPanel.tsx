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
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const { generateText, isLoading, error } = useTextGeneration({
    onSuccess: (text) => {
      setIsTyping(true);
      animateText(text);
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

  useEffect(() => {
    if (isLoading) {
      startPulseAnimation();
    } else {
      stopPulseAnimation();
    }
  }, [isLoading, startPulseAnimation, stopPulseAnimation]);

  const generateDailySummary = React.useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const ratesInfo = rates
      .map((r) => `${r.currency} (${r.change >= 0 ? '+' : ''}${r.change.toFixed(2)}%)`)
      .join(', ');

    const language = i18n.language === 'tr' ? 'Turkish' : 'English';

    const prompt = `You are a financial market analyst. Provide a brief 2-3 sentence daily market summary for currency exchange rates in ${language}. Current rates: ${ratesInfo}. Focus on overall market sentiment and key movements. Keep it concise and professional, suitable for a financial app.`;

    await generateText(prompt);
  }, [rates, i18n.language, generateText]);

  useEffect(() => {
    generateDailySummary();
  }, [generateDailySummary]);

  const handleRefresh = () => {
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
                <View>
                  <Text style={[styles.title, { color: colors.text }]}>
                    {t('aiDailyMarketSummary')}
                  </Text>
                  <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    {t('poweredByNewellAI')}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={handleRefresh}
                disabled={isLoading}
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

            {isLoading && !displayedText ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  {t('analyzingMarket')}
                </Text>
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
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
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
