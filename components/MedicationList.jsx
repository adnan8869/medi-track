import { View, Text, Image, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { GetDateRangeToDisplay } from './../service/ConvertDateTime';
import Colors from '../constant/Colors';
import moment from 'moment/moment';
import EmptyState from './EmptyState';
import MedicationCardItem from './MedicationCardItem';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { getLocalStorage } from '../service/Storage';
import { db } from '../config/FirebaseConfig';
import { useRouter } from 'expo-router';

export default function MedicationList() {
  const [medList, setMedList] = useState([]);
  const [dateRange, setDateRange] = useState([]);
  const [selectedDate, setSelectedDate] = useState(moment().format('MM/DD/YYYY'));
  const [loading, setLoading] = useState(false);
  const [refreshFlag, setRefreshFlag] = useState(false);
  const router = useRouter();

  useEffect(() => {
    GetDateRangeList();
    GetMedicationList(selectedDate);
  }, []);

  const GetDateRangeList = () => {
    const range = GetDateRangeToDisplay();
    setDateRange(range);
  };

  const GetMedicationList = async (selectedDate) => {
    setLoading(true);
    const user = await getLocalStorage('userDetail');
    setMedList([]);
    try {
      const q = query(
        collection(db, 'medication'),
        where('userEmail', '==', user?.email),
        where('dates', 'array-contains', selectedDate)
      );

      const querySnapshot = await getDocs(q);
      const expandedList = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const reminderTimes = data.reminderTimes || [];

        reminderTimes.forEach((time) => {
          expandedList.push({
            ...data,
            reminderTime: time,
          });
        });
      });

      setMedList(expandedList);
      setLoading(false);
      setRefreshFlag((prev) => !prev);
    } catch (e) {
      console.log(e);
      setLoading(false);
    }
  };

  return (
    <View style={{ marginTop: 20 }}>
      <Image
        source={require('./../assets/images/medication.jpeg')}
        style={{ width: '100%', height: 200, borderRadius: 15 }}
      />

      <FlatList
        data={dateRange}
        horizontal
        style={{ marginTop: 15 }}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.dateGroup,
              {
                backgroundColor:
                  item.formatedDate === selectedDate ? Colors.PRIMARY : Colors.LIGHT_GRAY_BORDER,
              },
            ]}
            onPress={() => {
              setSelectedDate(item.formatedDate);
              GetMedicationList(item.formatedDate);
            }}
          >
            <Text
              style={[
                styles.day,
                { color: item.formatedDate === selectedDate ? 'white' : 'black' },
              ]}
            >
              {item.day}
            </Text>
            <Text
              style={[
                styles.date,
                { color: item.formatedDate === selectedDate ? 'white' : 'black' },
              ]}
            >
              {item.date}
            </Text>
          </TouchableOpacity>
        )}
      />

      {medList.length > 0 ? (
        <FlatList
          data={medList}
          onRefresh={() => GetMedicationList(selectedDate)}
          refreshing={loading}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: '/action-modal',
                  params: {
                    ...item,
                    selectedDate: selectedDate,
                    reminderTime: item.reminderTime,
                  },
                })
              }
            >
              <MedicationCardItem
                medicine={item}
                selectedDate={selectedDate}
                reminderTime={item.reminderTime}
                refreshFlag={refreshFlag}
              />
            </TouchableOpacity>
          )}
        />
      ) : (
        <EmptyState />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dateGroup: {
    padding: 15,
    backgroundColor: Colors.LIGHT_GRAY_BORDER,
    display: 'flex',
    alignItems: 'center',
    marginRight: 10,
    borderRadius: 10,
  },
  day: {
    fontSize: 20,
  },
  date: {
    fontSize: 26,
    fontWeight: 'bold',
  },
});
