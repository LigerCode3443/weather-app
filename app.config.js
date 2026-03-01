// Завантажити .env (WEATHER_API_KEY тощо) перед читанням process.env
require('dotenv').config();

export default {
  expo: {
    name: 'Weather App',
    slug: 'weather-app',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'weather-app',
    userInterfaceStyle: 'automatic',

    splash: {
      image: './assets/images/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },

    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.vova.weather-app',
      googleServicesFile: './GoogleService-Info.plist',
    },

    android: {
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/images/icon.png',
      },
      predictiveBackGestureEnabled: false,
      package: 'com.vova.weather',
      googleServicesFile: './google-services.json',
    },
    androidNavigationBar: {
      visible: 'always',
      barStyle: 'dark-content',
      backgroundColor: '#00000000',
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/favicon.png',
    },

    plugins: [
      'expo-router',
      [
        'expo-font',
        {
          fonts: ['./assets/fonts/SpaceMono-Regular.ttf'],
        },
      ],
      [
        'expo-location',
        {
          locationWhenInUsePermission: 'Allow Weather App to use your location for weather by city.',
          locationAlwaysAndWhenInUsePermission:
            'Allow Weather App to use your location for weather by city.',
        },
      ],
      '@react-native-firebase/app',
      '@react-native-firebase/auth',
      '@react-native-firebase/messaging',
      '@react-native-firebase/firestore',
    ],

    experiments: {
      typedRoutes: true,
    },

    extra: {
      apiKey: process.env.WEATHER_API_KEY,
      eas: {
        projectId: '',
      },
    },
  },
};
