import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiSuccessResponse, MessageResponse } from '../../shared/models/api.model';
import {
  AuthSession,
  AuthUser,
  ChangePasswordPayload,
  InitialSetupPayload,
  LoginPayload,
  SetupStatus,
} from '../../shared/models/auth.model';
import { User } from '../../shared/models/user.model';

const TOKEN_STORAGE_KEY = 'repertorio_jwt_token';
const USER_STORAGE_KEY = 'repertorio_auth_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly tokenSignal = signal<string | null>(this.readToken());
  private readonly userSignal = signal<AuthUser | null>(this.readUser());

  readonly token = this.tokenSignal.asReadonly();
  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this.tokenSignal() && this.userSignal()));
  readonly isAdmin = computed(() => this.userSignal()?.role === 'ADMIN');

  getSetupStatus(): Observable<SetupStatus | ApiSuccessResponse<SetupStatus>> {
    return this.http.get<SetupStatus | ApiSuccessResponse<SetupStatus>>(
      `${this.baseUrl}/setup-status`
    );
  }

  initialSetup(payload: InitialSetupPayload): Observable<ApiSuccessResponse<AuthSession>> {
    return this.http
      .post<ApiSuccessResponse<AuthSession>>(`${this.baseUrl}/initial-setup`, payload)
      .pipe(tap((res) => this.persistSession(res.data)));
  }

  login(payload: LoginPayload): Observable<ApiSuccessResponse<AuthSession>> {
    return this.http
      .post<ApiSuccessResponse<AuthSession>>(`${this.baseUrl}/login`, payload)
      .pipe(tap((res) => this.persistSession(res.data)));
  }

  getMe(): Observable<ApiSuccessResponse<User>> {
    return this.http.get<ApiSuccessResponse<User>>(`${this.baseUrl}/me`).pipe(
      tap((res) => {
        const current = res.data;
        const authUser: AuthUser = {
          id: current.id,
          nome: current.nome,
          email: current.email,
          role: current.role,
        };
        this.userSignal.set(authUser);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authUser));
      })
    );
  }

  changePassword(payload: ChangePasswordPayload): Observable<ApiSuccessResponse<MessageResponse>> {
    return this.http.patch<ApiSuccessResponse<MessageResponse>>(
      `${this.baseUrl}/change-password`,
      payload
    );
  }

  logout(): void {
    const hasToken = Boolean(this.tokenSignal());
    if (hasToken) {
      this.http.post<ApiSuccessResponse<MessageResponse>>(`${this.baseUrl}/logout`, {}).subscribe({
        next: () => this.finishLogout(),
        error: () => this.finishLogout(),
      });
      return;
    }
    this.finishLogout();
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }

  private finishLogout(): void {
    this.clearSession();
    void this.router.navigate(['/login']);
  }

  private persistSession(session: AuthSession): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.usuario));
    this.tokenSignal.set(session.token);
    this.userSignal.set(session.usuario);
  }

  private readToken(): string | null {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  private readUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
  }
}
