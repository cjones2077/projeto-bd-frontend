import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiSuccessResponse,
  EntityStatus,
  PaginatedResponse,
} from '../../shared/models/api.model';
import { Instrument } from '../../shared/models/instrument.model';
import {
  Musician,
  MusicianFilterParams,
  UpsertMusicianPayload,
} from '../../shared/models/musician.model';
import { buildQueryParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class MusicianService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/musicians`;

  list(filters: MusicianFilterParams = {}): Observable<PaginatedResponse<Musician>> {
    const params = buildQueryParams({ ...filters });
    return this.http.get<PaginatedResponse<Musician>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<ApiSuccessResponse<Musician>> {
    return this.http.get<ApiSuccessResponse<Musician>>(`${this.baseUrl}/${id}`);
  }

  create(payload: UpsertMusicianPayload): Observable<ApiSuccessResponse<Musician>> {
    return this.http.post<ApiSuccessResponse<Musician>>(this.baseUrl, payload);
  }

  update(id: number, payload: UpsertMusicianPayload): Observable<ApiSuccessResponse<Musician>> {
    return this.http.put<ApiSuccessResponse<Musician>>(`${this.baseUrl}/${id}`, payload);
  }

  updateStatus(id: number, status: EntityStatus): Observable<ApiSuccessResponse<Musician>> {
    return this.http.patch<ApiSuccessResponse<Musician>>(`${this.baseUrl}/${id}/status`, {
      status,
    });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  listInstruments(musicianId: number): Observable<ApiSuccessResponse<Instrument[]>> {
    return this.http.get<ApiSuccessResponse<Instrument[]>>(
      `${this.baseUrl}/${musicianId}/instruments`
    );
  }
}
