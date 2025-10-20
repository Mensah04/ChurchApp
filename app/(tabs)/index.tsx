import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#4b6cb7', '#182848']}
                style={styles.gradientBackground}
            >
                {/* Church Logo */}
                <Image
                    source={require('@/assets/images/Top.png')}
                    style={styles.logo}
                />

                {/* Welcome Message */}
                <View style={styles.textContainer}>
                    <Text style={styles.title}>Welcome To Church</Text>
                    <Text style={styles.subtitle}>RCCG Tabernacle Of Praise</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={() => router.push('/register')}
                    >
                        <Text style={styles.buttonText}>Create Account</Text>
                        <Ionicons name="person-add" size={20} color="#4b6cb7" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.secondaryButton]}
                        onPress={() => router.push('/login')}
                    >
                        <Text style={styles.secondaryButtonText}>Sign In</Text>
                        <Ionicons name="log-in" size={20} color="white" />
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Experience True Worship</Text>
                </View>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradientBackground: {
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 50,
    },
    logo: {
        width: 150,
        height: 150,
        marginTop: 50,
        resizeMode: 'contain',
    },
    textContainer: {
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
    },
    buttonContainer: {
        width: '100%',
        paddingHorizontal: 40,
    },
    button: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18,
        borderRadius: 10,
        marginBottom: 15,
        width: '100%',
    },
    primaryButton: {
        backgroundColor: '#fff',
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: 'white',
    },
    buttonText: {
        color: '#4b6cb7',
        fontWeight: 'bold',
        fontSize: 18,
        marginRight: 10,
    },
    secondaryButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 18,
        marginRight: 10,
    },
    footer: {
        marginBottom: 30,
    },
    footerText: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
    },
});
