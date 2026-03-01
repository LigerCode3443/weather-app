import { Logout as LogoutIcon } from '@/public/svg/logout';
import { logoutUser } from '@/services/authService';
import { useProfileStore } from '@/store/useProfileStore';
import { StyleSheet, TouchableOpacity } from 'react-native';

export default function Logout() {
  const setUser = useProfileStore((s) => s.setUser);
  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
  };
  return (
    <TouchableOpacity onPress={handleLogout} style={styles.button}>
      <LogoutIcon height="24px" width="24px" color="white" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
