import Button from '@/components/button';
import Container from '@/components/container';
import { Sky } from '@/public/svg/sky';
import { useRouter } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Index() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const paddingBottom = Platform.OS === 'ios' ? insets.bottom : insets.bottom + 10;

  return (
    <Container>
      <View style={styles.container}>
        <Sky
          width="170px"
          height="170px"
          gradientColors={['#FFFFFF', '#87CEEB', '#E0F4FF']}
          gradientDirection={0}
        />
        <Text style={styles.title}>Your weather App</Text>
      </View>
      <View style={[styles.buttonContainer, { paddingBottom }]}>
        <Button onPress={() => router.push('/(tabs)')}>Get Started</Button>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  section: {
    marginTop: 16,
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    marginTop: 4,
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  button: {
    marginTop: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#1e90ff',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  linkButton: {
    marginTop: 16,
  },
  linkText: {
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});
