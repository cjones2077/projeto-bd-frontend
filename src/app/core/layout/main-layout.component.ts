import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ErrorBannerService } from '../services/error-banner.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css',
})
export class MainLayoutComponent {
  readonly authService = inject(AuthService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly errorBanner = inject(ErrorBannerService);
  private readonly router = inject(Router);

  readonly showPasswordModal = signal(false);
  readonly savingPassword = signal(false);
  readonly notice = signal<string | null>(null);

  readonly passwordForm = this.fb.group({
    senhaAtual: ['', [Validators.required]],
    senhaNova: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
  });

  openPasswordModal(): void {
    this.errorBanner.clear();
    this.passwordForm.reset({ senhaAtual: '', senhaNova: '' });
    this.showPasswordModal.set(true);
  }

  closePasswordModal(): void {
    this.showPasswordModal.set(false);
  }

  submitChangePassword(): void {
    if (this.passwordForm.invalid || this.savingPassword()) {
      return;
    }

    this.errorBanner.clear();
    this.savingPassword.set(true);

    this.authService.changePassword(this.passwordForm.getRawValue()).subscribe({
      next: () => {
        this.savingPassword.set(false);
        this.showPasswordModal.set(false);
        this.authService.clearSession();
        void this.router.navigate(['/login'], {
          state: { message: 'Senha alterada com sucesso. Entre novamente com a nova senha.' },
        });
      },
      error: () => {
        this.savingPassword.set(false);
      },
    });
  }

  logout(): void {
    this.errorBanner.clear();
    this.authService.logout();
  }
}
