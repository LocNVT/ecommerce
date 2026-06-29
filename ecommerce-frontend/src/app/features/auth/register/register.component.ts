import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password === confirm ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, MatSnackBarModule
  ],
  template: `
    <div class="form-container">
      <div class="auth-header">
        <mat-icon class="auth-icon">person_add</mat-icon>
        <h1>Create Account</h1>
        <p>Join us today</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="name-row">
          <mat-form-field appearance="outline">
            <mat-label>First Name</mat-label>
            <input matInput formControlName="firstName" />
            @if (form.get('firstName')?.hasError('required') && form.get('firstName')?.touched) {
              <mat-error>Required</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Last Name</mat-label>
            <input matInput formControlName="lastName" />
            @if (form.get('lastName')?.hasError('required') && form.get('lastName')?.touched) {
              <mat-error>Required</mat-error>
            }
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput type="email" formControlName="email" />
          <mat-icon matSuffix>email</mat-icon>
          @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
            <mat-error>Valid email required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Phone Number</mat-label>
          <input matInput formControlName="phoneNumber" />
          <mat-icon matSuffix>phone</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Password</mat-label>
          <input matInput [type]="showPwd ? 'text' : 'password'" formControlName="password" />
          <button mat-icon-button matSuffix type="button" (click)="showPwd = !showPwd">
            <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
          @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
            <mat-error>Minimum 8 characters</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Confirm Password</mat-label>
          <input matInput [type]="showPwd2 ? 'text' : 'password'" formControlName="confirmPassword" />
          <button mat-icon-button matSuffix type="button" (click)="showPwd2 = !showPwd2">
            <mat-icon>{{ showPwd2 ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
          @if (form.hasError('passwordMismatch') && form.get('confirmPassword')?.touched) {
            <mat-error>Passwords do not match</mat-error>
          }
        </mat-form-field>

        @if (error) {
          <div class="error-msg">{{ error }}</div>
        }

        <button mat-raised-button color="primary" type="submit" [disabled]="loading" class="submit-btn">
          @if (loading) { <mat-spinner diameter="20" /> } @else { Create Account }
        </button>
      </form>

      <p class="auth-switch">
        Already have an account? <a routerLink="/auth/login">Sign in</a>
      </p>
    </div>
  `,
  styles: [`
    .auth-header { text-align: center; margin-bottom: 24px; }
    .auth-header h1 { margin: 8px 0 4px; font-size: 1.8rem; }
    .auth-header p { color: #777; margin: 0; }
    .auth-icon { font-size: 3rem; width: 3rem; height: 3rem; color: #7c4dff; }
    form { display: flex; flex-direction: column; gap: 8px; }
    .name-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .error-msg { background: #ffebee; color: #c62828; padding: 12px; border-radius: 8px; font-size: .9rem; }
    .submit-btn { height: 48px; font-size: 1rem; margin-top: 8px; }
    .auth-switch { text-align: center; margin-top: 24px; color: #666; a { color: #7c4dff; text-decoration: none; font-weight: 600; } }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  error = '';
  showPwd = false;
  showPwd2 = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: passwordMatchValidator });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error = '';
    const { confirmPassword, ...data } = this.form.value;

    this.authService.register(data).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.snackBar.open('Account created!', '', { duration: 2000, panelClass: 'snack-success' });
          this.router.navigate(['/']);
        }
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}
