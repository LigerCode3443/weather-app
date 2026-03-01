import { Tabs } from 'expo-router';
import React from 'react';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { Home } from '@/public/svg/home';
import { Logo } from '@/public/svg/logo';
import { Profile } from '@/public/svg/profile';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const platform = Platform.OS;
  const insets = useSafeAreaInsets();

  console.log(platform);
  console.log(insets);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#E6F4FE',
        tabBarInactiveTintColor: 'black',
        tabBarShowLabel: false,
        tabBarBackground: () => (
          <LinearGradient
            colors={['#4c669f', '#3b5998', '#192f6a']}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: '100%',
            }}
          />
        ),
        tabBarStyle: {
          position: 'relative',
          paddingBottom: insets.bottom,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 14,
        },

        headerShown: useClientOnlyValue(false, true),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: false,
          tabBarShowLabel: false,
          tabBarIcon: ({ color }) => <Home width="28px" height="28px" color={color} />,
        }}
      />
      <Tabs.Screen
        name="weather"
        options={{
          title: 'Weather',
          headerShown: false,
          tabBarShowLabel: false,
          tabBarIcon: ({ color, focused }) => (
            <View
              style={{
                backgroundColor: '#4c669f',
                borderWidth: 3,
                borderColor: focused ? '#E6F4FE' : 'black',
                borderRadius: 100,
                padding: 10,
                width: 120,
                position: 'relative',
                top: -15,
                justifyContent: 'center',
                alignItems: 'center',
                height: 80,
              }}
            >
              <Logo width="65px" height="65px" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerShown: false,
          tabBarIcon: ({ color }) => <Profile width="22px" height="28px" color={color} />,
          tabBarShowLabel: false,
        }}
      />
    </Tabs>
  );
}
