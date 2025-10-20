import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, ImageBackground, ActivityIndicator, Alert, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { useState, useEffect, useCallback } from 'react';
import { getAuth, signOut, onAuthStateChanged } from '@react-native-firebase/auth';
import { getFirestore, collection, getDocs } from '@react-native-firebase/firestore';
import LinearGradient from 'react-native-linear-gradient';

export default function HomeScreen() {
    const router = useRouter();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(true); // Track which view to show (image or content)
    const [flipAnim] = useState(new Animated.Value(0)); // Animation value for flip
    const [scaleAnim] = useState(new Animated.Value(1)); // Animation value for logout button
    const auth = getAuth();
    const db = getFirestore();

    // Memoized fetchEvents to prevent re-creation
    const fetchEvents = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const querySnapshot = await getDocs(collection(db, 'events'));

            const eventsData = querySnapshot.docs.map(doc => {
                const data = doc.data();
                const rawDate = data.date || '';
                const dateParts = rawDate.split(' ');
                const day = dateParts[0] || 'N/A';
                const month = dateParts[1] || 'N/A';
                const year = dateParts[2] || 'N/A';

                return {
                    id: doc.id,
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

            console.log("Processed events:", eventsData);
            setEvents(eventsData);
        } catch (err) {
            console.error('Fetch events error:', err);
            setError('Failed to load events. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [db]);

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut(auth);
                            router.replace('/login');
                        } catch (error) {
                            console.error('Logout error:', error);
                            Alert.alert('Logout Error', 'Failed to logout. Please try again.');
                        }
                    },
                },
            ]
        );
    };

    // Animation for logout button press
    const handleButtonPressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.95,
            friction: 3,
            useNativeDriver: true,
        }).start();
    };

    const handleButtonPressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 3,
            useNativeDriver: true,
        }).start();
    };

    // Authentication and event fetching
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (!user || !user.emailVerified) {
                router.replace('/login');
            } else {
                fetchEvents();
            }
        });

        return () => unsubscribe();
    }, [fetchEvents]);

    // Flip animation for image/content
// automatically flip state every 6 seconds
useEffect(() => {
  const interval = setInterval(() => {
    setShowForm(prev => !prev);
  }, 6000);

  return () => clearInterval(interval);
}, []);

// run animation whenever showForm changes
useEffect(() => {
  Animated.timing(flipAnim, {
    toValue: showForm ? 1 : 0,
    duration: 700,
    useNativeDriver: true,
  }).start();
}, [showForm]);


    // Interpolate rotation for image and content views
    const frontInterpolate = flipAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    });

    const backInterpolate = flipAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['180deg', '0deg'],
    });

    // Interpolate opacity for image and content views
    const frontOpacity = flipAnim.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [1, 0, 0],
    });

    const backOpacity = flipAnim.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0, 0, 1],
    });

    const quickActions = [
        { id: 1, title: "Give Online", icon: "card", color: "#4CAF50", screen: "give" },
        { id: 2, title: "Events", icon: "calendar", color: "#FF5722", screen: "events" },
        { id: 3, title: "Connect", icon: "people", color: "#2196F3", screen: "connect" },
        { id: 4, title: "Social", icon: "share-social", color: "#9C27B0", screen: "social" },
    ];

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {/* Header with Welcome */}
            <View style={styles.header}>
                <Image
                    source={require('@/assets/images/Top.png')}
                    style={styles.logo}
                />
                <Text style={styles.welcomeText}>RCCG Tabernacle Of Praise</Text>
                <Text style={styles.subtitle}>Zonal Headquarters</Text>
            </View>

            {/* Hero Banner with Flipping Image/Content */}
            <View style={styles.heroBanner}>
                <ImageBackground
                    source={require('@/assets/images/top.jpg')} // Updated background image
                    style={styles.heroBackground}
                    imageStyle={styles.heroImageStyle}
                >
                    <View style={styles.heroOverlay}>
                        {/* Image View */}
                        <Animated.View
                            style={[
                                styles.flipContainer,
                                {
                                    transform: [{ rotateY: frontInterpolate }],
                                    opacity: frontOpacity,
                                    backfaceVisibility: 'hidden',
                                    position: showForm ? 'relative' : 'absolute',
                                },
                            ]}
                        >
                            <Image
                                source={require('@/assets/images/back.jpg')} // Content image
                                style={styles.contentImage}
                                resizeMode="cover"
                            />
                        </Animated.View>

                        {/* Content View (Text Only) */}
                        <Animated.View
                            style={[
                                styles.flipContainer,
                                {
                                    transform: [{ rotateY: backInterpolate }],
                                    opacity: backOpacity,
                                    backfaceVisibility: 'hidden',
                                    position: !showForm ? 'relative' : 'absolute',
                                },
                            ]}
                        >
                            <Text style={styles.heroSubText}>You are welcome to RCCG Tabernacle of Praise (Zonal) Parish</Text>
                            <Text style={styles.heroSubtext}>Join Us This And Every Sunday at 9AM</Text>
                            <Text style={styles.heroSubtext}>And Every Wednesday For Bible Study at 6:30PM</Text>
                            <Text style={styles.heroSubtext}>We Are Glad To Have you Fellowship With Us, May The Almighty God Grant All you Have Prayed For, Remain Blessed.</Text>
                        </Animated.View>
                    </View>
                </ImageBackground>
            </View>

            {/* Quick Actions */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsContainer}>
                {quickActions.map(action => (
                    <TouchableOpacity
                        key={action.id}
                        style={[styles.actionCard, { backgroundColor: action.color }]}
                        onPress={() => router.push(`/${action.screen}`)}
                    >
                        <Ionicons name={action.icon} size={28} color="white" />
                        <Text style={styles.actionText}>{action.title}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Upcoming Events */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Upcoming Events</Text>
                <View style={styles.sectionHeaderActions}>
                    <TouchableOpacity onPress={fetchEvents} style={styles.refreshButton}>
                        <Ionicons name="refresh" size={20} color="#4b6cb7" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => router.push('/events')}>
                        <Text style={styles.seeAll}>See All</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.eventsContainer}>
                {loading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#4b6cb7" />
                        <Text style={styles.loadingText}>Loading events...</Text>
                    </View>
                )}

                {error && (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>{error}</Text>
                        <TouchableOpacity onPress={fetchEvents} style={styles.retryButton}>
                            <Text style={styles.retryButtonText}>Retry</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {!loading && !error && events.length === 0 && (
                    <Text style={styles.noEventsText}>No upcoming events available.</Text>
                )}

                {!loading && !error && events.slice(0, 2).map(event => (
                    <TouchableOpacity key={event.id} style={styles.eventCard}>
                        <View style={styles.eventDate}>
                            <Text style={styles.eventDay}>{event.day}</Text>
                            <Text style={styles.eventMonth}>{event.month}</Text>
                            <Text style={styles.eventYear}>{event.year}</Text>

                        </View>
                        <View style={styles.eventDetails}>
                            <View style={styles.eventInfoRow}>
                                <Ionicons name="calendar" size={16} color="#666" style={styles.icon} />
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
                ))}
            </View>

            {/* Social Section */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Social</Text>
                <TouchableOpacity onPress={() => router.push('/social')}>
                    <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.socialContainer}>
                <TouchableOpacity style={styles.socialCard} onPress={() => router.push('/social')}>
                    <Ionicons name="link" size={28} color="#2196F3" />
                    <Text style={styles.socialText}>Join Our Social Media Pages</Text>
                </TouchableOpacity>
            </View>

            {/* Connect Section */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Get Connected</Text>
                <TouchableOpacity onPress={() => router.push('/connect')}>
                    <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.connectContainer}>
                <TouchableOpacity style={styles.connectCard} onPress={() => router.push('/submission/smallGroups')}>
                    <Ionicons name="people-circle" size={28} color="#FF9800" />
                    <Text style={styles.connectText}>Small Groups</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.connectCard} onPress={() => router.push('/submission/volunteer')}>
                    <FontAwesome5 name="hands-helping" size={24} color="#E91E63" />
                    <Text style={styles.connectText}>Volunteer</Text>
                </TouchableOpacity>
            </View>

            {/* Address Section */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Our Location</Text>
            </View>
            <View style={styles.addressContainer}>
                <Ionicons name="location" size={28} color="#4b6cb7" style={styles.icon} />
                <Text style={styles.addressText}>
                    White Cross bus-stop, Weija behind The Lords Chosen
                </Text>
            </View>

            {/* Advanced Logout Button */}
            <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
            >
                <Animated.View style={[styles.logoutButtonInner, { transform: [{ scale: scaleAnim }] }]}>
                    <LinearGradient
                        colors={['#e74c3c', '#c0392b']}
                        style={styles.logoutButtonGradient}
                    >
                        <Ionicons name="log-out" size={20} color="white" style={styles.logoutIcon} />
                        <Text style={styles.logoutButtonText}>Logout</Text>
                    </LinearGradient>
                </Animated.View>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: '#f8f9fa',
    },
    header: {
        alignItems: 'center',
        marginBottom: 20,
    },
    logo: {
        width: 80,
        height: 80,
        marginBottom: 10,
    },
    welcomeText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    subtitle: {
        fontSize: 14,
        color: '#7f8c8d',
        marginTop: 4,
    },
    heroBanner: {
        marginBottom: 20,
    },
    heroBackground: {
        width: '100%',
        padding: 20,
        borderRadius: 10,
        overflow: 'hidden',
    },
    heroImageStyle: {
        borderRadius: 10,
    },
    heroOverlay: {
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent overlay for text readability
        padding: 20,
        borderRadius: 10,
        minHeight: 250, // Fixed height to accommodate content
    },
    flipContainer: {
        width: '100%',
        backfaceVisibility: 'hidden',
        minHeight: 250, // Match heroOverlay height
    },
    contentImage: {
        width: '110%',
        height: 250, // Approximate height of content
        borderRadius: 5,
    },
    heroText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 5,
        textAlign: 'center',
    },
    heroSubtext: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 15,
        textAlign: 'center',
    },
    placeholder: {
        height: 110, // Match height of contentImage minus text/subtext
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionHeaderActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    seeAll: {
        color: '#4b6cb7',
        fontSize: 14,
    },
    refreshButton: {
        padding: 5,
        marginRight: 10,
    },
    actionsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    actionCard: {
        width: '48%',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    actionText: {
        color: 'white',
        fontWeight: 'bold',
        marginTop: 8,
        fontSize: 14,
    },
    eventsContainer: {
        marginBottom: 25,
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
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    titleIcon: {
        marginRight: 8,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: '600',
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
    icon: {
        marginRight: 5,
    },
    socialContainer: {
        marginBottom: 25,
    },
    socialCard: {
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
    socialText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2c3e50',
        marginLeft: 10,
    },
    connectContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    connectCard: {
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
    connectText: {
        marginTop: 8,
        fontWeight: '500',
        color: '#2c3e50',
    },
    loadingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
    errorContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: '#e74c3c',
        marginBottom: 10,
    },
    retryButton: {
        backgroundColor: '#4b6cb7',
        padding: 10,
        borderRadius: 5,
    },
    retryButtonText: {
        color: 'white',
        textAlign: 'center',
        fontSize: 16,
    },
    noEventsText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        padding: 20,
    },
    addressContainer: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        marginBottom: 25,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    addressText: {
        fontSize: 16,
        color: '#2c3e50',
        marginLeft: 10,
        flex: 1,
    },
    logoutButton: {
        marginTop: 20,
        borderRadius: 8,
        overflow: 'hidden',
        marginBottom: 20,
    },
    logoutButtonInner: {
        borderRadius: 8,
    },
    logoutButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
    },
    logoutButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 16,
        marginLeft: 8,
    },
    logoutIcon: {
        marginRight: 8,
    },
});