import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ErrorBannerService } from '../services/error-banner.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const errorBanner = inject(ErrorBannerService);
  const router = inject(Router);

  const token = authService.token();
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        errorBanner.showFromHttpError(error);

        const isPublicAuthRequest =
          req.url.includes('/auth/login') ||
          req.url.includes('/auth/initial-setup') ||
          req.url.includes('/auth/setup-status');

        if (error.status === 401 && !isPublicAuthRequest) {
          authService.clearSession();
          void router.navigate(['/login']);
        }
      } else {
        errorBanner.showFromHttpError(error);
      }

      return throwError(() => error);
    })
  );
};
