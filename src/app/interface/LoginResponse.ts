interface LoginResponse {
  requiresOtp: boolean;
  tempToken: string;
  email: string;
}
interface VerifyResponse {
  accessToken: string;
  refreshToken: string;
  user: any;
}
