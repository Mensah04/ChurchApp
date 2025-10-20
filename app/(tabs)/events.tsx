import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { getApp } from '@react-native-firebase/app';
import { getFirestore, collection, getDocs } from '@react-native-firebase/firestore';

export default function EventsScreen() {
  const router = useRouter();
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const db = getFirestore(getApp());
        const eventsSnapshot = await getDocs(collection(db, 'events'));

        const eventsData = eventsSnapshot.docs.map(doc => {
          const data = doc.data();
          // Parse the date to extract day and month
          const rawDate = data.date || '';
          const dateParts = rawDate.split(' ');
          const day = dateParts[0] || 'N/A';
          const month = dateParts[1] || 'N/A';
          const year = dateParts[2] || 'N/A';

          return {
            _id: doc.id,
            title: data.title || data.Tittle || 'Untitled Event',
            rawDate: rawDate,
            day: day,
            month: month,
            year: year,
            time: data.time || 'N/A',
            location: data.location || data.Venue || data.venue || 'Location not specified',
            preacher: data.preacher || data.Preacher || 'N/A'
          };
        });

        setUpcomingEvents(eventsData);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching events:', err);
        setError('Failed to load events. Please try again.');
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <View style={styles.fullContainer}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Events</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#4b6cb7" />
          </TouchableOpacity>
        </View>

        <View style={styles.heroBanner}>
          <Text style={styles.heroText}>Worship with us </Text>
          <Text style={styles.heroSubtext}>Stay connected with our upcoming programs.</Text>
        </View>

        <Text style={styles.sectionTitle}>Upcoming Programs</Text>
        {loading ? (
          <View style={styles.centeredMessage}>
            <Text style={styles.loadingText}>Loading events...</Text>
          </View>
        ) : error ? (
          <View style={styles.centeredMessage}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : upcomingEvents.length === 0 ? (
          <View style={styles.centeredMessage}>
            <Text style={styles.noEventsText}>No upcoming events.</Text>
          </View>
        ) : (
          upcomingEvents.map(event => (
            <TouchableOpacity key={event._id} style={styles.eventCard}>
              <View style={styles.eventDate}>
                <Text style={styles.eventDay}>{event.day}</Text>
                <Text style={styles.eventMonth}>{event.month}</Text>
                <Text style={styles.eventYear}>{event.year}</Text>
              </View>
              <View style={styles.eventDetails}>
                <View style={styles.eventInfoRow}>
                  <Ionicons name="calendar" size={14} color="#666" style={styles.icon} />
                  <Text style={styles.eventTitle}>{event.title}</Text>
                </View>
                <View style={styles.eventInfoRow}>
                  <Ionicons name="time" size={16} color="#666" style={styles.icon} />
                  <Text style={styles.eventInfoText}>{event.time}</Text>
                </View>
                <View style={styles.eventInfoRow}>
                  <Ionicons name="location" size={16} color="#666" style={styles.icon} />
                  <Text style={styles.eventInfoText}>{event.location}</Text>
                </View>
                <View style={styles.eventInfoRow}>
                  <Ionicons name="person" size={16} color="#666" style={styles.icon} />
                  <Text style={styles.eventInfoText}>{event.preacher}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

// ... (keep your existing styles the same)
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  centeredMessage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  eventCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  eventDate: {
    backgroundColor: '#4b6cb7',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    width: 70,
  },
  eventDay: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 20,
  },
  eventMonth: {
    color: 'white',
    fontSize: 14,
    },
    eventYear: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  eventDetails: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
     marginLeft: 5,
    color: '#2c3e50',
    flex: 1,
  },
  eventInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  eventInfoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
  },
  noEventsText: {
    fontSize: 16,
    color: '#666',
  },
});