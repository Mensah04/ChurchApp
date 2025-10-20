import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, ScrollView } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';


const SocialScreen = () => {
  const socialLinks = {
    facebook: 'https://www.facebook.com/rccgtopghana',
    instagram: 'https://www.instagram.com/rccgtopghana1?igsh=Z2cwdjBnb2ZyM3gz',
    twitter: 'https://x.com/rccgtabernacleofpraise',
    whatsapp: 'https://chat.whatsapp.com/1d1GfhQLqol2FaV7rL4n2L?mode=ac_t',
    youtube: 'https://www.youtube.com/channel/YOUR_CHANNEL_ID',
  };

  const openLink = (url) => {
    Linking.openURL(url).catch((err) => console.error('Failed to open URL:', err));
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Connect With Us</Text>

      {/* Social Media Links */}
      <Text style={styles.sectionTitle}>Social Media</Text>
      <TouchableOpacity style={styles.linkCard} onPress={() => openLink(socialLinks.facebook)}>
        <Ionicons name="logo-facebook" size={30} color="#3b5998" />
        <Text style={styles.linkText}>Facebook</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkCard} onPress={() => openLink(socialLinks.instagram)}>
        <Ionicons name="logo-instagram" size={30} color="#E1306C" />
        <Text style={styles.linkText}>Instagram</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkCard} onPress={() => openLink(socialLinks.twitter)}>
        <Ionicons name="logo-twitter" size={30} color="#1DA1F2" />
        <Text style={styles.linkText}>X</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkCard} onPress={() => openLink(socialLinks.whatsapp)}>
        <Ionicons name="logo-whatsapp" size={30} color="#25D366" />
        <Text style={styles.linkText}>WhatsApp</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkCard} onPress={() => openLink(socialLinks.youtube)}>
        <Ionicons name="logo-youtube" size={30} color="#FF0000" />
        <Text style={styles.linkText}>YouTube</Text>
      </TouchableOpacity>

      {/* Gallery Section */}
      <View style={styles.galleryContainer}>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 10,
  },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  linkText: {
    fontSize: 18,
    color: '#2c3e50',
    marginLeft: 15,
  },
  galleryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  galleryCard: {
    width: '48%',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  galleryText: {
    fontSize: 16,
    color: '#2c3e50',
    marginTop: 10,
  },
  jobCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  jobText: {
    fontSize: 18,
    color: '#2c3e50',
    marginLeft: 15,
  },
});

export default SocialScreen;