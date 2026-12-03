import { Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorDetail, ApiErrorResponse } from '../../shared/models/api.model';

export interface BannerError {
  message: string;
  details: string[];
}

@Injectable({ providedIn: 'root' })
export class ErrorBannerService {
  readonly error = signal<BannerError | null>(null);

  show(message: string, details: string[] = []): void {
    this.error.set({ message, details });
  }

  showFromHttpError(err: unknown, fallback = 'Erro ao comunicar com o servidor.'): void {
    if (err instanceof HttpErrorResponse) {
      const apiBody = err.error as Partial<ApiErrorResponse> | null;
      if (apiBody?.error?.message) {
        const details = Array.isArray(apiBody.error.details)
          ? apiBody.error.details.map((d: ApiErrorDetail) =>
              d.field ? `${d.field}: ${d.message}` : d.message
            )
          : [];
        this.error.set({ message: apiBody.error.message, details });
        return;
      }

      if (err.status === 0) {
        this.error.set({
          message: 'Não foi possível conectar à API local. Verifique se o servidor está rodando.',
          details: [],
        });
        return;
      }
    }

    this.error.set({ message: fallback, details: [] });
  }

  clear(): void {
    this.error.set(null);
  }
}
