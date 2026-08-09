import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { loginUser, registerUser, AuthCredentials } from '../api/authApi';

import { setAuthToken } from '../api/client';

import { User } from '../types/auth';

/*
 * Keys used to save authentication data locally.
 */
const AUTH_TOKEN_KEY = '@modulus_todo_auth_token';
const AUTH_USER_KEY = '@modulus_todo_auth_user';

/*
 * Everything that other screens can access
 * from AuthContext.
 */
interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (credentials: AuthCredentials) => Promise<void>;
  register: (credentials: AuthCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

/*
 * Create the authentication context.
 */
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

/*
 * AuthProvider keeps the user's authentication state
 * available throughout the application.
 */
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  /*
   * Used while checking AsyncStorage when the app starts.
   */
  const [isLoading, setIsLoading] = useState(true);

  /*
   * Restore the previous login session when the app starts.
   *
   * This allows the user to close and reopen the app
   * without logging in again.
   */
  useEffect(() => {
    const restoreSession = async (): Promise<void> => {
      try {
        const savedToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);

        const savedUser = await AsyncStorage.getItem(AUTH_USER_KEY);

        /*
         * If either value is missing, there is no
         * valid saved session.
         */
        if (!savedToken || !savedUser) {
          setToken(null);
          setUser(null);
          setAuthToken(null);
          return;
        }

        try {
          /*
           * Convert the saved JSON string back into
           * the User object.
           */
          const parsedUser: User = JSON.parse(savedUser);

          setToken(savedToken);
          setUser(parsedUser);

          /*
           * Restore the JWT for future API requests.
           */
          setAuthToken(savedToken);
        } catch (parseError) {
          /*
           * If saved user data is corrupted, remove
           * the invalid session.
           */
          console.error('Invalid saved user data:', parseError);

          await AsyncStorage.removeItem(AUTH_TOKEN_KEY);

          await AsyncStorage.removeItem(AUTH_USER_KEY);

          setToken(null);
          setUser(null);
          setAuthToken(null);
        }
      } catch (error) {
        /*
         * Handle any storage error safely.
         */
        console.error('Failed to restore authentication:', error);

        await AsyncStorage.removeItem(AUTH_TOKEN_KEY);

        await AsyncStorage.removeItem(AUTH_USER_KEY);

        setToken(null);
        setUser(null);
        setAuthToken(null);
      } finally {
        /*
         * App can now decide whether to show
         * Login or Home.
         */
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  /*
   * Save the user's token and user information
   * after successful login or registration.
   */
  const saveSession = useCallback(
    async (newToken: string, newUser: User): Promise<void> => {
      /*
       * Save token locally.
       */
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, newToken);

      /*
       * Save user information as JSON because
       * AsyncStorage stores strings.
       */
      await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUser));

      /*
       * Update React state.
       */
      setToken(newToken);
      setUser(newUser);

      /*
       * Make the JWT available to API requests.
       */
      setAuthToken(newToken);
    },
    [],
  );

  /*
   * Login using the backend API.
   */
  const login = useCallback(
    async (credentials: AuthCredentials): Promise<void> => {
      const response = await loginUser(credentials);

      await saveSession(response.data.token, response.data.user);
    },
    [saveSession],
  );

  /*
   * Register a new account using the backend API.
   *
   * The backend returns a token after successful
   * registration, so the user can directly enter Home.
   */
  const register = useCallback(
    async (credentials: AuthCredentials): Promise<void> => {
      const response = await registerUser(credentials);

      await saveSession(response.data.token, response.data.user);
    },
    [saveSession],
  );

  /*
   * Logout the current user.
   */
  const logout = useCallback(async (): Promise<void> => {
    try {
      /*
       * Remove saved authentication data.
       */
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);

      await AsyncStorage.removeItem(AUTH_USER_KEY);
    } catch (error) {
      /*
       * Storage error should not prevent the
       * user from being logged out in memory.
       */
      console.error('Failed to remove authentication data:', error);
    } finally {
      /*
       * Clear authentication state.
       */
      setToken(null);
      setUser(null);

      /*
       * Remove the JWT from future API requests.
       */
      setAuthToken(null);
    }
  }, []);

  /*
   * Values exposed to the rest of the application.
   */
  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
    }),
    [user, token, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/*
 * Custom hook used by Login, Register, Home,
 * and other screens to access authentication.
 */
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }

  return context;
};
