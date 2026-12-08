import { apiClient } from "@/core/api/client";
import type { AuthUserDto, LoginRequestDto, RegisterRequestDto } from "@/core/auth/types";

export function register(request: RegisterRequestDto): Promise<AuthUserDto> {
  return apiClient.post<AuthUserDto>("/api/auth/register", request);
}

export function login(request: LoginRequestDto): Promise<AuthUserDto> {
  return apiClient.post<AuthUserDto>("/api/auth/login", request);
}

export function logout(): Promise<void> {
  return apiClient.post<void>("/api/auth/logout");
}

export function getCurrentUser(): Promise<AuthUserDto> {
  return apiClient.get<AuthUserDto>("/api/auth/me");
}

export interface ProfileDto {
  id: number;
  email: string;
  displayName: string;
  role: "USER" | "ADMIN";
  createdAt: string | null;
}

export function getProfile(): Promise<ProfileDto> {
  return apiClient.get<ProfileDto>("/api/profile");
}

/** E-posta değişiyorsa `currentPassword` zorunlu; sunucu yeni oturum çerezi verir. */
export function updateProfile(body: { displayName: string; email: string; currentPassword?: string }): Promise<ProfileDto> {
  return apiClient.put<ProfileDto>("/api/profile", body);
}

export function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  return apiClient.post<void>("/api/profile/password", { currentPassword, newPassword });
}

export function deleteAccount(currentPassword: string): Promise<void> {
  return apiClient.deleteWithBody<void>("/api/profile", { currentPassword });
}
