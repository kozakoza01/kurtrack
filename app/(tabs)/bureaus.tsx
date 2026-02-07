import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { Bureau } from '@/types';
import { mockBureaus } from '@/utils/mockData';

const { height } = Dimensions.get('window');

type Filter = 'all' | 'openNow' | 'bestRates' | 'closest';

export default function BureausScreen() {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const [bureaus, setBureaus] = useState<Bureau[]>(mockBureaus);
  const [selectedFilter, setSelectedFilter] = useState<Filter>('all');
  const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      setLocationPermissionDenied(false);
      await Location.getCurrentPositionAsync({});
    } else {
      setLocationPermissionDenied(true);
    }
  };

  const handleEnableLocation = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      t('locationPermissionDenied'),
      t('locationPermissionMessage'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('enableLocation'),
          onPress: () => requestLocationPermission(),
        },
      ]
    );
  };

  const handleFilterPress = (filter: Filter) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedFilter(filter);

    let filtered = [...mockBureaus];
    if (filter === 'openNow') {
      filtered = filtered.filter(b => b.isOpen);
    } else if (filter === 'bestRates') {
      filtered = filtered.filter(b => b.isBestRate);
    }
    // For 'closest', would need to calculate distance

    setBureaus(filtered);
  };

  const handleDirections = (bureau: Bureau) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${bureau.latitude},${bureau.longitude}`;
    Linking.openURL(url);
  };

  const handleCall = (phone: string = '+90 392 000 00 00') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Linking.openURL(`tel:${phone}`);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('bureausTitle')}
        </Text>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        {locationPermissionDenied ? (
          <View style={[styles.locationDenied, { backgroundColor: colors.card }]}>
            <Ionicons name="location-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.locationDeniedTitle, { color: colors.text }]}>
              {t('locationPermissionDenied')}
            </Text>
            <Text style={[styles.locationDeniedMessage, { color: colors.textSecondary }]}>
              {t('locationPermissionMessage')}
            </Text>
            <TouchableOpacity
              style={[styles.enableLocationButton, { backgroundColor: colors.primary }]}
              onPress={handleEnableLocation}
            >
              <Ionicons name="location" size={20} color="#FFFFFF" />
              <Text style={styles.enableLocationText}>{t('enableLocation')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: 35.1856,
              longitude: 33.3823,
              latitudeDelta: 0.5,
              longitudeDelta: 0.5,
            }}
            userInterfaceStyle={isDark ? 'dark' : 'light'}
            showsUserLocation={true}
            showsMyLocationButton={true}
          >
            {bureaus.map((bureau) => (
              <Marker
                key={bureau.id}
                coordinate={{
                  latitude: bureau.latitude,
                  longitude: bureau.longitude,
                }}
                title={bureau.name}
                description={bureau.address}
              >
                <View
                  style={[
                    styles.customMarker,
                    {
                      backgroundColor: bureau.isBestRate ? colors.accent : colors.primary,
                    },
                  ]}
                >
                  <Ionicons name="location" size={20} color="#FFFFFF" />
                </View>
              </Marker>
            ))}
          </MapView>
        )}
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {[
          { key: 'all', icon: 'grid', label: t('all') },
          { key: 'openNow', icon: 'time', label: t('openNow') },
          { key: 'bestRates', icon: 'star', label: t('bestRates') },
          { key: 'closest', icon: 'navigate', label: t('closest') },
        ].map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterButton,
              {
                backgroundColor: selectedFilter === filter.key ? colors.primary : colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => handleFilterPress(filter.key as Filter)}
          >
            <Ionicons
              name={filter.icon as any}
              size={18}
              color={selectedFilter === filter.key ? '#FFFFFF' : colors.text}
            />
            <Text
              style={[
                styles.filterText,
                {
                  color: selectedFilter === filter.key ? '#FFFFFF' : colors.text,
                },
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bureau List */}
      <ScrollView
        style={styles.listContainer}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {bureaus.map((bureau) => (
          <View key={bureau.id} style={[styles.bureauCard, { backgroundColor: colors.card }]}>
            <View style={styles.bureauHeader}>
              <View style={styles.bureauHeaderLeft}>
                <Text style={[styles.bureauName, { color: colors.text }]}>
                  {bureau.name}
                </Text>
                {bureau.isBestRate && (
                  <View style={[styles.bestRateBadge, { backgroundColor: colors.accent }]}>
                    <Ionicons name="trophy" size={12} color="#FFFFFF" />
                    <Text style={styles.bestRateText}>{t('bestRate')}</Text>
                  </View>
                )}
              </View>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color={colors.accent} />
                <Text style={[styles.ratingText, { color: colors.text }]}>
                  {bureau.rating.toFixed(1)}
                </Text>
                <Text style={[styles.reviewText, { color: colors.textSecondary }]}>
                  ({bureau.reviewCount} {t('reviews')})
                </Text>
              </View>
            </View>

            <View style={styles.statusContainer}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: bureau.isOpen ? colors.success : colors.error },
                ]}
              />
              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                {bureau.isOpen ? t('open') : t('closed')}
              </Text>
              {bureau.isOpen && bureau.closingTime && (
                <Text style={[styles.statusTime, { color: colors.textSecondary }]}>
                  • {t('closesAt')} {bureau.closingTime}
                </Text>
              )}
              {!bureau.isOpen && bureau.openingTime && (
                <Text style={[styles.statusTime, { color: colors.textSecondary }]}>
                  • {t('opensAt')} {bureau.openingTime}
                </Text>
              )}
            </View>

            <Text style={[styles.address, { color: colors.textSecondary }]}>
              {bureau.address}
            </Text>

            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                onPress={() => handleDirections(bureau)}
              >
                <Ionicons name="navigate" size={18} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>{t('getDirections')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.success }]}
                onPress={() => handleCall()}
              >
                <Ionicons name="call" size={18} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>{t('call')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  mapContainer: {
    height: height * 0.3,
    borderRadius: 16,
    overflow: 'hidden',
    marginHorizontal: 20,
  },
  map: {
    flex: 1,
  },
  customMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  filtersContainer: {
    marginTop: 16,
  },
  filtersContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
    marginTop: 16,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  bureauCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  bureauHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bureauHeaderLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bureauName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  bestRateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bestRateText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  reviewText: {
    fontSize: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusTime: {
    fontSize: 14,
  },
  address: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  locationDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
  },
  locationDeniedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  locationDeniedMessage: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  enableLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  enableLocationText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
