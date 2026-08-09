import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import AddTaskScreen from '../screens/AddTaskScreen';

/*
 * Screens available when the user is not logged in.
 */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/*
 * Screens available after the user is logged in.
 */
export type MainStackParamList = {
  Home: undefined;
  AddTask: undefined;
};

/*
 * Create typed navigation stacks.
 */
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const MainStack = createNativeStackNavigator<MainStackParamList>();

/*
 * Small loading screen shown while AuthContext
 * checks AsyncStorage for an existing session.
 */
const LoadingScreen = () => {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#2563EB" />
    </View>
  );
};

/*
 * Navigation shown to logged-out users.
 */
const AuthNavigator = () => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />

      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
};

/*
 * Navigation shown to authenticated users.
 */
const MainNavigator = () => {
  return (
    <MainStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <MainStack.Screen name="Home" component={HomeScreen} />

      <MainStack.Screen name="AddTask" component={AddTaskScreen} />
    </MainStack.Navigator>
  );
};

/*
 * Main application navigation.
 *
 * AuthContext decides whether the user should see
 * Login/Register or the main application.
 */
const AppNavigator = () => {
  const { isLoading, isAuthenticated } = useAuth();

  /*
   * Wait until AsyncStorage session restoration
   * has finished.
   */
  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
});

export default AppNavigator;
