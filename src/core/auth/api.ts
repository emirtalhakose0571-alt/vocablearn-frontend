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
