import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiSuccessResponse,
  EntityStatus,
  PaginatedResponse,
} from '../../shared/models/api.model';
import {
  Instrument,
  InstrumentFilterParams,
  UpsertInstrumentPayload,
} from '../../shared/models/instrument.model';
import { buildQueryParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class InstrumentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/instruments`;

  list(filters: InstrumentFilterParams = {}): Observable<PaginatedResponse<Instrument>> {
    const params = buildQueryParams({ ...filters });
    return this.http.get<PaginatedResponse<Instrument>>(this.baseUrl, { params });
  }

  create(payload: UpsertInstrumentPayload): Observable<ApiSuccessResponse<Instrument>> {
    return this.http.post<ApiSuccessResponse<Instrument>>(this.baseUrl, payload);
  }

  update(id: number, payload: UpsertInstrumentPayload): Observable<ApiSuccessResponse<Instrument>> {
    return this.http.put<ApiSuccessResponse<Instrument>>(`${this.baseUrl}/${id}`, payload);
  }

  updateStatus(id: number, status: EntityStatus): Observable<ApiSuccessResponse<Instrument>> {
    return this.http.patch<ApiSuccessResponse<Instrument>>(`${this.baseUrl}/${id}/status`, {
      status,
    });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
