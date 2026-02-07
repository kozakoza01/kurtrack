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
}

export function ShimmerPlaceholder({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}: ShimmerPlaceholderProps) {
  const { isDark } = useTheme();
  const translateX = useSharedValue(-1);

  useEffect(() => {
    translateX.value = withRepeat(
      withTiming(1, { duration: 1500 }),
      -1,
      false
    );
  }, [translateX]);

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

  const baseColor = isDark ? '#374151' : '#E5E7EB';
  const highlightColor = isDark ? '#4B5563' : '#F3F4F6';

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
          colors={[baseColor, highlightColor, baseColor]}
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
