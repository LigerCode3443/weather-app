import { Google } from '@/public/svg/google';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function GoogleButton() {
  return (
    <TouchableOpacity onPress={() => {}} style={styles.button}>
      <Google height="24px" width="24px" color="white" />
      <Text style={styles.buttonText}>Continue with Google</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'transparent',
    width: '100%',
    paddingVertical: 20,
    paddingHorizontal: 62,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
