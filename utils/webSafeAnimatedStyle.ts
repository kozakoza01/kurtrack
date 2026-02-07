import { Platform, StyleSheet, StyleProp, ViewStyle } from 'react-native';

/**
 * Creates a web-safe style for use with react-native-reanimated's Animated.View.
 *
 * On web, style arrays passed to reanimated's Animated.View may not be
 * properly flattened before reaching the DOM, causing the error:
 * "Failed to set an indexed property [0] on CSSStyleDeclaration"
 *
 * This utility flattens style arrays on web (where animated styles are plain objects)
 * while preserving the array format on native (where reanimated uses special
 * proxies/descriptors that must remain unflattened for animation to work).
 */
export function webSafeAnimatedStyle(
  ...styles: (StyleProp<ViewStyle> | Record<string, unknown>)[]
): StyleProp<ViewStyle> {
  if (Platform.OS === 'web') {
    return StyleSheet.flatten(styles as StyleProp<ViewStyle>[]) as ViewStyle;
  }
  return styles as StyleProp<ViewStyle>;
}
