import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Header({ title, button }: { title: string; button?: React.ReactNode }) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={button ? styles.container : styles.containerWithoutButton}>
        {button && <View style={styles.button}></View>}
        <Text style={styles.title}>{title}</Text>
        {button}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  containerWithoutButton: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  button: {
    width: 40,
    height: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
});
