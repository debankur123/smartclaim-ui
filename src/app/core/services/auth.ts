import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment.development';

@Injectable({ providedIn: 'root' })
export class Auth {
  private apiUrl = environment.apiURL;
  currentUser = signal<any>(null);
  private http = inject(HttpClient);

  login(email: string, password: string) {
    return this.http.post(
      `${this.apiUrl}/Auth/Login`,
      { Email: email, Password: password },
      { withCredentials: true },
    );
  }
  verifyOtp(email: string, otpCode: string) {
    return this.http.post(
      `${this.apiUrl}/Auth/VerifyOtp`,
      { Email: email, OtpCode: otpCode },
      { withCredentials: true },
    );
  }
  resendOtp(email: string) {
    return this.http.post(
      `${this.apiUrl}/Auth/ResendOtp`,
      { Email: email },
      { withCredentials: true },
    );
  }
  googleLogin(idToken: string) {
    return this.http.post(
      `${this.apiUrl}/Auth/GoogleLogin`,
      { IdToken: idToken },
      { withCredentials: true },
    );
  }
  facebookLogin(accessToken: string) {
    return this.http.post(
      `${this.apiUrl}/Auth/FacebookLogin`,
      { AccessToken: accessToken },
      { withCredentials: true },
    );
  }
  me() {
    return this.http.get(`${this.apiUrl}/Auth/Me`, { withCredentials: true });
  }
  logout() {
    return this.http.post(`${this.apiUrl}/Auth/Logout`, {}, { withCredentials: true });
  }
}
