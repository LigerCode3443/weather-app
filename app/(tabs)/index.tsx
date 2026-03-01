import { CitySearchInput } from '@/components/CitySearchInput';
import Container from '@/components/container';
import Header from '@/components/header';
import { WeatherCard } from '@/components/WeatherCard';
import type { WeatherByCityResponse } from '@/services/weatherService';
import { fetchWeatherByCity } from '@/services/weatherService';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';

const CITIES = ['Kyiv', 'London', 'Paris', 'Rome', 'Washington'] as const;
const ICON_BASE = 'https://openweathermap.org/img/wn';

export default function WeatherHomeScreen() {
  const [weatherList, setWeatherList] = useState<WeatherByCityResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<WeatherByCityResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const results = await Promise.all(CITIES.map((city) => fetchWeatherByCity(city)));
      setWeatherList(results);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error loading';
      setWeatherList([]);
      Toast.show({ type: 'error', text1: 'Error', text2: message });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    void fetchAll();
  };

  const fetchSearch = async () => {
    const city = searchQuery.trim();
    if (!city) {
      Toast.show({ type: 'error', text1: 'Введіть назву міста' });
      return;
    }
    setSearchLoading(true);
    setSearchResult(null);
    try {
      const data = await fetchWeatherByCity(city);
      setSearchResult(data);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Помилка завантаження';
      Toast.show({ type: 'error', text1: 'Помилка', text2: message });
    } finally {
      setSearchLoading(false);
    }
  };

  useEffect(() => {
    void fetchAll();
  }, []);

  if (loading && weatherList.length === 0) {
    return (
      <Container>
        <Header title="Weather City" />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="rgba(255,255,255,0.9)" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </Container>
    );
  }
  return (
    <Container>
      <Header title="Weather City" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="rgba(255,255,255,0.9)"
            />
          }
        >
          <CitySearchInput
            label="Search weather by city"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSearch={() => void fetchSearch()}
            onClear={() => setSearchResult(null)}
            loading={searchLoading}
            searchButtonLabel="Search"
          />

          {searchResult && (
            // <View style={styles.searchResultCard}>
            //   <Text style={styles.cardTitle}>Результат пошуку</Text>
            //   <View style={styles.row}>
            //     <View style={styles.rowLeft}>
            //       <Text style={styles.cityName}>{searchResult.cityName ?? searchResult.name}</Text>
            //       <Text style={styles.description}>
            //         {searchResult.weather?.[0]?.description ?? '—'}
            //       </Text>
            //     </View>
            //     <View style={styles.rowRight}>
            //       <Image
            //         source={{
            //           uri: `${ICON_BASE}/${searchResult.weather?.[0]?.icon}@2x.png`,
            //         }}
            //         style={styles.icon}
            //       />
            //       <Text style={styles.temp}>{Math.round(searchResult.main.temp)}°</Text>
            //     </View>
            //   </View>
            // </View>
            <WeatherCard weather={searchResult} />
          )}

          {weatherList.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Weather in capitals</Text>
              {weatherList.map((w, index) => (
                <View
                  key={w.cityName ?? w.name ?? index}
                  style={[styles.row, index < weatherList.length - 1 && styles.rowBorder]}
                >
                  <View style={styles.rowLeft}>
                    <Text style={styles.cityName}>{w.cityName ?? w.name}</Text>
                    <Text style={styles.description}>{w.weather?.[0]?.description ?? '—'}</Text>
                  </View>
                  <View style={styles.rowRight}>
                    <Image
                      source={{
                        uri: `${ICON_BASE}/${w.weather?.[0]?.icon}@2x.png`,
                      }}
                      style={styles.icon}
                    />
                    <Text style={styles.temp}>{Math.round(w.main.temp)}°</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  searchResultCard: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    padding: 16,
    overflow: 'hidden',
  },
  cardTitle: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.3)',
  },
  rowLeft: {
    flex: 1,
  },
  cityName: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  description: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    width: 40,
    height: 40,
  },
  temp: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '600',
    minWidth: 36,
    textAlign: 'right',
  },
});
