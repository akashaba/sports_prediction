export interface User {
  id: number;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  profilePhoto?: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  email: string;
  role: string;
  profilePhoto?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  profilePhoto?: string;
}

export interface UserProfileResponse {
  id: number;
  username: string;
  email: string;
  profilePhoto?: string;
  role: string;
}
