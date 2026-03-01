import { Logo } from '@/public/svg/logo';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Button from './button';
import GoogleButton from './google-button';

export default function Auth() {
  const router = useRouter();

  return (
    <View style={styles.wrapper}>
      <View style={styles.logoContainer}>
        <Logo height="200px" width="200px" />
        <Text style={styles.logoText}>Weather App</Text>
      </View>

      <View style={styles.container}>
        <Button onPress={() => router.push('/auth?type=login')}>Login</Button>
        <View style={styles.divider}>
          <View style={styles.dividerLine}></View>
          <Text style={styles.dividerText}>Or</Text>
          <View style={styles.dividerLine}></View>
        </View>
        <Button onPress={() => router.push('/auth?type=register')}>Register</Button>
      </View>
      <GoogleButton />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 60,
    borderWidth: 1,
    borderColor: 'white',
    borderRadius: 20,
    padding: 10,
    margin: 16,
    marginBottom: 30,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  logoText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    position: 'absolute',
    bottom: 20,
  },
  container: {
    gap: 20,
    flex: 1,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'white',
  },
  dividerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
