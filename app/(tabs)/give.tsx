import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getApp } from '@react-native-firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from '@react-native-firebase/firestore';

export default function GiveScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: '', amount: '', type: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const givingOptions = [
    { id: 1, title: 'Tithe', description: '10% of your income' },
    { id: 2, title: 'Welfare Offering', description: 'Set up monthly giving to help the needy' },
    { id: 3, title: 'Special Offering', description: 'Contribute to projects and initiatives' },
  ];

  const handleSelectOption = (option) => {
    setSelectedOption(option);
    setFormData({ ...formData, type: option.title });
    setError('');
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!formData.type) {
      setError('Please select a giving option.');
      return;
    }
    if (!formData.amount.trim() || isNaN(formData.amount) || Number(formData.amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (!formData.phone.trim() || !/^\+?[\d\s-]{9,}$/.test(formData.phone)) {
      setError('Please enter a valid phone number (e.g., +256712345678).');
      return;
    }

    setLoading(true);
    setError('');
    const generatedId = `GIVING_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const submissionData = {
      name: formData.name.trim(),
      amount: Number(formData.amount),
      type: formData.type,
      phone: formData.phone.trim(),
      submittedAt: serverTimestamp(),
      externalId: generatedId,
      status: 'pending'
    };

    try {
      const db = getFirestore(getApp());
      await addDoc(collection(db, 'givings'), submissionData);
      setSubmitted(true);
    } catch (error) {
      console.error('Giving submission error:', error);
      setError(`Failed to submit: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = () => {
    setSubmitted(false);
    setFormData({ name: '', amount: '', type: '', phone: '' });
    setSelectedOption(null);
    setError('');
    router.push('/home');
  };

  if (submitted) {
    return (
      <View style={styles.fullContainer}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleNavigation}>
              <Ionicons name="arrow-back" size={24} color="#4b6cb7" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Payment Instructions</Text>
            <View style={styles.spacer} />
          </View>

          <View style={styles.heroBanner}>
            <Text style={styles.heroText}>Thank You for Your Pledge!</Text>
            <Text style={styles.heroSubtext}>Please follow the instructions below to complete your payment.</Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Payment Instructions</Text>
            <Text style={styles.instructionText}>
              Thank you {formData.name} for giving Ghc {formData.amount} for {formData.type}. To complete your payment, please send the amount to:
            </Text>
            <Text style={styles.instructionText}>
              • Bank: Ecobank
            </Text>
            <Text style={styles.instructionText}>
              • Account Name: RCCG Tabernacle of praise
            </Text>
            <Text style={styles.instructionText}>
              • Account Number: 1234567890
            </Text>
            <Text style={styles.instructionText}>
              • Reference: {formData.type}
            </Text>

            <Text style={styles.sectionTitle}>Alternatively, you can pay via mobile money:</Text>
            <Text style={styles.instructionText}>
              • MTN Mobile Money: +233240364919
            </Text>
            <Text style={styles.instructionText}>
              • Airtel Money: +233261101887
            </Text>
            <Text style={styles.instructionText}>
              • Telecel cash: +256700654321
            </Text>
            <Text style={styles.instructionText}>
              Please include the reference '{formData.type}' in your payment details.
            </Text>

            <TouchableOpacity style={styles.submitButton} onPress={handleNavigation}>
              <Text style={styles.submitButtonText}>Back to Home</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.fullContainer}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleNavigation}>
            <Ionicons name="arrow-back" size={24} color="#4b6cb7" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Give Online</Text>
          <View style={styles.spacer} />
        </View>

        <View style={styles.heroBanner}>
          <Text style={styles.heroText}>Your Giving Makes the Difference</Text>
          <Text style={styles.heroSubtext}>Support our mission and outreach programs.</Text>
        </View>

        <View style={styles.formContainer}>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <Text style={styles.label}>Your Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            value={formData.name}
            onChangeText={text => setFormData({ ...formData, name: text })}
          />

          <Text style={styles.label}>Giving Amount (Ghc)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            value={formData.amount}
            onChangeText={text => setFormData({ ...formData, amount: text })}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your phone number (e.g., +233123456789)"
            value={formData.phone}
            onChangeText={text => setFormData({ ...formData, phone: text })}
            keyboardType="phone-pad"
          />

          <Text style={styles.sectionTitle}>Giving Options</Text>
          {givingOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={[styles.givingCard, selectedOption?.id === option.id && styles.givingCardSelected]}
              onPress={() => handleSelectOption(option)}
            >
              <View style={styles.givingDetails}>
                <Text style={styles.givingTitle}>{option.title}</Text>
                <Text style={styles.givingDescription}>{option.description}</Text>
              </View>
              <Ionicons
                name={selectedOption?.id === option.id ? 'checkmark-circle' : 'chevron-forward'}
                size={20}
                color="#4b6cb7"
              />
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Pledge</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fullContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#ffffff',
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
  heroBanner: {
    backgroundColor: '#4b6cb7',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  heroText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  heroSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    marginTop: 10,
  },
  givingCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  givingCardSelected: {
    borderColor: '#4b6cb7',
    borderWidth: 2,
  },
  givingDetails: {
    flex: 1,
  },
  givingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 5,
  },
  givingDescription: {
    fontSize: 14,
    color: '#666',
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
  instructionText: {
    fontSize: 16,
    color: '#2c3e50',
    marginBottom: 10,
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    marginBottom: 10,
    textAlign: 'center',
  },
  spacer: {
    width: 24,
  },
});