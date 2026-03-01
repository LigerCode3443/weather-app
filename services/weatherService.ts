import axios from 'axios';
import Constants from 'expo-constants';

const BASE_URL = 'https://api.openweathermap.org';

const getApiKey = (): string => {
  const key = Constants.expoConfig?.extra?.apiKey ?? process.env.EXPO_PUBLIC_WEATHER_API_KEY ?? '';
  if (!key) console.warn('WEATHER_API_KEY not set in app.config.js extra.apiKey or .env');
  return key;
};

export type GeoItem = {
  name: string;
  lat: number;
  lon: number;
  country?: string;
};

export type CurrentWeatherResponse = {
  main: {
    temp: number;
    feels_like: number;
    pressure: number;
    humidity: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  wind: { speed: number };
  name: string;
  visibility?: number;
  [key: string]: unknown;
};

export type WeatherByCityResponse = CurrentWeatherResponse & {
  cityName: string;
};

export async function fetchWeatherByCity(cityName: string): Promise<WeatherByCityResponse> {
  const API_KEY = getApiKey();
  const encodedCity = encodeURIComponent(cityName.trim());
  if (!encodedCity) throw new Error('Введіть назву міста');

  const { data: geoData } = await axios.get<GeoItem[]>(`${BASE_URL}/geo/1.0/direct`, {
    params: { q: cityName.trim(), limit: 1, appid: API_KEY },
  });
  if (!geoData?.length) throw new Error('Місто не знайдено');

  const { lat, lon, name } = geoData[0];

  const { data } = await axios.get<CurrentWeatherResponse>(`${BASE_URL}/data/2.5/weather`, {
    params: { lat, lon, units: 'metric', lang: 'en', appid: API_KEY },
  });

  if (data == null) throw new Error('Weather not returned');

  return { ...data, cityName: name };
}
