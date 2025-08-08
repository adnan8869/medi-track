import { View, Text, StyleSheet, FlatList, TouchableOpacity, Animated } from 'react-native';
import React, { useRef } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/FirebaseConfig';
import { RemoveLocalStorage } from '../../service/Storage';

export default function Profile() {
  const Menu = [
    {
      id: 6,
      name: 'Add New Medication',
      icon: 'add-circle', // Kept for medication
      path: '/add-new-medication',
    },
    {
      id: 3,
      name: 'Add Vitals',
      icon: 'pulse', // Changed to 'pulse' for vitals
      path: 'addVitals/Vitals',
    },
    {
      id: 7,
      name: 'My Medication',
      icon: 'medkit',
      path: '(tabs)',
    },
    {
      id: 8,
      name: 'History',
      icon: 'time',
      path: '/History',
    },
    {
      id: 1,
      name: 'Report',
      icon: 'document-text',
      path: 'generateReport/Report',
    },
    {
      id: 9,
      name: 'Logout',
      icon: 'exit',
      path: '/Logout',
    },
  ];

  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const onPressMenu = (menu) => {
    if (menu.name === 'Logout') {
      signOut(auth)
        .then(async () => {
          console.log('User signed out');
          await RemoveLocalStorage('userDetail');
          router.replace('login');
        })
        .catch((error) => {
          console.log(error);
        });
    } else {
      router.push(menu.path);
    }
  };

  const renderMenu = ({ item }) => {
    return (
      <TouchableOpacity onPress={() => onPressMenu(item)}>
        <Animated.View style={[styles.menuItem, { opacity: fadeAnim }]}>
          <Ionicons name={item.icon} size={24} color="#4A90E2" />
          <Text style={styles.menuText}>{item.name}</Text>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <Text style={styles.headerText}>Profile</Text>
      </View>
    );
  };

  const renderFooter = () => {
    return (
      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0</Text>
      </View>
    );
  };

  const renderContent = () => {
    return (
      <FlatList
        data={Menu}
        renderItem={renderMenu}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.contentContainer}
      />
    );
  };

  return <View style={styles.container}>{renderContent()}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  contentContainer: {
    padding: 15,
  },
  header: {
    backgroundColor: '#4A90E2',
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  headerText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  menuText: {
    marginLeft: 20,
    fontSize: 18,
    color: '#1A2E44',
    fontWeight: '600',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: '#EDEFF5',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  footerText: {
    fontSize: 16,
    color: '#555555',
    fontWeight: '500',
  },
});
