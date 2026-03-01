import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { restoreAuthSession, updateUserProfile } from '@/services/authService';
import { useProfileStore } from '@/store/useProfileStore';
import Toast from 'react-native-toast-message';

export default function ProfileComponent() {
  const { user, useGeolocation, updateUser, setUseGeolocation, hydrate, persist, setUser } =
    useProfileStore();
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const displayName = user?.displayName ?? '';
  const location = user?.location ?? '';
  const locationSecond = user?.locationSecond ?? '';
  const locationThird = user?.locationThird ?? '';
  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const requestLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Toast.show({
          type: 'error',
          text1: 'Permission denied',
          text2: 'Allow location access in settings to use your current location.',
        });
        return;
      }
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        Toast.show({ type: 'error', text1: 'Location off' });
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        ...(Platform.OS === 'android' && { mayShowUserSettingsDialog: true }),
      });
      const { latitude, longitude } = position.coords;
      let city: string = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
      try {
        const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
        const name = address?.city || address?.subregion || address?.region;
        if (name) city = name;
      } catch {}
      updateUser({ location: city });
      setUseGeolocation(true);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not get location.';
      Toast.show({ type: 'error', text1: message });
    } finally {
      setLoadingLocation(false);
    }
  };
  const handleReload = async () => {
    setRefreshing(true);
    try {
      await hydrate();
      const profile = await restoreAuthSession();
      if (profile) {
        setUser(profile);
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.wrapper}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing || loadingLocation} onRefresh={handleReload} />
        }
      >
        <View style={styles.section}>
          <Text style={styles.label}>Nickname</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter nickname"
            placeholderTextColor="#9e9e9e"
            value={displayName}
            onChangeText={(text) => updateUser({ displayName: text })}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>City for weather</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={requestLocation}
            disabled={loadingLocation}
          >
            {loadingLocation ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Use my location</Text>
            )}
          </TouchableOpacity>
          <Text style={styles.orLabel}>or enter city manually</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. London"
            placeholderTextColor="#9e9e9e"
            value={location}
            onChangeText={(c) => {
              updateUser({ location: c });
              setUseGeolocation(false);
            }}
            editable={!loadingLocation}
          />
          {useGeolocation && location ? (
            <Text style={styles.hint}>Using geolocation: {location}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Additional city 2 (for weather)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Paris"
            placeholderTextColor="#9e9e9e"
            value={locationSecond}
            onChangeText={(c) => updateUser({ locationSecond: c.trim() || null })}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Additional city 3 (for weather)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Rome"
            placeholderTextColor="#9e9e9e"
            value={locationThird}
            onChangeText={(c) => updateUser({ locationThird: c.trim() || null })}
          />
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={async () => {
            if (user?.uid) {
              await updateUserProfile(user.uid, {
                displayName: user.displayName,
                location: user.location,
                locationSecond: user.locationSecond ?? null,
                locationThird: user.locationThird ?? null,
              });
            }
            await persist();
            Toast.show({
              type: 'success',
              text1: 'Profile saved',
              text2: 'Saved.',
            });
          }}
        >
          <Text style={styles.primaryButtonText}>Save</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingVertical: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 28,
  },
  label: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 10,
    color: 'white',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingRight: 40,
    paddingVertical: 12,
    fontSize: 16,
    color: '#fff',
  },
  primaryButton: {
    backgroundColor: 'rgba(3, 11, 66, 0.5)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  orLabel: {
    fontSize: 14,
    marginBottom: 10,
    marginTop: 4,
    color: 'white',
  },
  hint: {
    fontSize: 12,
    marginTop: 8,
    color: '#757575',
  },
});
