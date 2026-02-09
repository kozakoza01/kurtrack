import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Animated,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

/** Safely trigger haptic feedback - no-op on unsupported platforms */
const safeHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
  try {
    Haptics.impactAsync(style).catch(() => {});
  } catch {
    // Haptics not available on this platform
  }
};

const { width } = Dimensions.get('window');

interface OnboardingPage {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  titleKey: string;
  descKey: string;
}

const pages: OnboardingPage[] = [
  {
    id: '1',
    icon: 'trending-up',
    titleKey: 'onboarding1Title',
    descKey: 'onboarding1Desc',
  },
  {
    id: '2',
    icon: 'location',
    titleKey: 'onboarding2Title',
    descKey: 'onboarding2Desc',
  },
  {
    id: '3',
    icon: 'notifications',
    titleKey: 'onboarding3Title',
    descKey: 'onboarding3Desc',
  },
];

interface OnboardingProps {
  onFinish: () => void;
}

export default function Onboarding({ onFinish }: OnboardingProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = useCallback(() => {
    safeHaptic(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < pages.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      // Use scrollToOffset as a more reliable alternative to scrollToIndex
      try {
        flatListRef.current?.scrollToOffset({
          offset: nextIndex * width,
          animated: true,
        });
      } catch {
        // Fallback: try scrollToIndex
        try {
          flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
        } catch {
          // If all scrolling methods fail, still update the index
          console.warn('Unable to scroll FlatList');
        }
      }
    } else {
      onFinish();
    }
  }, [currentIndex, onFinish]);

  const handleSkip = useCallback(() => {
    safeHaptic(Haptics.ImpactFeedbackStyle.Light);
    onFinish();
  }, [onFinish]);

  const renderItem = ({ item }: { item: OnboardingPage }) => (
    <View style={[styles.page, { width }]}>
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: colors.primary + '20' },
        ]}
      >
        <Ionicons name={item.icon} size={80} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>
        {t(item.titleKey)}
      </Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        {t(item.descKey)}
      </Text>
    </View>
  );

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {pages.map((_, index) => {
        const inputRange = [
          (index - 1) * width,
          index * width,
          (index + 1) * width,
        ];

        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [10, 30, 10],
          extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.3, 1, 0.3],
          extrapolate: 'clamp',
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: dotWidth,
                backgroundColor: colors.primary,
                opacity,
              },
            ]}
          />
        );
      })}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={[styles.skipText, { color: colors.textSecondary }]}>
          {t('skip')}
        </Text>
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={pages}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(
            event.nativeEvent.contentOffset.x / width
          );
          setCurrentIndex(index);
        }}
        onScrollToIndexFailed={(info) => {
          // Handle scroll failure by scrolling to offset instead
          const offset = info.index * width;
          flatListRef.current?.scrollToOffset({ offset, animated: true });
          setTimeout(() => {
            setCurrentIndex(info.index);
          }, 100);
        }}
        keyExtractor={(item) => item.id}
      />

      {renderDots()}

      <Pressable
        style={({ pressed }) =>
          StyleSheet.flatten([
            styles.button,
            { backgroundColor: colors.accent },
            pressed ? styles.buttonPressed : undefined,
          ])
        }
        onPress={handleNext}
      >
        <Text style={styles.buttonText}>
          {currentIndex === pages.length - 1 ? t('start') : t('next') || 'Next'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  skipButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '600',
  },
  page: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  dot: {
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  button: {
    marginHorizontal: 20,
    marginBottom: 50,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
