import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { Address } from '../../core/models/auth.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatTabsModule, MatSnackBarModule,
    MatCardModule, MatDialogModule, LoadingComponent,
    TranslocoModule
  ],
  template: `
    <div class="container" style="padding: 32px 24px;">
      <h1>{{ 'profile.title' | transloco }}</h1>

      <mat-tab-group>
        <!-- Profile Info -->
        <mat-tab [label]="'profile.personalInfo' | transloco">
          <div class="tab-content">
            <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="profile-form">
              <div class="name-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'profile.firstName' | transloco }}</mat-label>
                  <input matInput formControlName="firstName" />
                  <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'profile.lastName' | transloco }}</mat-label>
                  <input matInput formControlName="lastName" />
                  <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                </mat-form-field>
              </div>
              <mat-form-field appearance="outline">
                <mat-label>{{ 'profile.email' | transloco }}</mat-label>
                <input matInput [value]="currentUser?.email || ''" readonly />
                <mat-hint>{{ 'profile.emailCannotChange' | transloco }}</mat-hint>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>{{ 'profile.phone' | transloco }}</mat-label>
                <input matInput formControlName="phone" />
              </mat-form-field>
              <button mat-raised-button color="primary" type="submit" [disabled]="savingProfile">
                @if (savingProfile) { {{ 'profile.saving' | transloco }} } @else { {{ 'profile.saveChanges' | transloco }} }
              </button>
            </form>

            <div class="password-section">
              <h3>{{ 'profile.changePassword' | transloco }}</h3>
              <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="profile-form">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'profile.currentPassword' | transloco }}</mat-label>
                  <input matInput [type]="showCurrent ? 'text' : 'password'" formControlName="currentPassword" />
                  <button mat-icon-button matSuffix type="button" (click)="showCurrent = !showCurrent">
                    <mat-icon>{{ showCurrent ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'profile.newPassword' | transloco }}</mat-label>
                  <input matInput [type]="showNew ? 'text' : 'password'" formControlName="newPassword" />
                  <button mat-icon-button matSuffix type="button" (click)="showNew = !showNew">
                    <mat-icon>{{ showNew ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error>{{ 'profile.passwordMinLength' | transloco }}</mat-error>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'profile.confirmNewPassword' | transloco }}</mat-label>
                  <input matInput [type]="showConfirm ? 'text' : 'password'" formControlName="confirmPassword" />
                  <button mat-icon-button matSuffix type="button" (click)="showConfirm = !showConfirm">
                    <mat-icon>{{ showConfirm ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  @if (passwordForm.hasError('mismatch')) {
                    <mat-error>{{ 'profile.passwordsDoNotMatch' | transloco }}</mat-error>
                  }
                </mat-form-field>
                <button mat-raised-button color="accent" type="submit" [disabled]="savingPassword">
                  @if (savingPassword) { {{ 'profile.updating' | transloco }} } @else { {{ 'profile.updatePassword' | transloco }} }
                </button>
              </form>
            </div>
          </div>
        </mat-tab>

        <!-- Addresses -->
        <mat-tab [label]="'profile.addresses' | transloco">
          <div class="tab-content">
            <div class="addresses-header">
              <h3>{{ 'profile.savedAddresses' | transloco }}</h3>
              <button mat-raised-button color="primary" (click)="showAddressForm = !showAddressForm">
                <mat-icon>{{ showAddressForm ? 'close' : 'add' }}</mat-icon>
                {{ showAddressForm ? ('profile.cancel' | transloco) : ('profile.addAddress' | transloco) }}
              </button>
            </div>

            @if (showAddressForm) {
              <form [formGroup]="addressForm" (ngSubmit)="saveAddress()" class="address-form">
                <div class="name-row">
                  <mat-form-field appearance="outline">
                    <mat-label>{{ 'profile.firstName' | transloco }}</mat-label>
                    <input matInput formControlName="firstName" />
                    <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>{{ 'profile.lastName' | transloco }}</mat-label>
                    <input matInput formControlName="lastName" />
                    <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                  </mat-form-field>
                </div>
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'profile.phone' | transloco }}</mat-label>
                  <input matInput formControlName="phone" />
                  <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'profile.streetAddress' | transloco }}</mat-label>
                  <input matInput formControlName="address" />
                  <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                </mat-form-field>
                <div class="name-row">
                  <mat-form-field appearance="outline">
                    <mat-label>{{ 'profile.city' | transloco }}</mat-label>
                    <input matInput formControlName="city" />
                    <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>{{ 'profile.state' | transloco }}</mat-label>
                    <input matInput formControlName="state" />
                    <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                  </mat-form-field>
                </div>
                <div class="name-row">
                  <mat-form-field appearance="outline">
                    <mat-label>{{ 'profile.zipCode' | transloco }}</mat-label>
                    <input matInput formControlName="zipCode" />
                    <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>{{ 'profile.country' | transloco }}</mat-label>
                    <input matInput formControlName="country" />
                    <mat-error>{{ 'profile.required' | transloco }}</mat-error>
                  </mat-form-field>
                </div>
                <button mat-raised-button color="primary" type="submit" [disabled]="savingAddress">
                  @if (savingAddress) { {{ 'profile.saving' | transloco }} } @else { {{ 'profile.saveAddress' | transloco }} }
                </button>
              </form>
            }

            @if (loadingAddresses) {
              <app-loading />
            } @else if (addresses.length === 0 && !showAddressForm) {
              <div class="empty-addresses">
                <mat-icon>location_off</mat-icon>
                <p>{{ 'profile.noAddresses' | transloco }}</p>
              </div>
            } @else {
              <div class="addresses-grid">
                @for (addr of addresses; track addr.id) {
                  <mat-card class="address-card">
                    <mat-card-content>
                      <p class="addr-name"><strong>{{ addr.firstName }} {{ addr.lastName }}</strong></p>
                      <p>{{ addr.address }}</p>
                      <p>{{ addr.city }}, {{ addr.state }} {{ addr.zipCode }}</p>
                      <p>{{ addr.country }}</p>
                      <p>{{ addr.phone }}</p>
                      @if (addr.isDefault) {
                        <span class="default-badge">{{ 'profile.default' | transloco }}</span>
                      }
                    </mat-card-content>
                  </mat-card>
                }
              </div>
            }
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .tab-content { padding: 24px 0; }
    .profile-form { display: flex; flex-direction: column; gap: 12px; max-width: 560px; }
    .name-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .password-section { margin-top: 40px; padding-top: 24px; border-top: 1px solid #e0e0e0; }
    .password-section h3 { margin: 0 0 16px; }
    .addresses-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h3 { margin: 0; } }
    .address-form { display: flex; flex-direction: column; gap: 12px; max-width: 560px; margin-bottom: 32px; background: #f9f9f9; padding: 20px; border-radius: 12px; }
    .addresses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .address-card { border-radius: 12px !important; }
    .addr-name { margin: 0 0 8px; }
    .address-card mat-card-content p { margin: 4px 0; color: #555; font-size: .9rem; }
    .default-badge { display: inline-block; background: #7c4dff; color: white; padding: 2px 10px; border-radius: 12px; font-size: .75rem; margin-top: 8px; }
    .empty-addresses { text-align: center; padding: 40px; color: #bbb; mat-icon { font-size: 3rem; width: 3rem; height: 3rem; } }
  `]
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  passwordForm: FormGroup;
  addressForm: FormGroup;
  addresses: Address[] = [];
  loadingAddresses = true;
  savingProfile = false;
  savingPassword = false;
  savingAddress = false;
  showAddressForm = false;
  showCurrent = false;
  showNew = false;
  showConfirm = false;

  get currentUser() { return this.authService.currentUser(); }

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private snackBar: MatSnackBar,
    private transloco: TranslocoService
  ) {
    const user = this.authService.currentUser();
    this.profileForm = this.fb.group({
      firstName: [user?.firstName || '', Validators.required],
      lastName: [user?.lastName || '', Validators.required],
      phone: [user?.phone || '']
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });

    this.addressForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zipCode: ['', Validators.required],
      country: ['US', Validators.required]
    });
  }

  ngOnInit(): void {
    this.userService.getAddresses().subscribe({
      next: res => { if (res.success) this.addresses = res.data; this.loadingAddresses = false; },
      error: () => this.loadingAddresses = false
    });
  }

  passwordMatchValidator(form: FormGroup) {
    return form.get('newPassword')?.value === form.get('confirmPassword')?.value ? null : { mismatch: true };
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.savingProfile = true;
    this.userService.updateProfile(this.profileForm.value).subscribe({
      next: res => {
        this.savingProfile = false;
        if (res.success) this.snackBar.open(this.transloco.translate('profile.profileUpdated'), '', { duration: 2000, panelClass: 'snack-success' });
      },
      error: () => { this.savingProfile = false; this.snackBar.open(this.transloco.translate('profile.updateFailed'), '', { duration: 3000 }); }
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) return;
    this.savingPassword = true;
    const { currentPassword, newPassword } = this.passwordForm.value;
    this.userService.changePassword(currentPassword, newPassword).subscribe({
      next: res => {
        this.savingPassword = false;
        if (res.success) { this.passwordForm.reset(); this.snackBar.open(this.transloco.translate('profile.passwordChanged'), '', { duration: 2000, panelClass: 'snack-success' }); }
      },
      error: err => { this.savingPassword = false; this.snackBar.open(err.error?.message || this.transloco.translate('profile.failed'), '', { duration: 3000 }); }
    });
  }

  saveAddress(): void {
    if (this.addressForm.invalid) return;
    this.savingAddress = true;
    this.userService.addAddress(this.addressForm.value).subscribe({
      next: res => {
        this.savingAddress = false;
        if (res.success) {
          this.addresses.push(res.data);
          this.addressForm.reset({ country: 'US' });
          this.showAddressForm = false;
          this.snackBar.open(this.transloco.translate('profile.addressSaved'), '', { duration: 2000, panelClass: 'snack-success' });
        }
      },
      error: () => { this.savingAddress = false; this.snackBar.open(this.transloco.translate('profile.addressSaveFailed'), '', { duration: 3000 }); }
    });
  }
}
