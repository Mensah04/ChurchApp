import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';

export default function ConnectScreen() {
    const router = useRouter();

    const connectOptions = [
        { id: 1, title: 'Small Groups', icon: 'people-circle', color: '#FF9800', description: 'Join a small group to grow in faith.', screen: 'submission/smallGroups' },
        { id: 2, title: 'Volunteer', icon: 'hands-helping', color: '#E91E63', description: 'Serve our community and make a difference.', screen: 'submission/volunteer' },
        { id: 3, title: 'Prayer Requests', icon: 'pray', color: '#4CAF50', description: 'Submit or pray for requests.', screen: 'submission/prayer' },
    ];

    return (
        <View style={styles.fullContainer}>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Get Connected</Text>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#4b6cb7" />
                    </TouchableOpacity>
                </View>

                <View style={styles.heroBanner}>
                    <Text style={styles.heroText}>Join Our Community</Text>
                    <Text style={styles.heroSubtext}>Find ways to connect and grow with us.</Text>
                </View>

                <Text style={styles.sectionTitle}>Connect Opportunities</Text>
                {connectOptions.map(option => (
                    <TouchableOpacity
                        key={option.id}
                        style={styles.connectCard}
                        onPress={() => router.push(`/${option.screen}`)}
                    >
                        <View style={styles.iconContainer}>
                            {option.icon === 'pray' || option.icon === 'hands-helping' ? (
                                <FontAwesome5 name={option.icon} size={24} color={option.color} />
                            ) : (
                                <Ionicons name={option.icon} size={28} color={option.color} />
                            )}
                        </View>
                        <View style={styles.connectDetails}>
                            <Text style={styles.connectTitle}>{option.title}</Text>
                            <Text style={styles.connectDescription}>{option.description}</Text>
                            <Text style={styles.linkText}>Join now</Text>
                        </View>
                    </TouchableOpacity>
                ))}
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
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 15,
    },
    connectCard: {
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
    iconContainer: {
        marginRight: 15,
    },
    connectDetails: {
        flex: 1,
    },
    connectTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2c3e50',
        marginBottom: 5,
    },
    connectDescription: {
        fontSize: 14,
        color: '#666',
    },
    linkText: {
        fontSize: 12,
        color: '#4b6cb7',
        marginTop: 5,
    },
});