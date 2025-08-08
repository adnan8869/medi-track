import { View, Text, Button, TouchableOpacity } from 'react-native';
import React, { useEffect } from 'react';
import { Redirect, router } from 'expo-router';

import { auth } from '../../config/FirebaseConfig';
import { signOut } from 'firebase/auth';
import Header from '../../components/Header';
import EmptyState from '../../components/EmptyState';
import MedicationList from '../../components/MedicationList';
import { FlatList } from 'react-native';
import SignIn from '../login/signIn';
import SignUp from '../login/signUp';
import { getLocalStorage, RemoveLocalStorage } from '../../service/Storage';
import ChatbotModal from '../../components/ChatbotModal';

export default function HomeScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <FlatList
        data={[]}
        ListHeaderComponent={
          <View style={{ padding: 25, backgroundColor: 'white', height: '100%' }}>
            <Header />
            {/* signout button */}
            {/* <TouchableOpacity
            style={{
              backgroundColor: 'red',
              padding: 10,
              borderRadius: 5,
              marginTop: 20,
            }}
            onPress={() => {
              signOut(auth)
                .then(async () => {
                  console.log('User signed out');
                  // await RemoveLocalStorage();
                  await RemoveLocalStorage('userDetail');
                })
                .catch((error) => {
                  console.log(error);
                });
            }}
          >
            <Text style={{ color: 'white', fontSize: 18 }}>Sign Out</Text>
          </TouchableOpacity> */}
            {/* <SignUp /> */}
            <MedicationList />
          </View>
        }
      />
      <ChatbotModal />
    </View>
  );
}
