import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import Colors from '../constant/Colors';
import { TypeList } from '../constant/Options';
import RNDateTimePicker from '@react-native-community/datetimepicker';
import {
  FormatDate,
  formatDateForText,
  formatTime,
  getDatesRange,
} from '../service/ConvertDateTime';
import { db } from '../config/FirebaseConfig';
import { useRouter } from 'expo-router';
import { setDoc, doc } from 'firebase/firestore';
import { getLocalStorage } from '../service/Storage';

export default function AddMedicationForm() {
  const [formData, setFormData] = React.useState({
    name: '',
    type: null,
    dose: '',
    timesPerDay: '',
    reminderTimes: [],
    startDate: '',
    endDate: '',
  });
  const [showStartDate, setShowStartDate] = React.useState(false);
  const [showEndDate, setShowEndDate] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [timePickerIndex, setTimePickerIndex] = React.useState(null);
  const [showTimePicker, setShowTimePicker] = React.useState(false);
  const [errors, setErrors] = React.useState({});

  const router = useRouter();

  const onHandInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error for the field when user starts typing
    setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const onTimeChange = (index, timestamp) => {
    const updatedTimes = [...formData.reminderTimes];
    updatedTimes[index] = formatTime(timestamp);
    onHandInputChange('reminderTimes', updatedTimes);
  };

  const handleTimesPerDayChange = (value) => {
    const num = parseInt(value);
    if (!isNaN(num) && num > 0) {
      onHandInputChange('timesPerDay', num);
      onHandInputChange('reminderTimes', Array(num).fill(''));
    } else {
      onHandInputChange('timesPerDay', '');
      onHandInputChange('reminderTimes', []);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: null,
      dose: '',
      timesPerDay: '',
      reminderTimes: [],
      startDate: '',
      endDate: '',
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};
    const { name, type, dose, timesPerDay, startDate, endDate, reminderTimes } = formData;

    const nameRegex = /^[A-Za-z\s]{2,50}$/; // Letters, spaces, 2-50 chars
    const doseRegex = /^[0-9]+(\s*[a-zA-Z]*)?$/; // e.g., "5", "5 ml", "10mg"

    if (!name || !nameRegex.test(name.trim())) {
      newErrors.name = 'Medicine name must be 2-50 letters only.';
    }
    if (!type) {
      newErrors.type = 'Please select a medicine type.';
    }
    if (!dose || !doseRegex.test(dose.trim())) {
      newErrors.dose = 'Dose must start with a number (e.g., "5 ml" or "10mg").';
    }
    if (!timesPerDay || isNaN(timesPerDay) || timesPerDay < 1 || timesPerDay > 10) {
      newErrors.timesPerDay = 'Times per day must be between 1 and 10.';
    }
    if (!startDate || !endDate) {
      newErrors.dates = 'Please select both start and end dates.';
    }
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      newErrors.dates = 'Start date cannot be after end date.';
    }
    if (
      !reminderTimes ||
      reminderTimes.length !== timesPerDay ||
      reminderTimes.some((t) => !t || t.trim() === '')
    ) {
      newErrors.reminderTimes = 'Please set all reminder times.';
    }
    // Ensure reminder times are unique
    if (reminderTimes.length > 1) {
      const uniqueTimes = [...new Set(reminderTimes)];
      if (uniqueTimes.length !== reminderTimes.length) {
        newErrors.reminderTimes = 'Reminder times must be unique.';
      }
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      Alert.alert('Invalid Input', Object.values(newErrors)[0]);
      return false;
    }
    return true;
  };

  const SaveMedication = async () => {
    if (!validateForm()) return;

    const docId = Date.now().toString();
    const user = await getLocalStorage('userDetail');

    if (!user?.email) {
      Alert.alert('Error', 'User not authenticated. Please log in.');
      return;
    }

    const { startDate, endDate } = formData;
    const dates = getDatesRange(startDate, endDate);

    setLoading(true);
    try {
      await setDoc(doc(db, 'medication', docId), {
        ...formData,
        userEmail: user.email,
        docId,
        dates,
      });
      setLoading(false);
      resetForm();
      Alert.alert('Success', 'Medication added successfully!', [
        { text: 'OK', onPress: () => router.push('(tabs)') },
        { text: 'Add Another', onPress: () => {} },
      ]);
    } catch (e) {
      setLoading(false);
      Alert.alert('Error', `Failed to save medication: ${e.message}`);
    }
  };

  return (
    <ScrollView style={{ padding: 25 }}>
      <Text style={styles.header}>Add New Medication</Text>

      {/* Medicine Name */}
      <View style={[styles.inputGroup, errors.name && { borderColor: 'red' }]}>
        <Ionicons style={styles.icon} name="medkit-outline" size={24} />
        <TextInput
          style={styles.textInput}
          placeholder="Medicine Name"
          onChangeText={(value) => onHandInputChange('name', value)}
          value={formData.name}
          accessibilityLabel="Medicine Name"
          accessibilityHint="Enter the name of the medicine"
        />
      </View>
      {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

      {/* Type List */}
      <FlatList
        data={TypeList}
        horizontal
        style={{ marginTop: 5 }}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.inputGroup,
              {
                marginRight: 10,
                backgroundColor: item.name === formData?.type?.name ? Colors.PRIMARY : 'white',
                borderColor: errors.type ? 'red' : Colors.LIGHT_GRAY_BORDER,
              },
            ]}
            onPress={() => onHandInputChange('type', item)}
          >
            <Text
              style={[
                styles.typeText,
                {
                  color: item.name === formData?.type?.name ? 'white' : 'black',
                },
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
      {errors.type && <Text style={styles.errorText}>{errors.type}</Text>}

      {/* Dose Input */}
      <View style={[styles.inputGroup, errors.dose && { borderColor: 'red' }]}>
        <Ionicons style={styles.icon} name="eyedrop-outline" size={24} />
        <TextInput
          style={styles.textInput}
          placeholder="Dose Ex. 2, 5ml"
          onChangeText={(value) => onHandInputChange('dose', value)}
          value={formData.dose}
          accessibilityLabel="Dose"
          accessibilityHint="Enter the dose, e.g., 5 ml or 10mg"
        />
      </View>
      {errors.dose && <Text style={styles.errorText}>{errors.dose}</Text>}

      {/* Times Per Day Input */}
      <View style={[styles.inputGroup, errors.timesPerDay && { borderColor: 'red' }]}>
        <Ionicons style={styles.icon} name="repeat-outline" size={24} />
        <TextInput
          style={styles.textInput}
          placeholder="How many times per day?"
          keyboardType="numeric"
          onChangeText={handleTimesPerDayChange}
          value={formData.timesPerDay.toString()}
          accessibilityLabel="Times per day"
          accessibilityHint="Enter how many times per day to take the medicine"
        />
      </View>
      {errors.timesPerDay && <Text style={styles.errorText}>{errors.timesPerDay}</Text>}

      {/* Start and End Date */}
      <View style={[styles.dateInputGroup, errors.dates && { borderColor: 'red' }]}>
        <TouchableOpacity
          style={[styles.inputGroup, { flex: 1 }]}
          onPress={() => setShowStartDate(true)}
        >
          <Ionicons style={styles.icon} name="calendar-outline" size={24} />
          <Text style={styles.text}>
            {formatDateForText(formData?.startDate) ?? 'Start Date'}
          </Text>
        </TouchableOpacity>
        {showStartDate && (
          <RNDateTimePicker
            value={formData.startDate ? new Date(formData.startDate) : new Date()}
            minimumDate={new Date()}
            onChange={(event) => {
              if (event.type === 'set') {
                onHandInputChange('startDate', FormatDate(event.nativeEvent.timestamp));
              }
              setShowStartDate(false);
            }}
          />
        )}
        <TouchableOpacity
          style={[styles.inputGroup, { flex: 1 }]}
          onPress={() => setShowEndDate(true)}
        >
          <Ionicons style={styles.icon} name="calendar-outline" size={24} />
          <Text style={styles.text}>
            {formatDateForText(formData?.endDate) ?? 'End Date'}
          </Text>
        </TouchableOpacity>
        {showEndDate && (
          <RNDateTimePicker
            value={formData.endDate ? new Date(formData.endDate) : new Date()}
            minimumDate={formData.startDate ? new Date(formData.startDate) : new Date()}
            onChange={(event) => {
              if (event.type === 'set') {
                onHandInputChange('endDate', FormatDate(event.nativeEvent.timestamp));
              }
              setShowEndDate(false);
            }}
          />
        )}
      </View>
      {errors.dates && <Text style={styles.errorText}>{errors.dates}</Text>}

      {/* Dynamic Reminder Times */}
      {formData?.reminderTimes?.map((time, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.inputGroup, { marginTop: 10 }, errors.reminderTimes && { borderColor: 'red' }]}
          onPress={() => {
            setTimePickerIndex(index);
            setShowTimePicker(true);
          }}
        >
          <Ionicons style={styles.icon} name="alarm-outline" size={24} />
          <Text style={styles.text}>
            {time !== '' ? time : `Select Reminder Time ${index + 1}`}
          </Text>
        </TouchableOpacity>
      ))}
      {errors.reminderTimes && <Text style={styles.errorText}>{errors.reminderTimes}</Text>}

      {showTimePicker && (
        <RNDateTimePicker
          mode="time"
          value={new Date()}
          onChange={(event) => {
            if (event.type === 'set') {
              onTimeChange(timePickerIndex, event.nativeEvent.timestamp);
            }
            setShowTimePicker(false);
          }}
        />
      )}

      {/* Submit Button */}
      <TouchableOpacity
        style={[styles.button, { opacity: loading ? 0.6 : 1 }]}
        onPress={SaveMedication}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" size="large" />
        ) : (
          <Text style={styles.buttontext}>Add New Medication</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 25,
    fontWeight: 'bold',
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
  textInput: {
    marginLeft: 10,
    flex: 1,
    fontSize: 16,
  },
  icon: {
    color: Colors.PRIMARY,
    borderRightWidth: 1,
    paddingRight: 12,
    borderColor: Colors.GRAY,
  },
  typeText: {
    fontSize: 16,
  },
  text: {
    fontSize: 16,
    padding: 10,
    flex: 1,
    marginLeft: 10,
  },
  dateInputGroup: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  button: {
    backgroundColor: Colors.PRIMARY,
    padding: 15,
    borderRadius: 15,
    width: '100%',
    marginTop: 25,
  },
  buttontext: {
    color: 'white',
    fontSize: 17,
    textAlign: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 10,
  },
});