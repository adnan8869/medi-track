import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import React from 'react';
import Colors from '../../constant/Colors';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../../config/FirebaseConfig';
import { setLocalStorage } from '../../service/Storage';
import { deleteField, doc, getDoc, updateDoc } from 'firebase/firestore';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = React.useState();
  const [password, setPassword] = React.useState();
  const OnSignInClick = () => {
    if (!email || !password) {
      Alert.alert('Please enter Email & Password');
      return;
    }

    signInWithEmailAndPassword(auth, email, password)
      .then(async (userCredential) => {
        // Signed in
        const user = userCredential.user;
        // console.log(user);
        const uid = user.uid;
        // Fetch document from Firestore
        const userDocRef = doc(db, 'users', uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          const { password: storedPassword, ...safeUserData } = userData;

          if (storedPassword) {
            await updateDoc(userDocRef, { password: deleteField() });
          }

          await setLocalStorage('userDetail', safeUserData);
          router.replace('/(tabs)');
        } else {
          Alert.alert('User profile not found');
        }
      })
      .catch((error) => {
        const errorCode = error.code;
        if (errorCode === 'auth/invalid-credential') {
          Alert.alert('Invalid email or password');
        } else {
          console.error('Sign-in error:', error);
          Alert.alert('Unable to sign in');
        }
      });
  };
  return (
    <View
      style={{
        padding: 25,
      }}
    >
      <Text style={styles.textHeader}>Let's Sign You In</Text>
      <Text style={styles.subText}>Welcome Back</Text>
      <Text style={styles.subText}>You've been missed!</Text>

      <View
        style={{
          marginTop: 25,
        }}
      >
        <Text>Email</Text>
        <TextInput
          placeholder="Enter your email"
          style={styles.textInput}
          onChangeText={(value) => setEmail(value)}
        />
      </View>

      <View
        style={{
          marginTop: 25,
        }}
      >
        <Text>Password</Text>
        <TextInput
          placeholder="Enter your Password"
          style={styles.textInput}
          secureTextEntry={true}
          onChangeText={(value) => setPassword(value)}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={OnSignInClick}>
        <Text
          style={{
            textAlign: 'center',
            color: 'white',
          }}
        >
          Login
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.buttonCreate} onPress={() => router.push('login/signUp')}>
        <Text
          style={{
            textAlign: 'center',
            color: Colors.PRIMARY,
          }}
        >
          Create Account
        </Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  textHeader: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 15,
  },
  subText: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 10,
    color: Colors.GRAY,
  },
  textInput: {
    padding: 10,
    borderWidth: 1,
    borderRadius: 10,
    fontSize: 17,
    marginTop: 5,
    backgroundColor: 'white',
  },
  button: {
    backgroundColor: Colors.PRIMARY,
    padding: 20,
    borderRadius: 10,
    marginTop: 35,
  },
  buttonCreate: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
});
