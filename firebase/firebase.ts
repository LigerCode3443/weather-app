import { getAuth } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';

const firebaseAuth = getAuth();
const firebaseFirestore = getFirestore();

export { firebaseAuth, firebaseFirestore };
