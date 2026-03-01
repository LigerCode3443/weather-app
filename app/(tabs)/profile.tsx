import Auth from '@/components/auth';
import Container from '@/components/container';
import Header from '@/components/header';
import Logout from '@/components/logout';
import ProfileComponent from '@/components/profile-component';
import { useProfileStore } from '@/store/useProfileStore';
import { StyleSheet } from 'react-native';

export default function Profile() {
  const user = useProfileStore((s) => s.user);
  const isAuthenticated = !!user;
  console.log(isAuthenticated);
  console.log(user);
  return (
    <Container>
      <Header title="Profile" button={user ? <Logout /> : null} />
      {isAuthenticated ? <ProfileComponent /> : <Auth />}
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
