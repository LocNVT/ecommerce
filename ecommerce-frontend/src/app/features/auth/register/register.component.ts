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
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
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
    MatIconModule, MatProgressSpinnerModule, MatSnackBarModule, TranslocoModule
  ],
  template: `
    <div class="form-container">
      <div class="auth-header">
        <mat-icon class="auth-icon">person_add</mat-icon>
        <h1>{{ 'auth.register.title' | transloco }}</h1>
        <p>{{ 'auth.register.subtitle' | transloco }}</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="name-row">
          <mat-form-field appearance="outline">
            <mat-label>{{ 'auth.register.firstName' | transloco }}</mat-label>
            <input matInput formControlName="firstName" />
            @if (form.get('firstName')?.hasError('required') && form.get('firstName')?.touched) {
              <mat-error>{{ 'auth.errors.required' | transloco }}</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>{{ 'auth.register.lastName' | transloco }}</mat-label>
            <input matInput formControlName="lastName" />
            @if (form.get('lastName')?.hasError('required') && form.get('lastName')?.touched) {
              <mat-error>{{ 'auth.errors.required' | transloco }}</mat-error>
            }
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'auth.email' | transloco }}</mat-label>
          <input matInput type="email" formControlName="email" />
          <mat-icon matSuffix>email</mat-icon>
          @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
            <mat-error>{{ 'auth.errors.validEmail' | transloco }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'auth.register.phoneNumber' | transloco }}</mat-label>
          <input matInput formControlName="phoneNumber" />
          <mat-icon matSuffix>phone</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'auth.password' | transloco }}</mat-label>
          <input matInput [type]="showPwd ? 'text' : 'password'" formControlName="password" />
          <button mat-icon-button matSuffix type="button" (click)="showPwd = !showPwd">
            <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
          @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
            <mat-error>{{ 'auth.errors.minPassword' | transloco }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'auth.register.confirmPassword' | transloco }}</mat-label>
          <input matInput [type]="showPwd2 ? 'text' : 'password'" formControlName="confirmPassword" />
          <button mat-icon-button matSuffix type="button" (click)="showPwd2 = !showPwd2">
            <mat-icon>{{ showPwd2 ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
          @if (form.hasError('passwordMismatch') && form.get('confirmPassword')?.touched) {
            <mat-error>{{ 'auth.errors.passwordMismatch' | transloco }}</mat-error>
          }
        </mat-form-field>

        @if (error) {
          <div class="error-msg">{{ error }}</div>
        }

        <button mat-raised-button color="primary" type="submit" [disabled]="loading" class="submit-btn">
          @if (loading) { <mat-spinner diameter="20" /> } @else { {{ 'auth.register.submit' | transloco }} }
        </button>
      </form>

      <p class="auth-switch">
        {{ 'auth.register.haveAccount' | transloco }} <a routerLink="/auth/login">{{ 'auth.register.signIn' | transloco }}</a>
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
    private snackBar: MatSnackBar,
    private transloco: TranslocoService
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
          this.snackBar.open(this.transloco.translate('auth.register.accountCreated'), '', { duration: 2000, panelClass: 'snack-success' });
          this.router.navigate(['/']);
        }
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || this.transloco.translate('auth.register.registrationFailed');
      }
    });
  }
}
