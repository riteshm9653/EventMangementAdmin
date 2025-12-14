/**
 * TypeScript Interfaces for API Request/Response Objects
 * These interfaces ensure type safety and match backend data structures
 */

// ===== Authentication Types =====

export interface CaptchaResponse {
  captchaId: string;
  imageBase64: string;
}

export interface ValidateCaptchaRequest {
  username: string;
  captchaId: string;
  captchaText: string;
}

export interface RegisterRequest {
  name: string;
  username: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  role: string | null;
  name: string | null;
  username: string | null;
  id: number | null;
}

// ===== User Profile Types =====

export interface UserProfile {
  id?: number;
  userId?: number;
  username: string;
  firstName: string;
  lastName: string;
  dob?: string;
  pincode?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  role?: string;
  active?: boolean;
}

export interface PincodeResponse {
  city: string;
  state: string;
}

export interface PincodeRequest {
  pincode: string;
}

// ===== User Authentication State =====

export interface CurrentUser {
  username: string | null;
  role: string | null;
  name: string | null;
  userId: string | null;
}

// ===== API Error Response =====

export interface ApiError {
  status: number;
  message: string;
  timestamp?: string;
}

// ===== Generic API Response =====

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// ===== User Management Functions =====

@Transactional
public void setActive(String username, boolean active) {
    userRepository.findByUsername(username).ifPresent(u -> {
        u.setActive(active);
        userRepository.save(u);
    });
    userProfileRepository.findByUsername(username).ifPresent(p -> {
        p.setActive(active);
        userProfileRepository.save(p);
    });
}
