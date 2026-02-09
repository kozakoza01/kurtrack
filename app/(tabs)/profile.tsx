import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@fastshot/auth';
import { useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { ShimmerPlaceholder } from '@/components/ShimmerPlaceholder';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Safely trigger haptic feedback - no-op on unsupported platforms */
const safeHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
  try {
    Haptics.impactAsync(style).catch(() => {});
  } catch {
    // Haptics not available on this platform
  }
};

const safeHapticNotification = (type: Haptics.NotificationFeedbackType) => {
  try {
    Haptics.notificationAsync(type).catch(() => {});
  } catch {
    // Haptics not available on this platform
  }
};

interface UserProfile {
  full_name: string;
  avatar_url: string | null;
  primary_currency: string;
}

export default function ProfileScreen() {
  const { user, signOut, isAuthenticated } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [primaryCurrency, setPrimaryCurrency] = useState('EUR');
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadProfile();
    } else {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAuthenticated]);

  const loadProfile = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setProfile(data);
        setFullName(data.full_name || '');
        setPrimaryCurrency(data.primary_currency);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setIsSaving(true);
    safeHaptic(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          full_name: fullName,
          primary_currency: primaryCurrency,
        })
        .eq('id', user.id);

      if (error) throw error;

      setProfile({
        ...profile!,
        full_name: fullName,
        primary_currency: primaryCurrency,
      });

      setIsEditing(false);
      Alert.alert(t('success'), t('profileUpdated'));
    } catch (error) {
      console.error('Error saving profile:', error);
      safeHapticNotification(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        t('error'),
        t('unableToSaveProfile'),
        [{ text: t('ok'), style: 'default' }]
      );
    } finally {
      setIsSaving(false);
    }
  };

  const performSignOut = async () => {
    setIsSigningOut(true);
    safeHapticNotification(Haptics.NotificationFeedbackType.Success);

    try {
      // Sign out from auth provider
      await signOut();

      // Clear any additional local data
      await AsyncStorage.multiRemove([
        'recentCalculations',
        'cachedRates',
        'cachedRatesTime',
      ]);

      // AuthProvider will handle the redirect automatically to the login screen
      // No need to manually navigate - the AuthProvider routes config handles it
    } catch (error) {
      console.error('Error signing out:', error);
      setIsSigningOut(false);
      safeHapticNotification(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        t('error'),
        t('unableToSignOut'),
        [{
          text: t('ok'),
          style: 'default',
        }]
      );
    }
  };

  const handleSignOut = () => {
    safeHaptic(Haptics.ImpactFeedbackStyle.Medium);

    // On web, Alert.alert with buttons may not work reliably;
    // use window.confirm as a fallback
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(t('signOutConfirm'));
      if (confirmed) {
        performSignOut();
      }
      return;
    }

    Alert.alert(
      t('signOut'),
      t('signOutConfirm'),
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('signOut'),
          style: 'destructive',
          onPress: () => performSignOut(),
        },
      ]
    );
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
        edges={['top']}
      >
        <View style={styles.notAuthContainer}>
          <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
            <Ionicons name="person" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.notAuthTitle, { color: colors.text }]}>
            {t('signInToSync')}
          </Text>
          <Text style={[styles.notAuthDesc, { color: colors.textSecondary }]}>
            {t('signInToSyncDesc')}
          </Text>
          <TouchableOpacity
            style={styles.signInButton}
            onPress={() => router.push('/(auth)/login')}
          >
            <LinearGradient
              colors={['#1E3A8A', '#1E40AF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.signInButtonText}>{t('signIn')}</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.createButton, { borderColor: colors.border }]}
            onPress={() => router.push('/(auth)/signup')}
          >
            <Text style={[styles.createButtonText, { color: colors.text }]}>
              {t('createAccount')}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('profileTitle')}</Text>
        {!isEditing && (
          <TouchableOpacity
            onPress={() => {
              safeHaptic(Haptics.ImpactFeedbackStyle.Light);
              setIsEditing(true);
            }}
            style={[styles.editButton, { backgroundColor: colors.card }]}
          >
            <Ionicons name="create-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          {isLoading ? (
            <View style={styles.shimmerContainer}>
              <ShimmerPlaceholder width={100} height={100} borderRadius={50} style={styles.avatarShimmer} />
              <ShimmerPlaceholder width={150} height={24} style={styles.nameShimmer} />
              <ShimmerPlaceholder width={200} height={16} style={styles.emailShimmer} />
            </View>
          ) : (
            <>
              <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
                {profile?.avatar_url ? (
                  <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
                ) : (
                  <Text style={styles.avatarText}>
                    {fullName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                  </Text>
                )}
                <TouchableOpacity
                  style={[styles.avatarEdit, { backgroundColor: colors.accent }]}
                  onPress={() => {
                    safeHaptic(Haptics.ImpactFeedbackStyle.Light);
                    Alert.alert(t('uploadPhoto'), t('uploadPhotoComingSoon'));
                  }}
                >
                  <Ionicons name="camera" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {isEditing ? (
                <View style={styles.editForm}>
                  <TextInput
                    style={[
                      styles.editInput,
                      {
                        color: colors.text,
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder={t('fullName')}
                    placeholderTextColor={colors.textSecondary}
                  />

                  <View style={styles.currencySelector}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>
                      {t('primaryCurrency')}
                    </Text>
                    <View style={styles.currencyButtons}>
                      {['EUR', 'USD', 'GBP'].map((curr) => (
                        <TouchableOpacity
                          key={curr}
                          style={[
                            styles.currencyButton,
                            {
                              backgroundColor:
                                primaryCurrency === curr ? colors.primary : colors.background,
                              borderColor: colors.border,
                            },
                          ]}
                          onPress={() => {
                            safeHaptic(Haptics.ImpactFeedbackStyle.Light);
                            setPrimaryCurrency(curr);
                          }}
                        >
                          <Text
                            style={[
                              styles.currencyButtonText,
                              {
                                color: primaryCurrency === curr ? '#FFFFFF' : colors.text,
                              },
                            ]}
                          >
                            {curr}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.editActions}>
                    <TouchableOpacity
                      style={[styles.cancelButton, { borderColor: colors.border }]}
                      onPress={() => {
                        safeHaptic(Haptics.ImpactFeedbackStyle.Light);
                        setIsEditing(false);
                        setFullName(profile?.full_name || '');
                        setPrimaryCurrency(profile?.primary_currency || 'EUR');
                      }}
                    >
                      <Text style={[styles.cancelButtonText, { color: colors.text }]}>
                        {t('cancel')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.saveButton, { opacity: isSaving ? 0.7 : 1 }]}
                      onPress={handleSaveProfile}
                      disabled={isSaving}
                    >
                      <LinearGradient
                        colors={[colors.primary, '#1E40AF']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.saveButtonGradient}
                      >
                        {isSaving ? (
                          <ActivityIndicator color="#FFFFFF" />
                        ) : (
                          <Text style={styles.saveButtonText}>{t('save')}</Text>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>
                  <Text style={[styles.profileName, { color: colors.text }]}>
                    {fullName || t('user')}
                  </Text>
                  <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
                    {user?.email}
                  </Text>
                  <View style={[styles.currencyBadge, { backgroundColor: colors.primary + '20' }]}>
                    <Ionicons name="cash" size={16} color={colors.primary} />
                    <Text style={[styles.currencyBadgeText, { color: colors.primary }]}>
                      {primaryCurrency}
                    </Text>
                  </View>
                </>
              )}
            </>
          )}
        </View>

        {/* Account Stats */}
        {!isEditing && (
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Ionicons name="notifications" size={24} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.text }]}>0</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {t('activeAlarms')}
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Ionicons name="calculator" size={24} color={colors.accent} />
              <Text style={[styles.statValue, { color: colors.text }]}>0</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {t('calculations')}
              </Text>
            </View>
          </View>
        )}

        {/* Sign Out */}
        {!isEditing && (
          <TouchableOpacity
            style={[
              styles.signOutButton,
              {
                backgroundColor: colors.error,
                opacity: isSigningOut ? 0.7 : 1
              }
            ]}
            onPress={handleSignOut}
            disabled={isSigningOut}
            activeOpacity={0.8}
          >
            {isSigningOut ? (
              <>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.signOutText}>{t('signingOut')}</Text>
              </>
            ) : (
              <>
                <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
                <Text style={styles.signOutText}>{t('signOut')}</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  profileCard: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  shimmerContainer: {
    alignItems: 'center',
  },
  avatarShimmer: {
    marginBottom: 20,
  },
  nameShimmer: {
    marginBottom: 8,
  },
  emailShimmer: {
    marginBottom: 12,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  avatarEdit: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 15,
    marginBottom: 16,
  },
  currencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  currencyBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  editForm: {
    width: '100%',
    gap: 20,
  },
  editInput: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  currencySelector: {
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  currencyButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  currencyButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  currencyButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 32,
  },
  signOutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  notAuthContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  notAuthTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  notAuthDesc: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  signInButton: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  gradientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  signInButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  createButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
