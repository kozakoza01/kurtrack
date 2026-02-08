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

interface LanguageSelectorProps {
  visible: boolean;
  currentLanguage: string;
  onSelectLanguage: (language: string) => void;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const languages = [
  {
    code: 'tr',
    name: 'Türkçe',
    nativeName: 'Türkçe',
    flag: '🇹🇷',
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
  },
];

export default function LanguageSelector({
  visible,
  currentLanguage,
  onSelectLanguage,
  onClose,
}: LanguageSelectorProps) {
  const { colors } = useTheme();
  const [selectedLanguage, setSelectedLanguage] = useState(currentLanguage);

  const handleSelectLanguage = (code: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedLanguage(code);
    onSelectLanguage(code);
    setTimeout(() => {
      onClose();
    }, 300);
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
                <Ionicons name="language" size={24} color={colors.primary} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>
                {currentLanguage === 'tr' ? 'Dil Seçin' : 'Select Language'}
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {currentLanguage === 'tr'
                  ? 'Tercih ettiğiniz dili seçin'
                  : 'Choose your preferred language'}
              </Text>
            </View>

            {/* Language Options */}
            <View style={styles.languageList}>
              {languages.map((language, index) => (
                <TouchableOpacity
                  key={language.code}
                  style={[
                    styles.languageOption,
                    {
                      backgroundColor:
                        selectedLanguage === language.code
                          ? colors.primary + '15'
                          : colors.background,
                      borderColor:
                        selectedLanguage === language.code
                          ? colors.primary
                          : colors.border,
                      marginTop: index > 0 ? 12 : 0,
                    },
                  ]}
                  onPress={() => handleSelectLanguage(language.code)}
                  activeOpacity={0.7}
                >
                  <View style={styles.languageLeft}>
                    <View style={styles.flagContainer}>
                      <Text style={styles.flag}>{language.flag}</Text>
                    </View>
                    <View style={styles.languageInfo}>
                      <Text
                        style={[
                          styles.languageName,
                          {
                            color:
                              selectedLanguage === language.code
                                ? colors.primary
                                : colors.text,
                          },
                        ]}
                      >
                        {language.nativeName}
                      </Text>
                      <Text
                        style={[
                          styles.languageSubtitle,
                          {
                            color:
                              selectedLanguage === language.code
                                ? colors.primary + 'CC'
                                : colors.textSecondary,
                          },
                        ]}
                      >
                        {language.name}
                      </Text>
                    </View>
                  </View>

                  {selectedLanguage === language.code && (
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
                {currentLanguage === 'tr'
                  ? 'Dil değişikliği anında uygulanacaktır'
                  : 'Language change will take effect immediately'}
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
  languageList: {
    marginBottom: 16,
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
  },
  languageLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  flagContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  flag: {
    fontSize: 32,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  languageSubtitle: {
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
