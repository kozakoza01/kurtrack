/**
 * Web shim for react-native-maps.
 * Provides placeholder components that render gracefully on web
 * since native map components use codegenNativeComponent which is unavailable in react-native-web.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MapView = React.forwardRef<View, any>(({ style, children, ...props }, ref) => {
  return (
    <View style={[webStyles.container, style]} ref={ref}>
      <View style={webStyles.placeholder}>
        <Text style={webStyles.icon}>🗺️</Text>
        <Text style={webStyles.label}>Map View</Text>
        <Text style={webStyles.sublabel}>Available on mobile devices</Text>
      </View>
      {children}
    </View>
  );
});

MapView.displayName = 'MapView';

const Marker = (_props: any) => null;
const Callout = (_props: any) => null;
const Polygon = (_props: any) => null;
const Polyline = (_props: any) => null;
const Circle = (_props: any) => null;
const Overlay = (_props: any) => null;
const Heatmap = (_props: any) => null;
const UrlTile = (_props: any) => null;
const WMSTile = (_props: any) => null;
const Geojson = (_props: any) => null;

const PROVIDER_GOOGLE = 'google';
const PROVIDER_DEFAULT = null;

const webStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F0FE',
    borderRadius: 16,
    overflow: 'hidden',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A3A5C',
    marginBottom: 4,
  },
  sublabel: {
    fontSize: 14,
    color: '#6B7C93',
  },
});

export {
  Marker,
  Callout,
  Polygon,
  Polyline,
  Circle,
  Overlay,
  Heatmap,
  UrlTile,
  WMSTile,
  Geojson,
  PROVIDER_GOOGLE,
  PROVIDER_DEFAULT,
};

export default MapView;
