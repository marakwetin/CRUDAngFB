import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { getFirebaseMessage } from '../../core/utils/firebase-error.util';

@Component({
  selector: 'app-login',
  styleUrls: ['login.component.css'],
  templateUrl: 'login.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  showPassword = false;
  isLoading = false;
  rememberMe = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleRememberMe(): void {
    this.rememberMe = !this.rememberMe;
    this.loginForm.patchValue({ rememberMe: this.rememberMe });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (field?.hasError('required')) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
    }
    if (field?.hasError('email')) {
      return 'Please enter a valid email address';
    }
    if (field?.hasError('minlength')) {
      return 'Password must be at least 6 characters';
    }
    return '';
  }

  async onSubmit(): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.loginForm.invalid) {
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
      this.errorMessage = 'Please fill in all fields correctly';
      return;
    }

    this.isLoading = true;

    try {
      const { email, password, rememberMe } = this.loginForm.getRawValue();
      const result = await this.authService.login(email, password, rememberMe);
      this.successMessage = result.syncWarning
        ? 'Login successful, but account data could not be fully synced to the database.'
        : 'Login successful. Redirecting to your dashboard...';
      await this.router.navigate(['/dashboard']);
    } catch (error) {
      this.errorMessage = getFirebaseMessage(error);
    } finally {
      this.isLoading = false;
    }
  }

  async socialLogin(provider: 'Google' | 'GitHub' | 'Apple'): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';
    this.isLoading = true;

    try {
      const result = await this.authService.loginWithProvider(provider);
      this.successMessage = result.syncWarning
        ? `Signed in with ${provider}, but account data could not be fully synced to the database.`
        : `Signed in with ${provider}. Redirecting...`;
      await this.router.navigate(['/dashboard']);
    } catch (error) {
      this.errorMessage = getFirebaseMessage(error);
    } finally {
      this.isLoading = false;
    }
  }

  async forgotPassword(): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';

    const emailControl = this.loginForm.get('email');
    emailControl?.markAsTouched();

    if (!emailControl?.value || emailControl.invalid) {
      this.errorMessage = 'Enter your email address first so we can send a reset link.';
      return;
    }

    try {
      await this.authService.resetPassword(emailControl.value);
      this.successMessage = 'Password reset email sent. Check your inbox.';
    } catch (error) {
      this.errorMessage = getFirebaseMessage(error);
    }
  }

  signUp(): void {
    this.router.navigate(['/register']);
  }
}
