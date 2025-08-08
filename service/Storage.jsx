import AsyncStorage from '@react-native-async-storage/async-storage';

export const setLocalStorage = async (Key, value) => {
  console.log('Key: ', Key);
  console.log('Value: ', value);
  await AsyncStorage.setItem(Key, JSON.stringify(value));
};

export const getLocalStorage = async (Key) => {
  const result = await AsyncStorage.getItem(Key);
  return JSON.parse(result);
};

export const RemoveLocalStorage = async (key) => {
  await AsyncStorage.removeItem(key);
  console.log('Key removed: ', key);
};
