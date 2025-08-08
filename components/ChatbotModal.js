import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
} from 'react-native';
import axios from 'axios';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MaterialCommunityIcons } from '@expo/vector-icons';


const GEMINI_API_KEY = 'AIzaSyBhjozQWHRlyYRUGDzadeJspYOMi80NPVY';

const ChatbotModal = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([
    {
      role: 'model',
      parts: [{ text: 'Main ek AI doctor hoon. Aap kaise madad chahte hain?' }],
    },
  ]);

  // const sendMessage = async () => {
  //   if (!input.trim()) return;

  //   const newMessages = [...messages, { role: 'user', text: input }];
  //   setMessages(newMessages);
  //   setLoading(true);

  //   try {
  //     const res = await axios.post(
  //       'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyBhjozQWHRlyYRUGDzadeJspYOMi80NPVY',
  //       {
  //         contents: [
  //           {
  //             parts: [
  //               {
  //                 text: `Tum ek AI doctor ho. Patient tumse apna issue batayega. Jis language me patient sawal kare, tum usi language me jawab do. Sirf doctor jaisa jawab do, unnecessary translation ya repeat mat karo. Patient ka message: "${input}"`,
  //               },
  //             ],
  //           },
  //         ],
  //       },
  //       {
  //         headers: {
  //           'Content-Type': 'application/json',
  //         },
  //       }
  //     );

  //     const aiReply =
  //       res.data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I did not understand.';
  //     setMessages([...newMessages, { role: 'ai', text: aiReply }]);
  //   } catch (err) {
  //     console.log('❌ Error:', err.response?.data || err.message);
  //     setMessages([...newMessages, { role: 'ai', text: 'Error fetching reply from Gemini API.' }]);
  //   }

  //   setInput('');
  //   setLoading(false);
  // };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newUserMessage = {
      role: 'user',
      parts: [{ text: input }],
    };

    const newHistory = [...history, newUserMessage];
    setMessages([...messages, { role: 'user', text: input }]);
    setLoading(true);

    try {
      const res = await axios.post(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyBhjozQWHRlyYRUGDzadeJspYOMi80NPVY',
        {
          contents: newHistory,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const aiText =
        res.data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I did not understand.';

      const newAiMessage = {
        role: 'model',
        parts: [{ text: aiText }],
      };

      setHistory([...newHistory, newAiMessage]);
      setMessages((prev) => [...prev, { role: 'ai', text: aiText }]);
    } catch (err) {
      console.error(err);
      setMessages([...messages, { role: 'ai', text: 'Error fetching reply from Gemini API.' }]);
    }

    setInput('');
    setLoading(false);
  };

  return (
    <>
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalBox}>
            <View style={styles.header}>
              <Text style={styles.headerText}>💬 Ask Doctor</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.chatBox}>
              {messages.map((msg, idx) => (
                <Text key={idx} style={msg.role === 'user' ? styles.user : styles.ai}>
                  {msg.role === 'user' ? 'You: ' : 'Doctor: '}
                  {msg.text}
                </Text>
              ))}
            </ScrollView>

            <TextInput
              style={styles.input}
              placeholder="Describe your symptoms..."
              value={input}
              onChangeText={setInput}
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendMessage} disabled={loading}>
              <Text style={{ color: '#fff' }}>{loading ? 'Sending...' : 'Send'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <TouchableOpacity style={styles.floatingButton} onPress={() => setModalVisible(true)}>
        {/* <Ionicons name="robot-outline" size={28} color="white" /> */}
        <MaterialCommunityIcons name="doctor" size={30} color="white" />
      </TouchableOpacity>
    </>
  );
};

export default ChatbotModal;

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 25,
    right: 20,
    backgroundColor: '#007aff',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#00000090',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '90%',
    height: '70%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  chatBox: {
    flex: 1,
    marginVertical: 10,
  },
  user: { textAlign: 'right', color: '#333', marginVertical: 3 },
  ai: { textAlign: 'left', color: 'green', marginVertical: 3 },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 10,
    borderRadius: 5,
  },
  sendButton: {
    backgroundColor: '#007aff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
});
