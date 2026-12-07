export interface RegisterRequestDto {
  email: string;
  displayName: string;
  password: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface AuthUserDto {
  id: number;
  email: string;
  displayName: string;
  role: "USER" | "ADMIN";
}
