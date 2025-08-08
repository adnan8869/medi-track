import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useEffect, useCallback } from 'react';
import Colors from '../constant/Colors';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';

export default function MedicationCardItem({
  medicine,
  selectedDate = '',
  reminderTime,
  refreshFlag,
}) {
  const [status, setStatus] = React.useState(null);
  const router = useRouter();

  const checkStatus = useCallback(() => {
    if (!medicine || !Array.isArray(medicine?.action)) {
      setStatus(null);
      return;
    }

    const data = medicine.action.find(
      (item) => item.date === selectedDate && item.reminderTime === reminderTime
    );
    setStatus(data || null);
  }, [medicine, selectedDate, reminderTime]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus, refreshFlag]);

  // Use a default unit or fallback to type.name if no unit is provided
  const unit = medicine?.type?.unit || medicine?.type?.name || '';
  const doseDisplay = `${medicine?.dose || 'N/A'} ${unit}`;

  // Fallback image URI if medicine?.type?.icon is missing
  const imageUri = medicine?.type?.icon || 'https://via.placeholder.com/60';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() =>
        router.push({
          pathname: '/action-modal',
          params: {
            docId: medicine.docId,
            name: medicine.name,
            selectedDate,
            reminderTime,
          },
        })
      }
      accessibilityLabel={`Mark status for ${medicine?.name || 'medicine'} at ${
        reminderTime || 'unknown time'
      }`}
      accessibilityHint="Tap to select Taken or Missed for this medication dose"
    >
      <View style={styles.subContainer}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.medicineImage} />

          {status?.status && (
            <View style={styles.statusContainer}>
              {status.status === 'Taken' ? (
                <Ionicons name="checkmark-circle" size={20} color={Colors.GREEN} />
              ) : status.status === 'Missed' ? (
                <Ionicons name="close-circle" size={20} color="red" />
              ) : null}
            </View>
          )}
        </View>

        <View>
          <Text style={styles.medicineName}>{medicine?.name || 'Unknown'}</Text>
          <Text style={styles.medicineDose}>{doseDisplay}</Text>
        </View>
      </View>

      <View style={styles.reminderContainer}>
        <Ionicons name="timer-outline" size={22} color="black" />
        <Text style={styles.reminderText}>{reminderTime || 'N/A'}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.LIGHT_GRAY_BORDER,
    borderRadius: 15,
    padding: 12,
    marginVertical: 8,
    backgroundColor: '#f9f9f9',
  },
  subContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  imageContainer: {
    backgroundColor: 'white',
    padding: 8,
    borderRadius: 12,
    marginRight: 12,
    position: 'relative',
  },
  medicineImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  medicineName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  medicineDose: {
    fontSize: 14,
    color: 'white',
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  reminderContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 8,
    borderRadius: 12,
    marginHorizontal: 10,
    width: 70,
  },
  reminderText: {
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  statusContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 2,
  },
});
