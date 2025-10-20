import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from '@react-native-firebase/auth';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();
    const auth = getAuth();

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            console.log('Auth state:', user ? { email: user.email, emailVerified: user.emailVerified } : 'No user');
        });
        return unsubscribe;
    }, []);

    const handleResendVerification = async () => {
        const user = auth.currentUser;
        if (user && !user.emailVerified) {
            try {
                await user.sendEmailVerification();
                Alert.alert('Success', 'A new verification email has been sent. Please check your inbox or spam folder.');
            } catch (error: any) {
                console.error('Resend verification error:', error);
                Alert.alert('Error', 'Failed to send verification email.');
            }
        }
    };

    const handleRefreshVerification = async () => {
        const user = auth.currentUser;
        if (user) {
            try {
                await user.reload();
                if (user.emailVerified) {
                    Alert.alert('Success', 'Email verified! Redirecting to home...');
                    router.replace('/home');
                } else {
                    Alert.alert('Not Verified', 'Email is still not verified. Please try again.');
                }
            } catch (error: any) {
                console.error('Refresh error:', error);
                Alert.alert('Error', 'Failed to refresh verification status.');
            }
        }
    };

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Validation Error', 'Please enter both email and password');
            return;
        }

        if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
            Alert.alert('Validation Error', 'Please enter a valid email address');
            return;
        }

        setIsLoading(true);

        try {
            const userCredential = await signInWithEmailAndPassword(
                auth,
                email.toLowerCase().trim(),
                password.trim()
            );
            const user = userCredential.user;

            if (!user.emailVerified) {
                Alert.alert(
                    'Verify Email',
                    'Please verify your email address before logging in.',
                    [
                        { text: 'OK', onPress: () => auth.signOut() },
                        { text: 'Resend Email', onPress: handleResendVerification },
                        { text: 'Refresh', onPress: handleRefreshVerification },
                    ]
                );
                return;
            }

            router.replace('/home');
        } catch (error: any) {
            console.error('Login error:', error.code, error.message, error.stack);
            let errorMessage = 'Login failed. Please try again.';
            switch (error.code) {
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Invalid password';
                    break;
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Please check your internet connection and try again.';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many attempts. Account temporarily locked.';
                    break;
                case 'auth/user-disabled':
                    errorMessage = 'This account has been disabled';
                    break;
                case 'auth/invalid-credential':
                    errorMessage = 'Invalid credentials provided';
                    break;
            }
            Alert.alert('Error', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    // Rest of the UI remains unchanged
    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <LinearGradient
                colors={['#4b6cb7', '#182848']}
                style={styles.gradientBackground}
            >
                <View style={styles.formContainer}>
                    <Text style={styles.title}>Welcome Back</Text>
                    <Text style={styles.subtitle}>Sign in to your account</Text>

                    <View style={styles.inputContainer}>
                        <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Email Address"
                            placeholderTextColor="#999"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            autoComplete="email"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Password"
                            placeholderTextColor="#999"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                            autoComplete="password"
                        />
                        <TouchableOpacity
                            onPress={() => setShowPassword(!showPassword)}
                            style={styles.eyeIcon}
                        >
                            <Ionicons
                                name={showPassword ? "eye-off-outline" : "eye-outline"}
                                size={20}
                                color="#666"
                            />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.forgotPassword}
                        onPress={() => router.push('/password-reset')}
                    >
                        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Text style={styles.loginButtonText}>Sign In</Text>
                                <Ionicons name="arrow-forward" size={20} color="white" />
                            </>
                        )}
                    </TouchableOpacity>

                    <View style={styles.dividerContainer}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <View style={styles.registerContainer}>
                        <Text style={styles.registerText}>Don't have an account?</Text>
                        <TouchableOpacity onPress={() => router.push('/register')}>
                            <Text style={styles.registerLink}> Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </LinearGradient>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    gradientBackground: { flex: 1, justifyContent: 'center' },
    formContainer: {
        backgroundColor: 'white',
        marginHorizontal: 20,
        padding: 25,
        borderRadius: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    title: { fontSize: 24, fontWeight: 'bold', color: '#2c3e50', textAlign: 'center', marginBottom: 5 },
    subtitle: { fontSize: 14, color: '#7f8c8d', textAlign: 'center', marginBottom: 30 },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, height: 50, color: '#333' },
    eyeIcon: { padding: 10 },
    forgotPassword: { alignSelf: 'flex-end', marginBottom: 20 },
    forgotPasswordText: { color: '#4b6cb7', fontSize: 14 },
    loginButton: {
        backgroundColor: '#4b6cb7',
        padding: 16,
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    loginButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16, marginRight: 10 },
    dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
    dividerLine: { flex: 1, height: 1, backgroundColor: '#ddd' },
    dividerText: { marginHorizontal: 10, color: '#7f8c8d', fontSize: 14 },
    registerContainer: { flexDirection: 'row', justifyContent: 'center' },
    registerText: { color: '#7f8c8d' },
    registerLink: { color: '#4b6cb7', fontWeight: 'bold' },
});