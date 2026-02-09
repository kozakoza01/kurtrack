import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
  TextInput,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { Bureau } from '@/types';
import { mockBureaus } from '@/utils/mockData';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { webSafeAnimatedStyle } from '@/utils/webSafeAnimatedStyle';

/** Safely trigger haptic feedback - no-op on unsupported platforms */
const safeHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
  try {
    Haptics.impactAsync(style).catch(() => {});
  } catch {
    // Haptics not available on this platform
  }
};


type Filter = 'all' | 'openNow' | 'bestRates' | 'closest';

const SPRING_CONFIG = {
  damping: 15,
  stiffness: 150,
  mass: 0.5,
};

export default function BureausScreen() {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const [bureaus, setBureaus] = useState<Bureau[]>(mockBureaus);
  const [selectedFilter, setSelectedFilter] = useState<Filter>('all');
  const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);
  const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBureau, setSelectedBureau] = useState<Bureau | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);

  const selectedScale = useSharedValue(0);
  const snapPoints = useMemo(() => ['15%', '50%', '85%'], []);

  const getDistanceFromLatLonInKm = useCallback((
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) *
        Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return Math.round(d * 10) / 10;
  }, []);

  const deg2rad = (deg: number): number => {
    return deg * (Math.PI / 180);
  };

  const calculateDistances = useCallback(() => {
    if (!userLocation) return;

    const bureausWithDistance = mockBureaus.map((bureau) => {
      const distance = getDistanceFromLatLonInKm(
        userLocation.coords.latitude,
        userLocation.coords.longitude,
        bureau.latitude,
        bureau.longitude
      );
      return { ...bureau, distance };
    });

    setBureaus(bureausWithDistance);
  }, [userLocation, getDistanceFromLatLonInKm]);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  useEffect(() => {
    if (userLocation) {
      calculateDistances();
    }
  }, [userLocation, calculateDistances]);

  const requestLocationPermission = async () => {
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationPermissionDenied(false);
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setUserLocation(location);

        // Center map on user location (guard against web where methods may not exist)
        if (mapRef.current) {
          try {
            if (typeof mapRef.current.animateToRegion === 'function') {
              mapRef.current.animateToRegion({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.5,
                longitudeDelta: 0.5,
              }, 1000);
            }
          } catch (e) {
            console.warn('Map animateToRegion not available:', e);
          }
        }
      } else {
        setLocationPermissionDenied(true);
      }
    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setTimeout(() => setIsLoading(false), 1000);
    }
  };

  const handleEnableLocation = () => {
    safeHaptic(Haptics.ImpactFeedbackStyle.Medium);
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
    safeHaptic(Haptics.ImpactFeedbackStyle.Light);
    setSelectedFilter(filter);

    let filtered = [...mockBureaus];

    if (filter === 'openNow') {
      filtered = filtered.filter((b) => b.isOpen);
    } else if (filter === 'bestRates') {
      filtered = filtered.filter((b) => b.isBestRate);
    } else if (filter === 'closest' && userLocation) {
      filtered = filtered.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }

    // Apply distance calculations
    if (userLocation) {
      filtered = filtered.map((bureau) => {
        const distance = getDistanceFromLatLonInKm(
          userLocation.coords.latitude,
          userLocation.coords.longitude,
          bureau.latitude,
          bureau.longitude
        );
        return { ...bureau, distance };
      });
    }

    setBureaus(filtered);
  };

  const handleDirections = (bureau: Bureau) => {
    safeHaptic(Haptics.ImpactFeedbackStyle.Medium);
    const url = Platform.select({
      ios: `maps:0,0?q=${bureau.name}@${bureau.latitude},${bureau.longitude}`,
      android: `geo:0,0?q=${bureau.latitude},${bureau.longitude}(${bureau.name})`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${bureau.latitude},${bureau.longitude}`,
    });
    Linking.openURL(url);
  };

  const handleCall = useCallback((phone: string) => {
    safeHaptic(Haptics.ImpactFeedbackStyle.Medium);
    Linking.openURL(`tel:${phone}`);
  }, []);

  const handleMarkerPress = useCallback((bureau: Bureau) => {
    safeHaptic(Haptics.ImpactFeedbackStyle.Light);
    setSelectedBureau(bureau);
    selectedScale.value = withSpring(1, SPRING_CONFIG);

    // Animate map to marker (guard against web where animateCamera may not exist)
    if (mapRef.current) {
      try {
        if (typeof mapRef.current.animateCamera === 'function') {
          mapRef.current.animateCamera({
            center: {
              latitude: bureau.latitude,
              longitude: bureau.longitude,
            },
            zoom: 12,
          }, { duration: 500 });
        } else if (typeof mapRef.current.animateToRegion === 'function') {
          // Fallback to animateToRegion if animateCamera is not available
          mapRef.current.animateToRegion({
            latitude: bureau.latitude,
            longitude: bureau.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }, 500);
        }
      } catch (e) {
        console.warn('Map animation not available:', e);
      }
    }

    // Expand bottom sheet
    bottomSheetRef.current?.snapToIndex(2);
  }, [selectedScale]);

  const handleCloseDetail = () => {
    safeHaptic(Haptics.ImpactFeedbackStyle.Light);
    selectedScale.value = withSpring(0, SPRING_CONFIG);
    setTimeout(() => setSelectedBureau(null), 300);
  };

  const filteredBureaus = useMemo(() => {
    return bureaus.filter((bureau) =>
      bureau.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bureau.address.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [bureaus, searchQuery]);

  const mapStyle = isDark
    ? [
        { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
      ]
    : [];

  const animatedDetailStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      selectedScale.value,
      [0, 1],
      [0.8, 1],
      Extrapolate.CLAMP
    );

    const opacity = interpolate(
      selectedScale.value,
      [0, 1],
      [0, 1],
      Extrapolate.CLAMP
    );

    return {
      transform: [{ scale }],
      opacity,
    };
  });

  const renderBureauItem = useCallback(({ item }: { item: Bureau }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => handleMarkerPress(item)}
    >
      <View style={[styles.bureauCard, { backgroundColor: colors.card }]}>
        <View style={styles.bureauHeader}>
          <View style={styles.bureauHeaderLeft}>
            <Text style={[styles.bureauName, { color: colors.text }]}>
              {item.name}
            </Text>
            {item.isBestRate && (
              <LinearGradient
                colors={['#F59E0B', '#F97316']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.bestRateBadge}
              >
                <Ionicons name="trophy" size={10} color="#FFFFFF" />
                <Text style={styles.bestRateText}>{t('bestRate')}</Text>
              </LinearGradient>
            )}
            {item.isTrusted && (
              <View style={[styles.trustedBadge, { backgroundColor: colors.primary }]}>
                <Ionicons name="shield-checkmark" size={10} color="#FFFFFF" />
                <Text style={styles.trustedText}>{t('trusted')}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.bureauInfo}>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={[styles.ratingText, { color: colors.text }]}>
              {item.rating.toFixed(1)}
            </Text>
            <Text style={[styles.reviewText, { color: colors.textSecondary }]}>
              ({item.reviewCount})
            </Text>
          </View>

          {item.distance !== undefined && (
            <View style={styles.distanceContainer}>
              <Ionicons name="navigate" size={14} color={colors.primary} />
              <Text style={[styles.distanceText, { color: colors.primary }]}>
                {item.distance} km
              </Text>
            </View>
          )}
        </View>

        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: item.isOpen ? colors.success : colors.error },
            ]}
          />
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            {item.isOpen ? t('open') : t('closed')}
          </Text>
          {item.isOpen && item.closingTime && (
            <Text style={[styles.statusTime, { color: colors.textSecondary }]}>
              • {t('closesAt')} {item.closingTime}
            </Text>
          )}
          {!item.isOpen && item.openingTime && (
            <Text style={[styles.statusTime, { color: colors.textSecondary }]}>
              • {t('opensAt')} {item.openingTime}
            </Text>
          )}
        </View>

        <Text style={[styles.address, { color: colors.textSecondary }]} numberOfLines={1}>
          {item.address}
        </Text>
      </View>
    </TouchableOpacity>
  ), [colors, t, handleMarkerPress]);

  const SkeletonLoader = () => (
    <View style={[styles.skeletonCard, { backgroundColor: colors.card }]}>
      <View style={[styles.skeletonLine, styles.skeletonTitle, { backgroundColor: colors.border }]} />
      <View style={[styles.skeletonLine, styles.skeletonSubtitle, { backgroundColor: colors.border }]} />
      <View style={[styles.skeletonLine, styles.skeletonText, { backgroundColor: colors.border }]} />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            {t('bureausTitle')}
          </Text>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder={t('searchBureaus')}
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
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
                size={16}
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
        </View>
      </SafeAreaView>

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
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: 35.1856,
              longitude: 33.3823,
              latitudeDelta: 0.5,
              longitudeDelta: 0.5,
            }}
            customMapStyle={mapStyle}
            showsUserLocation={true}
            showsMyLocationButton={true}
            showsCompass={true}
            showsScale={true}
          >
            {filteredBureaus.map((bureau) => (
              <Marker
                key={bureau.id}
                coordinate={{
                  latitude: bureau.latitude,
                  longitude: bureau.longitude,
                }}
                onPress={() => handleMarkerPress(bureau)}
              >
                <View style={styles.markerContainer}>
                  {bureau.isBestRate && (
                    <View style={styles.glowEffect} />
                  )}
                  <LinearGradient
                    colors={
                      bureau.isBestRate
                        ? ['#F59E0B', '#F97316']
                        : [colors.primary, '#2563EB']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.customMarker}
                  >
                    <Ionicons name="business" size={16} color="#FFFFFF" />
                  </LinearGradient>
                </View>
              </Marker>
            ))}
          </MapView>
        )}
      </View>

      {/* Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        index={1}
        snapPoints={snapPoints}
        backgroundStyle={{
          backgroundColor: colors.card,
        }}
        handleIndicatorStyle={{
          backgroundColor: colors.textSecondary,
        }}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <SkeletonLoader />
            <SkeletonLoader />
            <SkeletonLoader />
          </View>
        ) : selectedBureau ? (
          <Animated.View style={webSafeAnimatedStyle(styles.detailContainer, animatedDetailStyle)}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleCloseDetail}
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>

            <View style={styles.detailHeader}>
              <Text style={[styles.detailTitle, { color: colors.text }]}>
                {selectedBureau.name}
              </Text>
              <View style={styles.detailBadges}>
                {selectedBureau.isBestRate && (
                  <LinearGradient
                    colors={['#F59E0B', '#F97316']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.detailBestRateBadge}
                  >
                    <Ionicons name="trophy" size={14} color="#FFFFFF" />
                    <Text style={styles.detailBadgeText}>{t('bestRate')}</Text>
                  </LinearGradient>
                )}
                {selectedBureau.isTrusted && (
                  <View style={[styles.detailTrustedBadge, { backgroundColor: colors.primary }]}>
                    <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
                    <Text style={styles.detailBadgeText}>{t('trusted')}</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.detailRating}>
              <Ionicons name="star" size={18} color="#F59E0B" />
              <Text style={[styles.detailRatingText, { color: colors.text }]}>
                {selectedBureau.rating.toFixed(1)}
              </Text>
              <Text style={[styles.detailReviewText, { color: colors.textSecondary }]}>
                ({selectedBureau.reviewCount} {t('reviews')})
              </Text>
            </View>

            <View style={styles.detailInfo}>
              <View style={styles.detailInfoItem}>
                <Ionicons name="location" size={20} color={colors.primary} />
                <Text style={[styles.detailInfoText, { color: colors.text }]}>
                  {selectedBureau.address}
                </Text>
              </View>

              {selectedBureau.phone && (
                <TouchableOpacity
                  style={styles.detailInfoItem}
                  onPress={() => handleCall(selectedBureau.phone!)}
                >
                  <Ionicons name="call" size={20} color={colors.primary} />
                  <Text style={[styles.detailInfoText, { color: colors.primary }]}>
                    {selectedBureau.phone}
                  </Text>
                </TouchableOpacity>
              )}

              <View style={styles.detailInfoItem}>
                <Ionicons
                  name="time"
                  size={20}
                  color={selectedBureau.isOpen ? colors.success : colors.error}
                />
                <Text style={[styles.detailInfoText, { color: colors.text }]}>
                  {selectedBureau.isOpen
                    ? `${t('open')} • ${t('closesAt')} ${selectedBureau.closingTime}`
                    : `${t('closed')} • ${t('opensAt')} ${selectedBureau.openingTime}`}
                </Text>
              </View>

              {selectedBureau.distance !== undefined && (
                <View style={styles.detailInfoItem}>
                  <Ionicons name="navigate" size={20} color={colors.primary} />
                  <Text style={[styles.detailInfoText, { color: colors.text }]}>
                    {selectedBureau.distance} km {t('away')}
                  </Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={[styles.directionsButton, { backgroundColor: colors.primary }]}
              onPress={() => handleDirections(selectedBureau)}
            >
              <Ionicons name="navigate" size={24} color="#FFFFFF" />
              <Text style={styles.directionsButtonText}>{t('getDirections')}</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <BottomSheetFlatList
            data={filteredBureaus}
            renderItem={renderBureauItem}
            keyExtractor={(item: Bureau) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    zIndex: 10,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowEffect: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F97316',
    opacity: 0.3,
  },
  customMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  loadingContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  skeletonCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  skeletonLine: {
    borderRadius: 8,
    marginBottom: 8,
  },
  skeletonTitle: {
    width: '60%',
    height: 20,
  },
  skeletonSubtitle: {
    width: '40%',
    height: 16,
  },
  skeletonText: {
    width: '80%',
    height: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 100,
  },
  bureauCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  bureauHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  bureauHeaderLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  bureauName: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  bestRateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  bestRateText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  trustedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  trustedText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  bureauInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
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
    fontWeight: '500',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceText: {
    fontSize: 14,
    fontWeight: '600',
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
    fontSize: 13,
    fontWeight: '600',
  },
  statusTime: {
    fontSize: 13,
    fontWeight: '500',
  },
  address: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  locationDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  locationDeniedTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  locationDeniedMessage: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  enableLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  enableLocationText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  detailContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 8,
  },
  detailHeader: {
    marginBottom: 16,
  },
  detailTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  detailBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  detailBestRateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  detailTrustedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  detailBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  detailRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 24,
  },
  detailRatingText: {
    fontSize: 20,
    fontWeight: '700',
  },
  detailReviewText: {
    fontSize: 16,
    fontWeight: '500',
  },
  detailInfo: {
    marginBottom: 24,
    gap: 16,
  },
  detailInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailInfoText: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
    lineHeight: 22,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  directionsButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
