import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ErrorBannerService } from '../../core/services/error-banner.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  private readonly errorBanner = inject(ErrorBannerService);
  private readonly router = inject(Router);

  readonly loadingStatus = signal(true);
  readonly statusError = signal(false);
  readonly initialized = signal(true);
  readonly submitting = signal(false);
  readonly infoMessage = signal<string | null>(null);

  readonly setupForm = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
  });

  readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]],
  });

  ngOnInit(): void {
    const navState = history.state as { message?: string } | null;
    if (navState?.message) {
      this.infoMessage.set(navState.message);
    }
    this.checkSetupStatus();
  }

  checkSetupStatus(): void {
    this.loadingStatus.set(true);
    this.statusError.set(false);
    this.errorBanner.clear();

    this.authService.getSetupStatus().subscribe({
      next: (res) => {
        const initialized = 'data' in res ? res.data.initialized : res.initialized;
        this.initialized.set(initialized);
        this.loadingStatus.set(false);
      },
      error: () => {
        this.statusError.set(true);
        this.loadingStatus.set(false);
      },
    });
  }

  submitSetup(): void {
    if (this.setupForm.invalid || this.submitting()) {
      return;
    }
    this.errorBanner.clear();
    this.submitting.set(true);

    this.authService.initialSetup(this.setupForm.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        void this.router.navigate(['/repertoires']);
      },
      error: () => {
        this.submitting.set(false);
      },
    });
  }

  submitLogin(): void {
    if (this.loginForm.invalid || this.submitting()) {
      return;
    }
    this.errorBanner.clear();
    this.submitting.set(true);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        void this.router.navigate(['/repertoires']);
      },
      error: () => {
        this.submitting.set(false);
      },
    });
  }
}
