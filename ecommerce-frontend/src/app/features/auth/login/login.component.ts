import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, MatSnackBarModule, TranslocoModule
  ],
  template: `
    <div class="form-container">
      <div class="auth-header">
        <mat-icon class="auth-icon">lock</mat-icon>
        <h1>{{ 'auth.login.title' | transloco }}</h1>
        <p>{{ 'auth.login.subtitle' | transloco }}</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <mat-form-field appearance="outline">
          <mat-label>{{ 'auth.email' | transloco }}</mat-label>
          <input matInput type="email" formControlName="email" [placeholder]="'auth.emailPlaceholder' | transloco" />
          <mat-icon matSuffix>email</mat-icon>
          @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
            <mat-error>{{ 'auth.errors.emailRequired' | transloco }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'auth.password' | transloco }}</mat-label>
          <input matInput [type]="showPassword ? 'text' : 'password'" formControlName="password" />
          <button mat-icon-button matSuffix type="button" (click)="showPassword = !showPassword">
            <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
          @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
            <mat-error>{{ 'auth.errors.passwordRequired' | transloco }}</mat-error>
          }
        </mat-form-field>

        <div class="forgot-link">
          <a routerLink="/auth/forgot-password">{{ 'auth.login.forgotPassword' | transloco }}</a>
        </div>

        @if (error) {
          <div class="error-msg">{{ error }}</div>
        }

        <button mat-raised-button color="primary" type="submit" [disabled]="loading" class="submit-btn">
          @if (loading) { <mat-spinner diameter="20" /> } @else { {{ 'auth.login.submit' | transloco }} }
        </button>
      </form>

      <p class="auth-switch">
        {{ 'auth.login.noAccount' | transloco }} <a routerLink="/auth/register">{{ 'auth.login.createOne' | transloco }}</a>
      </p>
    </div>
  `,
  styles: [`
    .auth-header { text-align: center; margin-bottom: 24px; }
    .auth-header h1 { margin: 8px 0 4px; font-size: 1.8rem; }
    .auth-header p { color: #777; margin: 0; }
    .auth-icon { font-size: 3rem; width: 3rem; height: 3rem; color: #7c4dff; }
    form { display: flex; flex-direction: column; gap: 8px; }
    .forgot-link { text-align: right; margin-top: -4px; a { color: #7c4dff; font-size: .9rem; text-decoration: none; } }
    .error-msg { background: #ffebee; color: #c62828; padding: 12px; border-radius: 8px; font-size: .9rem; }
    .submit-btn { height: 48px; font-size: 1rem; margin-top: 8px; }
    .auth-switch { text-align: center; margin-top: 24px; color: #666; a { color: #7c4dff; text-decoration: none; font-weight: 600; } }
    mat-spinner { display: inline-block; }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  error = '';
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
    private transloco: TranslocoService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error = '';

    this.authService.login(this.form.value).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.snackBar.open(this.transloco.translate('auth.login.loginSuccess'), '', { duration: 2000, panelClass: 'snack-success' });
          this.router.navigate([this.authService.isAdmin() ? '/admin' : '/']);
        }
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || this.transloco.translate('auth.login.loginFailed');
      }
    });
  }
}
