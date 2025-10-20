import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getApp } from '@react-native-firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from '@react-native-firebase/firestore';
import { getAuth } from '@react-native-firebase/auth';

export default function PrayerSubmissionScreen() {
  const router = useRouter();
  const type = 'prayer';
  const [formData, setFormData] = useState({ name: '', details: '' });
  const [loading, setLoading] = useState(false);

  const formConfig = {
    title: 'Prayer Request',
    placeholder: 'Enter your prayer request details',
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter your name.');
      return;
    }

    setLoading(true);

    try {
      // Initialize Firestore and Auth
      const db = getFirestore(getApp());
      const auth = getAuth(getApp());
      const user = auth.currentUser;

      const submissionData = {
        type,
        name: formData.name.trim(),
        details: formData.details.trim() || 'No additional details',
        submittedAt: serverTimestamp(),
        userId: user?.uid || 'anonymous',
        status: 'pending',
      };

      // Add to Firestore
      await addDoc(collection(db, 'prayerRequests'), submissionData);

            // WhatsApp notification
            const adminPhone = '+233261101887';
            const message = `New ${type} Submission:\nName: ${formData.name}\nDetails: ${formData.details || 'None'}\nSubmitted: ${new Date().toISOString()}`;
            const whatsappUrl = `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;
            const smsUrl = `sms:${adminPhone}?body=${encodeURIComponent(message)}`;
            console.log('WhatsApp URL:', whatsappUrl); // Log for debugging
            console.log('SMS URL:', smsUrl); // Log for debugging

            Alert.alert('Success', 'Submission sent successfully!', [
              {
                text: 'OK',
                onPress: async () => {
                  try {
                    // Attempt to open WhatsApp directly, bypassing canOpenURL
                    await Linking.openURL(whatsappUrl);
                  } catch (err) {
                    console.error('WhatsApp error:', {
                      message: err.message,
                      stack: err.stack,
                      whatsappUrl,
                    });
                    // Fallback to SMS
                    try {
                      const isSMSSupported = await Linking.canOpenURL(smsUrl);
                      if (isSMSSupported) {
                        await Linking.openURL(smsUrl);
                        Alert.alert('Notice', 'Submission saved, sent notification via SMS.');
                      } else {
                        Alert.alert('Notice', 'Submission saved, but WhatsApp and SMS notifications could not be sent.');
                      }
                    } catch (smsErr) {
                      console.error('SMS error:', {
                        message: smsErr.message,
                        stack: smsErr.stack,
                        smsUrl,
                      });
                      Alert.alert('Notice', 'Submission saved, but notifications could not be sent.');
                    }
                  } finally {
                    router.back();
                  }
                },
              },
            ]);

            // Reset form
            setFormData({ name: '', details: '' });
          } catch (error: any) {
            console.error('Submission error:', error.code, error.message);
            Alert.alert('Error', `Failed to submit: ${error.message || 'Unknown error'}`);
          } finally {
            setLoading(false);
          }
        };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#4b6cb7" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{formConfig.title}</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Your Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={formData.name}
          onChangeText={text => setFormData({ ...formData, name: text })}
        />

        <Text style={styles.label}>Prayer Request</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          placeholder={formConfig.placeholder}
          value={formData.details}
          onChangeText={text => setFormData({ ...formData, details: text })}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.submitButtonText}>Submit Prayer Request</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  headerPlaceholder: {
    width: 24,
  },
  formContainer: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#4b6cb7',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    backgroundColor: '#a3bffa',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});