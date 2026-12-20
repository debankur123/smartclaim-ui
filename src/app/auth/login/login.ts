import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  inject,
  OnDestroy,
  QueryList,
  signal,
  ViewChildren,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnDestroy {
  step = signal<1 | 2>(1);
  showPass = false;
  loading = false;
  timer = 60;
  email = '';
  otp: string[] = ['', '', '', '', '', ''];
  private interval: any;

  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);
  //loginpass = Admin@SecureClaim360

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    remember: [true],
  });

  async onContinue() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    const { email, password } = this.loginForm.value;

    try {
      await this.auth.login(email!, password!).toPromise();
      this.email = email!.trim();
      this.step.set(2);
      this.startTimer();
      setTimeout(() => this.otpInputs.first?.nativeElement.focus(), 100);
    } catch (e: any) {
      alert(e.error || 'Login failed');
    } finally {
      this.loading = false;
    }
  }

  startTimer() {
    this.timer = 60;
    clearInterval(this.interval);
    this.interval = setInterval(() => {
      this.timer--;
      if (this.timer <= 0) clearInterval(this.interval);
    }, 1000);
  }

  get progressOffset() {
    const circumference = 2 * Math.PI * 14;
    return circumference * (1 - this.timer / 60);
  }

  onOtpInput(event: Event, idx: number) {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '').slice(-1);
    this.otp[idx] = val;
    input.value = val;
    if (val && idx < 5) this.otpInputs.get(idx + 1)?.nativeElement.focus();
    // Handle paste of 6 digits
    if (input.value.length > 1) {
      const pasted = input.value.replace(/\D/g, '').split('').slice(0, 6);
      pasted.forEach((d, i) => (this.otp[i] = d));
      // update UI
      this.otpInputs.forEach((el, i) => (el.nativeElement.value = this.otp[i] || ''));
      this.otpInputs.get(5)?.nativeElement.focus();
    }
  }

  onOtpKeyDown(e: KeyboardEvent, idx: number) {
    if (e.key === 'Backspace' && !this.otp[idx] && idx > 0) {
      this.otpInputs.get(idx - 1)?.nativeElement.focus();
    }
  }

  async verifyOtp() {
    const code = this.otp.join('').trim();
    //console.log('VERIFY -> Email:', this.email, ' OTP:', code, ' Array:', this.otp);
    if (code.length !== 6) {
      alert('Enter 6 digit OTP');
      return;
    }
    const emailToSend = this.email;
    if (!this.email) {
      alert('Email lost, go back to login');
      this.step.set(1);
      return;
    }
    try {
      const res: any = await firstValueFrom(this.auth.verifyOtp(this.email, code));
      localStorage.clear();
       this.auth.currentUser.set(res.User);
      this.router.navigate(['/claims']); // you have /claims not /dashboard
    } catch (err: any) {
      alert(err.error || 'Invalid OTP');
      this.otp = ['', '', '', '', '', ''];
      this.otpInputs.first?.nativeElement.focus();
    }
  }

  async resendOtp() {
    if (this.timer > 0) return;
    if (!this.email) return;
    await firstValueFrom(this.auth.resendOtp(this.email));
    this.startTimer();
  }

  async googleLogin() {
    // @ts-ignore - gapi loaded via index.html
    const token = await this.getGoogleIdToken();
    await this.auth.googleLogin(token).toPromise();
    this.router.navigate(['/dashboard']);
  }

  async facebookLogin() {
    const accessToken = await this.getFacebookToken();
    await this.auth.facebookLogin(accessToken).toPromise();
    this.router.navigate(['/dashboard']);
  }
  private getGoogleIdToken(): Promise<string> {
    /* Google Identity Services */ return Promise.resolve('');
  }
  private getFacebookToken(): Promise<string> {
    /* FB SDK */ return Promise.resolve('');
  }

  trackByIndex(i: number) {
    return i;
  }

  ngOnDestroy() {
    clearInterval(this.interval);
  }
}
