import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/contexts/ThemeContext';
import { webSafeAnimatedStyle } from '@/utils/webSafeAnimatedStyle';

interface ShimmerPlaceholderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
  visible?: boolean; // Support visible prop (when false, shows shimmer)
  shimmerColors?: string[]; // Custom shimmer colors [base, highlight, base]
}

export function ShimmerPlaceholder({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
  visible = true,
  shimmerColors,
}: ShimmerPlaceholderProps) {
  const { isDark } = useTheme();
  const translateX = useSharedValue(-1);

  useEffect(() => {
    if (!visible) {
      translateX.value = withRepeat(
        withTiming(1, { duration: 1500 }),
        -1,
        false
      );
    }
  }, [translateX, visible]);

  const animatedStyle = useAnimatedStyle(() => {
    const outputRange = typeof width === 'number' ? [0, width] : [0, 300];
    return {
      transform: [
        {
          translateX: interpolate(
            translateX.value,
            [-1, 1],
            outputRange
          ),
        },
      ],
    };
  });

  const defaultBaseColor = isDark ? '#374151' : '#E5E7EB';
  const defaultHighlightColor = isDark ? '#4B5563' : '#F3F4F6';

  const baseColor = shimmerColors?.[0] || defaultBaseColor;
  const highlightColor = shimmerColors?.[1] || defaultHighlightColor;
  const endColor = shimmerColors?.[2] || baseColor;

  return (
    <View
      style={StyleSheet.flatten([
        styles.container,
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: baseColor,
        },
        style,
      ])}
    >
      <Animated.View style={webSafeAnimatedStyle(styles.shimmer, animatedStyle)}>
        <LinearGradient
          colors={[baseColor, highlightColor, endColor]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    flex: 1,
  },
});
