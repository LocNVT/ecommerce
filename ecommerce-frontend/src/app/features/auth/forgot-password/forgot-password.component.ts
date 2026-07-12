import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslocoModule } from '@jsverse/transloco';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, TranslocoModule
  ],
  template: `
    <div class="form-container">
      <div class="auth-header">
        <mat-icon class="auth-icon">lock_reset</mat-icon>
        <h1>{{ 'auth.forgot.title' | transloco }}</h1>
        <p>{{ 'auth.forgot.subtitle' | transloco }}</p>
      </div>

      @if (!submitted) {
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline">
            <mat-label>{{ 'auth.forgot.emailAddress' | transloco }}</mat-label>
            <input matInput type="email" formControlName="email" />
            <mat-icon matSuffix>email</mat-icon>
            @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
              <mat-error>{{ 'auth.errors.validEmail' | transloco }}</mat-error>
            }
          </mat-form-field>

          <button mat-raised-button color="primary" type="submit" [disabled]="loading" class="submit-btn">
            @if (loading) { <mat-spinner diameter="20" /> } @else { {{ 'auth.forgot.submit' | transloco }} }
          </button>
        </form>
      } @else {
        <div class="success-msg">
          <mat-icon>check_circle</mat-icon>
          <p>{{ 'auth.forgot.successMessage' | transloco }}</p>
        </div>
      }

      <p class="auth-switch">
        <a routerLink="/auth/login"><mat-icon style="vertical-align:middle;font-size:16px">arrow_back</mat-icon> {{ 'auth.forgot.backToLogin' | transloco }}</a>
      </p>
    </div>
  `,
  styles: [`
    .auth-header { text-align: center; margin-bottom: 24px; }
    .auth-header h1 { margin: 8px 0 4px; font-size: 1.8rem; }
    .auth-header p { color: #777; margin: 0; }
    .auth-icon { font-size: 3rem; width: 3rem; height: 3rem; color: #7c4dff; }
    form { display: flex; flex-direction: column; gap: 8px; }
    .submit-btn { height: 48px; font-size: 1rem; }
    .success-msg { text-align: center; color: #2e7d32; mat-icon { font-size: 3rem; width: 3rem; height: 3rem; } p { font-size: 1rem; } }
    .auth-switch { text-align: center; margin-top: 24px; a { color: #7c4dff; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 4px; } }
  `]
})
export class ForgotPasswordComponent {
  form: FormGroup;
  loading = false;
  submitted = false;

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.form = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.authService.forgotPassword(this.form.value.email).subscribe({
      next: () => { this.loading = false; this.submitted = true; },
      error: () => { this.loading = false; this.submitted = true; }
    });
  }
}
