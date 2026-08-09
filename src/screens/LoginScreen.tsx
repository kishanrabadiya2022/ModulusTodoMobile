import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList } from '../navigation/AppNavigator';

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [apiError, setApiError] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    let isValid = true;

    setEmailError('');
    setPasswordError('');
    setApiError('');

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setEmailError('Email is required.');
      isValid = false;
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      setEmailError('Enter a valid email address.');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password is required.');
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async (): Promise<void> => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      setApiError('');

      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      // AppNavigator automatically switches to the main stack
      // after AuthContext marks the user as authenticated.
    } catch (error: any) {
      const responseData = error?.response?.data;

      if (responseData?.errors?.length) {
        const firstError = responseData.errors[0];

        if (firstError.field === 'email') {
          setEmailError(firstError.message);
        } else if (firstError.field === 'password') {
          setPasswordError(firstError.message);
        } else {
          setApiError(firstError.message);
        }
      } else {
        setApiError(
          responseData?.message ||
            'Unable to sign in. Please check your credentials.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandSection}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>M</Text>
          </View>

          <Text style={styles.brandName}>Modulus Flow</Text>

          <Text style={styles.tagline}>Plan. Prioritize. Finish.</Text>
        </View>

        <View style={styles.headingSection}>
          <Text style={styles.title}>Welcome back</Text>

          <Text style={styles.subtitle}>
            Sign in to continue managing your tasks.
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Email address</Text>

            <TextInput
              value={email}
              onChangeText={value => {
                setEmail(value);
                setEmailError('');
                setApiError('');
              }}
              placeholder="you@example.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              editable={!isSubmitting}
              style={[styles.input, emailError && styles.inputError]}
            />

            {emailError ? (
              <Text style={styles.fieldError}>{emailError}</Text>
            ) : null}
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Password</Text>
            </View>

            <View
              style={[
                styles.passwordContainer,
                passwordError && styles.inputError,
              ]}
            >
              <TextInput
                value={password}
                onChangeText={value => {
                  setPassword(value);
                  setPasswordError('');
                  setApiError('');
                }}
                placeholder="Enter your password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                editable={!isSubmitting}
                style={styles.passwordInput}
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
                onPress={() => setShowPassword(current => !current)}
                disabled={isSubmitting}
                hitSlop={10}
              >
                <Text style={styles.visibilityText}>
                  {showPassword ? 'HIDE' : 'SHOW'}
                </Text>
              </Pressable>
            </View>

            {passwordError ? (
              <Text style={styles.fieldError}>{passwordError}</Text>
            ) : null}
          </View>

          {apiError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{apiError}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleLogin}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Sign in"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
              isSubmitting && styles.buttonDisabled,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Sign in</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.bottomSection}>
          <Text style={styles.bottomText}>Don't have an account?</Text>

          <Pressable
            onPress={() => navigation.navigate('Register')}
            disabled={isSubmitting}
            hitSlop={8}
          >
            <Text style={styles.linkText}>Create account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
  },

  brandSection: {
    alignItems: 'center',
    marginBottom: 42,
  },

  logo: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
  },

  brandName: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },

  tagline: {
    marginTop: 4,
    color: '#6B7280',
    fontSize: 13,
  },

  headingSection: {
    marginBottom: 28,
  },

  title: {
    color: '#111827',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.7,
  },

  subtitle: {
    marginTop: 8,
    color: '#6B7280',
    fontSize: 15,
    lineHeight: 22,
  },

  form: {
    width: '100%',
  },

  field: {
    marginBottom: 20,
  },

  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  label: {
    marginBottom: 8,
    color: '#374151',
    fontSize: 14,
    fontWeight: '700',
  },

  input: {
    height: 54,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    color: '#111827',
    fontSize: 16,
  },

  passwordContainer: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    paddingLeft: 16,
    paddingRight: 14,
  },

  passwordInput: {
    flex: 1,
    color: '#111827',
    fontSize: 16,
  },

  visibilityText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  inputError: {
    borderColor: '#EF4444',
  },

  fieldError: {
    marginTop: 6,
    color: '#DC2626',
    fontSize: 12,
    lineHeight: 17,
  },

  errorBox: {
    marginBottom: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    lineHeight: 19,
  },

  primaryButton: {
    height: 54,
    borderRadius: 14,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },

  buttonPressed: {
    opacity: 0.82,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  bottomSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },

  bottomText: {
    color: '#6B7280',
    fontSize: 14,
  },

  linkText: {
    marginLeft: 5,
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '800',
  },
});

export default LoginScreen;
