import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { getLocalStorage } from '../../service/Storage';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/FirebaseConfig';
import moment from 'moment';
import Colors from '../../constant/Colors';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

export default function Report() {
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState('weekly');
  const [reportData, setReportData] = useState([]);

  useEffect(() => {
    generateReportData();
  }, [reportType]);

  const generateReportData = async () => {
    setLoading(true);
    const user = await getLocalStorage('userDetail');
    const days = reportType === 'weekly' ? 7 : 30;
    const today = moment();
    const startDate = today.clone().subtract(days - 1, 'days');
    const allData = [];

    try {
      for (let i = 0; i < days; i++) {
        const currentDate = startDate.clone().add(i, 'days');
        const formattedDate = currentDate.format('MM/DD/YYYY');

        const medQuery = query(
          collection(db, 'medication'),
          where('userEmail', '==', user.email),
          where('dates', 'array-contains', formattedDate)
        );
        const medSnapshot = await getDocs(medQuery);

        for (const doc of medSnapshot.docs) {
          const data = doc.data();

          const vitalsQuery = query(collection(db, 'vitals'), where('userEmail', '==', user.email));
          const vitalsSnapshot = await getDocs(vitalsQuery);

          let vitalsData = null;
          vitalsSnapshot.forEach((vitalDoc) => {
            const vital = vitalDoc.data();
            const vitalDate = moment(vital.date.toDate()).format('MM/DD/YYYY');
            if (vitalDate === formattedDate) {
              vitalsData = vital;
            }
          });

          allData.push({
            date: formattedDate,
            name: data.name || 'N/A',
            dose: data.dose || 'N/A',
            unit: data.unit || '',
            timesPerDay: data.timesPerDay && data.timesPerDay !== '' ? data.timesPerDay : 1,
            vitals: vitalsData
              ? {
                  bp: vitalsData.bp || 'N/A',
                  sugar: vitalsData.sugar || 'N/A',
                }
              : null,
          });
        }
      }

      setReportData(allData);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load report data.');
    }

    setLoading(false);
  };

  const createPDF = async () => {
    const currentDate = moment().format('MMMM DD, YYYY, hh:mm A');
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, Helvetica, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f9f9f9;
          }
          .header {
            background-color: ${Colors.PRIMARY};
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 10px 10px 0 0;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0 0;
            font-size: 14px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            background-color: white;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
          }
          th, td {
            padding: 12px;
            text-align: left;
            border: 1px solid #ddd;
          }
          th {
            background-color: ${Colors.PRIMARY};
            color: white;
            font-size: 16px;
          }
          tr:nth-child(even) {
            background-color: #f2f2f2;
          }
          tr:hover {
            background-color: #ddd;
          }
          .footer {
            text-align: center;
            margin-top: 20px;
            font-size: 12px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${reportType.toUpperCase()} Medication Report</h1>
          <p>Generated on: ${currentDate}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Medicine</th>
              <th>Gram</th>
              <th>Times/Day</th>
              <th>Vitals</th>
            </tr>
          </thead>
          <tbody>
    `;

    reportData.forEach((item) => {
      htmlContent += `
        <tr>
          <td>${item.date}</td>
          <td>${item.name}</td>
          <td>${item.dose} ${item.unit}</td>
          <td>${item.timesPerDay}</td>
          <td>${item.vitals ? `BP: ${item.vitals.bp}, Glucose Level: ${item.vitals.sugar}` : 'N/A'}</td>
        </tr>
      `;
    });

    htmlContent += `
          </tbody>
        </table>
        <div class="footer">
          <p>MediTrack Report | Powered by xAI</p>
        </div>
      </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });

      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Error', 'Sharing not available on this device');
        return;
      }

      await Sharing.shareAsync(uri);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not generate PDF.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Generate Report</Text>

      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[styles.toggleButton, reportType === 'weekly' && styles.selectedButton]}
          onPress={() => setReportType('weekly')}
        >
          <Text style={reportType === 'weekly' ? styles.selectedText : styles.buttonText}>
            Weekly
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.toggleButton, reportType === 'monthly' && styles.selectedButton]}
          onPress={() => setReportType('monthly')}
        >
          <Text style={reportType === 'monthly' ? styles.selectedText : styles.buttonText}>
            Monthly
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.PRIMARY} style={{ marginTop: 30 }} />
      ) : (
        <>
          <FlatList
            data={reportData}
            keyExtractor={(item, index) => index.toString()}
            style={{ marginTop: 20 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.dateTitle}>{item.date}</Text>
                <Text>💊 Medicine: {item.name}</Text>
                <Text>
                  ⚖️ Gram: {item.dose} {item.unit}
                </Text>
                <Text>📆 Times per day: {item.timesPerDay}</Text>
                <Text>
                  🧬 Vitals:{' '}
                  {item.vitals ? `BP: ${item.vitals.bp}, Glucose Level : ${item.vitals.sugar}` : 'N/A'}
                </Text>
              </View>
            )}
          />

          {reportData.length > 0 && (
            <TouchableOpacity style={styles.downloadBtn} onPress={createPDF}>
              <Text style={styles.downloadText}>📄 Download PDF</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: 'white',
    height: '100%',
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  toggleContainer: {
    flexDirection: 'row',
    marginTop: 20,
  },
  toggleButton: {
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 8,
    backgroundColor: Colors.LIGHT_GRAY,
    marginRight: 15,
  },
  selectedButton: {
    backgroundColor: Colors.PRIMARY,
  },
  buttonText: {
    fontSize: 16,
    color: 'black',
  },
  selectedText: {
    color: 'white',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: Colors.LIGHT_GRAY,
    padding: 15,
    borderRadius: 10,
    marginVertical: 8,
  },
  dateTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
    fontSize: 16,
  },
  downloadBtn: {
    marginTop: 20,
    backgroundColor: Colors.PRIMARY,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  downloadText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
