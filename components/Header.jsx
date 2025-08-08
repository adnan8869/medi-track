import { View, Text, Image, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { getLocalStorage, RemoveLocalStorage } from '../service/Storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import Colors from '../constant/Colors';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '../config/FirebaseConfig';

export default function Header() {
  const [user, setUser] = useState();
  const router = useRouter();
  useEffect(() => {
    GetUserDetail();
  }, []);

  const GetUserDetail = async () => {
    const userInfo = await getLocalStorage('userDetail');
    console.log('User Info: ', userInfo);
    setUser(userInfo);
  };

  return (
    <View style={{ marginTop: 20 }}>
      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Image
            source={require('./../assets/images/smiley.png')}
            style={{ width: 45, height: 45 }}
          />
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            gap: 20,
            alignItems: 'center',
          }}
        >
          {user ? (
            <>
              <View
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 25, // Make it circular
                  backgroundColor: Colors.PRIMARY, // You can choose any color
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: 'white',
                    fontSize: 20,
                    fontWeight: 'bold',
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </Text>
              </View>
              {/* signout icon */}
              {/* <TouchableOpacity
                onPress={() => {
                  signOut(auth)
                    .then(async () => {
                      console.log('User signed out');
                      // await RemoveLocalStorage();
                      await RemoveLocalStorage('userDetail');
                      router.replace('/login/signIn');
                    })
                    .catch((error) => {
                      console.log(error);
                    });
                }}
                style={{
                  // backgroundColor: Colors.PRIMARY,
                  padding: 10,
                  borderRadius: 10,
                }}
              >
                <Ionicons name="log-out-outline" size={34} color={Colors.PRIMARY} />
              </TouchableOpacity> */}
            </>
          ) : (
            <TouchableOpacity onPress={() => router.push('/login/signIn')}>
              <Ionicons name="log-in" size={34} color={Colors.PRIMARY} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => router.push('/add-new-medication')}>
            <Ionicons name="medkit-outline" size={34} color={Colors.PRIMARY} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
