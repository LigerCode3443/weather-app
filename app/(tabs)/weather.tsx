import { CitySearchInput } from '@/components/CitySearchInput';
import Container from '@/components/container';
import Header from '@/components/header';
import { WeatherCard } from '@/components/WeatherCard';
import type { WeatherByCityResponse } from '@/services/weatherService';
import { fetchWeatherByCity } from '@/services/weatherService';
import { useProfileStore } from '@/store/useProfileStore';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';

type LocationSlot = 'main' | 'second' | 'third';

function getCityForSlot(
  user: {
    location?: string | null;
    locationSecond?: string | null;
    locationThird?: string | null;
  } | null,
  slot: LocationSlot,
): string | null {
  if (!user) return null;
  switch (slot) {
    case 'main':
      return user.location ?? null;
    case 'second':
      return user.locationSecond ?? null;
    case 'third':
      return user.locationThird ?? null;
  }
}

export default function Weather() {
  const [weather, setWeather] = useState<WeatherByCityResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<LocationSlot>('main');
  const [searchCity, setSearchCity] = useState('');
  const [searchWeather, setSearchWeather] = useState<WeatherByCityResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const { user } = useProfileStore();
  const router = useRouter();

  const fetchWeather = useCallback(async () => {
    const city = getCityForSlot(user, selectedSlot);
    if (!city?.trim()) {
      setWeather(null);
      if (selectedSlot === 'main') {
        Toast.show({
          type: 'error',
          text1: 'Location not set',
          text2: 'Please set your location in the profile',
        });
      }
      setLoading(false);
      setRefreshing(false);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchWeatherByCity(city.trim());
      setWeather(data);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Помилка завантаження';
      Toast.show({ type: 'error', text1: 'Помилка', text2: message });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, selectedSlot]);

  const fetchWeatherBySearch = async () => {
    const city = searchCity.trim();
    if (!city) {
      Toast.show({ type: 'error', text1: 'Введіть назву міста' });
      return;
    }
    setSearchLoading(true);
    setSearchWeather(null);
    try {
      const data = await fetchWeatherByCity(city);
      setSearchWeather(data);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error loading';
      Toast.show({ type: 'error', text1: 'Error', text2: message });
    } finally {
      setSearchLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    void fetchWeather();
  };

  useEffect(() => {
    if (user) void fetchWeather();
  }, [fetchWeather]);

  if (user && loading && !weather) {
    return (
      <Container>
        <Header title="Погода" />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="rgba(255,255,255,0.9)" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container>
        <Header title="Weather" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={80}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <CitySearchInput
              label="Enter city name to view weather"
              value={searchCity}
              onChangeText={setSearchCity}
              onSearch={fetchWeatherBySearch}
              onClear={() => setSearchWeather(null)}
              loading={searchLoading}
              searchButtonLabel="Show weather"
            />
            {searchWeather && <WeatherCard weather={searchWeather} />}
          </ScrollView>
        </KeyboardAvoidingView>
      </Container>
    );
  }

  return (
    <Container>
      <Header title="Weatehr" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="rgba(255,255,255,0.9)"
          />
        }
      >
        <View style={styles.locationSection}>
          <Text style={styles.locationSectionTitle}>City for weather</Text>
          <View style={styles.locationButtons}>
            <TouchableOpacity
              style={[styles.locationBtn, selectedSlot === 'main' && styles.locationBtnActive]}
              onPress={() => setSelectedSlot('main')}
            >
              <Text style={styles.locationBtnText} numberOfLines={1}>
                {user?.location ? user.location : 'Main'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.locationBtn,
                selectedSlot === 'second' && styles.locationBtnActive,
                !user?.locationSecond && styles.locationBtnDisabled,
              ]}
              onPress={() => user?.locationSecond && setSelectedSlot('second')}
              disabled={!user?.locationSecond}
            >
              <Text style={styles.locationBtnText} numberOfLines={1}>
                {user?.locationSecond ?? 'City 2'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.locationBtn,
                selectedSlot === 'third' && styles.locationBtnActive,
                !user?.locationThird && styles.locationBtnDisabled,
              ]}
              onPress={() => user?.locationThird && setSelectedSlot('third')}
              disabled={!user?.locationThird}
            >
              <Text style={styles.locationBtnText} numberOfLines={1}>
                {user?.locationThird ?? 'City 3'}
              </Text>
            </TouchableOpacity>
          </View>
          {(!user?.location?.trim() ||
            !user?.locationSecond?.trim() ||
            !user?.locationThird?.trim()) && (
            <TouchableOpacity
              style={styles.addLocationsBtn}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <Text style={styles.addLocationsBtnText}>Add locations to profile</Text>
            </TouchableOpacity>
          )}
        </View>

        {weather && (
          <WeatherCard
            weather={weather}
            labels={{
              feelsLike: 'Feels like',
              humidity: 'Humidity',
              pressure: 'Pressure',
              wind: 'Wind',
              visibility: 'Visibility',
              moreInfo: 'More details',
            }}
          />
        )}
      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
  },
  locationSection: {
    marginTop: 16,
    marginBottom: 16,
  },
  locationSectionTitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  locationButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  locationBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  locationBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  locationBtnDisabled: {
    opacity: 0.6,
  },
  locationBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    maxWidth: 100,
  },
  addLocationsBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  addLocationsBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
