import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import RNDateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FormatDate, formatDateForText, formatTime } from '../../service/ConvertDateTime';
import Colors from '../../constant/Colors';
import { setDoc, doc } from 'firebase/firestore';
import { db } from '../../config/FirebaseConfig';
import { getLocalStorage } from '../../service/Storage';

export default function VitalsForm() {
  const [formData, setFormData] = useState({
    systolic: '',
    diastolic: '',
    sugar: '',
    date: FormatDate(new Date()), // Default to today
    reminder: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleChange = (field, value) => {
    // Only allow numeric input for numeric fields, no range check during typing
    if (['systolic', 'diastolic', 'sugar'].includes(field) && value !== '') {
      const isValidNumber = /^\d*$/.test(value); // Allow empty or digits only
      if (!isValidNumber) return;
    }

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    const { systolic, diastolic, sugar, date } = formData;

    if (!systolic || !diastolic || !sugar || !date) {
      Alert.alert(
        'Validation Error',
        'Please fill all fields (Systolic, Diastolic, Sugar, and Date).'
      );
      return false;
    }

    const systolicNum = parseInt(systolic, 10);
    const diastolicNum = parseInt(diastolic, 10);
    const sugarNum = parseInt(sugar, 10);

    // Allow out-of-range values with a warning
    if (isNaN(systolicNum) || systolicNum < 70 || systolicNum > 180) {
      Alert.alert('Warning', 'Systolic BP is outside the typical range (70–180 mmHg). Continue?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save', onPress: () => saveVitalsToFirestore() },
      ]);
      return false;
    }
    if (isNaN(diastolicNum) || diastolicNum < 40 || diastolicNum > 120) {
      Alert.alert('Warning', 'Diastolic BP is outside the typical range (40–120 mmHg). Continue?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save', onPress: () => saveVitalsToFirestore() },
      ]);
      return false;
    }
    if (isNaN(sugarNum) || sugarNum < 50 || sugarNum > 400) {
      Alert.alert('Warning', 'Sugar level is outside the typical range (50–400 mg/dL). Continue?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save', onPress: () => saveVitalsToFirestore() },
      ]);
      return false;
    }

    return true;
  };

  const saveVitalsToFirestore = async () => {
    const docId = Date.now().toString();
    const user = await getLocalStorage('userDetail');
    const { systolic, diastolic, sugar, date, reminder } = formData;

    try {
      await setDoc(doc(db, 'vitals', docId), {
        bp: `${systolic}/${diastolic}`, // Store as string
        sugar,
        date,
        reminder: reminder || null, // Use null for unset reminder
        docId,
        userEmail: user?.email,
      });

      Alert.alert('Success', 'Vitals saved successfully');

      // Reset form fields
      setFormData({
        systolic: '',
        diastolic: '',
        sugar: '',
        date: FormatDate(new Date()), // Reset to today
        reminder: '',
      });
      setShowDatePicker(false);
      setShowTimePicker(false);
    } catch (error) {
      Alert.alert(
        'Error',
        error.code === 'unavailable'
          ? 'Network error. Please check your connection.'
          : 'Something went wrong while saving vitals'
      );
      console.error(error);
    }
  };

  const saveVitals = () => {
    if (!validateForm()) return;
    saveVitalsToFirestore();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Add Vitals</Text>

      {/* BP Input (Systolic and Diastolic) */}
      <View style={styles.inputGroupBP}>
        <Ionicons style={styles.icon} name="pulse-outline" size={24} />
        <TextInput
          placeholder="Systolic"
          style={[styles.textInput, { flex: 1, marginRight: 5 }]}
          value={formData.systolic}
          keyboardType="numeric"
          onChangeText={(value) => handleChange('systolic', value)}
          accessibilityLabel="Enter systolic blood pressure"
          accessibilityHint="Input systolic BP in mmHg"
        />
        <Text style={styles.bpSeparator}>/</Text>
        <TextInput
          placeholder="Diastolic"
          style={[styles.textInput, { flex: 1, marginLeft: 5 }]}
          value={formData.diastolic}
          keyboardType="numeric"
          onChangeText={(value) => handleChange('diastolic', value)}
          accessibilityLabel="Enter diastolic blood pressure"
          accessibilityHint="Input diastolic BP in mmHg"
        />
      </View>

      {/* Sugar Level */}
      <View style={styles.inputGroup}>
        <Ionicons style={styles.icon} name="water-outline" size={24} />
        <TextInput
          placeholder="Sugar Level (mg/dL)"
          style={styles.textInput}
          value={formData.sugar}
          keyboardType="numeric"
          onChangeText={(value) => handleChange('sugar', value)}
          accessibilityLabel="Enter blood sugar level"
          accessibilityHint="Input blood sugar level in mg/dL"
        />
      </View>

      {/* Date Picker */}
      <TouchableOpacity style={styles.inputGroup} onPress={() => setShowDatePicker(true)}>
        <Ionicons style={styles.icon} name="calendar-outline" size={24} />
        <Text style={styles.text}>
          {formData.date ? formatDateForText(formData.date) : 'Select Date'}
        </Text>
      </TouchableOpacity>

      {showDatePicker && (
        <RNDateTimePicker
          mode="date"
          value={new Date()}
          maximumDate={new Date()} // Prevent future dates
          onChange={(event) => {
            if (event.type === 'set') {
              handleChange('date', FormatDate(event.nativeEvent.timestamp));
            }
            setShowDatePicker(false);
          }}
        />
      )}

      {/* Reminder Time Picker */}
      <TouchableOpacity style={styles.inputGroup} onPress={() => setShowTimePicker(true)}>
        <Ionicons style={styles.icon} name="timer-outline" size={24} />
        <Text style={styles.text}>
          {formData.reminder ? formData.reminder : 'Select Reminder Time (Optional)'}
        </Text>
      </TouchableOpacity>

      {showTimePicker && (
        <RNDateTimePicker
          mode="time"
          onChange={(event) => {
            if (event.type === 'set') {
              handleChange('reminder', formatTime(event.nativeEvent.timestamp));
            }
            setShowTimePicker(false);
          }}
          value={new Date()}
        />
      )}

      {/* Save Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={saveVitals}
        accessibilityLabel="Save vitals"
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Save Vitals</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 25,
    backgroundColor: 'white',
    flex: 1,
  },
  header: {
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 15,
    color: Colors.PRIMARY,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY_BORDER,
    marginTop: 10,
    backgroundColor: 'white',
  },
  inputGroupBP: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY_BORDER,
    marginTop: 10,
    backgroundColor: 'white',
  },
  icon: {
    color: Colors.PRIMARY,
    borderRightWidth: 1,
    paddingRight: 12,
    borderColor: Colors.GRAY,
  },
  textInput: {
    marginLeft: 10,
    flex: 1,
    fontSize: 16,
    color: Colors.BLACK,
  },
  bpSeparator: {
    fontSize: 18,
    color: Colors.GRAY,
    marginHorizontal: 5,
  },
  text: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 5,
    flex: 1,
    marginLeft: 10,
    color: Colors.GRAY,
  },
  button: {
    backgroundColor: Colors.PRIMARY,
    padding: 15,
    borderRadius: 15,
    width: '100%',
    marginTop: 25,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
