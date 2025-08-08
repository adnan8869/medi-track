import { View, Text, Image, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import Colors from '../../constant/Colors';
import { GetPrevDateRangeToDisplay } from '../../service/ConvertDateTime';
import { useEffect, useState } from 'react';
import moment from 'moment';
import { getLocalStorage } from '../../service/Storage';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/FirebaseConfig';
import MedicationCardItem from '../../components/MedicationCardItem';
import EmptyState from '../../components/EmptyState';
import { useRouter } from 'expo-router';

export default function History() {
  const [dateRange, setDateRange] = useState([]);
  const [selectedDate, setSelectedDate] = useState(moment().format('MM/DD/YYYY'));
  const [loading, setLoading] = useState(false);
  const [medList, setMedList] = useState([]);
  const [refreshFlag, setRefreshFlag] = useState(false);
  const router = useRouter();

  useEffect(() => {
    GetDateList();
    GetMedicationList(selectedDate);
  }, []);

  const GetDateList = () => {
    const dates = GetPrevDateRangeToDisplay();
    setDateRange(dates);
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
            docId: doc.id, // Ensure docId is included
            reminderTime: time,
          });
        });
      });

      setMedList(expandedList);
      setLoading(false);
      setRefreshFlag((prev) => !prev); // Toggle refreshFlag to trigger updates
    } catch (e) {
      console.log(e);
      setLoading(false);
    }
  };

  return (
    <FlatList
      data={[]}
      style={{ backgroundColor: 'white', height: '100%' }}
      ListHeaderComponent={
        <View style={styles.mainContainer}>
          <Image
            source={require('./../../assets/images/med-history.png')}
            style={styles.imageBanner}
          />

          <Text style={styles.header}>Medication History</Text>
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
                      item.formatedDate === selectedDate
                        ? Colors.PRIMARY
                        : Colors.LIGHT_GRAY_BORDER,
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
              keyExtractor={(item, index) => `${item.docId}_${item.reminderTime}_${index}`} // Unique key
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
      }
    />
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    padding: 25,
    backgroundColor: 'white',
  },
  imageBanner: {
    width: '100%',
    height: 200,
    borderRadius: 15,
  },
  header: {
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 20,
  },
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
