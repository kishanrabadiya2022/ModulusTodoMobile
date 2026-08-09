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

type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RegisterScreen = ({ navigation }: RegisterScreenProps) => {
  const { register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [apiError, setApiError] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validatePassword = (value: string): string => {
    if (!value) {
      return 'Password is required.';
    }

    if (value.length < 8) {
      return 'Password must be at least 8 characters.';
    }

    if (!/[A-Z]/.test(value)) {
      return 'Password must contain an uppercase letter.';
    }

    if (!/[a-z]/.test(value)) {
      return 'Password must contain a lowercase letter.';
    }

    if (!/\d/.test(value)) {
      return 'Password must contain a number.';
    }

    return '';
  };

  const validateForm = (): boolean => {
    let isValid = true;

    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');
    setApiError('');

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setEmailError('Email is required.');
      isValid = false;
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      setEmailError('Enter a valid email address.');
      isValid = false;
    }

    const passwordValidation = validatePassword(password);

    if (passwordValidation) {
      setPasswordError(passwordValidation);
      isValid = false;
    }

    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password.');
      isValid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match.');
      isValid = false;
    }

    return isValid;
  };

  const handleRegister = async (): Promise<void> => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      setApiError('');

      await register({
        email: email.trim().toLowerCase(),
        password,
      });

      // AppNavigator automatically moves to Home
      // after AuthContext becomes authenticated.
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
            'Unable to create your account. Please try again.',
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
        <View style={styles.topRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            disabled={isSubmitting}
            style={styles.backButton}
            hitSlop={8}
          >
            <Text style={styles.backText}>‹</Text>
          </Pressable>
        </View>

        <View style={styles.brandSection}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>M</Text>
          </View>

          <Text style={styles.brandName}>Modulus Flow</Text>

          <Text style={styles.tagline}>Plan. Prioritize. Finish.</Text>
        </View>

        <View style={styles.headingSection}>
          <Text style={styles.title}>Create your account</Text>

          <Text style={styles.subtitle}>
            Set up your workspace and start managing your tasks.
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
            <Text style={styles.label}>Password</Text>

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
                placeholder="Create a strong password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                editable={!isSubmitting}
                style={styles.passwordInput}
              />

              <Pressable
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
            ) : (
              <Text style={styles.helperText}>
                8+ characters, uppercase, lowercase and number.
              </Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Confirm password</Text>

            <View
              style={[
                styles.passwordContainer,
                confirmPasswordError && styles.inputError,
              ]}
            >
              <TextInput
                value={confirmPassword}
                onChangeText={value => {
                  setConfirmPassword(value);
                  setConfirmPasswordError('');
                  setApiError('');
                }}
                placeholder="Enter your password again"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                editable={!isSubmitting}
                style={styles.passwordInput}
              />

              <Pressable
                onPress={() => setShowConfirmPassword(current => !current)}
                disabled={isSubmitting}
                hitSlop={10}
              >
                <Text style={styles.visibilityText}>
                  {showConfirmPassword ? 'HIDE' : 'SHOW'}
                </Text>
              </Pressable>
            </View>

            {confirmPasswordError ? (
              <Text style={styles.fieldError}>{confirmPasswordError}</Text>
            ) : null}
          </View>

          {apiError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{apiError}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleRegister}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Create account"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
              isSubmitting && styles.buttonDisabled,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Create account</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.bottomSection}>
          <Text style={styles.bottomText}>Already have an account?</Text>

          <Pressable
            onPress={() => navigation.navigate('Login')}
            disabled={isSubmitting}
            hitSlop={8}
          >
            <Text style={styles.linkText}>Sign in</Text>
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
    paddingHorizontal: 24,
    paddingVertical: 28,
  },

  topRow: {
    height: 36,
    justifyContent: 'center',
  },

  backButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  backText: {
    marginTop: -4,
    color: '#111827',
    fontSize: 30,
    fontWeight: '400',
  },

  brandSection: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
  },

  logo: {
    width: 58,
    height: 58,
    borderRadius: 17,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },

  brandName: {
    color: '#111827',
    fontSize: 19,
    fontWeight: '800',
  },

  tagline: {
    marginTop: 4,
    color: '#6B7280',
    fontSize: 12,
  },

  headingSection: {
    marginBottom: 26,
  },

  title: {
    color: '#111827',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  subtitle: {
    marginTop: 8,
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 21,
  },

  form: {
    width: '100%',
  },

  field: {
    marginBottom: 19,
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

  helperText: {
    marginTop: 6,
    color: '#94A3B8',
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
    marginTop: 26,
    paddingBottom: 12,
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

export default RegisterScreen;
