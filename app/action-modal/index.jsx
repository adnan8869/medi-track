import { View, Text, Image, TouchableOpacity, Alert } from 'react-native';
import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import Colors from '../../constant/Colors';
import Ionicons from '@expo/vector-icons/Ionicons';
import { arrayUnion, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/FirebaseConfig';
import moment from 'moment';

export default function MedicationActionModal() {
  const { docId, selectedDate, reminderTime } = useLocalSearchParams(); // Destructure reminderTime
  console.log({ docId, selectedDate, reminderTime });
  const router = useRouter();

  const UpdateActionStatus = async (status) => {
    try {
      const docRef = doc(db, 'medication', docId);
      await updateDoc(docRef, {
        action: arrayUnion({
          status,
          time: moment().format('LT'),
          date: selectedDate,
          reminderTime, // Add reminderTime to differentiate doses
        }),
      });

      Alert.alert(status, 'Response Saved!', [
        {
          text: 'OK',
          onPress: () => {
            router.replace('(tabs)');
          },
        },
      ]);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to update status.');
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require('./../../assets/images/notification.gif')}
        style={{ width: 80, height: 80 }}
      />
      <Text style={{ fontSize: 18 }}>{selectedDate}</Text>
      <Text style={{ fontSize: 38, fontWeight: 'bold', color: Colors.PRIMARY }}>
        {reminderTime} {/* Display the specific reminder time */}
      </Text>
      <Text style={{ fontSize: 18 }}>It's time to take</Text>

      {/* Removed MedicationCardItem to avoid recursion; use props directly if needed */}
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginTop: 10 }}>
        {useLocalSearchParams().name || 'Medicine'}
      </Text>

      <View style={styles.btnContainer}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => UpdateActionStatus('Missed')}>
          <Ionicons name="close-outline" size={24} color="red" />
          <Text style={{ fontSize: 20, color: 'red' }}>Missed</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.successBtn} onPress={() => UpdateActionStatus('Taken')}>
          <Ionicons name="checkmark-outline" size={24} color="white" />
          <Text style={{ fontSize: 20, color: 'white' }}>Taken</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', bottom: 25 }}>
        <Ionicons name="close-circle" size={44} color={Colors.GRAY} />
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    height: '100%',
  },
  btnContainer: {
    marginTop: 25,
    flexDirection: 'row',
    gap: 10,
  },
  closeBtn: {
    gap: 6,
    padding: 10,
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    borderColor: 'red',
  },
  successBtn: {
    gap: 6,
    padding: 10,
    flexDirection: 'row',
    borderRadius: 10,
    backgroundColor: Colors.GREEN,
    alignItems: 'center',
  },
});
