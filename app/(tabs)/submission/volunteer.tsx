import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getApp } from '@react-native-firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from '@react-native-firebase/firestore';
import { Picker } from '@react-native-picker/picker';

export default function VolunteerSubmissionScreen() {
  const router = useRouter();
  const type = 'volunteer';
  const [formData, setFormData] = useState({ name: '', department: '', details: '' });
  const [loading, setLoading] = useState(false);

  const formConfig = {
    title: 'Volunteer Application',
    placeholder: 'Comment on the area you want to volunteer',
  };

  const departments = [
    { label: 'Select Department', value: '' },
    { label: 'Worship Team', value: 'worship' },
    { label: 'Media Team', value: 'media' },
    { label: 'Hospitality', value: 'hospitality' },
    { label: 'Sanitation', value: 'Sanitation' },
  ];

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter your name.');
      return;
    }
    if (!formData.department) {
      Alert.alert('Error', 'Please select a department.');
      return;
    }

    setLoading(true);
    const submissionData = {
      type,
      name: formData.name.trim(),
      department: formData.department,
      details: formData.details.trim() || 'No additional details',
      submittedAt: serverTimestamp(),
      status: 'pending',
    };

    try {
      const db = getFirestore(getApp());
      await addDoc(collection(db, 'volunteerSubmissions'), submissionData);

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
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Your Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Your Name"
          value={formData.name}
          onChangeText={text => setFormData({ ...formData, name: text })}
        />

        <Text style={styles.label}>Department</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.department}
            onValueChange={(itemValue) => setFormData({ ...formData, department: itemValue })}
            style={styles.picker}
            dropdownIconColor="#4b6cb7"
          >
            {departments.map((dept) => (
              <Picker.Item key={dept.value} label={dept.label} value={dept.value} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Interest</Text>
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
            <Text style={styles.submitButtonText}>Submit</Text>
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
    backgroundColor: '#ffffff', // Changed to white background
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
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 15,
    overflow: 'hidden', // Important for Picker styling
  },
  picker: {
    height: 50,
    width: '100%',
    color: '#2c3e50', // Ensure text color is visible
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#4b6cb7',
    padding: 15,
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