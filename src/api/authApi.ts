import { apiClient } from './client';

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

export interface AuthCredentials {
  email: string;
  password: string;
}

// Creates a new account through the backend API.
export const registerUser = async (
  credentials: AuthCredentials,
): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>(
    '/auth/register',
    credentials,
  );

  return response.data;
};

// Logs the user in and returns the JWT token.
export const loginUser = async (
  credentials: AuthCredentials,
): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>(
    '/auth/login',
    credentials,
  );

  return response.data;
};