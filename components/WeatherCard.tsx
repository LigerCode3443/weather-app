import type { WeatherByCityResponse } from '@/services/weatherService';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const DETAILS_APPROX_HEIGHT = 225;

const ICON_BASE = 'https://openweathermap.org/img/wn';

type Props = {
  weather: WeatherByCityResponse;
  labels?: {
    feelsLike?: string;
    humidity?: string;
    pressure?: string;
    wind?: string;
    visibility?: string;
    moreInfo?: string;
  };
};

export function WeatherCard({ weather, labels = {} }: Props) {
  const expanded = useSharedValue(0);

  const {
    feelsLike = 'Feels like',
    humidity = 'Humidity',
    pressure = 'Pressure',
    wind = 'Wind',
    visibility = 'Visibility',
    moreInfo = 'More information',
  } = labels;

  const toggle = () => {
    expanded.value = withTiming(expanded.value === 1 ? 0 : 1, { duration: 250 });
  };

  const accordionStyle = useAnimatedStyle(() => ({
    height: interpolate(expanded.value, [0, 1], [0, DETAILS_APPROX_HEIGHT]),
    overflow: 'hidden' as const,
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(expanded.value, [0, 1], [0, 180])}deg` }],
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.mainCard}>
        <Text style={styles.cityName}>{weather.cityName ?? weather.name}</Text>
        <View style={styles.tempRow}>
          <Image
            source={{
              uri: `${ICON_BASE}/${weather.weather?.[0]?.icon}@2x.png`,
            }}
            style={styles.weatherIcon}
          />
          <Text style={styles.temp}>{Math.round(weather.main.temp)}°</Text>
        </View>
        <Text style={styles.description}>{weather.weather?.[0]?.description ?? '—'}</Text>
        <Text style={styles.feelsLike}>
          {feelsLike} {Math.round(weather.main.feels_like)}°
        </Text>

        <TouchableOpacity style={styles.moreBtn} onPress={toggle} activeOpacity={0.8}>
          <Text style={styles.moreBtnText}>{moreInfo}</Text>
          <Animated.View style={chevronStyle}>
            <Text style={styles.chevron}>▼</Text>
          </Animated.View>
        </TouchableOpacity>
      </View>

      <Animated.View style={accordionStyle}>
        <View style={styles.detailsWrap}>
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{humidity}</Text>
              <Text style={styles.detailValue}>{weather.main.humidity}%</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{pressure}</Text>
              <Text style={styles.detailValue}>{weather.main.pressure} hPa</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{wind}</Text>
              <Text style={styles.detailValue}>{weather.wind?.speed ?? 0} m/s</Text>
            </View>
            {typeof weather.visibility === 'number' && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{visibility}</Text>
                <Text style={styles.detailValue}>{weather.visibility / 1000} km</Text>
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
  },
  mainCard: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  cityName: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
  },
  tempRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  weatherIcon: {
    width: 64,
    height: 64,
  },
  temp: {
    color: '#fff',
    fontSize: 56,
    fontWeight: '200',
  },
  description: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 18,
    textTransform: 'capitalize',
    marginTop: 4,
  },
  feelsLike: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 15,
    marginTop: 4,
  },
  moreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  moreBtnText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
    fontWeight: '600',
  },
  chevron: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  detailsWrap: {
    paddingTop: 8,
  },
  detailsCard: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.3)',
  },
  detailLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 16,
  },
  detailValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
