import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@fastshot/auth';
import { useCloudSync } from '@/hooks/useCloudSync';

interface WatchlistManagerProps {
  visible: boolean;
  onClose: () => void;
  currentOrder: string[];
  onSave: (newOrder: string[]) => void;
}

const ALL_CURRENCIES = ['EUR', 'USD', 'GBP', 'TRY', 'CHF', 'JPY', 'CAD', 'AUD'];

export default function WatchlistManager({
  visible,
  onClose,
  currentOrder,
  onSave,
}: WatchlistManagerProps) {
  const { colors } = useTheme();
  const { isAuthenticated } = useAuth();
  const { savePreferences } = useCloudSync();
  const [tempOrder, setTempOrder] = useState(currentOrder);
  const [selectedCurrencies, setSelectedCurrencies] = useState(new Set(currentOrder));

  const handleToggleCurrency = (currency: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newSelected = new Set(selectedCurrencies);

    if (newSelected.has(currency)) {
      if (newSelected.size <= 1) {
        Alert.alert('Error', 'You must have at least one currency in your watchlist');
        return;
      }
      newSelected.delete(currency);
      setTempOrder(tempOrder.filter((c) => c !== currency));
    } else {
      newSelected.add(currency);
      setTempOrder([...tempOrder, currency]);
    }

    setSelectedCurrencies(newSelected);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newOrder = [...tempOrder];
    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
    setTempOrder(newOrder);
  };

  const handleMoveDown = (index: number) => {
    if (index === tempOrder.length - 1) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newOrder = [...tempOrder];
    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    setTempOrder(newOrder);
  };

  const handleSave = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSave(tempOrder);

    if (isAuthenticated) {
      await savePreferences({
        watchlist_order: tempOrder,
        favorite_currencies: tempOrder,
      });
    }

    onClose();
  };

  const handleReset = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const defaultOrder = ['EUR', 'USD', 'GBP'];
    setTempOrder(defaultOrder);
    setSelectedCurrencies(new Set(defaultOrder));
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Customize Watchlist
          </Text>
          <TouchableOpacity
            onPress={handleReset}
            style={styles.resetButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="refresh" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Instructions */}
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <Ionicons name="information-circle" size={24} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              Select currencies to display on your home screen and reorder them by tapping the
              arrows
            </Text>
          </View>

          {/* Selected Currencies */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Watchlist</Text>
          {tempOrder.map((currency, index) => (
            <View
              key={currency}
              style={[
                styles.currencyItem,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.currencyLeft}>
                <View style={[styles.currencyBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.currencySymbol}>{currency}</Text>
                </View>
                <Text style={[styles.currencyName, { color: colors.text }]}>{currency}</Text>
              </View>
              <View style={styles.currencyActions}>
                <TouchableOpacity
                  onPress={() => handleMoveUp(index)}
                  disabled={index === 0}
                  style={[
                    styles.actionButton,
                    { opacity: index === 0 ? 0.3 : 1 },
                  ]}
                >
                  <Ionicons name="chevron-up" size={20} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleMoveDown(index)}
                  disabled={index === tempOrder.length - 1}
                  style={[
                    styles.actionButton,
                    { opacity: index === tempOrder.length - 1 ? 0.3 : 1 },
                  ]}
                >
                  <Ionicons name="chevron-down" size={20} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleToggleCurrency(currency)}
                  style={[styles.removeButton, { backgroundColor: colors.error + '20' }]}
                >
                  <Ionicons name="close" size={18} color={colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {/* Available Currencies */}
          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>
            Add More Currencies
          </Text>
          {ALL_CURRENCIES.filter((c) => !selectedCurrencies.has(c)).map((currency) => (
            <TouchableOpacity
              key={currency}
              style={[
                styles.currencyItem,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => handleToggleCurrency(currency)}
            >
              <View style={styles.currencyLeft}>
                <View style={[styles.currencyBadge, { backgroundColor: colors.textSecondary }]}>
                  <Text style={styles.currencySymbol}>{currency}</Text>
                </View>
                <Text style={[styles.currencyName, { color: colors.text }]}>{currency}</Text>
              </View>
              <Ionicons name="add-circle" size={28} color={colors.primary} />
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Save Button */}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: colors.primary }]}
            onPress={handleSave}
          >
            <Ionicons name="checkmark" size={24} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Save Watchlist</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  closeButton: {
    width: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  resetButton: {
    width: 40,
    alignItems: 'flex-end',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  currencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currencyBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencySymbol: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  currencyName: {
    fontSize: 16,
    fontWeight: '600',
  },
  currencyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
