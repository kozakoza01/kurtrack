import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';

interface UpdateFrequencySelectorProps {
  visible: boolean;
  currentFrequency: string;
  onSelectFrequency: (frequency: string) => void;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const frequencies = [
  {
    value: '1',
    icon: 'flash' as keyof typeof Ionicons.glyphMap,
  },
  {
    value: '5',
    icon: 'time' as keyof typeof Ionicons.glyphMap,
  },
  {
    value: '15',
    icon: 'timer' as keyof typeof Ionicons.glyphMap,
  },
  {
    value: '30',
    icon: 'hourglass' as keyof typeof Ionicons.glyphMap,
  },
  {
    value: '60',
    icon: 'alarm' as keyof typeof Ionicons.glyphMap,
  },
];

export default function UpdateFrequencySelector({
  visible,
  currentFrequency,
  onSelectFrequency,
  onClose,
}: UpdateFrequencySelectorProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [selectedFrequency, setSelectedFrequency] = useState(currentFrequency);

  const handleSelectFrequency = (value: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedFrequency(value);
    onSelectFrequency(value);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const getFrequencyLabel = (value: string) => {
    const num = parseInt(value);
    if (num === 1) {
      return t('oneMinute');
    } else if (num === 60) {
      return t('oneHour');
    } else {
      return `${num} ${t('minutes')}`;
    }
  };

  const getFrequencyDescription = (value: string) => {
    const num = parseInt(value);
    if (num === 1) {
      return t('updateEveryMinute');
    } else if (num === 60) {
      return t('updateEveryHour');
    } else {
      return t('updateEveryXMinutes', { count: num });
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <BlurView intensity={80} style={styles.backdrop} tint="dark">
        <TouchableOpacity
          style={styles.backdropTouchable}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            {/* Header */}
            <View style={styles.header}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="time" size={24} color={colors.primary} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>
                {t('selectUpdateFrequencyTitle')}
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {t('selectUpdateFrequencySubtitle')}
              </Text>
            </View>

            {/* Frequency Options */}
            <View style={styles.frequencyList}>
              {frequencies.map((frequency, index) => (
                <TouchableOpacity
                  key={frequency.value}
                  style={[
                    styles.frequencyOption,
                    {
                      backgroundColor:
                        selectedFrequency === frequency.value
                          ? colors.primary + '15'
                          : colors.background,
                      borderColor:
                        selectedFrequency === frequency.value
                          ? colors.primary
                          : colors.border,
                      marginTop: index > 0 ? 12 : 0,
                    },
                  ]}
                  onPress={() => handleSelectFrequency(frequency.value)}
                  activeOpacity={0.7}
                >
                  <View style={styles.frequencyLeft}>
                    <View
                      style={[
                        styles.iconBox,
                        {
                          backgroundColor:
                            selectedFrequency === frequency.value
                              ? colors.primary + '20'
                              : colors.border + '40',
                        },
                      ]}
                    >
                      <Ionicons
                        name={frequency.icon}
                        size={24}
                        color={
                          selectedFrequency === frequency.value
                            ? colors.primary
                            : colors.textSecondary
                        }
                      />
                    </View>
                    <View style={styles.frequencyInfo}>
                      <Text
                        style={[
                          styles.frequencyName,
                          {
                            color:
                              selectedFrequency === frequency.value
                                ? colors.primary
                                : colors.text,
                          },
                        ]}
                      >
                        {getFrequencyLabel(frequency.value)}
                      </Text>
                      <Text
                        style={[
                          styles.frequencySubtitle,
                          {
                            color:
                              selectedFrequency === frequency.value
                                ? colors.primary + 'CC'
                                : colors.textSecondary,
                          },
                        ]}
                      >
                        {getFrequencyDescription(frequency.value)}
                      </Text>
                    </View>
                  </View>

                  {selectedFrequency === frequency.value && (
                    <View
                      style={[
                        styles.checkmark,
                        { backgroundColor: colors.primary },
                      ]}
                    >
                      <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Info Text */}
            <View style={[styles.infoBox, { backgroundColor: colors.primary + '10' }]}>
              <Ionicons name="information-circle" size={16} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                {t('updateFrequencyInfo')}
              </Text>
            </View>
          </View>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdropTouchable: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContainer: {
    width: SCREEN_WIDTH - 48,
    maxWidth: 400,
  },
  modalContent: {
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 20,
  },
  frequencyList: {
    marginBottom: 16,
  },
  frequencyOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
  },
  frequencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  frequencyInfo: {
    flex: 1,
  },
  frequencyName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  frequencySubtitle: {
    fontSize: 14,
  },
  checkmark: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  infoText: {
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
});
