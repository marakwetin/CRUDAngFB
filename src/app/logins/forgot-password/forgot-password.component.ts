import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { getFirebaseMessage } from '../../core/utils/firebase-error.util';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly forgotPasswordForm = this.fb.nonNullable.group({
    email: [this.route.snapshot.queryParamMap.get('email') ?? '', [Validators.required, Validators.email]]
  });

  isLoading = false;
  hasSubmitted = false;
  errorMessage = '';

  async onSubmit(): Promise<void> {
    this.errorMessage = '';

    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    try {
      await this.authService.resetPassword(this.forgotPasswordForm.getRawValue().email);
      this.hasSubmitted = true;
    } catch (error) {
      this.errorMessage = getFirebaseMessage(error);
    } finally {
      this.isLoading = false;
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.forgotPasswordForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(): string {
    const field = this.forgotPasswordForm.get('email');
    if (field?.hasError('required')) {
      return 'Email is required';
    }
    if (field?.hasError('email')) {
      return 'Please enter a valid email address';
    }
    return '';
  }

  backToLogin(): void {
    void this.router.navigate(['/login'], {
      queryParams: { email: this.forgotPasswordForm.get('email')?.value ?? '' }
    });
  }
}
