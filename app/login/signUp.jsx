import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import React, { useState } from 'react';
import Colors from '../../constant/Colors';
import { useRouter } from 'expo-router';
import { auth, db } from './../../config/FirebaseConfig';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { setLocalStorage } from '../../service/Storage';
import { doc, setDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SignUp() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userName, setUserName] = useState('');

  const OnCreateAccount = async () => {
    if (!email || !password || !userName) {
      Alert.alert('Please fill all fields');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      // await updateProfile(user, { displayName: userName });
      console.log('user name:', userName);
      console.log('User ID:', user.uid);
      console.log('User Email:', user.providerData[0].email);

      try {
        await setDoc(doc(db, 'users', user.uid), {
          email: email,
          name: userName,
          createdAt: new Date(),
          userId: user.uid,
          password: password,
        });
        console.log('Data saved to Firestore');
      } catch (firestoreError) {
        console.log('Firestore error:', firestoreError.message);
      }

      await AsyncStorage.setItem(
        'userDetail',
        JSON.stringify({
          email: email,
          name: userName,
          createdAt: new Date(),
          userId: user.uid,
          password: password,
        })
      );
      router.push('(tabs)');
    } catch (error) {
      console.log('Signup error:', error.code, error.message);
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Email already in use');
      }
    }
  };

  return (
    <View
      style={{
        padding: 25,
      }}
    >
      <Text style={styles.textHeader}>Create New Account </Text>

      <View
        style={{
          marginTop: 25,
        }}
      >
        <Text>Full Name</Text>
        <TextInput
          placeholder="Full Name"
          onChangeText={(text) => setUserName(text)}
          style={styles.textInput}
        />
      </View>

      <View
        style={{
          marginTop: 25,
        }}
      >
        <Text>Email</Text>
        <TextInput
          placeholder="Enter your email"
          style={styles.textInput}
          onChangeText={(text) => setEmail(text)}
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
          onChangeText={(text) => setPassword(text)}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={OnCreateAccount}>
        <Text
          style={{
            textAlign: 'center',
            color: 'white',
          }}
        >
          Create Account
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.buttonCreate} onPress={() => router.push('login/signIn')}>
        <Text
          style={{
            textAlign: 'center',
            color: Colors.PRIMARY,
          }}
        >
          Already Account? Sign In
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
